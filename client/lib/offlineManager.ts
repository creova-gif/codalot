import { useEffect, useState } from "react";

/**
 * LittleMinds PWA Offline Manager
 * Provides 100% offline classroom and travel readiness with:
 * - Real-time online/offline connection monitoring
 * - IndexedDB storage with localStorage & in-memory fallbacks
 * - Project workspace & Room state caching
 * - Offline pending sync queue
 * - React hook `useOfflineStatus()`
 */

export interface OfflineStatus {
  isOnline: boolean;
  wasOffline: boolean;
  pendingSyncCount: number;
}

export interface CachedProject {
  id: string;
  title: string;
  workspaceXml: string;
  revision: number;
  updatedAt: string;
  offlineSavedAt?: string;
  offlinePendingSync?: boolean;
  [key: string]: any;
}

export interface CachedRoomState {
  token?: string;
  roomSlug?: string;
  avatar?: string;
  stars?: number;
  completedMissions?: string[];
  passcode?: [string, string, string];
  offlineSavedAt?: string;
  [key: string]: any;
}

export interface PendingSyncItem {
  id: string;
  type: "project" | "room" | "mission" | "achievement";
  data: any;
  timestamp: string;
}

type StatusListener = (status: OfflineStatus) => void;

// ---------------------------------------------------------------------------
// 1. Connection Monitoring State
// ---------------------------------------------------------------------------

let isOnlineState = typeof navigator !== "undefined" ? navigator.onLine : true;
let wasOfflineState = !isOnlineState;
let pendingSyncCountState = 0;
const statusListeners = new Set<StatusListener>();

function notifyListeners() {
  const currentStatus: OfflineStatus = {
    isOnline: isOnlineState,
    wasOffline: wasOfflineState,
    pendingSyncCount: pendingSyncCountState,
  };
  statusListeners.forEach((listener) => {
    try {
      listener(currentStatus);
    } catch (e) {
      console.error("[offlineManager] Listener error", e);
    }
  });
}

// Bind browser network events if available
if (typeof window !== "undefined") {
  window.addEventListener("online", () => {
    isOnlineState = true;
    notifyListeners();
  });

  window.addEventListener("offline", () => {
    isOnlineState = false;
    wasOfflineState = true;
    notifyListeners();
  });
}

export function getIsOnline(): boolean {
  return isOnlineState;
}

export function getWasOffline(): boolean {
  return wasOfflineState;
}

export function resetWasOffline(): void {
  wasOfflineState = !isOnlineState;
  notifyListeners();
}

/**
 * Programmatic override for tests or controlled simulation
 */
export function setOnlineStatus(online: boolean): void {
  isOnlineState = online;
  if (!online) {
    wasOfflineState = true;
  }
  notifyListeners();
}

export function getPendingSyncCount(): number {
  return pendingSyncCountState;
}

export function subscribeOfflineStatus(listener: StatusListener): () => void {
  statusListeners.add(listener);
  return () => {
    statusListeners.delete(listener);
  };
}

// ---------------------------------------------------------------------------
// 2. Storage Tier: IndexedDB -> localStorage -> In-Memory Fallback
// ---------------------------------------------------------------------------

const DB_NAME = "LittleMindsOfflineDB";
const DB_VERSION = 1;
const STORE_PROJECTS = "projects";
const STORE_ROOM = "roomState";
const STORE_PENDING_SYNC = "pendingSync";

const LS_PREFIX_PROJECT = "littleminds_offline_proj_";
const LS_ROOM_KEY = "littleminds_offline_room";
const LS_PENDING_KEY = "littleminds_offline_sync_queue";

// In-memory fallback if IndexedDB and localStorage are both absent/failing
const memoryStore = {
  projects: new Map<string, CachedProject>(),
  roomState: null as CachedRoomState | null,
  pendingSync: new Map<string, PendingSyncItem>(),
};

function hasIndexedDB(): boolean {
  try {
    return typeof indexedDB !== "undefined" && indexedDB !== null;
  } catch {
    return false;
  }
}

