import crypto from "crypto";
import { getStore } from "@netlify/blobs";
import {
  ClassRecord,
  FeedbackRecord,
  PeerRecord,
  ProjectRecord,
  ProjectSaveResult,
  RoomRecord,
  ShareRecord,
  StorageAdapter,
} from "./adapter";
import { PEER_STALE_MS } from "./fileAdapter";

/**
 * Minimal subset of the Netlify Blobs Store API we depend on.
 * Injectable so tests can pass an in-memory fake.
 */
export interface BlobStoreLike {
  get(key: string, options: { type: "json" }): Promise<any>;
  setJSON(key: string, value: any): Promise<any>;
  delete(key: string): Promise<void>;
  list(options?: { prefix?: string }): Promise<{ blobs: { key: string }[] }>;
}

const STORE_NAME = "codalot";

const keys = {
  room: (id: string) => `rooms/${id}`,
  roomSlugIndex: (slug: string) => `idx/room-slug/${slug}`,
  roomLoginIndex: (hash: string) => `idx/room-login/${hash}`,
  project: (roomId: string, projectId: string) => `projects/${roomId}/${projectId}`,
  projectsPrefix: (roomId: string) => `projects/${roomId}/`,
  share: (token: string) => `shares/${token}`,
  roomShares: (roomId: string) => `idx/room-shares/${roomId}`,
  class: (code: string) => `classes/${code.toLowerCase()}`,
  plazaPeer: (roomSlug: string, peerId: string) => `plaza/${roomSlug}/${peerId}`,
  plazaPrefix: (roomSlug: string) => `plaza/${roomSlug}/`,
  plazaRev: (roomSlug: string) => `plaza-rev/${roomSlug}`,
  feedback: (id: string) => `feedback/${id}`,
};

/**
 * Netlify Blobs-backed storage for serverless deploys.
 * One JSON document per record; listing uses key prefixes.
 * Presence peers live under `plaza/<slug>/<peerId>` and are
 * treated as stale after PEER_STALE_MS without an action.
 */
export class BlobsStorageAdapter implements StorageAdapter {
  private store: BlobStoreLike;

  constructor(store?: BlobStoreLike) {
    this.store = store ?? (getStore(STORE_NAME) as unknown as BlobStoreLike);
  }

  private getJSON(key: string): Promise<any> {
    return this.store.get(key, { type: "json" });
  }

  async findRoomByHash(hash: string): Promise<RoomRecord | null> {
    const direct = await this.getJSON(keys.room(hash));
    if (direct) {
      return direct.loginHash && direct.loginHash !== hash ? null : direct;
    }
    const roomId = await this.getJSON(keys.roomLoginIndex(hash));
    if (!roomId) return null;
    const room = await this.getJSON(keys.room(roomId));
    return room?.loginHash === hash ? room : null;
  }

  async findRoomBySlug(slug: string): Promise<RoomRecord | null> {
    const roomId = await this.getJSON(keys.roomSlugIndex(slug));
    return roomId ? this.findRoomByHash(roomId) : null;
  }

  async createRoom(room: RoomRecord): Promise<void> {
    await this.store.setJSON(keys.room(room.id), room);
    await this.store.setJSON(keys.roomSlugIndex(room.slug), room.id);
  }

  async updateRoom(room: RoomRecord): Promise<void> {
    await this.store.setJSON(keys.room(room.id), {
      ...room,
      updatedAt: new Date().toISOString(),
    });
    if (room.loginHash && room.loginHash !== room.id) {
      await this.store.setJSON(keys.roomLoginIndex(room.loginHash), room.id);
    }
  }

  async getProject(roomId: string, projectId: string): Promise<ProjectRecord | null> {
    return this.getJSON(keys.project(roomId, projectId));
  }

