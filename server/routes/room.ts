import crypto from "crypto";
import { RequestHandler } from "express";
import {
  ParentFeedResponse,
  ProjectPayload,
  ProjectSaveRequest,
  ProjectSaveResponse,
  RoomAuthRequest,
  RoomAuthResponse,
  RoomProgressRequest,
  RoomProgressResponse,
  SharedProjectView,
  ShareProjectResponse,
} from "@shared/api";
import { getStorage } from "../storage";
import { RoomRecord } from "../storage/adapter";

const HASH_SALT = process.env.ROOM_HASH_SALT || "littleminds-coppa-salt-2026";

// In-memory sliding window IP rate limiter (max 5 failed attempts per min)
const failedAttemptsByIp = new Map<string, number[]>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const attempts = (failedAttemptsByIp.get(ip) || []).filter(
    (t) => now - t < windowMs
  );
  if (attempts.length >= 5) {
    return false;
  }
  return true;
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const attempts = (failedAttemptsByIp.get(ip) || []).filter(
    (t) => now - t < windowMs
  );
  attempts.push(now);
  failedAttemptsByIp.set(ip, attempts);
}

export function computePasscodeHash(passcode: [string, string, string]): string {
  const raw = passcode.map((s) => s.toLowerCase().trim()).join(":");
  return crypto
    .createHash("sha256")
    .update(`${raw}:${HASH_SALT}`)
    .digest("hex");
}

function extractRoomToken(req: any): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.substring(7);
  }
  const customHeader = req.headers["x-room-token"];
  if (typeof customHeader === "string") {
    return customHeader;
  }
  if (typeof req.query?.token === "string") {
    return req.query.token;
  }
  return null;
}

/**
 * POST /api/room/auth
 */
