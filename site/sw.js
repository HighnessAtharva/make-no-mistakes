/* Make No Mistakes service worker.
   Pages and data: network first, so a new deploy shows at once, with the cache as the offline fallback.
   Images, fonts, avatars and clips: cache first, so a second visit loads them from disk. */
const VERSION = "mnm-v12";
const STATIC = `${VERSION}-static`;
const MEDIA = `${VERSION}-media`;
const SHELL = ["./", "poteto", "css/style.css", "css/poteto.css", "css/strip.css", "js/app.js", "js/game.js", "js/poteto.js", "js/strip.js", "js/pass.js", "js/share.js", "js/newsletter.js", "js/data.js"];

self.addEventListener("install", (e) => { e.waitUntil(caches.open(STATIC).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const isMedia = (url) => /\.(webp|png|jpe?g|gif|woff2?)$/i.test(url.pathname) || /ytimg\.com|fonts\.(gstatic|googleapis)\.com/.test(url.host);

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  const url = new URL(req.url);
  if (isMedia(url)) {
    e.respondWith(caches.open(MEDIA).then(async (c) => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === "opaque") c.put(req, res.clone());
      return res;
    }));
    return;
  }
  if (url.origin === location.origin) {
    e.respondWith(fetch(req).then((res) => { const copy = res.clone(); caches.open(STATIC).then((c) => c.put(req, copy)); return res; }).catch(() => caches.match(req)));
  }
});
