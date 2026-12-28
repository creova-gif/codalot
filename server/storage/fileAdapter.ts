import fs from "fs";
import path from "path";
import crypto from "crypto";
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

export const PEER_STALE_MS = 180000; // 3 minutes without an action → offline

interface StorageData {
  rooms: Record<string, RoomRecord>; // key: hash
  projects: Record<string, ProjectRecord>; // key: `${roomId}:${projectId}`
  shares: Record<string, ShareRecord>; // key: token
  classes: Record<string, ClassRecord>; // key: code
  feedback: FeedbackRecord[]; // append-only inbox, oldest-first
}

const MAX_FEEDBACK_RECORDS = 1000;

export class FileStorageAdapter implements StorageAdapter {
  private dataFilePath: string;
  private data: StorageData = {
    rooms: {},
    projects: {},
    shares: {},
    classes: {},
    feedback: [],
  };
  private isLoaded = false;
  private peers = new Map<string, Map<string, PeerRecord>>();
  private revisions = new Map<string, number>();

  constructor(filePath?: string) {
    this.dataFilePath =
      filePath ||
      path.resolve(process.cwd(), ".data", "codalot-storage.json");
    this.load();
  }

  private load(): void {
    if (this.isLoaded) return;
    try {
      if (fs.existsSync(this.dataFilePath)) {
        const raw = fs.readFileSync(this.dataFilePath, "utf8");
        this.data = { rooms: {}, projects: {}, shares: {}, classes: {}, feedback: [], ...JSON.parse(raw) };
      }
    } catch {
      // In-memory fallback if file read is not permitted or fails
    }
    this.isLoaded = true;
  }

  private save(): void {
    try {
      const dir = path.dirname(this.dataFilePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.dataFilePath, JSON.stringify(this.data, null, 2), "utf8");
    } catch {
      // Graceful degradation: in-memory state remains active
    }
  }

  async findRoomByHash(hash: string): Promise<RoomRecord | null> {
    this.load();
    const direct = this.data.rooms[hash];
    if (direct) {
      // If the passcode was reset, the original hash no longer logs in
      return direct.loginHash && direct.loginHash !== hash ? null : direct;
    }
    const aliased = Object.values(this.data.rooms).find((r) => r.loginHash === hash);
    return aliased || null;
  }

  async findRoomBySlug(slug: string): Promise<RoomRecord | null> {
    this.load();
    const found = Object.values(this.data.rooms).find((r) => r.slug === slug);
    return found || null;
  }

  async createRoom(room: RoomRecord): Promise<void> {
    this.load();
    this.data.rooms[room.id] = { ...room };
    this.save();
  }

  async updateRoom(room: RoomRecord): Promise<void> {
    this.load();
    if (this.data.rooms[room.id]) {
      this.data.rooms[room.id] = { ...room, updatedAt: new Date().toISOString() };
      this.save();
    }
  }

  async getProject(roomId: string, projectId: string): Promise<ProjectRecord | null> {
    this.load();
    const key = `${roomId}:${projectId}`;
    return this.data.projects[key] || null;
  }

