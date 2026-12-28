import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { handleFeedback } from "./routes/feedback";
import {
  handleAnnounceClass,
  handleCreateClass,
  handleGetClassDashboard,
  handleGetClassInfo,
  handleGetClassRoster,
  handleResetMemberPasscode,
  handleJoinClass,
  handleSetClassGoal,
  handleUpdateClass,
} from "./routes/class";
import {
  handleGetParentCheer,
  handleGetParentFeed,
  handleGetProject,
  handleGetRoomPeers,
  handleGetSharedProject,
  handlePollGamepadEvents,
  handlePostParentCheer,
  handlePostRoomAction,
  handleRoomAuth,
  handleRoomProgress,
  handleRoomStream,
  handleSaveProject,
  handleSendGamepadAction,
  handleShareProject,
} from "./routes/room";

// Load dotenv conditionally if available
try {
  // @ts-ignore
  import("dotenv/config");
} catch {
  // Native env handling in Bun/Vite
}

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());

  // Standard API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);
  app.post("/api/feedback", handleFeedback);

  // Codalot Room & Project APIs
  app.post("/api/room/auth", handleRoomAuth);
  app.get("/api/projects/:id", handleGetProject);
  app.put("/api/projects/:id", handleSaveProject);
  app.post("/api/projects/:id/share", handleShareProject);
  app.get("/api/share/:token", handleGetSharedProject);
  app.get("/api/parent/feed", handleGetParentFeed);
  app.post("/api/room/progress", handleRoomProgress);

  // Classroom Mode APIs (teacher dashboard + roster)
  app.post("/api/class", handleCreateClass);
  app.get("/api/class/:code", handleGetClassInfo);
  app.post("/api/class/:code/join", handleJoinClass);
  app.get("/api/class/:code/dashboard", handleGetClassDashboard);
  app.get("/api/class/:code/roster", handleGetClassRoster);
  app.post("/api/class/:code/announce", handleAnnounceClass);
  app.post("/api/class/:code/goal", handleSetClassGoal);
  app.post("/api/class/:code/members/:slug/reset-passcode", handleResetMemberPasscode);
  app.patch("/api/class/:code", handleUpdateClass);

  // Family Game Night Remote Gamepad APIs
  app.post("/api/gamepad/:roomSlug/action", handleSendGamepadAction);
  app.get("/api/gamepad/:roomSlug/events", handlePollGamepadEvents);

  // Parent Cheer Stamps APIs
  app.post("/api/room/:roomSlug/cheer", handlePostParentCheer);
  app.get("/api/room/:roomSlug/cheer", handleGetParentCheer);

  // Real-Time Co-Op Plaza & Room Sync APIs
  app.post("/api/room/:roomSlug/action", handlePostRoomAction);
  app.get("/api/room/:roomSlug/peers", handleGetRoomPeers);
  app.get("/api/room/:roomSlug/stream", handleRoomStream);

  return app;
}
