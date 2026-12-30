// Works offline: everything is saved at the first visit. The page itself is fetched fresh when there is a network.
const CACHE = "plantjammer-__VERSION__", FILES = __FILES__;
addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => skipWaiting())));
addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("plantjammer-") && k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  if (e.request.mode === "navigate") e.respondWith(fetch(e.request).then(r => { if (!r.ok) throw r; const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put("./", copy))); return r; }).catch(async () => (await caches.match("./")) ?? Response.error()));
  else e.respondWith(saved().then(r => r ?? fetch(e.request)));
});
