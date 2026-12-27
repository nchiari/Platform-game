const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  let b = await chromium.launch({
    executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  });
  try {
    let c = await b.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    let p = await c.newPage(),
      errors = [];
    p.setDefaultTimeout(7500);
    p.on("pageerror", (e) => errors.push(String(e)));
    await p.goto(process.argv[2] || "http://127.0.0.1:4137/");
    let tap = (a) => p.tap('[data-act="' + a + '"]');
    await tap("start");
    await tap("play");
    async function jump(j) {
      await p.waitForTimeout(600);
      let [x, y] = await p.evaluate(
        (j) => [
          (sx(l.pads[j].x) * innerWidth) / W,
          (sy(l.pads[j].y) * innerHeight) / H,
        ],
        j,
      );
      await p.touchscreen.tap(x, y);
      await p.waitForFunction((j) => l.p.ground === j, j);
    }
    for (let j = 1; j <= 5; j++) await jump(j);
    await tap("next");
    await tap("play");
    await jump(1);
    await jump(2);
    let land = async () =>
      p.evaluate(() => [
        (sx(l.pads[3].x) * innerWidth) / W,
        (sy(l.pads[3].y) * innerHeight) / H,
      ]);
    await p.waitForTimeout(500);
    await p.touchscreen.tap(...(await land()));
    await p.waitForFunction(() => l.p.y > 254);
    await p.touchscreen.tap(...(await land()));
    await p.waitForFunction(() => l.p.ground === 3);
    await tap("pause");
    await tap("calm");
    await tap("mute");
    await tap("map");
    assert(await p.isEnabled("[data-act=n1]"));
    assert(await p.isDisabled("[data-act=n2]"));
    await p.setViewportSize({ width: 844, height: 390 });
    await tap("n1");
    await tap("play");
    await tap("pause");
    await tap("home");
    await p.waitForFunction(() => navigator.serviceWorker.controller);
    await c.setOffline(true);
    await p.reload();
    assert.equal(await p.evaluate(() => save.open), 1);
    await tap("start");
    await tap("play");
    assert.equal(await p.evaluate(() => l.n), 1);
    assert.deepEqual(errors, []);
    console.log(
      "Touch, air jump, progression, settings, rotation and offline reload passed",
    );
  } finally {
    await b.close();
  }
})();