function hasLocalStorage(): boolean {
  try {
    if (typeof localStorage === "undefined" || localStorage === null) return false;
    const testKey = "__lm_test_storage__";
    localStorage.setItem(testKey, "1");
    localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

let idbPromise: Promise<IDBDatabase> | null = null;

function openIDB(): Promise<IDBDatabase> {
  if (!hasIndexedDB()) {
    return Promise.reject(new Error("IndexedDB is not supported"));
  }
  if (idbPromise) return idbPromise;

  idbPromise = new Promise((resolve, reject) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
          db.createObjectStore(STORE_PROJECTS, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(STORE_ROOM)) {
          db.createObjectStore(STORE_ROOM, { keyPath: "key" });
        }
        if (!db.objectStoreNames.contains(STORE_PENDING_SYNC)) {
          db.createObjectStore(STORE_PENDING_SYNC, { keyPath: "id" });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        idbPromise = null;
        reject(request.error || new Error("Failed to open IndexedDB"));
      };
    } catch (err) {
      idbPromise = null;
      reject(err);
    }
  });

  return idbPromise;
}

// ---------------------------------------------------------------------------
// 3. Project Storage Operations
// ---------------------------------------------------------------------------

export async function saveOfflineProject(project: CachedProject): Promise<void> {
  const stampedProject: CachedProject = {
    ...project,
    offlineSavedAt: new Date().toISOString(),
    offlinePendingSync: !isOnlineState,
  };

  // 1. Try IndexedDB
  try {
    const db = await openIDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, "readwrite");
      const store = tx.objectStore(STORE_PROJECTS);
      const req = store.put(stampedProject);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // 2. Fallback to localStorage
    if (hasLocalStorage()) {
      try {
        localStorage.setItem(
          `${LS_PREFIX_PROJECT}${stampedProject.id}`,
          JSON.stringify(stampedProject)
        );
      } catch {
        // 3. In-memory fallback
        memoryStore.projects.set(stampedProject.id, stampedProject);
      }
    } else {
      memoryStore.projects.set(stampedProject.id, stampedProject);
    }
  }

  // If offline, queue into pending sync
  if (!isOnlineState) {
    await queuePendingSync({
      id: `proj_${stampedProject.id}`,
      type: "project",
      data: stampedProject,
      timestamp: stampedProject.offlineSavedAt || new Date().toISOString(),
    });
  }
}

export async function getOfflineProject(id: string): Promise<CachedProject | null> {
  // 1. Try IndexedDB
  try {
    const db = await openIDB();
    return await new Promise<CachedProject | null>((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, "readonly");
      const store = tx.objectStore(STORE_PROJECTS);
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    // 2. Fallback to localStorage
    if (hasLocalStorage()) {
      try {
        const item = localStorage.getItem(`${LS_PREFIX_PROJECT}${id}`);
        if (item) return JSON.parse(item);
      } catch {}
    }
    // 3. In-memory fallback
    return memoryStore.projects.get(id) || null;
  }
}

export async function listOfflineProjects(): Promise<CachedProject[]> {
  // 1. Try IndexedDB
  try {
    const db = await openIDB();
    return await new Promise<CachedProject[]>((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, "readonly");
      const store = tx.objectStore(STORE_PROJECTS);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    // 2. Fallback to localStorage
    if (hasLocalStorage()) {
      try {
        const results: CachedProject[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith(LS_PREFIX_PROJECT)) {
            const raw = localStorage.getItem(key);
            if (raw) results.push(JSON.parse(raw));
          }
        }
        if (results.length > 0) return results;
      } catch {}
    }
    // 3. In-memory fallback
    return Array.from(memoryStore.projects.values());
  }
}

export async function deleteOfflineProject(id: string): Promise<void> {
  try {
    const db = await openIDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, "readwrite");
      const store = tx.objectStore(STORE_PROJECTS);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    if (hasLocalStorage()) {
      try {
        localStorage.removeItem(`${LS_PREFIX_PROJECT}${id}`);
      } catch {}
    }
    memoryStore.projects.delete(id);
  }
}

// ---------------------------------------------------------------------------
// 4. Room State Operations
// ---------------------------------------------------------------------------

export async function saveOfflineRoomState(state: CachedRoomState): Promise<void> {
  const stampedState: CachedRoomState = {
    ...state,
    offlineSavedAt: new Date().toISOString(),
  };

  try {
    const db = await openIDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_ROOM, "readwrite");
      const store = tx.objectStore(STORE_ROOM);
      const req = store.put({ key: "active_room", ...stampedState });
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    if (hasLocalStorage()) {
      try {
        localStorage.setItem(LS_ROOM_KEY, JSON.stringify(stampedState));
      } catch {
        memoryStore.roomState = stampedState;
      }
    } else {
      memoryStore.roomState = stampedState;
    }
  }
}

