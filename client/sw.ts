/**
 * Service Worker Registration and Offline Asset Cache Controller
 * Manages client-side PWA lifecycle for LittleMinds studio.
 */

export const CACHE_NAME = "littleminds-pwa-v1";

export const CORE_STATIC_ASSETS = [
  "/",
  "/index.html",
  "/manifest.json",
  "/littleminds-mark.svg",
  "/favicon.ico",
  "/placeholder.svg",
  "/msimbo",
  "/learn",
  "/onboarding",
  "/parents",
  "/about",
  "/gamepad",
];

export interface SWRegistrationResult {
  registered: boolean;
  registration?: ServiceWorkerRegistration;
  error?: Error;
}

/**
 * Register the Service Worker for offline classroom readiness
 */
export async function registerServiceWorker(
  scriptUrl: string = "/sw.js"
): Promise<SWRegistrationResult> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return { registered: false };
  }

  try {
    const registration = await navigator.serviceWorker.register(scriptUrl, {
      scope: "/",
    });

    registration.addEventListener("updatefound", () => {
      const installingWorker = registration.installing;
      if (installingWorker) {
        installingWorker.addEventListener("statechange", () => {
          if (
            installingWorker.state === "installed" &&
            navigator.serviceWorker.controller
          ) {
            console.log(
              "[LittleMinds PWA] New version available for offline use."
            );
          }
        });
      }
    });

    return { registered: true, registration };
  } catch (error: any) {
    console.warn("[LittleMinds PWA] Service worker registration failed:", error);
    return { registered: false, error };
  }
}

/**
 * Unregister service worker (useful for development reset or testing)
 */
export async function unregisterServiceWorker(): Promise<boolean> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return false;
  }
  try {
    const registration = await navigator.serviceWorker.getRegistration();
    if (registration) {
      return await registration.unregister();
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Precache specific 3D voxel models, sound effects, or mission packages on-demand
 */
export async function cacheStudioAssets(urls: string[]): Promise<boolean> {
  if (typeof window === "undefined" || !("caches" in window)) {
    return false;
  }
  try {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(urls.map((url) => cache.add(url)));
    return true;
  } catch (err) {
    console.warn("[LittleMinds PWA] Failed caching studio assets:", err);
    return false;
  }
}

/**
 * Check if a specific URL is available offline in the cache
 */
export async function isAssetCached(url: string): Promise<boolean> {
  if (typeof window === "undefined" || !("caches" in window)) {
    return false;
  }
  try {
    const match = await caches.match(url);
    return Boolean(match);
  } catch {
    return false;
  }
}

/**
 * Clear all LittleMinds offline caches
 */
export async function clearAllCaches(): Promise<boolean> {
  if (typeof window === "undefined" || !("caches" in window)) {
    return false;
  }
  try {
    const keys = await caches.keys();
    const deletions = keys
      .filter((k) => k.startsWith("littleminds-"))
      .map((k) => caches.delete(k));
    await Promise.all(deletions);
    return true;
  } catch {
    return false;
  }
}

/**
 * Initialize Service Worker in non-test browser runtime
 */
if (
  typeof window !== "undefined" &&
  process.env.NODE_ENV !== "test" &&
  "serviceWorker" in navigator
) {
  window.addEventListener("load", () => {
    registerServiceWorker().catch(() => {});
  });
}
