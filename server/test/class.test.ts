import { describe, expect, it, beforeEach } from "vitest";
import {
  handleAnnounceClass,
  handleCreateClass,
  handleGetClassDashboard,
  handleGetClassInfo,
  handleGetClassRoster,
  handleJoinClass,
  handleResetMemberPasscode,
  handleSetClassGoal,
  handleUpdateClass,
  classPlazaSlug,
} from "../routes/class";
import { handleRoomAuth, handleRoomProgress } from "../routes/room";
import { FileStorageAdapter } from "../storage/fileAdapter";
import { getStorage, setStorage } from "../storage";
import { createMockReq, createMockRes } from "./mockHttp";

async function createRoom(passcode: [string, string, string], avatar = "tiger") {
  const req = createMockReq({
    method: "POST",
    body: { mode: "create", passcode, selectedAvatar: avatar },
  });
  const { res, promise } = createMockRes();
  handleRoomAuth(req, res, () => {});
  return promise;
}

async function createClass(name = "Grade 5 · Term 1") {
  const req = createMockReq({ method: "POST", body: { name } });
  const { res, promise } = createMockRes();
  await handleCreateClass(req, res, () => {});
  return promise;
}

describe("Classroom Mode API (/api/class)", () => {
  beforeEach(() => {
    const storage = new FileStorageAdapter();
    storage.clear();
    setStorage(storage);
  });

  it("creates a class with a friendly code, teacher key, and join path", async () => {
    const result = await createClass();

    expect(result.status).toBe(201);
    expect(result.body.code).toMatch(/^[a-z]+-\d{2}$/);
    expect(result.body.teacherKey).toMatch(/^[a-f0-9]{24}$/);
    expect(result.body.joinPath).toBe(`/join/${result.body.code}`);
  });

  it("rejects class creation without a name", async () => {
    const req = createMockReq({ method: "POST", body: {} });
    const { res, promise } = createMockRes();
    await handleCreateClass(req, res, () => {});
    const result = await promise;
    expect(result.status).toBe(400);
  });

  it("exposes public class info (name + member count, no secrets)", async () => {
    const created = await createClass("Mwalimu Amina's Class");

    const req = createMockReq({ params: { code: created.body.code } });
    const { res, promise } = createMockRes();
    await handleGetClassInfo(req, res, () => {});
    const info = await promise;

    expect(info.status).toBe(200);
    expect(info.body.name).toBe("Mwalimu Amina's Class");
    expect(info.body.memberCount).toBe(0);
    expect(info.body.aiHints).toBe(true);
    expect(info.body.teacherKeyHash).toBeUndefined();
    expect(info.body.memberRoomIds).toBeUndefined();
  });

  it("lets a kid join the class with a valid room token", async () => {
    const created = await createClass();
    const room = await createRoom(["rocket", "tiger", "pizza"]);

    const req = createMockReq({
      method: "POST",
      params: { code: created.body.code },
      body: { token: room.body.token },
    });
    const { res, promise } = createMockRes();
    await handleJoinClass(req, res, () => {});
    const result = await promise;

    expect(result.status).toBe(200);
    expect(result.body.success).toBe(true);
    expect(result.body.plazaSlug).toBe(classPlazaSlug(created.body.code));
  });

  it("joining twice keeps one roster seat (idempotent)", async () => {
    const created = await createClass();
    const room = await createRoom(["panda", "koala", "cookie"]);

    for (let i = 0; i < 2; i++) {
      const req = createMockReq({
        method: "POST",
        params: { code: created.body.code },
        body: { token: room.body.token },
      });
      const { res, promise } = createMockRes();
      await handleJoinClass(req, res, () => {});
      await promise;
    }

    const infoReq = createMockReq({ params: { code: created.body.code } });
    const { res: infoRes, promise: infoPromise } = createMockRes();
    await handleGetClassInfo(infoReq, infoRes, () => {});
    const info = await infoPromise;
    expect(info.body.memberCount).toBe(1);
  });

  it("rejects join with an unknown room token", async () => {
    const created = await createClass();
    const req = createMockReq({
      method: "POST",
      params: { code: created.body.code },
      body: { token: "deadbeef".repeat(8) },
    });
    const { res, promise } = createMockRes();
    await handleJoinClass(req, res, () => {});
    const result = await promise;
    expect(result.status).toBe(401);
  });

  it("blocks the dashboard without the teacher key, unlocks with it", async () => {
    const created = await createClass();
    const room = await createRoom(["lion", "sun", "drum"]);

    const joinReq = createMockReq({
      method: "POST",
      params: { code: created.body.code },
      body: { token: room.body.token },
    });
    const { res: joinRes, promise: joinPromise } = createMockRes();
    await handleJoinClass(joinReq, joinRes, () => {});
    await joinPromise;

    // No key → 401
    const noKeyReq = createMockReq({ params: { code: created.body.code } });
    const { res: noKeyRes, promise: noKeyPromise } = createMockRes();
    await handleGetClassDashboard(noKeyReq, noKeyRes, () => {});
    expect((await noKeyPromise).status).toBe(401);

    // Wrong key → 401
    const badReq = createMockReq({
      params: { code: created.body.code },
      headers: { "x-teacher-key": "wrong-key" },
    });
    const { res: badRes, promise: badPromise } = createMockRes();
    await handleGetClassDashboard(badReq, badRes, () => {});
    expect((await badPromise).status).toBe(401);

    // Correct key → 200 + roster
    const okReq = createMockReq({
      params: { code: created.body.code },
      headers: { "x-teacher-key": created.body.teacherKey },
    });
    const { res: okRes, promise: okPromise } = createMockRes();
    await handleGetClassDashboard(okReq, okRes, () => {});
    const dash = await okPromise;

    expect(dash.status).toBe(200);
    expect(dash.body.members).toHaveLength(1);
    expect(dash.body.members[0].roomSlug).toBe(room.body.roomSlug);
    expect(dash.body.members[0].displayName).toMatch(/^[A-Z]/);
    expect(dash.body.plazaSlug).toBe(classPlazaSlug(created.body.code));
  });

  it("kid progress reports flow into the teacher dashboard", async () => {
    const created = await createClass();
    const room = await createRoom(["star", "moon", "comet"]);

    const joinReq = createMockReq({
      method: "POST",
      params: { code: created.body.code },
      body: { token: room.body.token },
    });
    const { res: joinRes, promise: joinPromise } = createMockRes();
    await handleJoinClass(joinReq, joinRes, () => {});
    await joinPromise;

    // Kid completes a mission and earns stars
    const progressReq = createMockReq({
      method: "POST",
      headers: { "x-room-token": room.body.token },
      body: { completedMission: "msimbo-1", starsDelta: 5 },
    });
    const { res: progressRes, promise: progressPromise } = createMockRes();
    await handleRoomProgress(progressReq, progressRes, () => {});
    const progress = await progressPromise;

    expect(progress.status).toBe(200);
    expect(progress.body.stars).toBe(5);
    expect(progress.body.completedMissions).toContain("msimbo-1");

    // Duplicate mission reports don't double-count
    const dupReq = createMockReq({
      method: "POST",
      headers: { "x-room-token": room.body.token },
      body: { completedMission: "msimbo-1", starsDelta: 5 },
    });
    const { res: dupRes, promise: dupPromise } = createMockRes();
    await handleRoomProgress(dupReq, dupRes, () => {});
    const dup = await dupPromise;
    expect(dup.body.stars).toBe(10); // stars accumulate
    expect(dup.body.completedMissions).toHaveLength(1); // missions dedupe

    const dashReq = createMockReq({
      params: { code: created.body.code },
      headers: { "x-teacher-key": created.body.teacherKey },
    });
    const { res: dashRes, promise: dashPromise } = createMockRes();
    await handleGetClassDashboard(dashReq, dashRes, () => {});
    const dash = await dashPromise;

    expect(dash.body.members[0].stars).toBe(10);
    expect(dash.body.members[0].missionsCompleted).toBe(1);
  });

  it("teacher can toggle AI hints for the class", async () => {
    const created = await createClass();

    const patchReq = createMockReq({
      method: "PATCH",
      params: { code: created.body.code },
      headers: { "x-teacher-key": created.body.teacherKey },
      body: { aiHints: false },
    });
    const { res: patchRes, promise: patchPromise } = createMockRes();
    await handleUpdateClass(patchReq, patchRes, () => {});
    expect((await patchPromise).status).toBe(200);

    const infoReq = createMockReq({ params: { code: created.body.code } });
    const { res: infoRes, promise: infoPromise } = createMockRes();
    await handleGetClassInfo(infoReq, infoRes, () => {});
    const info = await infoPromise;
    expect(info.body.aiHints).toBe(false);
  });

  it("saved kid projects appear in the teacher gallery with share links", async () => {
    const created = await createClass();
    const room = await createRoom(["owl", "book", "pencil"]);

    const joinReq = createMockReq({
      method: "POST",
      params: { code: created.body.code },
      body: { token: room.body.token },
    });
    const { res: joinRes, promise: joinPromise } = createMockRes();
    await handleJoinClass(joinReq, joinRes, () => {});
    await joinPromise;

    // Kid saves a project
    await getStorage().saveProject({
      id: "msimbo-1",
      roomId: room.body.token,
      title: "Mission 1: Karibu Arusha",
      workspaceXml: "<xml/>",
      revision: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const dashReq = createMockReq({
      params: { code: created.body.code },
      headers: { "x-teacher-key": created.body.teacherKey },
    });
    const { res: dashRes, promise: dashPromise } = createMockRes();
    await handleGetClassDashboard(dashReq, dashRes, () => {});
    const dash = await dashPromise;

    expect(dash.status).toBe(200);
    expect(dash.body.gallery).toHaveLength(1);
    expect(dash.body.gallery[0].title).toBe("Mission 1: Karibu Arusha");
    expect(dash.body.gallery[0].shareUrl).toMatch(/^\/share\/[a-f0-9]{12}$/);
  });

  it("roster endpoint serves classmates to members, rejects non-members", async () => {
    const created = await createClass("Coding Club");
    const kid = await createRoom(["rocket", "tiger", "pizza"]);
    const outsider = await createRoom(["moon", "star", "cake"]);

    // Kid joins the class
    const joinReq = createMockReq({
      method: "POST",
      params: { code: created.body.code },
      body: { token: kid.body.token },
    });
    const { res: joinRes, promise: joinPromise } = createMockRes();
    await handleJoinClass(joinReq, joinRes, () => {});
    await joinPromise;

    // Member can read the roster
    const req = createMockReq({
      params: { code: created.body.code },
      headers: { "x-room-token": kid.body.token },
    });
    const { res, promise } = createMockRes();
    await handleGetClassRoster(req, res, () => {});
    const result = await promise;

    expect(result.status).toBe(200);
    expect(result.body.className).toBe("Coding Club");
    expect(result.body.members).toHaveLength(1);
    expect(result.body.members[0].displayName).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+ \d+$/);
    expect(result.body.members[0].stars).toBe(0);

    // Kid saves a project → it appears in the kid-facing gallery
    await getStorage().saveProject({
      id: "msimbo-1",
      roomId: kid.body.token,
      title: "Mission 1: Karibu Arusha",
      workspaceXml: "<xml/>",
      revision: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    const { res: res2, promise: promise2 } = createMockRes();
    await handleGetClassRoster(req, res2, () => {});
    const withGallery = await promise2;
    expect(withGallery.body.gallery).toHaveLength(1);
    expect(withGallery.body.gallery[0].title).toBe("Mission 1: Karibu Arusha");
    expect(withGallery.body.gallery[0].shareUrl).toMatch(/^\/share\//);
    expect(withGallery.body.gallery[0].displayName).toBe(withGallery.body.members[0].displayName);

    // Non-member room is rejected
    const badReq = createMockReq({
      params: { code: created.body.code },
      headers: { "x-room-token": outsider.body.token },
    });
    const { res: badRes, promise: badPromise } = createMockRes();
    await handleGetClassRoster(badReq, badRes, () => {});
    expect((await badPromise).status).toBe(401);

    // No token at all is rejected
    const anonReq = createMockReq({ params: { code: created.body.code } });
    const { res: anonRes, promise: anonPromise } = createMockRes();
    await handleGetClassRoster(anonReq, anonRes, () => {});
    expect((await anonPromise).status).toBe(401);
  });

  it("teacher announcement reaches members' roster and clears", async () => {
    const created = await createClass("Coding Club");
    const kid = await createRoom(["rocket", "tiger", "pizza"]);

    const joinReq = createMockReq({
      method: "POST",
      params: { code: created.body.code },
      body: { token: kid.body.token },
    });
    const { res: joinRes, promise: joinPromise } = createMockRes();
    await handleJoinClass(joinReq, joinRes, () => {});
    await joinPromise;

    const getRoster = async () => {
      const req = createMockReq({
        params: { code: created.body.code },
        headers: { "x-room-token": kid.body.token },
      });
      const { res, promise } = createMockRes();
      await handleGetClassRoster(req, res, () => {});
      return promise;
    };

    const postAnnounce = async (key: string, text: string) => {
      const req = createMockReq({
        method: "POST",
        params: { code: created.body.code },
        headers: { "x-teacher-key": key },
        body: { text },
      });
      const { res, promise } = createMockRes();
      await handleAnnounceClass(req, res, () => {});
      return promise;
    };

    // No announcement initially
    expect((await getRoster()).body.announce).toBeUndefined();

    // Wrong key cannot post
    expect((await postAnnounce("wrong-key", "mission 5")).status).toBe(401);

    // Teacher posts → member's roster carries it
    const posted = await postAnnounce(created.body.teacherKey, "everyone open mission 5");
    expect(posted.status).toBe(200);
    expect(posted.body.success).toBe(true);
    expect(posted.body.announce.text).toBe("everyone open mission 5");

    const roster = await getRoster();
    expect(roster.body.announce?.text).toBe("everyone open mission 5");
    expect(roster.body.announce?.at).toBeDefined();

    // Empty text clears it
    const cleared = await postAnnounce(created.body.teacherKey, "");
    expect(cleared.status).toBe(200);
    expect(cleared.body.announce).toBeUndefined();
    expect((await getRoster()).body.announce).toBeUndefined();
  });

  it("teacher can reset a member's passcode; old one dies, new one keeps the room", async () => {
    const created = await createClass();
    const kid = await createRoom(["rocket", "tiger", "pizza"]);

    const joinReq = createMockReq({
      method: "POST",
      params: { code: created.body.code },
      body: { token: kid.body.token },
    });
    const { res: joinRes, promise: joinPromise } = createMockRes();
    await handleJoinClass(joinReq, joinRes, () => {});
    await joinPromise;

    // Teacher resets the kid's passcode
    const resetReq = createMockReq({
      method: "POST",
      params: { code: created.body.code, slug: kid.body.roomSlug },
      headers: { "x-teacher-key": created.body.teacherKey },
    });
    const { res: resetRes, promise: resetPromise } = createMockRes();
    await handleResetMemberPasscode(resetReq, resetRes, () => {});
    const reset = await resetPromise;

    expect(reset.status).toBe(200);
    expect(reset.body.passcode).toHaveLength(3);
    expect(reset.body.roomSlug).toBe(kid.body.roomSlug);

    // Old passcode no longer logs in
    const oldReq = createMockReq({
      method: "POST",
      body: { mode: "login", passcode: ["rocket", "tiger", "pizza"] },
    });
    const { res: oldRes, promise: oldPromise } = createMockRes();
    handleRoomAuth(oldReq, oldRes, () => {});
    expect((await oldPromise).status).toBe(404);

    // New passcode logs into the SAME room (same token, same slug)
    const newReq = createMockReq({
      method: "POST",
      body: { mode: "login", passcode: reset.body.passcode },
    });
    const { res: newRes, promise: newPromise } = createMockRes();
    handleRoomAuth(newReq, newRes, () => {});
    const newLogin = await newPromise;

    expect(newLogin.status).toBe(200);
    expect(newLogin.body.token).toBe(kid.body.token);
    expect(newLogin.body.roomSlug).toBe(kid.body.roomSlug);
  });

  it("class goal tracks live member progress and clears", async () => {
    const created = await createClass("Coding Club");
    const kid = await createRoom(["rocket", "tiger", "pizza"]);

    const joinReq = createMockReq({
      method: "POST",
      params: { code: created.body.code },
      body: { token: kid.body.token },
    });
    const { res: joinRes, promise: joinPromise } = createMockRes();
    await handleJoinClass(joinReq, joinRes, () => {});
    await joinPromise;

    const getRoster = async () => {
      const req = createMockReq({
        params: { code: created.body.code },
        headers: { "x-room-token": kid.body.token },
      });
      const { res, promise } = createMockRes();
      await handleGetClassRoster(req, res, () => {});
      return promise;
    };
    const postGoal = async (key: string, missionId: string) => {
      const req = createMockReq({
        method: "POST",
        params: { code: created.body.code },
        headers: { "x-teacher-key": key },
        body: { missionId },
      });
      const { res, promise } = createMockRes();
      await handleSetClassGoal(req, res, () => {});
      return promise;
    };

    // Wrong key rejected; unknown mission rejected
    expect((await postGoal("wrong-key", "msimbo-5")).status).toBe(401);
    expect((await postGoal(created.body.teacherKey, "msimbo-99")).status).toBe(400);

    // Teacher sets a goal → roster carries 0/1 progress
    const posted = await postGoal(created.body.teacherKey, "msimbo-5");
    expect(posted.status).toBe(200);
    expect(posted.body.goal.missionId).toBe("msimbo-5");
    expect(posted.body.goal.title).toBe("Giraffe count");
    expect(posted.body.goal.done).toBe(0);
    expect(posted.body.goal.total).toBe(1);

    let roster = await getRoster();
    expect(roster.body.goal?.done).toBe(0);

    // Kid finishes mission 5 → progress ticks to 1/1
    const progReq = createMockReq({
      method: "POST",
      headers: { "x-room-token": kid.body.token },
      body: { completedMission: "msimbo-5", starsDelta: 5 },
    });
    const { res: progRes, promise: progPromise } = createMockRes();
    await handleRoomProgress(progReq, progRes, () => {});
    await progPromise;

    roster = await getRoster();
    expect(roster.body.goal?.done).toBe(1);
    expect(roster.body.goal?.total).toBe(1);

    // Clearing removes it
    const cleared = await postGoal(created.body.teacherKey, "");
    expect(cleared.status).toBe(200);
    expect(cleared.body.goal).toBeUndefined();
    expect((await getRoster()).body.goal).toBeUndefined();
  });
});
