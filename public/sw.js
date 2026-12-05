const CACHE_NAME = "country-explorer-shell-v1";
const APP_SCOPE = self.registration.scope;
const APP_URL = new URL("./", APP_SCOPE).href;
const CORE_URLS = [
  APP_URL,
  new URL("manifest.webmanifest", APP_SCOPE).href,
  new URL("icons/icon-192.png", APP_SCOPE).href,
  new URL("icons/icon-512.png", APP_SCOPE).href,
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_URLS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("country-explorer-shell-") && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  if (request.mode === "navigate") {
    const networkResponse = fetch(request);
    event.waitUntil(networkResponse.then((response) => {
      if (response.ok) return caches.open(CACHE_NAME).then((cache) => cache.put(APP_URL, response.clone()));
    }).catch(() => {}));
    event.respondWith(networkResponse.catch(async () => (await caches.match(APP_URL)) || Response.error()));
    return;
  }

  const url = new URL(request.url);
  if (url.origin === self.location.origin) {
    event.respondWith(caches.match(request).then((cached) => cached || fetch(request)));
    return;
  }

  if (request.destination === "image" || request.destination === "font" || request.destination === "style") {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request).then((response) => {
        if (response.ok || response.type === "opaque") event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, response.clone())));
        return response;
      })),
    );
  }
});
