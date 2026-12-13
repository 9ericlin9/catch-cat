/* 先給留在裝置裡的檔案（沒網路也能開），同時在背景換成新的，下次打開就是新版 */
const NAME = "catch-cat-1", FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("catch-cat-") && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  const key = r.mode === "navigate" ? "./" : r;
  const net = fetch(r, { cache: "no-cache" }).then(res => {
    if (!res.ok) return res;
    const copy = res.clone();
    return caches.open(NAME).then(c => c.put(key, copy)).then(() => res, () => res);
  });
  e.waitUntil(net.catch(() => {}));
  e.respondWith(caches.open(NAME).then(c => c.match(key)).then(hit => hit || net));
});
