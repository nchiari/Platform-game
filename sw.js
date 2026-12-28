// Cada versión se instala de forma atómica. Una partida abierta conserva su versión.
const version = "hibana-v6";
const files = [
  "./",
  "index.html",
  "game.js",
  "engine.js",
  "art.js",
  "world.js",
  "valley.webp",
  "frost.webp",
  "moon.webp",
  "dusk.webp",
  "song.mp3",
  "pixelify-sans-latin-700-normal.woff2",
  "manifest.webmanifest",
  "icon192.png",
  "icon512.png",
];
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches
      .open(version)
      .then((cache) =>
        cache.addAll(
          files.map((file) => new Request(file, { cache: "reload" })),
        ),
      ),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (let name of await caches.keys())
        if (name.startsWith("hibana-") && name !== version)
          await caches.delete(name);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope))
    return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(version);
      const res = await cache.match(req, { ignoreSearch: true });
      if (!res) return fetch(req);
      const match = req.headers.get("range")?.match(/^bytes=(\d+)-(\d*)$/);
      if (!match) return res;
      const bytes = await res.arrayBuffer(),
        start = Number(match[1]),
        end = Math.min(
          match[2] ? Number(match[2]) : Infinity,
          bytes.byteLength - 1,
        );
      if (start > end) return new Response(null, { status: 416 });
      return new Response(bytes.slice(start, end + 1), {
        status: 206,
        headers: {
          "Content-Range":
            "bytes " + start + "-" + end + "/" + bytes.byteLength,
          "Content-Length": end - start + 1,
          "Content-Type": res.headers.get("Content-Type"),
          "Accept-Ranges": "bytes",
        },
      });
    })(),
  );
});
