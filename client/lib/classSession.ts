import {
  ClassAnnounceResponse,
  ClassCreateResponse,
  ClassDashboardResponse,
  ClassGoalResponse,
  ClassInfoResponse,
  ClassJoinResponse,
  ClassPasscodeResetResponse,
  ClassRosterResponse,
} from "@shared/api";

const TEACHER_KEY_PREFIX = "codalot_teacher_key_";

export function getTeacherKey(code: string): string | null {
  try {
    return localStorage.getItem(`${TEACHER_KEY_PREFIX}${code.toLowerCase()}`);
  } catch {
    return null;
  }
}

export function saveTeacherKey(code: string, key: string): void {
  try {
    localStorage.setItem(`${TEACHER_KEY_PREFIX}${code.toLowerCase()}`, key);
  } catch {}
}

export function listTeacherClasses(): string[] {
  const codes: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(TEACHER_KEY_PREFIX)) {
        codes.push(key.slice(TEACHER_KEY_PREFIX.length));
      }
    }
  } catch {}
  return codes;
}

export async function createClass(name: string): Promise<ClassCreateResponse> {
  const res = await fetch("/api/class", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Could not create the class.");
  return data as ClassCreateResponse;
}

export async function getClassInfo(code: string): Promise<ClassInfoResponse> {
  const res = await fetch(`/api/class/${encodeURIComponent(code)}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "No class found with that code.");
  return data as ClassInfoResponse;
}

export async function joinClass(code: string, roomToken: string): Promise<ClassJoinResponse> {
  const res = await fetch(`/api/class/${encodeURIComponent(code)}/join`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: roomToken }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Could not join the class.");
  return data as ClassJoinResponse;
}

export async function getClassDashboard(code: string): Promise<ClassDashboardResponse> {
  const teacherKey = getTeacherKey(code);
  const res = await fetch(`/api/class/${encodeURIComponent(code)}/dashboard`, {
    headers: teacherKey ? { "x-teacher-key": teacherKey } : {},
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Could not load this class.");
  return data as ClassDashboardResponse;
}

export async function getClassRoster(code: string, roomToken: string): Promise<ClassRosterResponse> {
  const res = await fetch(`/api/class/${encodeURIComponent(code)}/roster`, {
    headers: { "x-room-token": roomToken },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Could not load your classmates.");
  return data as ClassRosterResponse;
}

export async function resetMemberPasscode(code: string, slug: string): Promise<ClassPasscodeResetResponse> {
  const teacherKey = getTeacherKey(code);
  const res = await fetch(`/api/class/${encodeURIComponent(code)}/members/${encodeURIComponent(slug)}/reset-passcode`, {
    method: "POST",
    headers: teacherKey ? { "x-teacher-key": teacherKey } : {},
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Could not reset the passcode.");
  return data as ClassPasscodeResetResponse;
}

export async function updateClassSettings(code: string, aiHints: boolean): Promise<boolean> {
  const teacherKey = getTeacherKey(code);
  if (!teacherKey) return false;
  try {
    const res = await fetch(`/api/class/${encodeURIComponent(code)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-teacher-key": teacherKey },
      body: JSON.stringify({ aiHints }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function postClassAnnouncement(code: string, text: string): Promise<ClassAnnounceResponse> {
  const teacherKey = getTeacherKey(code);
  const res = await fetch(`/api/class/${encodeURIComponent(code)}/announce`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(teacherKey ? { "x-teacher-key": teacherKey } : {}) },
    body: JSON.stringify({ text }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Could not post the announcement.");
  return data as ClassAnnounceResponse;
}

export async function setClassGoal(code: string, missionId: string): Promise<ClassGoalResponse> {
  const teacherKey = getTeacherKey(code);
  const res = await fetch(`/api/class/${encodeURIComponent(code)}/goal`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(teacherKey ? { "x-teacher-key": teacherKey } : {}) },
    body: JSON.stringify({ missionId }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Could not set the class goal.");
  return data as ClassGoalResponse;
}
