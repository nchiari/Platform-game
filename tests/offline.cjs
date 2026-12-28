const launchBrowser = require("./browser.cjs");
const http = require("node:http"),
  fs = require("node:fs"),
  assert = require("node:assert/strict");
const types = {
  js: "text/javascript",
  html: "text/html",
  mp3: "audio/mpeg",
  png: "image/png",
  webp: "image/webp",
  woff2: "font/woff2",
  webmanifest: "application/manifest+json",
};
(async () => {
  const server = http.createServer((req, res) => {
    const name = req.url === "/" ? "index.html" : req.url.slice(1);
    const mime = types[name.split(".").at(-1)];
    if (!mime || !/^[a-z0-9.-]+$/.test(name) || !fs.existsSync(name)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { "Content-Type": mime, "Cache-Control": "no-store" });
    fs.createReadStream(name).pipe(res);
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const url = "http://127.0.0.1:" + server.address().port + "/";
  const b = await launchBrowser();
  try {
    let p = await b.newPage({
      isMobile: true,
      hasTouch: true,
      viewport: { width: 390, height: 844 },
    });
    p.setDefaultTimeout(9000);
    await p.goto(url);
    await p.waitForFunction(() => navigator.serviceWorker.controller);
    await p.tap("[data-act=start]");
    await p.tap("[data-act=play]");
    await p.touchscreen.tap(216, 590);
    await p.waitForFunction(() => l.p.ground === 1);
    server.close();
    server.closeAllConnections();
    await assert.rejects(fetch(url));
    await p.reload();
    await p.tap("[data-act=start]");
    assert.equal(await p.evaluate(() => l.p.ground), 1);
    await p.waitForFunction(() => music.currentTime > 0);
    const range = await p.evaluate(async () => {
      const r = await fetch("song.mp3", { headers: { Range: "bytes=0-1" } });
      return [r.status, (await r.arrayBuffer()).byteLength];
    });
    assert.deepEqual(range, [206, 2]);
    console.log(
      "Offline cold server, progress, audio and range requests passed",
    );
  } finally {
    server.close();
    await b.close();
  }
})();
