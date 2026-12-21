import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  getIsOnline,
  getWasOffline,
  resetWasOffline,
  setOnlineStatus,
  subscribeOfflineStatus,
  saveOfflineProject,
  getOfflineProject,
  listOfflineProjects,
  deleteOfflineProject,
  saveOfflineRoomState,
  getOfflineRoomState,
  clearOfflineRoomState,
  queuePendingSync,
  getPendingSyncQueue,
  clearPendingSyncQueue,
  getPendingSyncCount,
  CachedProject,
  CachedRoomState,
} from "../lib/offlineManager";
import { CACHE_NAME, CORE_STATIC_ASSETS, registerServiceWorker } from "../sw";

describe("PWA Offline Resilience & Classroom Readiness", () => {
  beforeEach(async () => {
    setOnlineStatus(true);
    resetWasOffline();
    await clearPendingSyncQueue();
  });

  afterEach(async () => {
    setOnlineStatus(true);
    resetWasOffline();
    await clearPendingSyncQueue();
  });

  // -------------------------------------------------------------------------
  // 1. Web App Manifest Specification
  // -------------------------------------------------------------------------
  describe("Web App Manifest (public/manifest.json)", () => {
    it("conforms to standard PWA requirements with specified branding", () => {
      const manifestPath = path.resolve(process.cwd(), "public/manifest.json");
      expect(fs.existsSync(manifestPath)).toBe(true);

      const raw = fs.readFileSync(manifestPath, "utf-8");
      const manifest = JSON.parse(raw);

      expect(manifest.name).toBe(
        "LittleMinds - Creative Coding & 3D Voxel Studio for Kids"
      );
      expect(manifest.short_name).toBe("LittleMinds");
      expect(manifest.start_url).toBe("/");
      expect(manifest.display).toBe("standalone");
      expect(manifest.background_color).toBe("#173E35");
      expect(manifest.theme_color).toBe("#173E35");

      // Verify icon mappings using /littleminds-mark.svg
      expect(Array.isArray(manifest.icons)).toBe(true);
      expect(manifest.icons.length).toBeGreaterThanOrEqual(1);

      const hasSvgIcon = manifest.icons.some(
        (icon: any) =>
          icon.src === "/littleminds-mark.svg" && icon.type === "image/svg+xml"
      );
      expect(hasSvgIcon).toBe(true);

      // Verify littleminds-mark.svg actually exists in public/
      const iconPath = path.resolve(process.cwd(), "public/littleminds-mark.svg");
      expect(fs.existsSync(iconPath)).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // 2. Offline Status Detection & Event Tracking
  // -------------------------------------------------------------------------
  describe("Offline Detection Utility", () => {
    it("tracks online and offline transitions and preserves wasOffline flag", () => {
      expect(getIsOnline()).toBe(true);
      expect(getWasOffline()).toBe(false);

      // Simulate going offline (e.g. airplane or classroom with no Wi-Fi)
      setOnlineStatus(false);
      expect(getIsOnline()).toBe(false);
      expect(getWasOffline()).toBe(true);

      // Simulate reconnecting back online
      setOnlineStatus(true);
      expect(getIsOnline()).toBe(true);
      // wasOffline flag stays true so UI knows device went offline during this session
      expect(getWasOffline()).toBe(true);

      // Reset wasOffline after user acknowledges or sync succeeds
      resetWasOffline();
      expect(getWasOffline()).toBe(false);
    });

    it("notifies subscribers when network connectivity changes", () => {
      const statusLog: Array<{ isOnline: boolean; wasOffline: boolean }> = [];

      const unsubscribe = subscribeOfflineStatus((status) => {
        statusLog.push({
          isOnline: status.isOnline,
          wasOffline: status.wasOffline,
        });
      });

      setOnlineStatus(false);
      setOnlineStatus(true);

      expect(statusLog.length).toBeGreaterThanOrEqual(2);
      expect(statusLog[0].isOnline).toBe(false);
      expect(statusLog[0].wasOffline).toBe(true);
      expect(statusLog[1].isOnline).toBe(true);
      expect(statusLog[1].wasOffline).toBe(true);

      unsubscribe();
    });

    it("listens to window online/offline events if window exists", () => {
      if (typeof window !== "undefined") {
        const statusLog: boolean[] = [];
        const unsubscribe = subscribeOfflineStatus((status) => {
          statusLog.push(status.isOnline);
        });

        window.dispatchEvent(new Event("offline"));
        expect(getIsOnline()).toBe(false);
        expect(getWasOffline()).toBe(true);

        window.dispatchEvent(new Event("online"));
        expect(getIsOnline()).toBe(true);

        unsubscribe();
      }
    });
  });

  // -------------------------------------------------------------------------
  // 3. Offline Project Cache (IndexedDB / localStorage / fallback)
  // -------------------------------------------------------------------------
  describe("Offline Project Cache", () => {
    const testProject: CachedProject = {
      id: "project_safari_voxel",
      title: "Serengeti Lion Voxel",
      workspaceXml: "<xml><block type='ms_create_voxel'></block></xml>",
      revision: 3,
      updatedAt: new Date().toISOString(),
    };

    it("saves and retrieves project workspace while offline", async () => {
      setOnlineStatus(false);

      await saveOfflineProject(testProject);
      const retrieved = await getOfflineProject(testProject.id);

      expect(retrieved).not.toBeNull();
      expect(retrieved?.id).toBe(testProject.id);
      expect(retrieved?.title).toBe(testProject.title);
      expect(retrieved?.workspaceXml).toBe(testProject.workspaceXml);
      expect(retrieved?.revision).toBe(3);
      expect(retrieved?.offlineSavedAt).toBeDefined();
      expect(retrieved?.offlinePendingSync).toBe(true);
    });

    it("lists all cached offline projects", async () => {
      const proj1: CachedProject = {
        id: "proj_1",
        title: "Giraffe Tower",
        workspaceXml: "<xml>1</xml>",
        revision: 1,
        updatedAt: new Date().toISOString(),
      };
      const proj2: CachedProject = {
        id: "proj_2",
        title: "Kilimanjaro Summit",
        workspaceXml: "<xml>2</xml>",
        revision: 2,
        updatedAt: new Date().toISOString(),
      };

      await saveOfflineProject(proj1);
      await saveOfflineProject(proj2);

      const all = await listOfflineProjects();
      expect(all.length).toBeGreaterThanOrEqual(2);
      expect(all.some((p) => p.id === "proj_1")).toBe(true);
      expect(all.some((p) => p.id === "proj_2")).toBe(true);
    });

    it("deletes cached offline project", async () => {
      const tempProject: CachedProject = {
        id: "proj_temp_delete",
        title: "Temp",
        workspaceXml: "<xml></xml>",
        revision: 1,
        updatedAt: new Date().toISOString(),
      };

      await saveOfflineProject(tempProject);
      expect(await getOfflineProject("proj_temp_delete")).not.toBeNull();

      await deleteOfflineProject("proj_temp_delete");
      expect(await getOfflineProject("proj_temp_delete")).toBeNull();
    });
  });

  // -------------------------------------------------------------------------
  // 4. Offline Room State Persistence
  // -------------------------------------------------------------------------
  describe("Offline Room State Persistence", () => {
    const testRoomState: CachedRoomState = {
      token: "room_tok_classroom_99",
      roomSlug: "curious-cheetah-99",
      avatar: "cheetah",
      stars: 120,
      completedMissions: ["mission-1", "mission-2", "mission-3"],
      passcode: ["star", "rocket", "cheetah"],
    };

    it("caches room state when offline and restores it seamlessly", async () => {
      await saveOfflineRoomState(testRoomState);
      const retrieved = await getOfflineRoomState();

      expect(retrieved).not.toBeNull();
      expect(retrieved?.token).toBe(testRoomState.token);
      expect(retrieved?.roomSlug).toBe(testRoomState.roomSlug);
      expect(retrieved?.stars).toBe(120);
      expect(retrieved?.completedMissions).toContain("mission-2");
      expect(retrieved?.passcode).toEqual(["star", "rocket", "cheetah"]);
      expect(retrieved?.offlineSavedAt).toBeDefined();
    });

    it("clears cached room state upon logout", async () => {
      await saveOfflineRoomState(testRoomState);
      expect(await getOfflineRoomState()).not.toBeNull();

      await clearOfflineRoomState();
      expect(await getOfflineRoomState()).toBeNull();
    });
  });

  // -------------------------------------------------------------------------
  // 5. Offline Pending Sync Queue
  // -------------------------------------------------------------------------
  describe("Offline Pending Sync Queue", () => {
    it("automatically queues project changes when saving while offline", async () => {
      setOnlineStatus(false);

      const project: CachedProject = {
        id: "offline_sync_proj",
        title: "Offline Craft",
        workspaceXml: "<xml></xml>",
        revision: 5,
        updatedAt: new Date().toISOString(),
      };

      await saveOfflineProject(project);

      const queue = await getPendingSyncQueue();
      expect(queue.length).toBeGreaterThanOrEqual(1);
      expect(getPendingSyncCount()).toBeGreaterThanOrEqual(1);

      const queuedProject = queue.find((item) => item.id === `proj_${project.id}`);
      expect(queuedProject).toBeDefined();
      expect(queuedProject?.type).toBe("project");
      expect(queuedProject?.data.title).toBe("Offline Craft");
    });

    it("supports manual enqueueing and clearing of sync queue", async () => {
      await queuePendingSync({
        id: "achievement_star_collected",
        type: "achievement",
        data: { starId: "s-42", score: 500 },
        timestamp: new Date().toISOString(),
      });

      expect(getPendingSyncCount()).toBe(1);
      const queue = await getPendingSyncQueue();
      expect(queue[0].id).toBe("achievement_star_collected");

      await clearPendingSyncQueue();
      expect(getPendingSyncCount()).toBe(0);
      expect(await getPendingSyncQueue()).toHaveLength(0);
    });
  });

  // -------------------------------------------------------------------------
  // 6. Service Worker Assets & Registration
  // -------------------------------------------------------------------------
  describe("Service Worker & Asset Cache Manifest", () => {
    it("defines standard cache name and essential studio routes", () => {
      expect(CACHE_NAME).toBe("littleminds-pwa-v1");
      expect(CORE_STATIC_ASSETS).toContain("/");
      expect(CORE_STATIC_ASSETS).toContain("/index.html");
      expect(CORE_STATIC_ASSETS).toContain("/manifest.json");
      expect(CORE_STATIC_ASSETS).toContain("/littleminds-mark.svg");
      expect(CORE_STATIC_ASSETS).toContain("/msimbo");
      expect(CORE_STATIC_ASSETS).toContain("/learn");
    });

    it("handles service worker registration gracefully when unsupported or in test env", async () => {
      const result = await registerServiceWorker();
      expect(result).toHaveProperty("registered");
      // In node / non-browser test environment, registered should be false without throwing
      expect(typeof result.registered).toBe("boolean");
    });
  });
});
