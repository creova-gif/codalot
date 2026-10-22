import { describe, expect, it, beforeEach } from "vitest";
import { handleRoomAuth } from "../routes/room";
import { FileStorageAdapter } from "../storage/fileAdapter";
import { setStorage } from "../storage";
import { createMockReq, createMockRes } from "./mockHttp";

describe("Room Authentication API (/api/room/auth)", () => {
  beforeEach(() => {
    const storage = new FileStorageAdapter();
    storage.clear();
    setStorage(storage);
  });

  it("creates a new room with valid 3-icon passcode", async () => {
    const req = createMockReq({
      method: "POST",
      body: {
        mode: "create",
        passcode: ["rocket", "tiger", "pizza"],
        selectedAvatar: "tiger",
      },
    });
    const { res, promise } = createMockRes();

    handleRoomAuth(req, res, () => {});
    const result = await promise;

    expect(result.status).toBe(201);
    expect(result.body.token).toBeDefined();
    expect(result.body.roomSlug).toContain("curious-rocket");
    expect(result.body.avatar).toBe("tiger");
    expect(result.body.stars).toBe(0);
    expect(result.body.isNewRoom).toBe(true);
  });

  it("logs into an existing room with the same passcode", async () => {
    // 1. Create room
    const createReq = createMockReq({
      method: "POST",
      body: {
        mode: "create",
        passcode: ["panda", "koala", "cookie"],
        selectedAvatar: "koala",
      },
    });
    const { res: createRes, promise: createPromise } = createMockRes();
    handleRoomAuth(createReq, createRes, () => {});
    await createPromise;

    // 2. Login
    const loginReq = createMockReq({
      method: "POST",
      body: {
        mode: "login",
        passcode: ["panda", "koala", "cookie"],
      },
    });
    const { res: loginRes, promise: loginPromise } = createMockRes();
    handleRoomAuth(loginReq, loginRes, () => {});
    const loginResult = await loginPromise;

    expect(loginResult.status).toBe(200);
    expect(loginResult.body.avatar).toBe("koala");
    expect(loginResult.body.isNewRoom).toBe(false);
  });

  it("returns 404 for an unknown passcode in login mode", async () => {
    const req = createMockReq({
      method: "POST",
      body: {
        mode: "login",
        passcode: ["unicorn", "star", "donut"],
      },
    });
    const { res, promise } = createMockRes();
    handleRoomAuth(req, res, () => {});
    const result = await promise;

    expect(result.status).toBe(404);
    expect(result.body.error).toContain("That code is sleeping!");
  });

  it("rejects invalid passcode payloads (< 3 icons)", async () => {
    const req = createMockReq({
      method: "POST",
      body: {
        mode: "create",
        passcode: ["rocket", "tiger"], // only 2 icons
      },
    });
    const { res, promise } = createMockRes();
    handleRoomAuth(req, res, () => {});
    const result = await promise;

    expect(result.status).toBe(400);
    expect(result.body.error).toContain("Exactly 3 icons required");
  });
});
