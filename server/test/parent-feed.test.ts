import { describe, expect, it, beforeEach } from "vitest";
import { handleGetParentFeed, handleRoomAuth, handleRoomProgress, handleSaveProject } from "../routes/room";
import { getStorage } from "../storage";
import { createMockReq, createMockRes } from "./mockHttp";

describe("Parent Feed API (/api/parent/feed)", () => {
  beforeEach(() => {
    const storage = getStorage() as any;
    if (typeof storage.clear === "function") {
      storage.clear();
    }
  });

  it("returns 401 when room token is missing", async () => {
    const req = createMockReq({
      headers: {},
    });
    const { res, promise } = createMockRes();

    handleGetParentFeed(req as any, res as any, () => {});
    const result = await promise;

    expect(result.status).toBe(401);
    expect(result.body.error).toBe("Room token required.");
  });

  it("returns real parent feed metrics, creations, and talking points for active room", async () => {
    // 1. Create a room
    const authReq = createMockReq({
      method: "POST",
      body: {
        passcode: ["tiger", "rocket", "pizza"],
        mode: "create",
      },
    });
    const { res: authRes, promise: authPromise } = createMockRes();
    handleRoomAuth(authReq as any, authRes as any, () => {});
    const authResult = await authPromise;
    const token = authResult.body.token;
    expect(token).toBeDefined();

    // 2. Report two finished Msimbo missions (sequence + loops)
    for (const missionId of ["msimbo-1", "msimbo-2"]) {
      const progReq = createMockReq({
        method: "POST",
        headers: { authorization: `Bearer ${token}` },
        body: { starsDelta: 10, completedMission: missionId },
      });
      const { res: progRes, promise: progPromise } = createMockRes();
      handleRoomProgress(progReq as any, progRes as any, () => {});
      await progPromise;
    }

    // 3. Save a kid project
    const saveReq = createMockReq({
      method: "PUT",
      params: { id: "test-mission-1" },
      headers: { authorization: `Bearer ${token}` },
      body: {
        project: {
          id: "test-mission-1",
          title: "Safari Dance Party",
          workspaceXml: "<xml><block type='ms_dance'/></xml>",
        },
      },
    });
    const { res: saveRes, promise: savePromise } = createMockRes();
    handleSaveProject(saveReq as any, saveRes as any, () => {});
    const saveResult = await savePromise;
    expect(saveResult.body.success).toBe(true);

    // 3. Request parent feed
    const feedReq = createMockReq({
      method: "GET",
      headers: { authorization: `Bearer ${token}` },
    });
    const { res: feedRes, promise: feedPromise } = createMockRes();
    handleGetParentFeed(feedReq as any, feedRes as any, () => {});
    const feedResult = await feedPromise;

    expect(feedResult.status).toBe(200);
    expect(feedResult.body.kidAvatar).toBe("tiger");
    expect(feedResult.body.roomSlug).toContain("curious-tiger");
    expect(feedResult.body.conceptsMastered).toContain("Sequencing");
    expect(feedResult.body.conceptsMastered).toContain("Loops");
    expect(feedResult.body.dinnerTalkingPoint).toContain("Count the bananas");
    expect(feedResult.body.mealtimeCards).toBeDefined();
    expect(feedResult.body.mealtimeCards.length).toBe(3);
    expect(feedResult.body.mealtimeCards.map((c: any) => c.category)).toEqual([
      "dinner",
      "bedtime",
      "car-ride",
    ]);
    expect(feedResult.body.recentCreations.length).toBeGreaterThan(0);
    expect(feedResult.body.recentCreations[0].title).toBe("Safari Dance Party");
  });
});