export async function getOfflineRoomState(): Promise<CachedRoomState | null> {
  try {
    const db = await openIDB();
    const result = await new Promise<any>((resolve, reject) => {
      const tx = db.transaction(STORE_ROOM, "readonly");
      const store = tx.objectStore(STORE_ROOM);
      const req = store.get("active_room");
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    if (result) {
      const { key, ...roomData } = result;
      return roomData;
    }
    return null;
  } catch {
    if (hasLocalStorage()) {
      try {
        const item = localStorage.getItem(LS_ROOM_KEY);
        if (item) return JSON.parse(item);
      } catch {}
    }
    return memoryStore.roomState;
  }
}

export async function clearOfflineRoomState(): Promise<void> {
  try {
    const db = await openIDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_ROOM, "readwrite");
      const store = tx.objectStore(STORE_ROOM);
      const req = store.delete("active_room");
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    if (hasLocalStorage()) {
      try {
        localStorage.removeItem(LS_ROOM_KEY);
      } catch {}
    }
    memoryStore.roomState = null;
  }
}

// ---------------------------------------------------------------------------
// 5. Pending Sync Queue
// ---------------------------------------------------------------------------

export async function queuePendingSync(item: PendingSyncItem): Promise<void> {
  try {
    const db = await openIDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PENDING_SYNC, "readwrite");
      const store = tx.objectStore(STORE_PENDING_SYNC);
      const req = store.put(item);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    if (hasLocalStorage()) {
      try {
        const queue = await getPendingSyncQueue();
        const filtered = queue.filter((i) => i.id !== item.id);
        filtered.push(item);
        localStorage.setItem(LS_PENDING_KEY, JSON.stringify(filtered));
      } catch {
        memoryStore.pendingSync.set(item.id, item);
      }
    } else {
      memoryStore.pendingSync.set(item.id, item);
    }
  }

  await refreshPendingSyncCount();
}

export async function getPendingSyncQueue(): Promise<PendingSyncItem[]> {
  try {
    const db = await openIDB();
    return await new Promise<PendingSyncItem[]>((resolve, reject) => {
      const tx = db.transaction(STORE_PENDING_SYNC, "readonly");
      const store = tx.objectStore(STORE_PENDING_SYNC);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    if (hasLocalStorage()) {
      try {
        const item = localStorage.getItem(LS_PENDING_KEY);
        if (item) return JSON.parse(item);
      } catch {}
    }
    return Array.from(memoryStore.pendingSync.values());
  }
}

export async function removePendingSyncItem(id: string): Promise<void> {
  try {
    const db = await openIDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PENDING_SYNC, "readwrite");
      const store = tx.objectStore(STORE_PENDING_SYNC);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    if (hasLocalStorage()) {
      try {
        const queue = await getPendingSyncQueue();
        const filtered = queue.filter((i) => i.id !== id);
        localStorage.setItem(LS_PENDING_KEY, JSON.stringify(filtered));
      } catch {}
    }
    memoryStore.pendingSync.delete(id);
  }

  await refreshPendingSyncCount();
}

export async function clearPendingSyncQueue(): Promise<void> {
  try {
    const db = await openIDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PENDING_SYNC, "readwrite");
      const store = tx.objectStore(STORE_PENDING_SYNC);
      const req = store.clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    if (hasLocalStorage()) {
      try {
        localStorage.removeItem(LS_PENDING_KEY);
      } catch {}
    }
    memoryStore.pendingSync.clear();
  }

  pendingSyncCountState = 0;
  notifyListeners();
}

async function refreshPendingSyncCount(): Promise<number> {
  const queue = await getPendingSyncQueue();
  pendingSyncCountState = queue.length;
  notifyListeners();
  return pendingSyncCountState;
}

// ---------------------------------------------------------------------------
// 6. React Hook: useOfflineStatus()
// ---------------------------------------------------------------------------

export function useOfflineStatus(): OfflineStatus {
  const [status, setStatus] = useState<OfflineStatus>(() => ({
    isOnline: getIsOnline(),
    wasOffline: getWasOffline(),
    pendingSyncCount: getPendingSyncCount(),
  }));

  useEffect(() => {
    // Sync immediately on mount
    setStatus({
      isOnline: getIsOnline(),
      wasOffline: getWasOffline(),
      pendingSyncCount: getPendingSyncCount(),
    });

    const unsubscribe = subscribeOfflineStatus((newStatus) => {
      setStatus(newStatus);
    });

    return unsubscribe;
  }, []);

  return status;
}

// Initialize pending sync count if possible on boot
if (typeof window !== "undefined") {
  refreshPendingSyncCount().catch(() => {});
}
