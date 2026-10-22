import { RoomAuthRequest, RoomAuthResponse } from "@shared/api";

const STORAGE_KEY = "littleminds_active_room";

export interface ActiveRoomState {
  token: string;
  roomSlug: string;
  avatar: string;
  stars: number;
  completedMissions: string[];
  passcode: [string, string, string];
}

type Listener = (state: ActiveRoomState | null) => void;
const listeners = new Set<Listener>();

function notify(state: ActiveRoomState | null) {
  listeners.forEach((listener) => listener(state));
}

export function getActiveRoom(): ActiveRoomState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setActiveRoom(state: ActiveRoomState | null): void {
  try {
    if (state) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {}
  notify(state);
}

export function subscribeRoom(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export async function authenticateRoom(
  passcode: [string, string, string],
  mode: "login" | "create",
  selectedAvatar?: string
): Promise<{ success: boolean; error?: string; room?: ActiveRoomState }> {
  try {
    const payload: RoomAuthRequest = { passcode, mode, selectedAvatar };
    const res = await fetch("/api/room/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      return { success: false, error: data.error || "Failed to enter room." };
    }

    const authRes = data as RoomAuthResponse;
    const roomState: ActiveRoomState = {
      token: authRes.token,
      roomSlug: authRes.roomSlug,
      avatar: authRes.avatar,
      stars: authRes.stars,
      completedMissions: authRes.completedMissions,
      passcode,
    };

    setActiveRoom(roomState);
    return { success: true, room: roomState };
  } catch (err: any) {
    return {
      success: false,
      error: "Could not reach server. Please check your internet connection.",
    };
  }
}

export function logoutRoom(): void {
  setActiveRoom(null);
}
