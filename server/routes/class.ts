import crypto from "crypto";
import { RequestHandler } from "express";
import {
  ClassAnnounceResponse,
  ClassCreateResponse,
  ClassDashboardResponse,
  ClassGalleryItem,
  ClassGoalResponse,
  ClassGoalView,
  ClassInfoResponse,
  ClassJoinRequest,
  ClassJoinResponse,
  ClassMemberView,
  ClassPasscodeResetResponse,
  ClassRosterMember,
  ClassRosterResponse,
  ClassSettingsRequest,
} from "@shared/api";
import { PASSCODE_ICONS } from "../../shared/lib/icons";
import { MISSION_INDEX } from "../../shared/missionIndex";
import { getStorage } from "../storage";
import { computePasscodeHash, extractRoomToken, getActivePeersForRoom } from "./room";

// Friendly, whiteboard-safe class code words (East African flavor)
const CLASS_CODE_WORDS = [
  "baobab", "safari", "simba", "twiga", "tembo", "duma",
  "nyota", "kilima", "mto", "jua", "kifaru", "chui",
];

export function classPlazaSlug(code: string): string {
  return `class-${code.toLowerCase()}`;
}

/** Build gallery items for the class' rooms, newest first. */
async function buildClassGallery(
  rooms: { id: string; slug: string; avatar: string }[],
  limit: number
): Promise<ClassGalleryItem[]> {
  const storage = getStorage();
  const gallery: ClassGalleryItem[] = [];
  for (const room of rooms) {
    const projects = await storage.listProjects(room.id);
    const shares = await storage.getSharesForRoom(room.id);
    for (const project of projects) {
      let shareToken = shares[project.id];
      if (!shareToken) {
        shareToken = await storage.createShareToken(room.id, project.id);
      }
      gallery.push({
        projectId: project.id,
        roomSlug: room.slug,
        avatar: room.avatar,
        displayName: displayNameFromSlug(room.slug),
        title: project.title,
        updatedAt: project.updatedAt,
        shareUrl: `/share/${shareToken}`,
      });
    }
  }
  gallery.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return gallery.slice(0, limit);
}

/** Live progress on the class goal, computed from members' real mission ids. */
function goalView(cls: { goal?: { missionId: string; at: string } | null }, rooms: { completedMissions: string[] }[]): ClassGoalView | undefined {
  if (!cls.goal?.missionId) return undefined;
  const n = Number(cls.goal.missionId.replace("msimbo-", ""));
  const meta = MISSION_INDEX[n];
  if (!meta) return undefined;
  return {
    missionId: cls.goal.missionId,
    title: meta.title,
    at: cls.goal.at,
    done: rooms.filter((r) => r.completedMissions.includes(cls.goal!.missionId)).length,
    total: rooms.length,
  };
}

function hashTeacherKey(key: string): string {
  return crypto.createHash("sha256").update(`teacher:${key}`).digest("hex");
}

function extractTeacherKey(req: any): string | null {
  const header = req.headers["x-teacher-key"];
  if (typeof header === "string" && header.trim()) return header.trim();
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) return authHeader.substring(7);
  if (typeof req.query?.teacherKey === "string") return req.query.teacherKey;
  return null;
}

function checkTeacherKey(req: any, teacherKeyHash: string): boolean {
  const key = extractTeacherKey(req);
  return Boolean(key) && hashTeacherKey(key!) === teacherKeyHash;
}

function displayNameFromSlug(slug: string): string {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/**
 * POST /api/class
 * Teacher creates a class. Returns the join code + one-time teacher key.
 */
export const handleCreateClass: RequestHandler = async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim().slice(0, 60) : "";
  if (!name) {
    res.status(400).json({ error: "Class name is required." });
    return;
  }

  const storage = getStorage();
  const word = CLASS_CODE_WORDS[Math.floor(Math.random() * CLASS_CODE_WORDS.length)];

  let code = "";
  for (let i = 0; i < 10; i++) {
    const candidate = `${word}-${Math.floor(10 + Math.random() * 90)}`;
    if (!(await storage.findClassByCode(candidate))) {
      code = candidate;
      break;
    }
  }
  if (!code) {
    code = `${word}-${crypto.randomBytes(2).toString("hex")}`;
  }

  const teacherKey = crypto.randomBytes(12).toString("hex");

  await storage.createClass({
    code,
    name,
    teacherKeyHash: hashTeacherKey(teacherKey),
    aiHints: true,
    memberRoomIds: [],
    createdAt: new Date().toISOString(),
  });

  const response: ClassCreateResponse = {
    code,
    teacherKey,
    joinPath: `/join/${code}`,
  };
  res.status(201).json(response);
};

