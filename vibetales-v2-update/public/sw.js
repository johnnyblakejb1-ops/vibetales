// ============================================================
// VibeTales service worker.
// Makes the site installable as an app and gives it a small
// offline fallback. New content always comes from the network
// first — the cache is only a safety net.
// ============================================================
const CACHE = "vibetales-v1";
const PRECACHE = ["/", "/manifest.json", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(PRECACHE))
      .catch(() => {})
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  if (!request.url.startsWith(self.location.origin)) return;
  // Never cache the story inbox, owner room, or community page.
  if (request.url.includes("/api/") || request.url.includes("/admin") || request.url.includes("/community")) {
    return;
  }
  event.respondWith(
    fetch(request)
      .then((res) => {
        const copy = res.clone();
        caches
          .open(CACHE)
          .then((c) => c.put(request, copy))
          .catch(() => {});
        return res;
      })
      .catch(() => caches.match(request).then((hit) => hit || caches.match("/"))),
  );
});

// ============================================================
// Push notifications — the owner broadcasts from the Owner Room.
// Payload shape: { title, body, url }
// ============================================================
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "VibeTales", body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "VibeTales";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "Something new just landed.",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      tag: "vibetales-" + Date.now(),
      data: { url: data.url || "/" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && "focus" in client) {
          return client.focus();
        }
      }
      return self.clients.openWindow(url);
    }),
  );
});
