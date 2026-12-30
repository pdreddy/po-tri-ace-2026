// Lets the installed app open without a connection. The network always comes
// first, so nobody sees an old page or old scores while online. Sign-in and
// changes never pass through here.
const cacheName = "triace-1";
const shell = "/"; // Every page is the same HTML.
const files = [
  shell, "/app.js", "/app.css", "/archivo-latin-wdth-normal.woff2",
  "/triace-logo.png", "/pprc-logo.webp", "/icon-192.png",
];
const season = "/api/season";

self.addEventListener("install", (e) =>
  e.waitUntil(
    caches.open(cacheName).then((c) => c.addAll(files)).then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith("triace-") && k !== cacheName).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
async function answer(request, key) {
  const cache = await caches.open(cacheName);
  try {
    const fresh = await fetch(request);
    if (fresh.ok && !fresh.redirected) await cache.put(key, fresh.clone()).catch(() => {});
    return fresh;
  } catch (e) {
    const saved = await cache.match(key);
    if (!saved) throw e;
    if (key !== season) return saved;
    // The page tells visitors that these scores are not fresh.
    const headers = new Headers(saved.headers);
    headers.set("X-Saved-Copy", "1");
    return new Response(saved.body, { headers });
  }
}
self.addEventListener("fetch", (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  if (request.mode === "navigate") e.respondWith(answer(request, shell));
  else if (url.pathname === season || files.includes(url.pathname))
    e.respondWith(answer(request, url.pathname));
});
