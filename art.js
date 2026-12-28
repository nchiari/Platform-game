const canvas = document.querySelector("canvas"),
  g = canvas.getContext("2d"),
  ui = document.querySelector("main"),
  sky = document.querySelector("#sky");
const lowMotion = matchMedia("(prefers-reduced-motion: reduce)");
let W,
  H,
  t = 0;
function resize() {
  let scale = Math.min(innerWidth / 360, innerHeight / 586);
  W = canvas.width = Math.round(innerWidth / scale);
  H = canvas.height = Math.round(innerHeight / scale);
  g.imageSmoothingEnabled = false;
}
resize();
addEventListener("resize", resize);
const ink = "#081829",
  cream = "#fff4c9",
  gold = "#ffbc48",
  fire = "#ff4725",
  aqua = "#70ffe4",
  sin = Math.sin,
  round = Math.round;
function box(x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(round(x), round(y), round(w), round(h));
}
function glow(x, y, r, c) {
  let grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, c);
  grad.addColorStop(1, c.slice(0, 7) + "00");
  box(x - r, y - r, r * 2, r * 2, grad);
}
function star(x, y, r, c) {
  box(x - r, y, r * 2 + 1, 1, c);
  box(x, y - r, 1, 2 * r + 1, c);
  if (r > 2) box(x - 1, y - 1, 3, 3, c);
}
function random(i) {
  let z = sin(i * 452.32) * 43758;
  return z - Math.floor(z);
}
function ember(x, y, s = 1) {
  g.save();
  g.translate(round(x), round(y));
  g.scale(s, s);
  glow(0, 0, 17, "#ff9126cc");
  box(-4, -3, 9, 7, fire);
  box(-3, -6, 6, 11, "#ff811c");
  box(0, -9, 2, 6, gold);
  box(-2, -4, 5, 8, gold);
  box(-1, -1, 3, 5, cream);
  g.restore();
}
const skin = {
  k: ink,
  w: "#fff9dc",
  p: "#ffcc95",
  r: "#ee3523",
  b: "#b42629",
  o: "#ed8550",
  d: "#774049",
  y: gold,
};
function sprite(rows, x, y) {
  rows.forEach((row, j) =>
    [...row].forEach((a, i) => {
      if (skin[a]) box(x + i, y + j, 1, 1, skin[a]);
    }),
  );
}
function fox(x, y, s, dir, air = false, ready = true) {
  g.save();
  g.translate(round(x), round(y));
  g.scale(s * dir, s);
  const wag = round(sin(t * 4)),
    breathe = air ? 0 : round(sin(t * 3) * 0.65);
  sprite(
    [
      "...kkk",
      "..kwwpk",
      ".kwwwwkkk",
      "kwwwppwwwkk",
      "kwwpwwwwwwwk",
      "kppwwwwwwwwpk",
      ".kowwwwwwwwppk",
      "..kooppppppppk",
      "...kkooooopkk",
      ".....kkkkkk",
    ],
    -20,
    -13 + wag,
  );
  sprite(
    [
      "....kkkkkk",
      "..kkwwwwppk",
      ".kwwwwwwwwwk",
      "kwwwwwwwwwwwk",
      "kpppppwwwwwpk",
      ".kooppwwwwwpk",
      "..kkppppppkk",
      "....kkkkkk",
    ],
    -10,
    -10,
  );
  sprite(
    air
      ? ["kkppkk....kppkk", "kkkk.......kkkk"]
      : [".kpwkpk.kpwkpk", ".kwwkkk.kwwkkk", ".kkkk...kkkk"],
    -9,
    -3,
  );
  for (let i = 0; i < 17; i++) {
    let h = round(1.7 * sin(i * 0.36 - t * 6));
    box(-3 - i, -12 + h, 1, 3, "#9b1d29");
    box(-3 - i, -12 + h, 1, 2, fire);
  }
  sprite(
    [
      "k.........k",
      "kk.......kk",
      "kwk.....kwk",
      "kwpkkkkkwpk",
      "kprwwwwwrpk",
      "kwwwwwwwwwpk",
      "kwwwwwwwwwwk",
      "kwwwrwwwwrwk",
      "kwwpwwwwwwwpk",
      "kwwwwwwwwwwwkk",
      "kppwwwwwwwwwpk",
      ".kpppwwwwwppk",
      "..kkooppppkk",
      "...kkkkkkk",
    ],
    -5,
    -21 + breathe,
  );
  if (t % 4 > 0.13) {
    box(1, -13 + breathe, 2, 2, ink);
    box(6, -13 + breathe, 1, 2, ink);
  } else box(1, -12, 2, 1, ink);
  box(8, -12 + breathe, 2, 1, ink);
  box(-5, -9 + breathe, 11, 2, fire);
  box(-4, -7 + breathe, 9, 1, "#a92026");
  box(4, -7 + breathe, 2, 2, gold);
  if (ready) ember(-16, -16 + wag, 0.56);
  g.restore();
}
function lamp(x, y, s) {
  g.save();
  g.translate(round(x), round(y));
  g.scale(s, s);
  box(-1, -36, 2, 25, ink);
  box(-2, 9, 4, 8, "#a82f21");
  box(-1, 15, 2, 5, fire);
  glow(0, 0, 32, "#ff973eb0");
  box(-7, -10, 14, 20, ink);
  box(-9, -7, 18, 14, "#852330");
  box(-7, -8, 14, 16, fire);
  box(-5, -8, 10, 16, "#ff9132");
  box(-3, -7, 6, 14, "#ffdc62");
  for (let j = -6; j <= 6; j += 4) box(-8, j, 16, 1, "#b6442580");
  box(-6, -11, 12, 2, ink);
  box(-6, 9, 12, 2, ink);
  g.restore();
}
function gate(x, y, lit) {
  g.save();
  g.translate(round(x), round(y));
  if (lit) {
    glow(0, -28, 57, "#ffae43cd");
    box(-16, -48, 32, 48, "#fff29155");
  }
  for (let a of [-22, 22]) {
    box(a - 5, -62, 10, 62, ink);
    box(a - 3, -60, 6, 54, "#b12d22");
    box(a - 3, -60, 2, 52, "#ff6935");
    box(a - 6, -10, 12, 10, ink);
    box(a - 6, -9, 12, 2, gold);
  }
  box(-33, -52, 66, 6, ink);
  box(-33, -52, 66, 3, fire);
  box(-32, -61, 64, 5, fire);
  for (let i = -40; i <= 40; i++) {
    let dy = round((i / 40) ** 6 * 6);
    box(i, -67 - dy, 1, 7, ink);
    box(i, -61 - dy, 1, 2, "#ff7538");
  }
  box(-5, -61, 10, 15, gold);
  box(-4, -60, 8, 13, ink);
  if (lit) star(0, -54, 3, cream);
  lamp(30, -29, 0.61);
  lamp(-30, -29, 0.61);
  g.restore();
}
// Las piedras se desplazan enteras. Solo cambia su ubicación en pantalla.
const rocks = new Map();
function rock(x, y, w, h, seed = 0, kind = "") {
  const region = l && mode !== "ending" ? Math.floor(l.n / 5) : 0;
  const key = [w, h, seed, kind, region].join(":");
  let tile = rocks.get(key);
  if (!tile) {
    tile = document.createElement("canvas");
    tile.width = w + 8;
    tile.height = h + 25;
    const ctx = tile.getContext("2d");
    paintRock(w / 2 + 2, 9, w, h, seed, kind, region, (dx, dy, dw, dh, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(round(dx), round(dy), round(dw), round(dh));
    });
    if (rocks.size >= 32) rocks.delete(rocks.keys().next().value);
    rocks.set(key, tile);
  }
  g.drawImage(tile, round(x - w / 2) - 2, round(y) - 9);
}
const grass = [
  ["#297463", "#78b046", "#d0de69", "#9dd44b"],
  ["#326693", "#7ca9e9", "#f4f7ff", "#b0cafa"],
  ["#594578", "#a36bd3", "#ffd0ed", "#c693ff"],
  ["#783837", "#d65a33", "#ffdc80", "#ff8b54"],
];
function paintRock(x, y, w, h, seed, kind, region, box) {
  const [base, top, edge, blade] = grass[region];
  let left = round(x - w / 2),
    ice = kind === "c";
  box(left, y, w, 12, ink);
  for (let i = 0; i < w; i += 4) {
    let u = random(seed + i),
      v = random(seed + i + 77),
      depth = round(
        (0.44 + 0.56 * sin((i / w) * Math.PI)) * (0.5 + u * 0.5) * h,
      );
    box(left + i, y + 4, 4, depth, ink);
    box(left + i, y + 4, 4, depth * 0.7, u > 0.48 ? "#14364a" : "#10283e");
    box(left + i, y + 3, 3, depth * 0.43, v > 0.55 ? "#235458" : "#194051");
    box(left + i, y + 3, 4, 3 + u * 5, ice ? "#279eae" : base);
    box(left + i, y, 4, 3 + v * 3, ice ? aqua : top);
    box(left + i, y, 4, 2, ice ? cream : edge);
    if (v > 0.55 && !ice) {
      box(left + i, y - u * 5, 1, 5, blade);
      if (u > 0.76) box(left + i - 1, y - u * 6, 3, 2, fire);
    }
    if (h > 40 && v > 0.68) {
      box(left + i, y + 7, 1, u * 34, "#388459");
      box(left + i - 1, y + 7 + u * 27, 3, 3, "#579346");
    }
  }
  if (ice) {
    for (let i = 6; i < w - 3; i += 9) {
      let len = 5 + round(random(seed + i) * 11);
      box(left + i, y + 8, 4, len, "#28bbcb");
      box(left + i + 1, y + 11, 2, len, "#99fdff");
    }
  }
  if (ice)
    for (let i = 0; i < 5; i++) box(x + i - 2, y + i * 2, 2, 3, "#225079");
}
// Los topes muestran hasta dónde se desplaza el centro de la barca.
function ferry(x, y, w, center) {
  for (let i = -30; i <= 30; i += 5) box(center + i, y + 22, 2, 1, "#fff2b991");
  for (let d of [-1, 1]) star(center + 30 * d, y + 22, 2, gold);
  const left = x - w / 2;
  box(left, y, w, 12, ink);
  box(left + 3, y + 2, w - 6, 7, "#9c3928");
  box(left, y, w, 3, "#ffd175");
  for (let i = 5; i < w - 3; i += 9) box(left + i, y + 1, 2, 8, "#4a2633");
  box(x - 11, y + 3, 22, 9, ink);
  for (let d of [-1, 1]) {
    for (let i = 0; i < 4; i++)
      box(x + d * (4 + i), y + 4 + i, 2, 7 - 2 * i, cream);
    const a = x + d * (w / 2 - 6);
    box(a - 2, y + 9, 4, 6, ink);
    glow(a, y + 17, 13, "#ff752288");
    box(a - 4, y + 13, 8, 9, ink);
    box(a - 3, y + 14, 6, 6, fire);
    box(a - 2, y + 14, 4, 6, gold);
    box(a - 1, y + 15, 2, 4, cream);
  }
}
function motes() {
  if (lowMotion.matches) return;
  const active =
    mode === "play" ||
    mode === "story" ||
    mode === "fall" ||
    mode === "clear" ||
    mode === "pause";
  const wind = active ? l.wind : 0;
  const region = active ? Math.floor(l.n / 5) : 0;
  for (let i = 0; i < W * 0.16; i++) {
    let x = (random(i + 88) * W + t * (6 + (i % 15))) % W,
      y = (random(i + 155) * H + t * (7 + (i % 8)) + 10 * sin(t + i) + H) % H;
    if (wind) {
      x =
        (((random(i + 88) * W + t * wind * (0.8 + (i % 8) * 0.17)) % W) + W) %
        W;
      if (i % 5 === 0) {
        box(x, y, -Math.sign(wind) * 16, 1, "#f6f5cc52");
        box(x, y, -Math.sign(wind) * 5, 1, "#f6f5cca5");
      }
    }
    if (region === 3) y = H - y;
    g.globalAlpha = 0.62 + 0.35 * sin(t * 2 + i);
    if (region === 2) {
      star(x, y, i % 4 ? 1 : 2, "#ffdafa");
    } else if (region === 1) {
      box(x, y, 2, 2, cream);
    } else if (i % 3 === 0) {
      box(x, y, 4, 2, fire);
      box(x + round(sin(t * 4 + i) * 2), y - 1, 2, 3, "#ff912e");
    } else star(x, y, i % 7 ? 0 : 2, cream);
  }
  g.globalAlpha = 1;
}
const glyphs = {
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [7, 2, 2, 2, 2, 2, 7],
  B: [30, 17, 17, 30, 17, 17, 30],
  A: [14, 17, 17, 31, 17, 17, 17],
  N: [17, 25, 25, 21, 19, 19, 17],
};
function title() {
  let s = Math.min(11, Math.floor(W / 39)),
    left = round(W / 2 - 16.5 * s),
    top = round(H * 0.225 - 3.5 * s);
  for (let [offset, margin, col] of [
    [6, 4, ink],
    [3, 3, "#381e2b"],
    [3, 1, "#d64921"],
    [0, 0, cream],
  ]) {
    let x = left;
    for (let char of "HIBANA") {
      let n = char === "I" ? 3 : 5;
      glyphs[char].forEach((row, j) => {
        for (let i = 0; i < n; i++)
          if (row & (1 << (n - i - 1)))
            box(
              x + i * s - margin,
              top + j * s + offset - margin,
              s + margin * 2,
              s + margin * 2,
              margin ? col : j === 6 ? "#ffd580" : col,
            );
      });
      x += (n + 1) * s;
    }
  }
  let y = top + 7 * s + 30;
  g.font = "bold " + Math.min(24, s * 1.8) + "px Pixel";
  g.textAlign = "center";
  let label = "L A   Ú L T I M A   B R A S A",
    m = g.measureText(label).width / 2;
  g.lineWidth = 4;
  g.strokeStyle = "#07313c";
  g.strokeText(label, W / 2, y);
  g.fillStyle = cream;
  g.fillText(label, W / 2, y);
  for (let d of [-1, 1]) {
    box(W / 2 + d * (m + 28) - 14, y - 6, 29, 1, gold);
    star(W / 2 + d * (m + 10), y - 6, 3, gold);
  }
  star(left - 5, top + 2, 6, cream);
  star(W / 2 + 16.5 * s, top + 7 * s, 4, gold);
}
function home() {
  let y = round(H * 0.676),
    x = round(W / 2),
    s = H > 690 ? 5 : 4;
  for (let d of [-1, 1]) {
    let a = x + d * (W * 0.38),
      b = y + 12;
    box(a - 5, b - 107, 11, 112, ink);
    box(a - 4, b - 103, 3, 98, "#904037");
    box(a - 25, b - 98, 51, 7, ink);
    box(a - 25, b - 98, 51, 2, "#c04d2c");
    lamp(a - d * 19, b - 60 + sin(t + d) * 2, 1.25);
    for (let i = 0; i < 65; i++) {
      let u = random(i + 7),
        v = random(i + 33);
      box(a + d * (i * 2 - 33), b - 14 - u * 28, 3, 50, ink);
      box(
        a + d * (i * 2 - 33),
        b - 14 - u * 28,
        3,
        6,
        v > 0.5 ? fire : "#9f2932",
      );
    }
  }
  box(0, y + 14, W, H, ink);
  rock(x, y, W, 100, 47);
  for (let i = 0; i < 15; i++) {
    let a = x - 42 - i * 5;
    box(a, y - 7 - random(i) * 9, 2, 16, "#316751");
    box(a, y - 9 - random(i) * 9, 5, 4, i % 2 ? fire : gold);
  }
  fox(x + 18, y, s, 1);
  let shade = g.createLinearGradient(0, y + 4, 0, y + 78);
  shade.addColorStop(0, "#06172900");
  shade.addColorStop(1, "#051427");
  box(0, y + 4, W, H, shade);
  motes();
  title();
}

