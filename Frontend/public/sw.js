const CACHE_NAME = "otakin-cpns-v1";
const STATIC_FILES = ["/", "/index.html", "/manifest.json", "/icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_FILES))
  );
  self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  // Jangan cache panggilan API PHP agar data XP/ranking selalu segar
  if (event.request.url.includes("/backend/api/")) return;

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
