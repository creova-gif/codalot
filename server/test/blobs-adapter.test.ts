import { describe, expect, it, beforeEach } from "vitest";
import { BlobsStorageAdapter, BlobStoreLike } from "../storage/blobsAdapter";
import { RoomRecord } from "../storage/adapter";

function fakeStore(): BlobStoreLike {
  const data = new Map<string, any>();
  return {
    async get(key: string, _options: { type: "json" }) {
      return data.has(key) ? data.get(key) : null;
    },
    async setJSON(key: string, value: any) {
      data.set(key, JSON.parse(JSON.stringify(value)));
    },
    async delete(key: string) {
      data.delete(key);
    },
    async list(options?: { prefix?: string }) {
      const prefix = options?.prefix || "";
      return {
        blobs: [...data.keys()]
          .filter((k) => k.startsWith(prefix))
          .map((key) => ({ key })),
      };
    },
  };
}

function makeRoom(overrides: Partial<RoomRecord> = {}): RoomRecord {
  return {
    id: "room-hash-1",
    passcode: ["rocket", "tiger", "pizza"],
    slug: "curious-rocket-42",
    avatar: "tiger",
    stars: 0,
    completedMissions: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe("BlobsStorageAdapter (Netlify serverless backend)", () => {
  let adapter: BlobsStorageAdapter;

  beforeEach(() => {
    adapter = new BlobsStorageAdapter(fakeStore());
  });

  it("creates and finds rooms by hash and slug", async () => {
    await adapter.createRoom(makeRoom());
    expect((await adapter.findRoomByHash("room-hash-1"))?.slug).toBe("curious-rocket-42");
    expect((await adapter.findRoomBySlug("curious-rocket-42"))?.id).toBe("room-hash-1");
    expect(await adapter.findRoomBySlug("missing-slug")).toBeNull();
  });

  it("saves projects with optimistic revision locking", async () => {
    const project = {
      id: "msimbo-1",
      roomId: "room-hash-1",
      title: "Mission 1",
      workspaceXml: "<xml/>",
      revision: 0,
      createdAt: "",
      updatedAt: "",
    };
    const first = await adapter.saveProject(project);
    expect(first.success).toBe(true);
    expect(first.revision).toBe(1);

    const second = await adapter.saveProject(project, 1);
    expect(second.revision).toBe(2);

    // Stale writer at rev 1 sees the conflict
    const stale = await adapter.saveProject(project, 1);
    expect(stale.conflict).toBe(true);
    expect(stale.revision).toBe(2);
  });

  it("lists projects per room and round-trips share tokens", async () => {
    await adapter.createRoom(makeRoom());
    await adapter.saveProject({
      id: "p1", roomId: "room-hash-1", title: "One", workspaceXml: "", revision: 0, createdAt: "", updatedAt: "",
    });
    await adapter.saveProject({
      id: "p2", roomId: "room-hash-1", title: "Two", workspaceXml: "", revision: 0, createdAt: "", updatedAt: "",
    });

    const projects = await adapter.listProjects("room-hash-1");
    expect(projects).toHaveLength(2);

    const token = await adapter.createShareToken("room-hash-1", "p1");
    const resolved = await adapter.getProjectByShareToken(token);
    expect(resolved?.project.title).toBe("One");
    expect(resolved?.room.slug).toBe("curious-rocket-42");

    const shares = await adapter.getSharesForRoom("room-hash-1");
    expect(shares.p1).toBe(token);
  });

  it("persists classes and lists member rooms", async () => {
    await adapter.createRoom(makeRoom());
    await adapter.createClass({
      code: "baobab-42",
      name: "Grade 5",
      teacherKeyHash: "hash",
      aiHints: true,
      memberRoomIds: ["room-hash-1"],
      createdAt: new Date().toISOString(),
    });

    const cls = await adapter.findClassByCode("BAOBAB-42");
    expect(cls?.name).toBe("Grade 5");

    const rooms = await adapter.listClassRooms("baobab-42");
    expect(rooms).toHaveLength(1);
    expect(rooms[0].slug).toBe("curious-rocket-42");
  });

  it("tracks plaza peers with staleness filtering and revisions", async () => {
    await adapter.upsertRoomPeer("class-baobab-42", {
      id: "kid-1", name: "Swift Cheetah", skin: "tiger",
      x: 1, y: 0, z: 2, lastActive: Date.now(),
    });
    await adapter.upsertRoomPeer("class-baobab-42", {
      id: "kid-stale", name: "Gone", skin: "owl",
      x: 0, y: 0, z: 0, lastActive: Date.now() - 10 * 60 * 1000,
    });

    const peers = await adapter.listRoomPeers("class-baobab-42");
    expect(peers).toHaveLength(1);
    expect(peers[0].id).toBe("kid-1");

    expect(await adapter.bumpRoomRevision("class-baobab-42")).toBe(1);
    expect(await adapter.bumpRoomRevision("class-baobab-42")).toBe(2);
    expect(await adapter.getRoomRevision("class-baobab-42")).toBe(2);

    await adapter.removeRoomPeer("class-baobab-42", "kid-1");
    expect(await adapter.listRoomPeers("class-baobab-42")).toHaveLength(0);
  });
});