/**
 * GET /api/class/:code
 * Public minimal info for the kid join screen (name + count only).
 */
export const handleGetClassInfo: RequestHandler = async (req, res) => {
  const code = (Array.isArray(req.params.code) ? req.params.code[0] : req.params.code).toLowerCase();
  const storage = getStorage();
  const cls = await storage.findClassByCode(code);
  if (!cls) {
    res.status(404).json({ error: "No class found with that code. Check the board again!" });
    return;
  }

  const response: ClassInfoResponse = {
    code: cls.code,
    name: cls.name,
    memberCount: cls.memberRoomIds.length,
    aiHints: cls.aiHints,
  };
  res.json(response);
};

/**
 * POST /api/class/:code/join
 * Kid joins the class with their room session token.
 */
export const handleJoinClass: RequestHandler = async (req, res) => {
  const code = (Array.isArray(req.params.code) ? req.params.code[0] : req.params.code).toLowerCase();
  const body: ClassJoinRequest = req.body;
  if (!body || typeof body.token !== "string" || !body.token.trim()) {
    res.status(400).json({ error: "Room session token is required to join." });
    return;
  }

  const storage = getStorage();
  const [cls, room] = await Promise.all([
    storage.findClassByCode(code),
    storage.findRoomByHash(body.token.trim()),
  ]);

  if (!cls) {
    res.status(404).json({ error: "No class found with that code. Check the board again!" });
    return;
  }
  if (!room) {
    res.status(401).json({ error: "Create your explorer room first, then join the class." });
    return;
  }

  if (!cls.memberRoomIds.includes(room.id)) {
    cls.memberRoomIds.push(room.id);
    await storage.updateClass(cls);
  }

  const response: ClassJoinResponse = {
    success: true,
    className: cls.name,
    plazaSlug: classPlazaSlug(cls.code),
  };
  res.json(response);
};

/**
 * GET /api/class/:code/dashboard
 * Teacher-only: roster + live progress + project gallery.
 */
export const handleGetClassDashboard: RequestHandler = async (req, res) => {
  const code = (Array.isArray(req.params.code) ? req.params.code[0] : req.params.code).toLowerCase();
  const storage = getStorage();
  const cls = await storage.findClassByCode(code);
  if (!cls) {
    res.status(404).json({ error: "No class found with that code." });
    return;
  }
  if (!checkTeacherKey(req, cls.teacherKeyHash)) {
    res.status(401).json({ error: "Teacher key required to view this class." });
    return;
  }

  const rooms = await storage.listClassRooms(code);
  const onlineIds = new Set(
    (await getActivePeersForRoom(classPlazaSlug(code))).map((p) => p.id)
  );

  const members: ClassMemberView[] = [];
  const gallery: ClassGalleryItem[] = [];

  for (const room of rooms) {
    const projects = await storage.listProjects(room.id);
    const shares = await storage.getSharesForRoom(room.id);
    const lastProject = projects.reduce<typeof projects[number] | null>(
      (latest, p) => (!latest || p.updatedAt > latest.updatedAt ? p : latest),
      null
    );

    members.push({
      roomSlug: room.slug,
      avatar: room.avatar,
      displayName: displayNameFromSlug(room.slug),
      stars: room.stars,
      missionsCompleted: room.completedMissions.length,
      msimboDone: room.completedMissions.filter((id) => id.startsWith("msimbo-")).length,
      projectCount: projects.length,
      lastActive: lastProject?.updatedAt || room.updatedAt,
      online: onlineIds.has(room.id) || onlineIds.has(room.slug),
    });

    for (const project of projects) {
      let shareToken = shares[project.id];
      if (!shareToken) {
        shareToken = await storage.createShareToken(room.id, project.id);
      }
      gallery.push({
        projectId: project.id,
        roomSlug: room.slug,
        avatar: room.avatar,
        displayName: displayNameFromSlug(room.slug),
        title: project.title,
        updatedAt: project.updatedAt,
        shareUrl: `/share/${shareToken}`,
      });
    }
  }

  members.sort((a, b) => b.stars - a.stars || a.roomSlug.localeCompare(b.roomSlug));
  gallery.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const response: ClassDashboardResponse = {
    code: cls.code,
    name: cls.name,
    plazaSlug: classPlazaSlug(code),
    aiHints: cls.aiHints,
    joinPath: `/join/${cls.code}`,
    members,
    gallery: gallery.slice(0, 48),
  };
  if (cls.announce && cls.announce.text) {
    response.announce = { text: cls.announce.text, at: cls.announce.at };
  }
  const goal = goalView(cls, rooms);
  if (goal) response.goal = goal;
  res.json(response);
};

