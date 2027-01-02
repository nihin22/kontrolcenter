// Keeps the app working without internet: it saves the app's own files, the fonts and the 3D engine.
// Your data is never sent anywhere and never passes through here: it lives in the device's localStorage.
const CACHE = "kontrolcenter-v10";
const FILES = ["./", "index.html", "body3d.js", "manifest.webmanifest", "icon.svg", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))); self.clients.claim(); });
// the page itself: try the network first so updates arrive, fall back to the saved copy offline
self.addEventListener("fetch", (e) => {
  const r = e.request; if (r.method !== "GET") return;
  e.respondWith(fetch(r).then((res) => { if (res.ok && (new URL(r.url).origin === location.origin || r.url.includes("fonts.") || r.url.startsWith("https://unpkg.com/three@"))) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(r, copy)); } return res; })
    .catch(() => caches.match(r).then((m) => m || caches.match("index.html"))));
});
