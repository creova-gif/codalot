import { describe, expect, it } from "vitest";
import { createServer } from "../index";
import { RoomActionPayload } from "@shared/api";

describe("Real-Time Co-Op Plaza & Room Sync API", () => {
  const app = createServer();

  it("handles valid room actions and broadcasts to peer state", async () => {
    const payload: RoomActionPayload = {
      verb: "player_join",
      senderId: "kid-101",
      senderName: "Swift Cheetah",
      skin: "tiger",
      x: 2,
      y: 0,
      z: 3,
    };

    // Use simulated request or handler invocation
    const { handlePostRoomAction, handleGetRoomPeers } = await import("../routes/room");
    
    let postResult: any = null;
    const reqPost: any = {
      params: { roomSlug: "safari-plaza-test" },
      body: payload,
    };
    const resPost: any = {
      json: (data: any) => { postResult = data; },
      status: () => resPost,
    };

    await handlePostRoomAction(reqPost, resPost, () => {});

    expect(postResult).toBeDefined();
    expect(postResult.success).toBe(true);
    expect(postResult.rev).toBeGreaterThanOrEqual(1);
    expect(postResult.activePeersCount).toBeGreaterThanOrEqual(1);

    // Verify peers endpoint returns the active peer
    let peersResult: any = null;
    const reqGet: any = {
      params: { roomSlug: "safari-plaza-test" },
    };
    const resGet: any = {
      json: (data: any) => { peersResult = data; },
      status: () => resGet,
    };

    await handleGetRoomPeers(reqGet, resGet, () => {});
    expect(peersResult).toBeDefined();
    expect(peersResult.peers.some((p: any) => p.id === "kid-101")).toBe(true);
  });

  it("rejects invalid room action payloads missing verb or senderId", async () => {
    const { handlePostRoomAction } = await import("../routes/room");
    let statusSet = 200;
    let jsonResult: any = null;

    const reqPost: any = {
      params: { roomSlug: "safari-plaza-test" },
      body: { invalid: true },
    };
    const resPost: any = {
      status: (code: number) => { statusSet = code; return resPost; },
      json: (data: any) => { jsonResult = data; },
    };

    handlePostRoomAction(reqPost, resPost, () => {});
    expect(statusSet).toBe(400);
    expect(jsonResult.error).toContain("Verb and senderId are required");
  });
});
