import { describe, expect, it } from "vitest";
import {
  handleSendGamepadAction,
  handlePollGamepadEvents,
  handlePostParentCheer,
  handleGetParentCheer,
} from "../routes/room";
import { createMockReq, createMockRes } from "./mockHttp";

describe("Family Gamepad & Parent Cheer APIs", () => {
  it("submits a valid gamepad action and polls it back", async () => {
    const roomSlug = "test-gamepad-room-1";

    // 1. Send action
    const sendReq = createMockReq({
      method: "POST",
      params: { roomSlug },
      body: { action: "right", sender: "Mom (Phone)" },
    });
    const { res: sendRes, promise: sendPromise } = createMockRes();
    handleSendGamepadAction(sendReq, sendRes, () => {});
    const sendResult = await sendPromise;

    expect(sendResult.status).toBe(200);
    expect(sendResult.body.success).toBe(true);
    expect(sendResult.body.eventId).toBeDefined();

    // 2. Poll events
    const pollReq = createMockReq({
      method: "GET",
      params: { roomSlug },
      query: { after: "0" },
    });
    const { res: pollRes, promise: pollPromise } = createMockRes();
    handlePollGamepadEvents(pollReq, pollRes, () => {});
    const pollResult = await pollPromise;

    expect(pollResult.status).toBe(200);
    expect(pollResult.body.events.length).toBeGreaterThanOrEqual(1);
    const lastEvent = pollResult.body.events[pollResult.body.events.length - 1];
    expect(lastEvent.action).toBe("right");
    expect(lastEvent.sender).toBe("Mom (Phone)");
  });

  it("rejects invalid gamepad actions with 400", async () => {
    const req = createMockReq({
      method: "POST",
      params: { roomSlug: "room-err" },
      body: { action: "invalid_dance_move" },
    });
    const { res, promise } = createMockRes();
    handleSendGamepadAction(req, res, () => {});
    const result = await promise;

    expect(result.status).toBe(400);
    expect(result.body.error).toContain("Invalid action");
  });

  it("posts a parent cheer stamp and retrieves it", async () => {
    const roomSlug = "test-cheer-room-2";

    const postReq = createMockReq({
      method: "POST",
      params: { roomSlug },
      body: {
        emoji: "🦁",
        label: "Brave Coder!",
        message: "You solved that tricky loop so well!",
        senderName: "Dad",
      },
    });
    const { res: postRes, promise: postPromise } = createMockRes();
    handlePostParentCheer(postReq, postRes, () => {});
    const postResult = await postPromise;

    expect(postResult.status).toBe(200);
    expect(postResult.body.success).toBe(true);
    expect(postResult.body.cheer.emoji).toBe("🦁");
    expect(postResult.body.cheer.label).toBe("Brave Coder!");

    // Retrieve cheers
    const getReq = createMockReq({
      method: "GET",
      params: { roomSlug },
    });
    const { res: getRes, promise: getPromise } = createMockRes();
    handleGetParentCheer(getReq, getRes, () => {});
    const getResult = await getPromise;

    expect(getResult.status).toBe(200);
    expect(getResult.body.cheers.length).toBe(1);
    expect(getResult.body.cheers[0].senderName).toBe("Dad");
  });
});
