const launchBrowser = require("./browser.cjs");
const assert = require("node:assert/strict");
(async () => {
  let b = await launchBrowser();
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
    await tap("music");
    assert(await p.evaluate(() => save.noMusic && music.paused && !save.mute));
    await tap("music");
    await p.waitForFunction(() => !music.paused && music.currentTime > 0);

    await tap("mute");
    await tap("map");
    assert(await p.isEnabled("[data-act=n1]"));
    assert(await p.isDisabled("[data-act=n2]"));
    await p.setViewportSize({ width: 844, height: 390 });
    await tap("n1");
    await tap("resume");
    assert.equal(await p.evaluate(() => l.p.ground), 3);
    await tap("pause");
    await tap("home");
    await p.waitForFunction(() => navigator.serviceWorker.controller);
    // WebKit intercepta la navegación antes del service worker cuando se usa
    // setOffline. tests/offline.cjs apaga un servidor real en ambos motores.
    if (process.env.BROWSER !== "webkit") await c.setOffline(true);
    await p.reload();
    assert.equal(await p.evaluate(() => save.open), 1);
    await tap("start");
    assert.equal(await p.evaluate(() => l.n), 1);
    assert.equal(await p.evaluate(() => l.p.ground), 3);
    assert(await p.evaluate(() => save.calm && save.mute));
    const jumps = await p.evaluate(() => l.jumps);
    await p.mouse.move(420, 180);
    await p.mouse.down();
    await p.mouse.move(420, 380);
    await p.waitForSelector(".hint.cancel");
    await p.mouse.up();
    assert.equal(await p.evaluate(() => l.jumps), jumps);
    await p.mouse.move(405, 150);
    await p.mouse.down();
    await p.setViewportSize({ width: 375, height: 740 });
    await p.waitForSelector("[data-screen=pause]");
    await p.mouse.up();
    await tap("play");
    assert.equal(await p.evaluate(() => l.jumps), jumps);
    // Interrupciones del sistema mientras el jugador está apuntando.
    await p.mouse.move(192, 310);
    await p.mouse.down();
    await p.evaluate(() =>
      canvas.dispatchEvent(
        new PointerEvent("pointercancel", { pointerId: aim.id }),
      ),
    );
    await p.mouse.up();
    await p.waitForSelector("[data-screen=pause]");
    assert.equal(await p.evaluate(() => l.jumps), jumps);
    await tap("play");
    await p.evaluate(() => window.dispatchEvent(new Event("pagehide")));
    await p.waitForSelector("[data-screen=pause]");
    assert(await p.evaluate(() => music.paused));
    await tap("play");
    assert.equal(await p.evaluate(() => l.p.ground), 3);
    // Una partida de prueba completa permite revisar los epílogos sin saltarse
    // el bloqueo de la tercera opción cuando falta una luz.
    await p.evaluate(() => {
      save.open = 19;
      for (let n = 0; n < 20; n++)
        save.best[n] = { stars: n === 0 ? 2 : 3, jumps: 15 };
      persist();
    });
    await p.reload();
    await tap("map");
    await tap("finals");
    assert.equal(await p.locator("[data-act=all]").count(), 0);
    await tap("sun");
    await p.waitForTimeout(300);
    await tap("map");
    await tap("finals");
    await tap("hand");
    await p.waitForTimeout(300);
    await p.evaluate(() => {
      save.best[0].stars = 3;
      persist();
    });
    await p.setViewportSize({ width: 320, height: 568 });
    await tap("map");
    await tap("finals");
    await tap("all");
    await p.waitForTimeout(300);
    assert.equal(await p.evaluate(() => save.endings.length), 3);
    await tap("home");
    assert.deepEqual(errors, []);
    console.log(
      "Touch, air jump, progression, settings, rotation and reload passed",
    );
  } finally {
    await b.close();
  }
})();
