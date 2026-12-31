// Works offline: everything is saved at the first visit. The page itself is fetched fresh when there is a network.
const CACHE = "plantjammer-__VERSION__", FILES = __FILES__;
addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => skipWaiting())));
addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("plantjammer-") && k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener("fetch", e => {
  const url = new URL(e.request.url), home = new URL("./", location).pathname;
  // Only the app itself. A sign-in page or an api on the same address is none of our business, and must never be saved as the app.
  if (e.request.method !== "GET" || url.origin !== location.origin || !(url.pathname === home || FILES.some(f => new URL(f, location).pathname === url.pathname))) return;
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  if (e.request.mode === "navigate") e.respondWith(fetch(e.request).then(r => {
    // Signed out of a locked variant: show what the server says, and drop the saved copy.
    if (r.status === 401 || r.status === 403) { e.waitUntil(caches.delete(CACHE)); return r; }
    if (!r.ok || r.redirected) throw r; const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put("./", copy))); return r; }).catch(async () => (await caches.match("./")) ?? Response.error()));
  else e.respondWith(saved().then(r => r ?? fetch(e.request)));
});
