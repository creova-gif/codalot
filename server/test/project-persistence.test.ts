import { describe, expect, it, beforeEach } from "vitest";
import {
  handleGetProject,
  handleGetSharedProject,
  handleRoomAuth,
  handleSaveProject,
  handleShareProject,
} from "../routes/room";
import { FileStorageAdapter } from "../storage/fileAdapter";
import { setStorage } from "../storage";
import { createMockReq, createMockRes } from "./mockHttp";

describe("Project Persistence & Sharing API", () => {
  let roomToken: string;

  beforeEach(async () => {
    const storage = new FileStorageAdapter();
    storage.clear();
    setStorage(storage);

    // Create a test room
    const authReq = createMockReq({
      method: "POST",
      body: {
        mode: "create",
        passcode: ["robot", "guitar", "sparkles"],
      },
    });
    const { res, promise } = createMockRes();
    handleRoomAuth(authReq, res, () => {});
    const authResult = await promise;
    roomToken = authResult.body.token;
  });

  it("saves a project and increments revision counter", async () => {
    const saveReq = createMockReq({
      method: "PUT",
      params: { id: "my-game" },
      headers: { authorization: `Bearer ${roomToken}` },
      body: {
        project: {
          id: "my-game",
          title: "Catch the Star",
          workspaceXml: "<xml><block type='ms_say'></block></xml>",
          revision: 0,
          updatedAt: new Date().toISOString(),
        },
      },
    });

    const { res: saveRes, promise: savePromise } = createMockRes();
    handleSaveProject(saveReq, saveRes, () => {});
    const saveResult = await savePromise;

    expect(saveResult.status).toBe(200);
    expect(saveResult.body.success).toBe(true);
    expect(saveResult.body.revision).toBe(1);

    // Retrieve saved project
    const getReq = createMockReq({
      method: "GET",
      params: { id: "my-game" },
      headers: { authorization: `Bearer ${roomToken}` },
    });
    const { res: getRes, promise: getPromise } = createMockRes();
    handleGetProject(getReq, getRes, () => {});
    const getResult = await getPromise;

    expect(getResult.status).toBe(200);
    expect(getResult.body.title).toBe("Catch the Star");
    expect(getResult.body.workspaceXml).toContain("ms_say");
    expect(getResult.body.revision).toBe(1);
  });

  it("detects optimistic concurrency conflicts when expected revision is stale", async () => {
    // 1. Initial save (Revision 1)
    const save1Req = createMockReq({
      method: "PUT",
      params: { id: "story-1" },
      headers: { authorization: `Bearer ${roomToken}` },
      body: {
        project: {
          id: "story-1",
          title: "Version 1",
          workspaceXml: "<xml></xml>",
          revision: 0,
          updatedAt: new Date().toISOString(),
        },
      },
    });
    const { res: save1Res, promise: save1Promise } = createMockRes();
    handleSaveProject(save1Req, save1Res, () => {});
    await save1Promise;

    // 2. Second device updates (Revision 2)
    const save2Req = createMockReq({
      method: "PUT",
      params: { id: "story-1" },
      headers: { authorization: `Bearer ${roomToken}` },
      body: {
        project: {
          id: "story-1",
          title: "Version 2 from iPad",
          workspaceXml: "<xml>updated</xml>",
          revision: 1,
          updatedAt: new Date().toISOString(),
        },
      },
    });
    const { res: save2Res, promise: save2Promise } = createMockRes();
    handleSaveProject(save2Req, save2Res, () => {});
    await save2Promise;

    // 3. First device attempts to save with stale Revision 1
    const staleReq = createMockReq({
      method: "PUT",
      params: { id: "story-1" },
      headers: { authorization: `Bearer ${roomToken}` },
      body: {
        project: {
          id: "story-1",
          title: "Stale update from Laptop",
          workspaceXml: "<xml>stale</xml>",
          revision: 1, // Stale! Server is already at 2
          updatedAt: new Date().toISOString(),
        },
      },
    });
    const { res: staleRes, promise: stalePromise } = createMockRes();
    handleSaveProject(staleReq, staleRes, () => {});
    const conflictResult = await stalePromise;

    expect(conflictResult.status).toBe(409);
    expect(conflictResult.body.conflict).toBe(true);
    expect(conflictResult.body.serverProject.title).toBe("Version 2 from iPad");
    expect(conflictResult.body.serverProject.revision).toBe(2);
  });

  it("generates read-only share token and allows public viewing without credentials", async () => {
    // 1. Save project
    const saveReq = createMockReq({
      method: "PUT",
      params: { id: "shared-adventure" },
      headers: { authorization: `Bearer ${roomToken}` },
      body: {
        project: {
          id: "shared-adventure",
          title: "My Sunflower Maze",
          workspaceXml: "<xml><block type='sunflower'></block></xml>",
          revision: 0,
          updatedAt: new Date().toISOString(),
        },
      },
    });
    const { res: saveRes, promise: savePromise } = createMockRes();
    handleSaveProject(saveReq, saveRes, () => {});
    await savePromise;

    // 2. Request share link
    const shareReq = createMockReq({
      method: "POST",
      params: { id: "shared-adventure" },
      headers: { authorization: `Bearer ${roomToken}` },
    });
    const { res: shareRes, promise: sharePromise } = createMockRes();
    handleShareProject(shareReq, shareRes, () => {});
    const shareResult = await sharePromise;

    expect(shareResult.status).toBe(200);
    expect(shareResult.body.shareToken).toBeDefined();
    expect(shareResult.body.shareUrl).toContain("/share/");

    // 3. Public GET without any Authorization header
    const publicReq = createMockReq({
      method: "GET",
      params: { token: shareResult.body.shareToken },
    });
    const { res: publicRes, promise: publicPromise } = createMockRes();
    handleGetSharedProject(publicReq, publicRes, () => {});
    const publicResult = await publicPromise;

    expect(publicResult.status).toBe(200);
    expect(publicResult.body.title).toBe("My Sunflower Maze");
    expect(publicResult.body.readonly).toBe(true);
    expect(publicResult.body.workspaceXml).toContain("sunflower");
  });
});