  async saveProject(
    project: ProjectRecord,
    expectedRevision?: number
  ): Promise<ProjectSaveResult> {
    this.load();
    const key = `${project.roomId}:${project.id}`;
    const existing = this.data.projects[key];

    // Optimistic concurrency check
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
        updatedAt: new Date().toISOString(),
      };
      this.data.projects[key] = updated;
      this.save();
      return { success: true, revision: newRev, currentProject: updated };
    }

    // New project record
    const created: ProjectRecord = {
      ...project,
      revision: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.data.projects[key] = created;
    this.save();
    return { success: true, revision: 1, currentProject: created };
  }

  async createShareToken(roomId: string, projectId: string): Promise<string> {
    this.load();
    // Deterministic or random token
    const token = crypto.randomBytes(6).toString("hex");
    this.data.shares[token] = {
      token,
      roomId,
      projectId,
      createdAt: new Date().toISOString(),
    };
    this.save();
    return token;
  }

  async getProjectByShareToken(
    token: string
  ): Promise<{ project: ProjectRecord; room: RoomRecord } | null> {
    this.load();
    const share = this.data.shares[token];
    if (!share) return null;

    const project = await this.getProject(share.roomId, share.projectId);
    const room = this.data.rooms[share.roomId];
    if (!project || !room) return null;

    return { project, room };
  }

  async listProjects(roomId: string): Promise<ProjectRecord[]> {
    this.load();
    return Object.values(this.data.projects).filter((p) => p.roomId === roomId);
  }

  async getSharesForRoom(roomId: string): Promise<Record<string, string>> {
    this.load();
    const map: Record<string, string> = {};
    for (const share of Object.values(this.data.shares)) {
      if (share.roomId === roomId) {
        map[share.projectId] = share.token;
      }
    }
    return map;
  }

  async createClass(cls: ClassRecord): Promise<void> {
    this.load();
    this.data.classes[cls.code] = { ...cls, memberRoomIds: [...cls.memberRoomIds] };
    this.save();
  }

  async findClassByCode(code: string): Promise<ClassRecord | null> {
    this.load();
    const found = this.data.classes[code.toLowerCase()];
    return found || null;
  }

  async updateClass(cls: ClassRecord): Promise<void> {
    this.load();
    if (this.data.classes[cls.code]) {
      this.data.classes[cls.code] = { ...cls, memberRoomIds: [...cls.memberRoomIds] };
      this.save();
    }
  }

  async listClassRooms(code: string): Promise<RoomRecord[]> {
    this.load();
    const cls = this.data.classes[code.toLowerCase()];
    if (!cls) return [];
    return cls.memberRoomIds
      .map((roomId) => this.data.rooms[roomId])
      .filter((r): r is RoomRecord => Boolean(r));
  }

  // Plaza presence (in-memory — presence is ephemeral by design)
  async listRoomPeers(roomSlug: string): Promise<PeerRecord[]> {
    const now = Date.now();
    const roomMap = this.peers.get(roomSlug);
    if (!roomMap) return [];
    const active: PeerRecord[] = [];
    for (const [id, peer] of roomMap.entries()) {
      if (now - peer.lastActive < PEER_STALE_MS) {
        active.push(peer);
      } else {
        roomMap.delete(id);
      }
    }
    return active;
  }

  async upsertRoomPeer(roomSlug: string, peer: PeerRecord): Promise<void> {
    let roomMap = this.peers.get(roomSlug);
    if (!roomMap) {
      roomMap = new Map<string, PeerRecord>();
      this.peers.set(roomSlug, roomMap);
    }
    roomMap.set(peer.id, { ...peer });
  }

  async removeRoomPeer(roomSlug: string, peerId: string): Promise<void> {
    this.peers.get(roomSlug)?.delete(peerId);
  }

  async getRoomRevision(roomSlug: string): Promise<number> {
    return this.revisions.get(roomSlug) || 0;
  }

  async bumpRoomRevision(roomSlug: string): Promise<number> {
    const next = (this.revisions.get(roomSlug) || 0) + 1;
    this.revisions.set(roomSlug, next);
    return next;
  }

  async appendFeedback(record: FeedbackRecord): Promise<void> {
    this.load();
    this.data.feedback.push({ ...record });
    if (this.data.feedback.length > MAX_FEEDBACK_RECORDS) {
      this.data.feedback.splice(0, this.data.feedback.length - MAX_FEEDBACK_RECORDS);
    }
    this.save();
  }

  /**
   * Helper for tests to reset state
   */
  clear(): void {
    this.data = { rooms: {}, projects: {}, shares: {}, classes: {}, feedback: [] };
    this.peers.clear();
    this.revisions.clear();
    this.save();
  }
}
