// Reproduce las soluciones con toques de Chromium en una partida limpia.
// Avanza el reloj por pasos para que la carga de la máquina no altere el salto.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const routes = require("./routes.cjs");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  });
  try {
    const page = await browser.newPage({
      isMobile: true,
      hasTouch: true,
      viewport: { width: 360, height: 760 },
      serviceWorkers: "block",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => {
      window.requestAnimationFrame = () => 0;
    });
    await page.goto(process.argv[2] || "http://127.0.0.1:4137/");
    const click = (act) =>
      page.evaluate(
        (a) => document.querySelector('[data-act="' + a + '"]').click(),
        act,
      );
    await click("start");
    for (let [n, route] of routes.entries()) {
      await click("play");
      for (let [i, step] of route.entries()) {
        const touch = async (delay) => {
          const [x, y, jumps] = await page.evaluate(
            ({ i, step, delay }) => {
              for (let k = 0; k < delay; k++) update();
              cam = Math.max(0, l.p.y - 50);
              frame(last);
              const pad = l.pads[i + 1];
              return [sx(pos(pad, l.time) + step.offset), sy(pad.y), l.jumps];
            },
            { i, step, delay },
          );
          await page.touchscreen.tap(x, y);
          assert.equal(
            await page.evaluate(() => l.jumps),
            jumps + 1,
            "toque " + n + "/" + i,
          );
        };
        await touch(step.wait);
        if (step.boost) await touch(step.boost);
        const state = await page.evaluate(() => {
          for (let k = 0; k < 240 && mode === "play" && l.p.ground < 0; k++)
            update();
          frame(last);
          return [mode, l.p.ground];
        });
        assert.deepEqual(
          state,
          [i === route.length - 1 ? "clear" : "play", i + 1],
          "aterrizaje " + n + "/" + i,
        );
      }
      assert.equal(
        await page.evaluate(
          () => JSON.parse(localStorage.hibana1).best[l.n].stars,
        ),
        3,
        "guardado al cruzar la puerta",
      );
      const count = await page.evaluate(() => {
        for (let k = 0; k < 18; k++) frame(last + 50);
        return total();
      });
      assert.equal(count, (n + 1) * 3, "luces en " + n);
      assert(
        await page.evaluate(() =>
          document.querySelector("aside p")?.textContent.includes(journal[l.n]),
        ),
        "carta " + n,
      );
      if (n % 5 === 4) {
        await click("read" + Math.floor(n / 5));
        assert.equal(await page.evaluate(() => mode), "memory");
        await click("results");
      }
      await click("next");
    }
    await click("all");
    assert.equal(await page.evaluate(() => mode), "ending");
    assert.deepEqual(errors, []);
    console.log("Campaña táctil completa, 60 luces y final secreto");
  } finally {
    await browser.close();
  }
})();
