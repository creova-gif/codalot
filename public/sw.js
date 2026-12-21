/**
 * LittleMinds Progressive Web App Service Worker
 * Ensures 100% offline classroom, road trip, and travel readiness
 */

const CACHE_NAME = "littleminds-pwa-v1";

const CORE_STATIC_ASSETS = [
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
  "/gamepad"
];

// 1. Install Phase - Precache Core App Shell
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        // Cache assets with error resilience (don't break if one route is dynamic)
        return Promise.allSettled(
          CORE_STATIC_ASSETS.map((asset) =>
            cache.add(asset).catch((err) => {
              console.warn(`[SW] Precache skipped for ${asset}:`, err.message);
            })
          )
        );
      })
      .then(() => self.skipWaiting())
  );
});

// 2. Activate Phase - Clean Up Obsolete Caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("littleminds-") && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// 3. Fetch Phase - Intelligent Offline First & Stale-While-Revalidate
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Ignore non-GET requests and WebSocket connections
  if (request.method !== "GET" || url.protocol.startsWith("ws")) {
    return;
  }

  // Handle API Requests: Network First with Graceful Offline Fallback
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          return response;
        })
        .catch(() => {
          return new Response(
            JSON.stringify({
              offline: true,
              message: "Device is currently offline. Operating in local sandbox mode.",
            }),
            {
              status: 503,
              statusText: "Service Unavailable (Offline)",
              headers: { "Content-Type": "application/json" },
            }
          );
        })
    );
    return;
  }

  // Handle Navigation (HTML documents): Network First -> Fallback to cached index.html
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          return networkResponse;
        })
        .catch(async () => {
          const cachedResponse = await caches.match(request);
          if (cachedResponse) return cachedResponse;
          const fallback = await caches.match("/index.html");
          if (fallback) return fallback;
          return caches.match("/");
        })
    );
    return;
  }

  // Handle Static Assets (Images, Scripts, Styles, Fonts): Cache First with Background Revalidation
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      const fetchPromise = fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});