export const handleRoomAuth: RequestHandler = async (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  if (!checkRateLimit(ip)) {
    res.status(429).json({
      error: "Rate limit exceeded. Nova is catching her breath! Try again in a minute.",
    });
    return;
  }

  const body: RoomAuthRequest = req.body;
  if (
    !body ||
    !Array.isArray(body.passcode) ||
    body.passcode.length !== 3 ||
    body.passcode.some((item) => typeof item !== "string" || !item.trim())
  ) {
    res.status(400).json({ error: "Invalid passcode format. Exactly 3 icons required." });
    return;
  }

  const hash = computePasscodeHash(body.passcode);
  const storage = getStorage();
  const existing = await storage.findRoomByHash(hash);

  if (body.mode === "login") {
    if (!existing) {
      recordFailedAttempt(ip);
      res.status(404).json({
        error: "That code is sleeping! Check your icons or tap 'Create New Room'.",
      });
      return;
    }

    const response: RoomAuthResponse = {
      token: existing.id,
      roomSlug: existing.slug,
      avatar: existing.avatar,
      stars: existing.stars,
      completedMissions: existing.completedMissions,
      isNewRoom: false,
    };
    res.json(response);
    return;
  }

  // mode === "create"
  if (existing) {
    // If room already exists with this passcode, log into it seamlessly
    const response: RoomAuthResponse = {
      token: existing.id,
      roomSlug: existing.slug,
      avatar: existing.avatar,
      stars: existing.stars,
      completedMissions: existing.completedMissions,
      isNewRoom: false,
    };
    res.json(response);
    return;
  }

  // Create new room
  const primaryIcon = body.passcode[0].toLowerCase();
  const randomSuffix = Math.floor(10 + Math.random() * 90);
  const slug = `curious-${primaryIcon}-${randomSuffix}`;
  const avatar = body.selectedAvatar || body.passcode[0] || "tiger";

  const newRoom: RoomRecord = {
    id: hash,
    passcode: body.passcode,
    slug,
    avatar,
    stars: 0,
    completedMissions: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await storage.createRoom(newRoom);

  const response: RoomAuthResponse = {
    token: newRoom.id,
    roomSlug: newRoom.slug,
    avatar: newRoom.avatar,
    stars: newRoom.stars,
    completedMissions: newRoom.completedMissions,
    isNewRoom: true,
  };
  res.status(201).json(response);
};

/**
 * GET /api/projects/:id
 */
export const handleGetProject: RequestHandler = async (req, res) => {
  const token = extractRoomToken(req);
  if (!token) {
    res.status(401).json({ error: "Room token required." });
    return;
  }

  const projectId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const storage = getStorage();
  const room = await storage.findRoomByHash(token);
  if (!room) {
    res.status(401).json({ error: "Invalid room session." });
    return;
  }

  const project = await storage.getProject(token, projectId);
  if (!project) {
    // Return empty starter payload
    const starter: ProjectPayload = {
      id: projectId,
      title: "My Creative Idea",
      workspaceXml: "",
      revision: 0,
      updatedAt: new Date().toISOString(),
    };
    res.json(starter);
    return;
  }

  const payload: ProjectPayload = {
    id: project.id,
    title: project.title,
    workspaceXml: project.workspaceXml,
    revision: project.revision,
    updatedAt: project.updatedAt,
  };
  res.json(payload);
};

/**
 * PUT /api/projects/:id
 */
export const handleSaveProject: RequestHandler = async (req, res) => {
  const token = extractRoomToken(req);
  if (!token) {
    res.status(401).json({ error: "Room token required." });
    return;
  }

  const projectId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const body: ProjectSaveRequest = req.body;
  if (!body || !body.project) {
    res.status(400).json({ error: "Missing project payload." });
    return;
  }

  const storage = getStorage();
  const room = await storage.findRoomByHash(token);
  if (!room) {
    res.status(401).json({ error: "Invalid room session." });
    return;
  }

  const saveResult = await storage.saveProject(
    {
      id: projectId,
      roomId: token,
      title: body.project.title || "My Creative Project",
      workspaceXml: body.project.workspaceXml || "",
      revision: body.project.revision,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    body.project.revision
  );

  if (saveResult.conflict && saveResult.currentProject) {
    const conflictResponse: ProjectSaveResponse = {
      success: false,
      revision: saveResult.revision,
      conflict: true,
      serverProject: {
        id: saveResult.currentProject.id,
        title: saveResult.currentProject.title,
        workspaceXml: saveResult.currentProject.workspaceXml,
        revision: saveResult.currentProject.revision,
        updatedAt: saveResult.currentProject.updatedAt,
      },
    };
    res.status(409).json(conflictResponse);
    return;
  }

  const response: ProjectSaveResponse = {
    success: true,
    revision: saveResult.revision,
  };
  res.json(response);
};

/**
 * POST /api/projects/:id/share
 */
export const handleShareProject: RequestHandler = async (req, res) => {
  const token = extractRoomToken(req);
  if (!token) {
    res.status(401).json({ error: "Room token required." });
    return;
  }

  const projectId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const storage = getStorage();
  const room = await storage.findRoomByHash(token);
  if (!room) {
    res.status(401).json({ error: "Invalid room session." });
    return;
  }

  const project = await storage.getProject(token, projectId);
  if (!project) {
    res.status(404).json({ error: "Project must be saved before sharing." });
    return;
  }

  const shareToken = await storage.createShareToken(token, projectId);
  const response: ShareProjectResponse = {
    shareToken,
    shareUrl: `/share/${shareToken}`,
    title: project.title,
  };
  res.json(response);
};

/**
 * GET /api/share/:token
 */
export const handleGetSharedProject: RequestHandler = async (req, res) => {
  const shareToken = Array.isArray(req.params.token) ? req.params.token[0] : req.params.token;
  const storage = getStorage();
  const found = await storage.getProjectByShareToken(shareToken);

  if (!found) {
    res.status(404).json({ error: "Shared project not found or expired link." });
    return;
  }

  const response: SharedProjectView = {
    title: found.project.title,
    kidAvatar: found.room.avatar,
    workspaceXml: found.project.workspaceXml,
    readonly: true,
    updatedAt: found.project.updatedAt,
  };
  res.json(response);
};

/**
 * POST /api/room/progress
 * Kid client reports stars earned / missions completed so progress
 * persists server-side (powers parent feed + teacher class dashboard).
 */
export const handleRoomProgress: RequestHandler = async (req, res) => {
  const token = extractRoomToken(req);
  if (!token) {
    res.status(401).json({ error: "Room token required." });
    return;
  }

  const storage = getStorage();
  const room = await storage.findRoomByHash(token);
  if (!room) {
    res.status(401).json({ error: "Invalid room session." });
    return;
  }

  const body: RoomProgressRequest = req.body || {};
  if (typeof body.starsDelta === "number" && Number.isFinite(body.starsDelta)) {
    const delta = Math.max(0, Math.min(500, Math.floor(body.starsDelta)));
    room.stars = (room.stars || 0) + delta;
  }
  if (typeof body.completedMission === "string" && body.completedMission.trim()) {
    const missionId = body.completedMission.trim().slice(0, 80);
    if (!room.completedMissions.includes(missionId)) {
      room.completedMissions.push(missionId);
    }
  }
  room.updatedAt = new Date().toISOString();

  await storage.updateRoom(room);

  const response: RoomProgressResponse = {
    success: true,
    stars: room.stars,
    completedMissions: room.completedMissions,
  };
  res.json(response);
};

/**
 * GET /api/parent/feed
 */
export const handleGetParentFeed: RequestHandler = async (req, res) => {
  const token = extractRoomToken(req);
  if (!token) {
    res.status(401).json({ error: "Room token required." });
    return;
  }

  const storage = getStorage();
  const room = await storage.findRoomByHash(token);
  if (!room) {
    res.status(401).json({ error: "Invalid room session." });
    return;
  }

  const missionsCount = room.completedMissions.length;
  const concepts: string[] = ["Sequencing"];
  if (missionsCount >= 2) concepts.push("Loops");
  if (missionsCount >= 4) concepts.push("Variables & State");
  if (missionsCount >= 6) concepts.push("Conditions & Logic");

  const projects = await storage.listProjects(token);
  const shares = await storage.getSharesForRoom(token);

  let recentCreations: ParentFeedResponse["recentCreations"] = projects.map((p) => {
    const shareToken = shares[p.id];
    return {
      id: p.id,
      title: p.title,
      date: new Date(p.updatedAt).toLocaleDateString(),
      shareToken,
      shareUrl: shareToken ? `/share/${shareToken}` : undefined,
    };
  });

  if (recentCreations.length === 0) {
    recentCreations = [
      {
        id: "starter-sandbox",
        title: "Hello Garden Adventure",
        date: new Date().toLocaleDateString(),
      },
    ];
  }

  const mealtimeCards = [
    {
      id: "dinner-loop",
      category: "dinner" as const,
      title: "The Pancake Loop 🥞",
      prompt: `Ask your kid: "If you had to write a repeat loop for breakfast or tying your shoes, which exact steps repeat?"`,
      realWorldParallel: "Loops teach algorithmic efficiency—repeating actions without rewriting instructions every single time.",
      concept: "Loops & Sequencing",
    },
    {
      id: "bedtime-debug",
      category: "bedtime" as const,
      title: "Nova's Bedtime Clue 🌙",
      prompt: `Ask your kid: "When Nova didn't move the way you expected, how did you find the clue to fix it?"`,
      realWorldParallel: "Debugging builds emotional resilience. An error isn't a failure—it's just a friendly clue.",
      concept: "Systematic Debugging",
    },
    {
      id: "car-conditional",
      category: "car-ride" as const,
      title: "Traffic Light Logic 🚦",
      prompt: `Ask your kid: "If traffic lights were made of code, what 'if/else' rule would decide when cars can cross?"`,
      realWorldParallel: "Conditionals help software (and drivers!) make safe choices when the environment changes.",
      concept: "Conditionals & Decisions",
    },
  ];

  const response: ParentFeedResponse = {
    kidAvatar: room.avatar,
    roomSlug: room.slug,
    totalMissionsCompleted: missionsCount,
    totalStars: room.stars || missionsCount * 5,
    conceptsMastered: concepts,
    recentCreations,
    dinnerTalkingPoint:
      missionsCount > 0
        ? `Ask your kid how they helped ${room.avatar || "Nova"} dance and solve today's code challenge!`
        : `Ask your kid which 3 secret icons they picked for their creative room!`,
    mealtimeCards,
  };

  res.json(response);
};

// ==========================================
// 5. Family Game Night: Mobile Gamepad Remote
// ==========================================

const gamepadEventsByRoom = new Map<string, Array<{ id: string; action: string; sender: string; timestamp: number }>>();

export const handleSendGamepadAction: RequestHandler = (req, res) => {
  const roomSlug = Array.isArray(req.params.roomSlug) ? req.params.roomSlug[0] : req.params.roomSlug;
  const { action, sender } = req.body;

  const validActions = ["up", "down", "left", "right", "jump", "cheer", "turbo"];
  if (!action || !validActions.includes(action)) {
    res.status(400).json({ error: `Invalid action. Must be one of: ${validActions.join(", ")}` });
    return;
  }

  const events = gamepadEventsByRoom.get(roomSlug) || [];
  const newEvent = {
    id: crypto.randomUUID(),
    action,
    sender: sender || "Parent (Phone)",
    timestamp: Date.now(),
  };

  // Keep last 40 events
  const trimmed = [...events.slice(-39), newEvent];
  gamepadEventsByRoom.set(roomSlug, trimmed);

  res.json({ success: true, eventId: newEvent.id, timestamp: newEvent.timestamp });
};

export const handlePollGamepadEvents: RequestHandler = (req, res) => {
  const roomSlug = Array.isArray(req.params.roomSlug) ? req.params.roomSlug[0] : req.params.roomSlug;
  const afterParam = req.query?.after;
  const after = typeof afterParam === "string" ? Number(afterParam) : 0;

  const events = gamepadEventsByRoom.get(roomSlug) || [];
  const fresh = after > 0 ? events.filter((e) => e.timestamp > after) : events.slice(-10);

  res.json({ events: fresh, count: fresh.length });
};

// ==========================================
// 6. Parent Cheer Stamps (Encouragement Bridge)
// ==========================================

const cheersByRoom = new Map<string, Array<{ id: string; emoji: string; label: string; message: string; senderName: string; createdAt: string }>>();

export const handlePostParentCheer: RequestHandler = (req, res) => {
  const roomSlug = Array.isArray(req.params.roomSlug) ? req.params.roomSlug[0] : req.params.roomSlug;
  const { emoji, label, message, senderName } = req.body;

  if (!emoji || !label || !message) {
    res.status(400).json({ error: "Emoji, label, and message are required." });
    return;
  }

  const newCheer = {
    id: crypto.randomUUID(),
    emoji: String(emoji).slice(0, 4),
    label: String(label).slice(0, 40),
    message: String(message).slice(0, 160),
    senderName: senderName ? String(senderName).slice(0, 30) : "Grown-Up Cheer Squad",
    createdAt: new Date().toISOString(),
  };

  const currentCheers = cheersByRoom.get(roomSlug) || [];
  cheersByRoom.set(roomSlug, [newCheer, ...currentCheers.slice(0, 15)]);

  res.json({ success: true, cheer: newCheer });
};

export const handleGetParentCheer: RequestHandler = (req, res) => {
  const roomSlug = Array.isArray(req.params.roomSlug) ? req.params.roomSlug[0] : req.params.roomSlug;
  const cheers = cheersByRoom.get(roomSlug) || [];
  res.json({ cheers });
};

// ==========================================
// 7. Real-Time Co-Op Plaza & Room Sync (SSE + Action)
// ==========================================

import type { Response } from "express";
import { PeerPlayer, RoomActionPayload, RoomActionResponse } from "@shared/api";

const peersByRoom = new Map<string, Map<string, PeerPlayer>>();
const roomRevisions = new Map<string, number>();
const sseClientsByRoom = new Map<string, Set<Response>>();

export function getActivePeersForRoom(roomSlug: string): PeerPlayer[] {
  return getCleanPeers(roomSlug);
}

function getCleanPeers(roomSlug: string): PeerPlayer[] {
  const now = Date.now();
  const roomMap = peersByRoom.get(roomSlug) || new Map<string, PeerPlayer>();
  const active: PeerPlayer[] = [];
  for (const [id, peer] of roomMap.entries()) {
    // 3 minutes timeout for active peer tracking
    if (now - peer.lastActive < 180000) {
      active.push(peer);
    } else {
      roomMap.delete(id);
    }
  }
  return active;
}

export const handlePostRoomAction: RequestHandler = (req, res) => {
  const roomSlug = Array.isArray(req.params.roomSlug) ? req.params.roomSlug[0] : req.params.roomSlug;
  const payload: RoomActionPayload = req.body;

  if (!payload || !payload.verb || !payload.senderId) {
    res.status(400).json({ error: "Invalid action payload. Verb and senderId are required." });
    return;
  }

  // Update room revision
  const currentRev = (roomRevisions.get(roomSlug) || 0) + 1;
  roomRevisions.set(roomSlug, currentRev);

  // Update peer map
  let roomPeers = peersByRoom.get(roomSlug);
  if (!roomPeers) {
    roomPeers = new Map<string, PeerPlayer>();
    peersByRoom.set(roomSlug, roomPeers);
  }

  if (payload.verb === "player_leave") {
    roomPeers.delete(payload.senderId);
  } else {
    const existing = roomPeers.get(payload.senderId);
    roomPeers.set(payload.senderId, {
      id: payload.senderId,
      name: payload.senderName || existing?.name || "Safari Explorer",
      skin: payload.skin || existing?.skin || "tiger",
      x: typeof payload.x === "number" ? payload.x : existing?.x ?? 0,
      y: typeof payload.y === "number" ? payload.y : existing?.y ?? 0,
      z: typeof payload.z === "number" ? payload.z : existing?.z ?? 0,
      chatBubble: payload.chat || (payload.verb === "chat_bubble" ? payload.chat : existing?.chatBubble),
      lastActive: Date.now(),
    });
  }

  const broadcastEvent = {
    ...payload,
    rev: currentRev,
    timestamp: Date.now(),
  };

  // Broadcast to all active SSE subscribers for this room
  const clients = sseClientsByRoom.get(roomSlug);
  if (clients && clients.size > 0) {
    const dataString = `data: ${JSON.stringify(broadcastEvent)}\n\n`;
    for (const client of clients) {
      try {
        client.write(dataString);
      } catch {
        clients.delete(client);
      }
    }
  }

  const activePeers = getCleanPeers(roomSlug);
  const response: RoomActionResponse = {
    success: true,
    actionId: crypto.randomUUID(),
    rev: currentRev,
    activePeersCount: activePeers.length,
  };

  res.json(response);
};

export const handleGetRoomPeers: RequestHandler = (req, res) => {
  const roomSlug = Array.isArray(req.params.roomSlug) ? req.params.roomSlug[0] : req.params.roomSlug;
  const peers = getCleanPeers(roomSlug);
  const rev = roomRevisions.get(roomSlug) || 0;
  res.json({ peers, count: peers.length, rev });
};

export const handleRoomStream: RequestHandler = (req, res) => {
  const roomSlug = Array.isArray(req.params.roomSlug) ? req.params.roomSlug[0] : req.params.roomSlug;

  // SSE response headers
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });

  res.write(": welcome to littleminds real-time plaza\n\n");

  // Send initial snapshot
  const initialPeers = getCleanPeers(roomSlug);
  const initialData = {
    verb: "initial_sync",
    peers: initialPeers,
    rev: roomRevisions.get(roomSlug) || 0,
    timestamp: Date.now(),
  };
  res.write(`data: ${JSON.stringify(initialData)}\n\n`);

  let clients = sseClientsByRoom.get(roomSlug);
  if (!clients) {
    clients = new Set<Response>();
    sseClientsByRoom.set(roomSlug, clients);
  }
  clients.add(res);

  // Heartbeat ping every 25 seconds
  const heartbeat = setInterval(() => {
    try {
      res.write(": heartbeat\n\n");
    } catch {
      clearInterval(heartbeat);
    }
  }, 25000);

  req.on("close", () => {
    clearInterval(heartbeat);
    clients?.delete(res);
  });
};
