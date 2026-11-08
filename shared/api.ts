/**
 * Shared code and type contracts between client and server
 */

// Example response type for /api/demo
export interface DemoResponse {
  message: string;
}

// ==========================================
// 1. Room Authentication & Session Contracts
// ==========================================

export interface RoomAuthRequest {
  passcode: [string, string, string]; // e.g. ["rocket", "tiger", "pizza"]
  mode: "login" | "create";
  selectedAvatar?: string;
}

export interface RoomAuthResponse {
  token: string;              // Scoped session token (hashed passcode or JWT)
  roomSlug: string;           // Public display identifier (e.g. "curious-tiger-42")
  avatar: string;             // Kid avatar icon identifier
  stars: number;              // Total stars earned
  completedMissions: string[]; // List of completed mission IDs
  isNewRoom: boolean;
}

// ==========================================
// 2. Project Persistence & Optimistic Locking
// ==========================================

export interface ProjectPayload {
  id: string;                 // Project ID (e.g. "default", "mission-1")
  title: string;              // Project name
  workspaceXml: string;       // Serialized Blockly XML / JSON
  revision: number;           // Monotonically increasing counter for optimistic locking
  updatedAt: string;          // ISO timestamp
}

export interface ProjectSaveRequest {
  project: ProjectPayload;
}

export interface ProjectSaveResponse {
  success: boolean;
  revision: number;
  conflict?: boolean;         // True if the server had a newer revision
  serverProject?: ProjectPayload; // Returned on conflict so client can choose
}

// ==========================================
// 3. Read-Only Sharing Contracts
// ==========================================

export interface ShareProjectResponse {
  shareToken: string;
  shareUrl: string;           // e.g. "/share/abc123xyz"
  title: string;
}

export interface SharedProjectView {
  title: string;
  kidAvatar: string;
  workspaceXml: string;
  readonly: true;
  updatedAt: string;
}

// ==========================================
// 4. Parent Feed & Milestone Bridge
// ==========================================

export interface MealtimeCard {
  id: string;
  category: "dinner" | "bedtime" | "car-ride";
  title: string;
  prompt: string;
  realWorldParallel: string;
  concept: string;
}

export interface ParentFeedResponse {
  kidAvatar: string;
  roomSlug?: string;
  totalMissionsCompleted: number;
  totalStars: number;
  conceptsMastered: string[]; // e.g. ["Sequencing", "Loops", "Variables"]
  recentCreations: Array<{
    id: string;
    title: string;
    date: string;
    shareUrl?: string;
    shareToken?: string;
  }>;
  dinnerTalkingPoint: string; // e.g. "Ask Leo how Nova danced to the sunflower song today!"
  mealtimeCards?: MealtimeCard[];
}

// ==========================================
// 5. Family Game Night: Mobile Gamepad Remote
// ==========================================

export type GamepadActionType = "up" | "down" | "left" | "right" | "jump" | "cheer" | "turbo";

export interface GamepadActionRequest {
  action: GamepadActionType;
  sender?: string;
  timestamp?: number;
}

export interface GamepadEvent {
  id: string;
  action: GamepadActionType;
  sender: string;
  timestamp: number;
}

export interface GamepadPollResponse {
  events: GamepadEvent[];
  activeConnections?: number;
}

// ==========================================
// 6. Parent Cheer Stamps (Encouragement Bridge)
// ==========================================

export interface CheerStamp {
  id: string;
  emoji: string;
  label: string;
  message: string;
  senderName: string;
  createdAt: string;
}

export interface SendCheerRequest {
  emoji: string;
  label: string;
  message: string;
  senderName?: string;
}

export interface CheerStampResponse {
  cheers: CheerStamp[];
}

// ==========================================
// 7. Real-Time Co-Op Plaza & Room Sync
// ==========================================

export type RoomActionVerb =
  | "voxel_place"
  | "voxel_remove"
  | "avatar_step"
  | "player_join"
  | "player_leave"
  | "chat_bubble";

export interface PeerPlayer {
  id: string;
  name: string;
  skin: string;
  x: number;
  y: number;
  z: number;
  chatBubble?: string;
  lastActive: number;
}

export interface RoomActionPayload {
  verb: RoomActionVerb;
  senderId: string;
  senderName: string;
  skin?: string;
  x?: number;
  y?: number;
  z?: number;
  voxelType?: string;
  chat?: string;
  rev?: number;
  timestamp?: number;
}

export interface RoomActionResponse {
  success: boolean;
  actionId: string;
  rev: number;
  activePeersCount: number;
}