/**
 * PATCH /api/class/:code
 * Teacher-only: update class settings (currently: AI hints on/off).
 */
export const handleUpdateClass: RequestHandler = async (req, res) => {
  const code = (Array.isArray(req.params.code) ? req.params.code[0] : req.params.code).toLowerCase();
  const storage = getStorage();
  const cls = await storage.findClassByCode(code);
  if (!cls) {
    res.status(404).json({ error: "No class found with that code." });
    return;
  }
  if (!checkTeacherKey(req, cls.teacherKeyHash)) {
    res.status(401).json({ error: "Teacher key required to update this class." });
    return;
  }

  const body: ClassSettingsRequest = req.body;
  if (typeof body?.aiHints === "boolean") {
    cls.aiHints = body.aiHints;
    await storage.updateClass(cls);
  }

  res.json({ success: true, aiHints: cls.aiHints });
};

/**
 * GET /api/class/:code/roster
 * Kid-facing: a class member (authenticated by room token) can see
 * classmates' display names + progress for the Friend Cheer board.
 */
export const handleGetClassRoster: RequestHandler = async (req, res) => {
  const code = (Array.isArray(req.params.code) ? req.params.code[0] : req.params.code).toLowerCase();
  const token = extractRoomToken(req);
  const storage = getStorage();
  const [cls, room] = await Promise.all([
    storage.findClassByCode(code),
    token ? storage.findRoomByHash(token) : Promise.resolve(null),
  ]);
  if (!cls) {
    res.status(404).json({ error: "No class found with that code." });
    return;
  }
  if (!room || !cls.memberRoomIds.includes(room.id)) {
    res.status(401).json({ error: "Join this class first to see your classmates." });
    return;
  }

  const rooms = await storage.listClassRooms(code);
  const onlineIds = new Set(
    (await getActivePeersForRoom(classPlazaSlug(code))).map((p) => p.id)
  );

  const members: ClassRosterMember[] = rooms.map((r) => ({
    roomSlug: r.slug,
    avatar: r.avatar,
    displayName: displayNameFromSlug(r.slug),
    stars: r.stars,
    missionsCompleted: r.completedMissions.length,
    online: onlineIds.has(r.id) || onlineIds.has(r.slug),
  }));
  members.sort((a, b) => b.stars - a.stars || a.roomSlug.localeCompare(b.roomSlug));

  const response: ClassRosterResponse = { className: cls.name, members };
  if (cls.announce && cls.announce.text) {
    response.announce = { text: cls.announce.text, at: cls.announce.at };
  }
  const goal = goalView(cls, rooms);
  if (goal) response.goal = goal;
  response.gallery = await buildClassGallery(rooms, 24);
  res.json(response);
};

/**
 * POST /api/class/:code/announce
 * Teacher-only: broadcast a short message to every kid in the class.
 * Kids pick it up on their next roster poll. Empty text clears it.
 */
