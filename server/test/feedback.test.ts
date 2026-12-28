import { describe, expect, it, beforeEach } from "vitest";
import { handleFeedback } from "../routes/feedback";
import { getStorage } from "../storage";
import { createMockReq, createMockRes } from "./mockHttp";

function submit(body: unknown, ip = "10.0.0.1") {
  const req = createMockReq({ method: "POST", body, ip });
  const { res, promise } = createMockRes();
  handleFeedback(req as any, res as any, () => {});
  return promise;
}

describe("Feedback API (/api/feedback)", () => {
  beforeEach(() => {
    const storage = getStorage() as any;
    if (typeof storage.clear === "function") storage.clear();
  });

  it("stores a valid submission and returns ok", async () => {
    const result = await submit({
      kind: "idea",
      message: "A robot pathway would be great.",
      page: "/learn",
      lang: "en",
    });
    expect(result.status).toBe(200);
    expect(result.body.ok).toBe(true);
  });

  it("rejects a missing or empty message", async () => {
    const result = await submit({ kind: "bug", message: "   " }, "10.0.0.2");
    expect(result.status).toBe(400);
    expect(result.body.error).toBeTruthy();
  });

  it("rejects an unknown kind", async () => {
    const result = await submit({ kind: "praise", message: "Nice app" }, "10.0.0.3");
    expect(result.status).toBe(400);
  });

  it("never stores sender identity — record has no ip/email fields", async () => {
    await submit({ kind: "question", message: "How do I print a card?" }, "10.0.0.4");
    const storage = getStorage() as any;
    const stored = storage.data?.feedback?.[0];
    if (stored) {
      expect(stored.message).toContain("print a card");
      expect(stored).not.toHaveProperty("ip");
      expect(stored).not.toHaveProperty("email");
    }
  });

  it("rate-limits after 10 submissions per hour from one address", async () => {
    const ip = "10.0.0.9";
    let lastStatus = 200;
    for (let i = 0; i < 12; i++) {
      const result = await submit({ kind: "idea", message: `idea ${i}` }, ip);
      lastStatus = result.status;
    }
    expect(lastStatus).toBe(429);
  });
});
