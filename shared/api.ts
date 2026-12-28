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
// 6b. Classroom Mode (Teacher Class + Roster)
// ==========================================

export interface ClassCreateRequest {
  name: string; // e.g. "Grade 5 — Mwalimu Amina"
}

export interface ClassCreateResponse {
  code: string;          // Friendly join code, e.g. "baobab-42"
  teacherKey: string;    // Shown once; unlocks the dashboard. Store it!
  joinPath: string;      // e.g. "/join/baobab-42"
}

export interface ClassInfoResponse {
  code: string;
  name: string;
  memberCount: number;
  aiHints: boolean;
}

export interface ClassJoinRequest {
  token: string;         // Room session token (hashed passcode)
}

export interface ClassJoinResponse {
  success: boolean;
  className: string;
  plazaSlug: string;     // Shared co-op plaza slug, e.g. "class-baobab-42"
}

export interface ClassMemberView {
  roomSlug: string;
  avatar: string;
  displayName: string;   // Procedural, zero-PII
  stars: number;
  missionsCompleted: number;
  msimboDone: number;      // Count of completed msimbo-N missions specifically
  projectCount: number;
  lastActive: string;    // ISO timestamp
  online: boolean;
}

export interface ClassGalleryItem {
  projectId: string;
  roomSlug: string;
  avatar: string;
  displayName?: string;  // Procedural, zero-PII — set when served to kids
  title: string;
  updatedAt: string;
  shareUrl?: string;
}

export interface ClassDashboardResponse {
  code: string;
  name: string;
  plazaSlug: string;
  aiHints: boolean;
  joinPath: string;
  members: ClassMemberView[];
  gallery: ClassGalleryItem[];
  announce?: ClassAnnounce;
  goal?: ClassGoalView;
}

/** Live progress on the class-wide mission target. */
export interface ClassGoalView {
  missionId: string;  // e.g. "msimbo-5"
  title: string;      // Mission title for display
  at: string;         // ISO timestamp the goal was set
  done: number;       // Members who completed the mission
  total: number;      // Class member count
}

export interface ClassAnnounce {
  text: string;
  at: string; // ISO timestamp
}

export interface ClassSettingsRequest {
  aiHints?: boolean;
}

export interface ClassRosterMember {
  roomSlug: string;
  avatar: string;
  displayName: string;   // Procedural, zero-PII
  stars: number;
  missionsCompleted: number;
  online: boolean;
}

export interface ClassRosterResponse {
  className: string;
  members: ClassRosterMember[];
  announce?: ClassAnnounce;
  goal?: ClassGoalView;
  gallery?: ClassGalleryItem[]; // Classmates' shared projects (kid-facing)
}

export interface ClassAnnounceRequest {
  text: string; // Empty clears the announcement
}

export interface ClassAnnounceResponse {
  success: boolean;
  announce?: ClassAnnounce;
}

export interface ClassGoalRequest {
  missionId?: string; // Empty or missing clears the goal
}

export interface ClassGoalResponse {
  success: boolean;
  goal?: ClassGoalView;
}

export interface ClassPasscodeResetResponse {
  passcode: [string, string, string]; // New 3-icon ids, shown once to the teacher
  roomSlug: string;
}

export interface RoomProgressRequest {
  starsDelta?: number;         // Stars earned since last report
  completedMission?: string;   // Mission id, e.g. "msimbo-3" or "lesson:quest-4"
}

export interface RoomProgressResponse {
  success: boolean;
  stars: number;
  completedMissions: string[];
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

export type FeedbackKind = "bug" | "idea" | "question";

export interface FeedbackRequest {
  kind: FeedbackKind;
  message: string;
  page?: string;
  lang?: "en" | "sw";
}

export interface FeedbackResponse {
  ok: boolean;
}
