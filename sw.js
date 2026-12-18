// Otin3d Panel: uygulama kabuğunu önbellekler (sayfa her zaman önce internetten denenir, böylece güncellemeler hemen gelir).
const CACHE = "otin3d-v2-19";
const SHELL = ["./", "index.html", "manifest.webmanifest", "img/logo.jpg", "img/icon-192.png", "img/icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return; // Supabase ve CDN istekleri önbelleğe alınmaz
  if (u.pathname.endsWith("/sw.js")) return; // sürüm kontrolü hep internetten
  const page = e.request.mode === "navigate"; // sayfa, tarayıcının 10 dakikalık kopyasından değil sunucudan gelsin
  e.respondWith((page ? fetch(e.request.url, {cache:"no-cache", credentials:"same-origin"}) : fetch(e.request)).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; })
    .catch(() => caches.match(e.request).then(m => m || caches.match("index.html"))));
});
