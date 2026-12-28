const launchBrowser = require("./browser.cjs");
const assert = require("node:assert/strict");
(async () => {
  const b = await launchBrowser();
  try {
    const p = await b.newPage({
      hasTouch: true,
      isMobile: true,
      serviceWorkers: "block",
      reducedMotion: "reduce",
    });
    await p.goto(process.argv[2] || "http://127.0.0.1:4137/");
    await p.evaluate(() => document.fonts.ready);
    const sizes = [
      [320, 568],
      [390, 844],
      [568, 320],
      [812, 375],
      [932, 430],
    ];
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height });
      const result = await p.evaluate(() => {
        let issues = [];
        function check(n) {
          const el = document.querySelector(".panel");
          if (
            el.scrollWidth > el.clientWidth + 1 ||
            el.scrollHeight > el.clientHeight + 1
          )
            issues.push([
              mode,
              n,
              el.scrollWidth - el.clientWidth,
              el.scrollHeight - el.clientHeight,
            ]);
        }
        save.open = 19;
        for (let n = 0; n < 20; n++) {
          save.best[n] = { jumps: 24, stars: 3 };
          start(n);
          check(n);
          pause();
          check(n);
          l.lights.forEach((light) => (light.got = true));
          win();
          check(n);
        }
        map();
        check(0);
        for (let i = 0; i < 4; i++) {
          memory(i);
          check(i);
        }
        return issues;
      });
      console.log([width, height], result.length, result.slice(0, 7));
      assert.deepEqual(result, []);
    }
  } finally {
    await b.close();
  }
})();
