/**
 * Storage adapter interface for Codalot Room and Project persistence.
 * Pluggable for local file/memory dev vs serverless cloud backends.
 */

import type { PeerPlayer } from "@shared/api";

export type PeerRecord = PeerPlayer;

export interface RoomRecord {
  id: string; // SHA-256 hash of the ORIGINAL 3-icon passcode (stable identity)
  loginHash?: string; // Current valid login hash after a passcode reset; defaults to id
  passcode: [string, string, string];
  slug: string; // e.g. "curious-tiger-42"
  avatar: string;
  stars: number;
  completedMissions: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ProjectRecord {
  id: string;
  roomId: string;
  title: string;
  workspaceXml: string;
  revision: number;
  createdAt: string;
  updatedAt: string;
}

export interface ShareRecord {
  token: string;
  roomId: string;
  projectId: string;
  createdAt: string;
}

export interface ClassRecord {
  code: string; // Friendly join code, e.g. "baobab-42"
  name: string;
  teacherKeyHash: string; // SHA-256 of the teacher key (key itself never stored)
  aiHints: boolean;
  memberRoomIds: string[]; // Room ids (passcode hashes) that joined
  announce?: { text: string; at: string } | null; // Teacher broadcast to the class
  goal?: { missionId: string; at: string } | null; // Class-wide mission target
  createdAt: string;
}

export interface ProjectSaveResult {
  success: boolean;
  revision: number;
  conflict?: boolean;
  currentProject?: ProjectRecord;
}

export interface StorageAdapter {
  findRoomByHash(hash: string): Promise<RoomRecord | null>;
  findRoomBySlug(slug: string): Promise<RoomRecord | null>;
  createRoom(room: RoomRecord): Promise<void>;
  updateRoom(room: RoomRecord): Promise<void>;
  getProject(roomId: string, projectId: string): Promise<ProjectRecord | null>;
  saveProject(project: ProjectRecord, expectedRevision?: number): Promise<ProjectSaveResult>;
  createShareToken(roomId: string, projectId: string): Promise<string>;
  getProjectByShareToken(token: string): Promise<{ project: ProjectRecord; room: RoomRecord } | null>;
  listProjects(roomId: string): Promise<ProjectRecord[]>;
  getSharesForRoom(roomId: string): Promise<Record<string, string>>;
  createClass(cls: ClassRecord): Promise<void>;
  findClassByCode(code: string): Promise<ClassRecord | null>;
  updateClass(cls: ClassRecord): Promise<void>;
  listClassRooms(code: string): Promise<RoomRecord[]>;
  // Plaza presence: ephemeral peer state (works in-memory locally, blob-backed on serverless)
  listRoomPeers(roomSlug: string): Promise<PeerRecord[]>;
  upsertRoomPeer(roomSlug: string, peer: PeerRecord): Promise<void>;
  removeRoomPeer(roomSlug: string, peerId: string): Promise<void>;
  getRoomRevision(roomSlug: string): Promise<number>;
  bumpRoomRevision(roomSlug: string): Promise<number>;
  appendFeedback(record: FeedbackRecord): Promise<void>;
}

export interface FeedbackRecord {
  id: string;
  kind: "bug" | "idea" | "question";
  message: string;
  page?: string;
  lang?: "en" | "sw";
  at: string;
}
