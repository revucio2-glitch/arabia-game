// ARABIA - Die verlorene Sprache (Offline-First PWA Service Worker v3.1.0 – Studio Neural Voices)
const CACHE_NAME = "arabia-3d-offline-v3.1.0";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./vendor/arabia_three.min.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./fonts/Amiri-Regular.woff2",
  "./fonts/Amiri-Bold.woff2",
  "./audio/manifest.json",
  "./scenes/stadt.jpg",
  "./scenes/basar.jpg",
  "./scenes/karawanserei.jpg",
  "./scenes/apotheke.jpg",
  "./scenes/oase.jpg",
  "./scenes/garten.jpg",
  "./scenes/hafen.jpg",
  "./scenes/bergdorf.jpg",
  "./scenes/insel.jpg",
  "./scenes/salzsee.jpg",
  "./scenes/wueste.jpg",
  "./scenes/schmiede.jpg",
  "./scenes/palast.jpg",
  "./scenes/universitaet.jpg",
  "./scenes/observatorium.jpg",
  "./scenes/schlucht.jpg",
  "./scenes/zitadelle.jpg",
  "./scenes/himmelsbruecke.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((resp) => {
        if (resp && resp.status === 200 && resp.type === "basic") {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
        }
        return resp;
      }).catch(() => caches.match("./index.html"));
    })
  );
});