  async saveProject(
    project: ProjectRecord,
    expectedRevision?: number
  ): Promise<ProjectSaveResult> {
    const existing = await this.getProject(project.roomId, project.id);

    if (existing) {
      if (
        expectedRevision !== undefined &&
        expectedRevision > 0 &&
        existing.revision > expectedRevision
      ) {
        return {
          success: false,
          conflict: true,
          revision: existing.revision,
          currentProject: existing,
        };
      }
      const newRev = existing.revision + 1;
      const updated: ProjectRecord = {
        ...project,
        revision: newRev,
        createdAt: existing.createdAt,
        updatedAt: new Date().toISOString(),
      };
      await this.store.setJSON(keys.project(project.roomId, project.id), updated);
      return { success: true, revision: newRev, currentProject: updated };
    }

    const created: ProjectRecord = {
      ...project,
      revision: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await this.store.setJSON(keys.project(project.roomId, project.id), created);
    return { success: true, revision: 1, currentProject: created };
  }

  async createShareToken(roomId: string, projectId: string): Promise<string> {
    const token = crypto.randomBytes(6).toString("hex");
    const share: ShareRecord = {
      token,
      roomId,
      projectId,
      createdAt: new Date().toISOString(),
    };
    await this.store.setJSON(keys.share(token), share);

    const shares = (await this.getJSON(keys.roomShares(roomId))) || {};
    shares[projectId] = token;
    await this.store.setJSON(keys.roomShares(roomId), shares);
    return token;
  }

  async getProjectByShareToken(
    token: string
  ): Promise<{ project: ProjectRecord; room: RoomRecord } | null> {
    const share: ShareRecord | null = await this.getJSON(keys.share(token));
    if (!share) return null;

    const [project, room] = await Promise.all([
      this.getProject(share.roomId, share.projectId),
      this.findRoomByHash(share.roomId),
    ]);
    if (!project || !room) return null;
    return { project, room };
  }

  async listProjects(roomId: string): Promise<ProjectRecord[]> {
    const { blobs } = await this.store.list({ prefix: keys.projectsPrefix(roomId) });
    const projects = await Promise.all(
      blobs.map((b) => this.getJSON(b.key) as Promise<ProjectRecord | null>)
    );
    return projects.filter((p): p is ProjectRecord => Boolean(p));
  }

  async getSharesForRoom(roomId: string): Promise<Record<string, string>> {
    return (await this.getJSON(keys.roomShares(roomId))) || {};
  }

  async createClass(cls: ClassRecord): Promise<void> {
    await this.store.setJSON(keys.class(cls.code), cls);
  }

  async findClassByCode(code: string): Promise<ClassRecord | null> {
    return this.getJSON(keys.class(code));
  }

  async updateClass(cls: ClassRecord): Promise<void> {
    await this.store.setJSON(keys.class(cls.code), cls);
  }

  async listClassRooms(code: string): Promise<RoomRecord[]> {
    const cls = await this.findClassByCode(code);
    if (!cls) return [];
    const rooms = await Promise.all(cls.memberRoomIds.map((id) => this.findRoomByHash(id)));
    return rooms.filter((r): r is RoomRecord => Boolean(r));
  }

  // Plaza presence — blob per peer, staleness filtered on read
  async listRoomPeers(roomSlug: string): Promise<PeerRecord[]> {
    const { blobs } = await this.store.list({ prefix: keys.plazaPrefix(roomSlug) });
    const now = Date.now();
    const active: PeerRecord[] = [];
    const staleDeletes: Promise<void>[] = [];
    for (const blob of blobs) {
      const peer: PeerRecord | null = await this.getJSON(blob.key);
      if (!peer) continue;
      if (now - peer.lastActive < PEER_STALE_MS) {
        active.push(peer);
      } else {
        staleDeletes.push(this.store.delete(blob.key));
      }
    }
    await Promise.all(staleDeletes);
    return active;
  }

  async upsertRoomPeer(roomSlug: string, peer: PeerRecord): Promise<void> {
    await this.store.setJSON(keys.plazaPeer(roomSlug, peer.id), peer);
  }

  async removeRoomPeer(roomSlug: string, peerId: string): Promise<void> {
    await this.store.delete(keys.plazaPeer(roomSlug, peerId));
  }

  async getRoomRevision(roomSlug: string): Promise<number> {
    return (await this.getJSON(keys.plazaRev(roomSlug))) || 0;
  }

  async bumpRoomRevision(roomSlug: string): Promise<number> {
    const next = (await this.getRoomRevision(roomSlug)) + 1;
    await this.store.setJSON(keys.plazaRev(roomSlug), next);
    return next;
  }

  async appendFeedback(record: FeedbackRecord): Promise<void> {
    await this.store.setJSON(keys.feedback(record.id), record);
  }
}