// El último plano cambia con la decisión y queda disponible en el mapa.
function epilogue(id, elapsed) {
  if (lowMotion.matches) elapsed = 3;
  const side = W / H > 1.3,
    x = side ? W * 0.25 : W * 0.5,
    y = side ? H * 0.65 : H * 0.32;
  const progress = Math.min(1, elapsed / 2.5),
    ease = 1 - (1 - progress) ** 3;
  const light = id === "sun",
    village = id === "all";
  const ground = round(y);
  box(0, ground, W, H, ink);
  rock(W * 0.5, ground, W, 54, 93);
  if (village) {
    for (let i = 0; i < 60; i++) {
      let a = x + (random(i + 61) - 0.5) * Math.min(450, W),
        b = ground - 15 - ease * (random(i + 36) * y + 25) + sin(t * 2 + i) * 6;
      glow(a, b, 13, "#ffb444ac");
      star(a, b, 2, gold);
    }
  } else if (light) {
    let a = x + 36 * ease,
      b = y - 80 - 90 * ease;
    glow(a, b, 140, "#ffbf57ce");
    for (let j = -28; j <= 28; j++) {
      let w = Math.sqrt(784 - j * j);
      box(a - w, b + j, w * 2, 1, cream);
    }
  } else {
    box(x + 108, y - 146, 12, 146, ink);
    box(x + 60, y - 140, 94, 8, ink);
    lamp(x + 78, y - 86, 1.45);
  }
  fox(x - (light ? 0 : 34), ground, 3, 1, false, false);
  if (!light) {
    g.save();
    g.globalAlpha = village ? 1 : 0.64;
    fox(x + 94 - 60 * ease, ground, 3, -1, false, !village);
    g.restore();
  }
  motes();
}

// Dos marcas laterales y un indicador elevado dejan el destino visible
// cuando un pulgar cubre el centro de la plataforma.
function landingMarker(x, y, c) {
  glow(x, y, 22, c + "88");
  star(x, y, 7, c);
  for (const side of [-1, 1]) {
    const edge = x + side * 31;
    box(edge - 2, y - 8, 5, 13, ink);
    box(edge - 1, y - 7, 3, 11, c);
    box(edge - (side > 0 ? 8 : 1), y + 1, 10, 3, c);
  }
  const top = y - 49 + sin(t * 5) * 3;
  for (let i = 0; i < 6; i++) box(x - 8 + i, top + i * 2, 17 - i * 2, 4, ink);
  for (let i = 0; i < 6; i++) box(x - 6 + i, top + 1 + i * 2, 13 - i * 2, 2, c);
}