export const handleAnnounceClass: RequestHandler = async (req, res) => {
  const code = (Array.isArray(req.params.code) ? req.params.code[0] : req.params.code).toLowerCase();
  const storage = getStorage();
  const cls = await storage.findClassByCode(code);
  if (!cls) {
    res.status(404).json({ error: "No class found with that code." });
    return;
  }
  if (!checkTeacherKey(req, cls.teacherKeyHash)) {
    res.status(401).json({ error: "Teacher key required to announce to this class." });
    return;
  }

  const text = typeof req.body?.text === "string" ? req.body.text.trim().slice(0, 240) : "";
  if (text) {
    cls.announce = { text, at: new Date().toISOString() };
  } else {
    cls.announce = null;
  }
  await storage.updateClass(cls);

  const response: ClassAnnounceResponse = { success: true };
  if (cls.announce) response.announce = cls.announce;
  res.json(response);
};

/**
 * POST /api/class/:code/goal
 * Teacher-only: set a class-wide mission target, e.g. { missionId: "msimbo-5" }.
 * Empty/missing missionId clears it. Progress is derived live from members.
 */
export const handleSetClassGoal: RequestHandler = async (req, res) => {
  const code = (Array.isArray(req.params.code) ? req.params.code[0] : req.params.code).toLowerCase();
  const storage = getStorage();
  const cls = await storage.findClassByCode(code);
  if (!cls) {
    res.status(404).json({ error: "No class found with that code." });
    return;
  }
  if (!checkTeacherKey(req, cls.teacherKeyHash)) {
    res.status(401).json({ error: "Teacher key required to set a class goal." });
    return;
  }

  const missionId = typeof req.body?.missionId === "string" ? req.body.missionId.trim() : "";
  if (missionId) {
    const n = Number(missionId.replace("msimbo-", ""));
    if (!MISSION_INDEX[n]) {
      res.status(400).json({ error: "Unknown mission id." });
      return;
    }
    cls.goal = { missionId, at: new Date().toISOString() };
  } else {
    cls.goal = null;
  }
  await storage.updateClass(cls);

  const rooms = await storage.listClassRooms(code);
  const response: ClassGoalResponse = { success: true };
  const goal = goalView(cls, rooms);
  if (goal) response.goal = goal;
  res.json(response);
};

function randomPasscode(): [string, string, string] {
  const ids = PASSCODE_ICONS.map((i) => i.id);
  const pick: string[] = [];
  while (pick.length < 3) {
    const id = ids[crypto.randomInt(ids.length)];
    if (!pick.includes(id)) pick.push(id);
  }
  return pick as [string, string, string];
}

/**
 * POST /api/class/:code/members/:slug/reset-passcode
 * Teacher-only: a kid who forgot their 3-icon pass gets a fresh one.
 * The room keeps its stable id — stars, missions and projects survive;
 * only the login hash rotates, so the old passcode stops working.
 */
export const handleResetMemberPasscode: RequestHandler = async (req, res) => {
  const code = (Array.isArray(req.params.code) ? req.params.code[0] : req.params.code).toLowerCase();
  const slug = Array.isArray(req.params.slug) ? req.params.slug[0] : req.params.slug;
  const storage = getStorage();
  const cls = await storage.findClassByCode(code);
  if (!cls) {
    res.status(404).json({ error: "No class found with that code." });
    return;
  }
  if (!checkTeacherKey(req, cls.teacherKeyHash)) {
    res.status(401).json({ error: "Teacher key required to reset passcodes." });
    return;
  }

  const room = await storage.findRoomBySlug(slug);
  if (!room || !cls.memberRoomIds.includes(room.id)) {
    res.status(404).json({ error: "That explorer is not in this class." });
    return;
  }

  const passcode = randomPasscode();
  room.passcode = passcode;
  room.loginHash = computePasscodeHash(passcode);
  await storage.updateRoom(room);

  const response: ClassPasscodeResetResponse = { passcode, roomSlug: room.slug };
  res.json(response);
};
