const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  });
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    await p.goto(process.argv[2] || "http://127.0.0.1:4137/");
    await p.evaluate(() => {
      start(1);
      play();
      const pad = l.pads[2];
      Object.assign(l.p, { ground: 2, x: pad.x, y: pad.y });
      cam = pad.y - 50;
    });
    const tap = (a) => p.tap("[data-act=" + a + "]");
    const snap = async (name) => {
      if (process.env.SHOTS)
        await p.screenshot({ path: process.env.SHOTS + "/" + name + ".png" });
    };
    await tap("pause");
    await tap("assist");
    await p.waitForTimeout(350);
    await snap("pause");
    await tap("play");
    const coords = () =>
      p.evaluate(() => [
        (sx(l.pads[3].x) * innerWidth) / W,
        (sy(l.pads[3].y) * innerHeight) / H,
      ]);
    await p.mouse.move(...(await coords()));
    await p.mouse.down();
    await p.waitForFunction(() => aim?.plan?.second);
    const dest = await p.evaluate(() => aim.plan.second.at(-1));
    assert.equal(dest.ground, 3);
    await snap("aim");
    await p.mouse.up();
    await p.waitForFunction(() => suspended);
    const apex = await p.evaluate(() => [l.time, l.p.y, l.p.vy]);
    assert(Math.abs(apex[1] - 283.5) < 1e-8);
    assert.equal(apex[2], 0);
    await p.waitForTimeout(400);
    assert.equal(await p.evaluate(() => l.time), apex[0]);
    await snap("stop");
    await p.mouse.move(...(await coords()));
    await p.mouse.down();
    await p.mouse.move(200, 820);
    await p.mouse.up();
    assert(await p.evaluate(() => suspended && l.p.ready));
    await tap("pause");
    await tap("play");
    assert(await p.evaluate(() => suspended));
    await p.touchscreen.tap(...(await coords()));
    await p.waitForFunction(() => l.p.ground === 3);
    assert(Math.abs((await p.evaluate(() => l.p.x)) - dest.x) < 1);
    assert.deepEqual(errors, []);
    console.log(
      "Long jump preview, assist, cancellation and exact landing passed",
    );
  } finally {
    await b.close();
  }
})();
