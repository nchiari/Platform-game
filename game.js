const icons = {
  play: "M5 2h3v2h4v3h4v3h4v4h-4v3h-4v3H8v2H5z",
  pause: "M5 4h5v16H5zM14 4h5v16h-5z",
  sound:
    "M2 9h4V7h3V5h3V3h2v18h-2v-2H9v-2H6v-2H2zM16 8h2v8h-2zM19 5h2v3h2v8h-2v3h-2z",
  mute: "M2 9h4V7h3V5h4v14H9v-2H6v-2H2zM15 9h3v2h2V9h3v2h-2v2h2v2h-3v-2h-2v2h-3v-2h2v-2h-2z",
  map: "M1 5l7-3 8 3 7-3v17l-7 3-8-3-7 3zm3 2v11l3-1V6zm6-1v11l5 2V8zm8 2v10l3-1V6z",
  lock: "M6 10V6h2V4h8v2h2v4h3v12H3V10zm3 0h6V7H9zm2 4v5h2v-5z",
  home: "M1 11 12 1l11 10h-3v10h-6v-7h-4v7H4V11z",
};
const icon = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill-rule="evenodd" d="' +
  icons[k] +
  '"/></svg>';
let save = { open: 0, best: {}, mute: false, calm: false, endings: [] };
try {
  Object.assign(save, JSON.parse(localStorage.hibana1 || "{}"));
} catch {}
function persist() {
  try {
    localStorage.hibana1 = JSON.stringify(save);
  } catch {}
}
let music = new Audio("song.mp3"),
  audio;
music.volume = 0.42;
music.loop = true;
function listen() {
  if (save.mute || document.hidden) {
    music.pause();
    return;
  }
  if (save.noMusic) music.pause();
  else if (music.paused) music.play().catch(() => {});
  if (!audio && window.AudioContext) audio = new AudioContext();
  if (audio && audio.state !== "running") audio.resume().catch(() => {});
}
function sound(freq, duration = 0.18, end = freq * 1.6) {
  if (!audio || save.mute || document.hidden) return;
  let o = audio.createOscillator(),
    v = audio.createGain(),
    now = audio.currentTime;
  o.type = "sine";
  o.frequency.setValueAtTime(freq, now);
  o.frequency.exponentialRampToValueAtTime(end, now + duration);
  v.gain.setValueAtTime(0.085, now);
  v.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  o.connect(v).connect(audio.destination);
  o.start();
  o.stop(now + duration);
}
let mode = "home",
  l,
  cam = 0,
  aim = null,
  pendingLift = false,
  suspended = false,
  trail = [],
  particles = [],
  delay = 0,
  msg = "",
  until = 0,
  finale,
  finaleStart,
  selected = 0;
let total = () => Object.values(save.best).reduce((a, b) => a + b.stars, 0);
const num = (i) => String(i + 1).padStart(2, "0");
function button(id, label, cls = "primary", sym = "") {
  return (
    '<button class="' +
    cls +
    '" data-act="' +
    id +
    '" aria-label="' +
    (label || { pause: "Pausa", mute: "Sonido", home: "Inicio" }[id]) +
    '">' +
    (sym ? icon(sym) : "") +
    label +
    "</button>"
  );
}
function screen(name, html) {
  mode = name;
  ui.dataset.screen = name;
  aim = null;
  ui.innerHTML = html;
  ui.style.background = ["home", "play", "fall", "clear", "ending"].includes(
    name,
  )
    ? ""
    : "#04182a88";
}
function panel(name, html) {
  screen(name, '<div class="panel">' + html + "</div>");
}

const chapters = [
  ["valley", "El valle de los cedros"],
  ["frost", "El río dormido"],
  ["moon", "Las islas del cielo"],
  ["dusk", "La boca del sol"],
];
// Guarda únicamente el último apoyo estable. Las posiciones de los obstáculos
// se reconstruyen a partir del reloj de simulación.
function remember() {
  if (l.p.ground < 0) return;
  save.run = {
    n: l.n,
    stage: JSON.stringify(stages[l.n]),
    p: { ...l.p },
    time: l.time,
    checkpoint: l.checkpoint,
    jumps: l.jumps,
    falls: l.falls,
    pads: l.pads.map((q) => [!!q.broken, !!q.lit]),
    lights: l.lights.map((q) => q.got),
  };
  persist();
}
function hasRun() {
  const r = save.run;
  return (
    r &&
    r.n <= save.open &&
    stages[r.n] &&
    r.stage === JSON.stringify(stages[r.n]) &&
    r.p?.ground >= 0 &&
    r.p.ground <= stages[r.n][3].length &&
    r.pads?.length === stages[r.n][3].length + 1 &&
    r.lights?.length === 3
  );
}
function resume() {
  const r = save.run;
  start(r.n);
  for (const key of ["time", "checkpoint", "jumps", "falls"]) l[key] = r[key];
  l.p = { ...r.p };
  l.pads.forEach((q, i) => {
    [q.broken, q.lit] = r.pads[i];
  });
  l.lights.forEach((q, i) => (q.got = r.lights[i]));
  cam = Math.max(0, l.p.y - 50);
  play();
  notice("Puerta " + num(l.n) + " · " + l.name);
}
function menu() {
  sky.style.backgroundImage = "";
  l = null;
  screen(
    "home",
    button("mute", "", "corner", save.mute ? "mute" : "sound") +
      '<div class="menu">' +
      button(
        "start",
        hasRun() || save.open ? "Continuar" : "Jugar",
        "primary",
        "play",
      ) +
      button("map", "Niveles", "link", "map") +
      "</div>",
  );
}

function chapterLights(chapter) {
  return stages
    .slice(chapter * 5, chapter * 5 + 5)
    .reduce((sum, _, j) => sum + (save.best[chapter * 5 + j]?.stars || 0), 0);
}
function memory(chapter) {
  if (chapterLights(chapter) !== 15) return;
  const [who, title, story] = memories[chapter];
  const fromWin = mode === "win";
  panel(
    "memory",
    '<div class="panorama" style="background-image:url(' +
      chapters[chapter][0] +
      '.webp)"></div>' +
      "<small>RECUERDO " +
      num(chapter) +
      " · " +
      who.toUpperCase() +
      "</small><h1>" +
      title +
      "</h1><p>" +
      story +
      "</p>" +
      button(fromWin ? "results" : "map", "Volver"),
  );
}
function map() {
  const current = hasRun() ? save.run.n : save.open;
  const regions = chapters
    .map(([image, name], chapter) => {
      const first = chapter * 5;
      const count = chapterLights(chapter);
      const buttons = stages
        .slice(first, first + 5)
        .map(([title], j) => {
          const i = first + j,
            best = save.best[i],
            active = i === current;
          return (
            '<button data-act="n' +
            i +
            '" ' +
            (i > save.open ? "disabled" : "") +
            (active ? ' aria-current="step"' : "") +
            ' aria-label="' +
            num(i) +
            " " +
            title +
            (best ? ", " + best.stars + " luces" : "") +
            '">' +
            num(i) +
            "<span>" +
            (best
              ? "◆".repeat(best.stars) + "◇".repeat(3 - best.stars)
              : i > save.open
                ? icon("lock")
                : "···") +
            "</span></button>"
          );
        })
        .join("");
      return (
        '<section style="background-image:linear-gradient(90deg,#061828f0,#06182844),url(' +
        image +
        '.webp)"><header>' +
        name +
        (count === 15
          ? button("read" + chapter, "Leer ◆", "read")
          : "<b>◆ " + count + "/15</b>") +
        '</header><div class="grid">' +
        buttons +
        "</div></section>"
      );
    })
    .join("");
  panel(
    "map",
    "<header><h1>La montaña</h1><small>◆ " +
      total() +
      " / 60</small></header>" +
      regions +
      '<div class="row">' +
      (save.best[19]
        ? button("finals", "Finales · " + save.endings.length + " / 3", "link")
        : "") +
      button("home", "Inicio", "link", "home") +
      "</div>",
  );
}
const tips = [
  "Toca una plataforma para saltar. Mantén y arrastra para ver el arco.",
  "El arco dorado muestra tu segundo salto. Cuando brille la brasa, toca otra vez el destino. Puedes activar la pausa en saltos altos desde el menú de pausa.",
  "Aterriza en cada campana para abrir la puerta.",
  "Las tablas con faroles se mueven. Toca una y apuntarás a donde va a estar.",
  "Esquiva las sombras. Las banderas guardan tu avance.",
  "El hielo se rompe al saltar desde él.",
  "",
  "El viento curva tu salto. Sigue los puntos al apuntar.",
];
tips[10] =
  "Solo tu sombra enciende campanas violetas. Salta hacia una y usa la brasa en pleno vuelo. La sombra seguirá tu primer arco.";
tips[15] =
  "Tu sombra también recoge luces. Mientras apuntas en el aire, su ruta aparece en violeta.";
function letter(n) {
  return save.best[n]?.stars === 3
    ? "<aside><small>DESDE CASA · " +
        num(n) +
        "</small><p>«" +
        journal[n] +
        "»</p></aside>"
    : "";
}
function start(n) {
  selected = n;
  pendingLift = suspended = false;
  l = level(n);
  cam = 0;
  trail = [];
  particles = [];
  msg = "";
  until = 0;
  sky.style.backgroundImage =
    "url(" + chapters[Math.floor(n / 5)][0] + ".webp)";
  panel(
    "story",
    '<div class="tale"><small>' +
      num(n) +
      " / 20</small><h1>" +
      l.name +
      "</h1><p>" +
      l.story +
      "</p>" +
      letter(n) +
      '</div><div class="chapter-actions">' +
      (tips[n] ? '<p style="color:#80ead7">' + tips[n] + "</p>" : "") +
      (hasRun() && save.run.n === n
        ? button("resume", "Continuar", "primary", "play") +
          button("restart", "Desde el inicio", "link")
        : button("play", "Subir", "primary", "play")) +
      button("map", "Niveles", "link", "map") +
      "</div>",
  );
}
function play() {
  acc = 0;
  screen(
    "play",
    '<div class="hud"><div class="status"></div>' +
      button("pause", "", "", "pause") +
      '</div><div class="hint"></div>',
  );
  hud();
}
function hud() {
  let p = l.p,
    lights = l.lights.filter((q) => q.got).length,
    bells = l.pads.filter((q) => q.kind === "b");
  const stat = ui.querySelector(".status"),
    hint = ui.querySelector(".hint");
  if (!stat) return;
  let html =
    num(l.n) +
    ' <span style="color:#ffc24c">' +
    "◆".repeat(lights) +
    "◇".repeat(3 - lights) +
    "</span>" +
    (l.n
      ? '<span style="color:' + (p.ready ? "#ff8b44" : "#78909a") + '">✦</span>'
      : "") +
    (bells.length
      ? " ♫ " + bells.filter((q) => q.lit).length + "/" + bells.length
      : "") +
    (l.wind ? (l.wind > 0 ? " →" : " ←") : "");
  if (stat.dataset.val !== html) {
    stat.innerHTML = html;
    stat.dataset.val = html;
  }
  let text = t < until ? msg : "";
  if (!text && l.n === 0)
    text =
      p.y < 90
        ? "Toca la piedra de arriba para saltar"
        : p.y < 230
          ? "Mantén y arrastra para apuntar"
          : "Llega al portal rojo";
  if (!text && l.n === 1)
    text =
      p.ground < 0 && p.ready
        ? "¡Mantén pulsado en el aire!"
        : "✦ Un salto extra en el aire";
  if (
    !text &&
    locked(l) &&
    l.pads.some((q) => q.kind === "b" && !q.lit && q.y < p.y - 120)
  )
    text = "Falta una campana abajo · Pausa para volver";
  if (!text && l.pads[p.ground]?.violet && !l.pads[p.ground].lit)
    text = "Salta en vertical y usa la brasa antes de caer";
  if (suspended) text = "Toca el destino para usar la brasa";
  if (aim && aim.startY < innerHeight * 0.87)
    text = aim.cancel
      ? "Suelta para cancelar"
      : "↓ Desliza hasta aquí para cancelar";
  if (aim && !aim.cancel) {
    const plan = (aim.plan ??= planJump(l, aim));
    const end = (plan.second || plan.dots).at(-1);
    if (end?.event === "fall")
      text = "¡Peligro! Cambia el rumbo o desliza abajo";
    else if (plan.second && end?.ground === aim.pad)
      text = save.assist
        ? "El tiempo se detendrá en la brasa"
        : "Vuelve a tocar al llegar a la brasa";
    else if (aim.pad !== undefined && end?.ground !== aim.pad)
      text = "Fuera de alcance · Desliza abajo para cancelar";
  }
  hint.classList.toggle("cancel", !!aim?.cancel);
  if (hint.textContent !== text) hint.textContent = text;
  hint.hidden = !text;
}
function notice(text) {
  msg = text;
  until = t + 2;
}
function pause() {
  const missed =
    locked(l) &&
    l.pads.some((pad) => pad.kind === "b" && !pad.lit && pad.y < l.p.y);
  const tip =
    l.n >= 10
      ? "Tu sombra termina el primer salto. Úsala para tocar las campanas violetas."
      : l.n
        ? "Para cambiar de rumbo, mantén pulsado en el aire y suelta para usar la brasa."
        : "Mantén pulsado para ver el salto. Desliza hacia abajo para cancelarlo.";
  panel(
    "pause",
    '<div class="rest"><small>PUERTA ' +
      num(l.n) +
      " / 20</small><h1>" +
      l.name +
      "</h1><p>" +
      tip +
      "</p>" +
      button("play", "Seguir", "primary", "play") +
      (locked(l)
        ? button(
            "back",
            l.checkpoint ? "Volver a la bandera" : "Volver a la base",
            missed ? "link accent" : "link",
          )
        : "") +
      "</div>" +
      '<div class="options">' +
      button(
        "assist",
        "Pausa en saltos altos · " + (save.assist ? "Sí" : "No"),
        "assist",
      ) +
      button("calm", save.calm ? "Velocidad 70%" : "Velocidad 100%", "wide") +
      button("music", save.noMusic ? "Música · No" : "Música · Sí", "") +
      button(
        "mute",
        save.mute ? "Activar" : "Silenciar",
        "",
        save.mute ? "mute" : "sound",
      ) +
      button("restart", "Reiniciar", "") +
      button("map", "Niveles", "", "map") +
      button("home", "Inicio", "link wide", "home") +
      "</div>",
  );
}
function recordWin() {
  let n = l.n,
    k = l.lights.filter((q) => q.got).length,
    b = save.best[n];
  save.best[n] = {
    stars: Math.max(k, b?.stars || 0),
    jumps: Math.min(b?.jumps || Infinity, l.jumps),
  };
  delete save.run;
  save.open = Math.max(save.open, Math.min(19, n + 1));
  persist();
}
function win() {
  const n = l.n,
    k = l.lights.filter((q) => q.got).length;
  panel(
    "win",
    '<div class="tale"><small>PUERTA ' +
      num(n) +
      " · " +
      l.name.toUpperCase() +
      "</small><h1>" +
      "◆ ".repeat(k) +
      "◇ ".repeat(3 - k) +
      "</h1><p>" +
      l.jumps +
      " saltos · " +
      l.falls +
      " caídas<br>Mejor marca de saltos · " +
      save.best[n].jumps +
      "</p>" +
      (k === 3 ? letter(n) : "") +
      '</div><div class="chapter-actions">' +
      (chapterLights(Math.floor(n / 5)) === 15
        ? button("read" + Math.floor(n / 5), "◆ Leer recuerdo", "link")
        : "") +
      button("next", n === 19 ? "Decidir" : "Siguiente", "primary", "play") +
      '<div class="row">' +
      button("restart", "Repetir", "link") +
      button("map", "Niveles", "link", "map") +
      "</div></div>",
  );
}
function choice() {
  sky.style.backgroundImage = "url(dusk.webp)";
  panel(
    "choice",
    "<small>LA ÚLTIMA BRASA</small><h1>¿Dónde la dejo?</h1><p>El sol abrió la boca. Mi sombra, la mano.</p>" +
      button("sun", "En el sol") +
      button("hand", "En su mano", "link") +
      (total() === 60
        ? button("all", "En cada casa", "link")
        : "<small>◆ " + total() + " / 60 · Otro destino</small>"),
  );
}
function ending(id) {
  finale = id;
  finaleStart = t;
  sky.style.backgroundImage =
    "url(" + { sun: "valley", hand: "frost", all: "moon" }[id] + ".webp)";
  if (!save.endings.includes(id)) save.endings.push(id);
  persist();
  let [title, copy] = {
    sun: [
      "Amanecer",
      "El cielo se volvió de oro. Olvidé mi nombre. Al pie del monte una niña me ató una bufanda roja y me llamó Hibana. Esta vez me lo escribí en la pata.",
    ],
    hand: [
      "Dos huellas",
      "Mi sombra cerró la mano. Bajamos a oscuras, contando los pasos. Al llegar, mi hermano abrió la puerta. Nos había puesto dos platos.",
    ],
    all: [
      "Sesenta soles",
      "Dividimos la llama entre las sesenta luces. Al amanecer, la montaña seguía oscura. En cada ventana del valle ardía un sol pequeño. Mi hermano y yo nos quedamos a verlos crecer.",
    ],
  }[id];
  panel(
    "ending",
    "<small>FIN · " +
      save.endings.length +
      " / 3</small><h1>" +
      title +
      "</h1><p>" +
      copy +
      "</p>" +
      button("home", "Inicio") +
      button("map", "La montaña · " + total() + " / 60", "link", "map"),
  );
}
ui.onclick = (e) => {
  let a = e.target.closest("button")?.dataset.act;
  if (!a) return;
  if (a === "music") {
    save.noMusic = !save.noMusic;
    if (!save.noMusic) save.mute = false;
    persist();
    listen();
    pause();
    return;
  }
  if (a === "mute") {
    save.mute = !save.mute;
    persist();
    listen();
    mode === "pause" ? pause() : menu();
    return;
  }
  listen();
  sound(530, 0.1);
  if (/^n\d+$/.test(a)) return start(+a.slice(1));
  if (/^read[0-3]$/.test(a)) return memory(+a.at(-1));
  const actions = {
    results: win,
    home: menu,
    finals: choice,
    map,
    start: () => (hasRun() ? resume() : start(save.open)),
    resume,
    play: () => {
      if (mode === "story") {
        delete save.run;
        persist();
      }
      play();
    },
    pause,
    back: () => {
      pendingLift = suspended = false;
      revive(l);
      remember();
      cam = l.p.y;
      trail = [];
      play();
    },
    restart: () => {
      delete save.run;
      persist();
      start(selected);
      play();
    },
    next: () => (selected === 19 ? choice() : start(selected + 1)),
    assist: () => {
      save.assist = !save.assist;
      if (!save.assist) suspended = false;
      persist();
      pause();
    },
    calm: () => {
      save.calm = !save.calm;
      persist();
      pause();
    },
  };
  if (actions[a]) actions[a]();
  else ending(a);
};
function burst(x, y, c, count = 14) {
  if (lowMotion.matches) return;
  for (let i = 0; i < count; i++)
    particles.push({
      x,
      y,
      vx: Math.random() * 180 - 90,
      vy: Math.random() * 215 - 45,
      life: 0.25 + Math.random() * 0.42,
      c,
    });
}
function update() {
  const p = l.p,
    air = p.ground < 0,
    lights = l.lights.map((q) => q.got),
    check = l.checkpoint;
  let shadowTarget = l.echo && l.pads[l.echo.path[l.echo.index]?.ground];
  let ring = shadowTarget?.kind === "b" && !shadowTarget.lit;
  let event = tick(l);
  if (event) pendingLift = false;
  if (pendingLift && p.vy <= 0) {
    pendingLift = false;
    if (save.assist && air && p.ready) {
      suspended = true;
      sound(720, 0.28, 920);
      burst(p.x, p.y, gold, 9);
    }
  }
  if (ring) {
    sound(1060, 0.74, 840);
    notice("Tu sombra tocó la campana");
    burst(shadowTarget.x, shadowTarget.y + 15, "#e688ff", 28);
  }
  if (air) {
    if (!lowMotion.matches) trail.push([p.x, p.y]);
    if (trail.length > 15) trail.shift();
  } else trail.shift();
  const collected = l.lights.filter((a, i) => a.got && !lights[i]);
  for (const light of collected) {
    sound(950, 0.36, 1650);
    burst(light.x, light.y, gold);
  }
  if (event === "fall") {
    sound(260, 0.46, 45);
    burst(p.x, p.y, fire, 28);
    mode = "fall";
    delay = 0.55;
    return;
  }
  if ((air || ring || collected.length) && p.ground >= 0 && event !== "win")
    remember();
  if ((air && event) || event === "win") {
    burst(p.x, p.y, cream, 7);
    let q = l.pads[p.ground];
    if (q.kind === "b" && q.lit) {
      sound(880, 0.7, 875);
      notice(locked(l) ? "Campana encendida" : "¡Portal abierto!");
    } else if (l.checkpoint > check) {
      notice("Punto de regreso");
      sound(550, 0.5);
    } else sound(135, 0.11, 72);
    if (event === "locked") notice("Activa las campanas que faltan");
    if (event === "win") {
      recordWin();
      mode = "clear";
      delay = 0.74;
      burst(p.x, p.y + 24, gold, 48);
      sound(430, 0.85, 1770);
    }
  }
}
const sx = (x) => W / 2 - 180 + x,
  sy = (y) => H * 0.79 + cam - y;
function scene() {
  let p = l.p;
  box(0, 0, W, H, "#03152a47");
  if (W > 370)
    for (let d of [-1, 1]) {
      let x = W / 2 + d * 180;
      box(x, 0, 1, H, "#ffe48955");
      box(d < 0 ? 0 : x, 0, (W - 360) / 2, H, "#04162648");
    }
  motes();
  for (let [i, pad] of l.pads.entries()) {
    let x = pos(pad, l.time),
      y = sy(pad.y);
    if (y < -55 || y > H + 90) continue;
    x = sx(x);
    if (pad.broken) {
      box(x - pad.w / 2, y, pad.w, 1, "#91dfdf66");
      continue;
    }
    if (i === l.pads.length - 1) gate(x, y, !locked(l));
    if (pad.kind === "m") ferry(x, y, pad.w, sx(pad.x));
    else rock(x, y, pad.w, i === 0 ? 78 : 26, pad.y, pad.kind);
    if (pad.kind === "b") {
      let c = pad.lit ? aqua : pad.violet ? "#e98bff" : gold;
      if (pad.violet && !pad.lit) {
        glow(x, y - 20, 34, "#bd17ffdb");
        star(x, y - 39, 5, "#ffbaff");
      }
      glow(x, y - 18, 24, pad.lit ? "#3eff9899" : "#ff922799");
      box(x - 8, y - 28, 16, 19, ink);
      box(x - 5, y - 31, 10, 5, ink);
      box(x - 6, y - 26, 12, 16, c);
      box(x - 10, y - 14, 20, 6, ink);
      box(x - 9, y - 14, 18, 3, c);
      box(x - 2, y - 9, 4, 3, c);
      box(x - 4, y - 24, 2, 7, cream);
    }
    if (pad.kind === "s") {
      box(x - 23, y - 39, 3, 39, ink);
      box(x - 21, y - 38, 19, 13, i <= l.checkpoint ? aqua : fire);
      star(x - 13, y - 32, 3, cream);
    }
  }
  for (let a of l.lights)
    if (!a.got && sy(a.y) > -30 && sy(a.y) < H + 30) {
      let x = sx(a.x),
        y = sy(a.y) + sin(t * 3 + a.x) * 3;
      glow(x, y, 22, "#ffb219ee");
      for (let j = -9; j <= 9; j++) {
        let w = round((9 - Math.abs(j)) * 0.7);
        box(x - w, y + j, 2 * w + 1, 1, "#8e411e");
        if (w > 0) box(x - w + 1, y + j, w * 2 - 1, 1, gold);
      }
      star(x, y, 4, cream);
    }
  for (let e of l.enemies) {
    let a = foe(e, l.time),
      x = sx(a.x),
      y = sy(a.y);
    if (y < -32 || y > H + 32) continue;
    glow(x, y, 31, "#df197dcc");
    for (let j = 0; j < 12; j++)
      box(
        x + sin(j * 3 + t) * 13 - 3,
        y + Math.cos(j * 3 + t) * 12 - 3,
        6,
        6,
        "#52193d",
      );
    box(x - 14, y - 10, 28, 21, ink);
    box(x - 11, y - 13, 22, 27, ink);
    for (let d of [-1, 1]) {
      box(x + d * 6 - 3, y - 3, 6, 4, "#ff2856");
      box(x + d * 7, y - 3, 2, 3, cream);
    }
  }
  for (let [j, [x, y]] of trail.entries())
    box(
      sx(x),
      sy(y) - 10,
      1 + j / 4,
      1 + j / 4,
      p.ready ? "#ffb442aa" : "#72fce7ac",
    );
  if (mode !== "fall") fox(sx(p.x), sy(p.y), 1.6, p.dir, p.ground < 0, p.ready);
  if (l.echo) {
    const a = l.echo.path[l.echo.index];
    if (a) {
      g.save();
      g.globalAlpha = 0.72;
      glow(sx(a.x), sy(a.y) - 15, 35, "#c053ffef");
      fox(sx(a.x), sy(a.y), 1.6, a.dir, true, false);
      g.restore();
    }
  }
  if (suspended && !aim) {
    glow(sx(p.x), sy(p.y), 43, "#ff8a40aa");
    box(sx(p.x) - 22, sy(p.y), 44, 3, gold);
  }
  if (!aim && p.ground < 0 && p.ready && Math.abs(p.vy) < 210) {
    let x = sx(p.x),
      y = sy(p.y) + 4;
    glow(x, y, 23, "#ff812592");
    for (let i = -2; i <= 2; i++)
      star(x + i * 8, y + Math.abs(i) * 2, 1, cream);
  }
  if (aim) {
    if (l.n >= 10 && p.ground < 0) {
      const path = (aim.shadow ??= echoPath(l).path);
      for (let j = 0; j < path.length; j += 5)
        box(sx(path[j].x) - 2, sy(path[j].y) - 2, 5, 5, "#ef89ff");
      let end = path.at(-1);
      star(sx(end.x), sy(end.y), 9, "#ef89ff");
    }
    if (p.ground < 0) {
      glow(sx(p.x), sy(p.y), 32, "#ff932897");
      box(sx(p.x) - 22, sy(p.y), 44, 3, gold);
    }
    const { dots, apex, second } = (aim.plan ??= planJump(l, aim));
    if (second) {
      let previous = apex;
      for (const a of second) {
        if (!a.event && Math.hypot(previous.x - a.x, previous.y - a.y) < 8)
          continue;
        previous = a;
        const x = sx(a.x),
          y = sy(a.y);
        box(x - 2, y - 2, 5, 5, "#491731bb");
        if (a.event) landingMarker(x, y, a.event === "fall" ? fire : gold);
        else star(x, y, 2, gold);
      }
      ember(sx(apex.x), sy(apex.y) - 6, 1.35);
    }
    for (let [i, a] of dots.entries()) {
      let x = sx(a.x),
        y = sy(a.y),
        c = a.event === "fall" ? fire : a.event ? aqua : cream;
      if (a.event) {
        landingMarker(x, y, c);
      } else {
        box(x - 2, y - 2, 5, 5, "#0c182d98");
        box(x - 1, y - 1, 3, 3, c);
      }
    }
  }
  for (let a of particles) box(sx(a.x), sy(a.y), 3, 3, a.c);
}
function point(e) {
  let x = (e.clientX * W) / innerWidth - W / 2 + 180,
    y = H * 0.79 + cam - (e.clientY * H) / innerHeight;
  let index;
  for (let [i, pad] of l.pads.entries()) {
    let cx = pos(pad, l.time);
    if (
      !pad.broken &&
      Math.abs(cx - x) < pad.w / 2 + 9 &&
      Math.abs(pad.y - y) < 30
    ) {
      y = pad.y;
      index = i;
      if (pad.kind === "m") x = targetX(pad, l.time, l.p.y);
      else x = clamp(x, cx - pad.w * 0.36, cx + pad.w * 0.36);
      break;
    }
  }
  return { x: clamp(x, 10, 350), y, pad: index, id: e.pointerId };
}
canvas.onpointerdown = (e) => {
  if (mode !== "play" || aim || e.button !== 0) return;
  if (
    !save.mute &&
    ((!save.noMusic && music.paused) || audio?.state === "interrupted")
  )
    listen();
  if (l.p.ground < 0 && !l.p.ready) return;
  canvas.setPointerCapture(e.pointerId);
  aim = point(e);
  aim.startY = e.clientY;
};
canvas.onpointermove = (e) => {
  if (aim?.id !== e.pointerId) return;
  const next = point(e);
  next.cancel =
    e.clientY > innerHeight * 0.9 && aim.startY < innerHeight * 0.87;
  next.startY = aim.startY;
  next.shadow = aim.shadow;
  if (next.x === aim.x && next.y === aim.y) next.plan = aim.plan;
  aim = next;
};
canvas.onpointerup = (e) => {
  if (aim?.id !== e.pointerId || mode !== "play") return;
  if (aim.startY < innerHeight * 0.87 && e.clientY > innerHeight * 0.9) {
    aim = null;
    return;
  }
  aim = point(e);
  let p = l.p,
    air = p.ground < 0;
  pendingLift = longJump(l, aim);
  if (launch(l, aim.x, aim.y)) {
    suspended = false;
    sound(air ? 510 : 280, 0.23, air ? 1190 : 680);
    burst(p.x, p.y, air ? fire : cream, air ? 19 : 8);
  }
  aim = null;
};
// Cuando iOS intercepta un gesto no se debe lanzar ni reanudar la caída.
canvas.onlostpointercapture = canvas.onpointercancel = (e) => {
  if (aim?.id === e.pointerId && mode === "play") pause();
};
addEventListener("resize", () => {
  if (aim && mode === "play") pause();
});
canvas.oncontextmenu = (e) => e.preventDefault();
addEventListener("pagehide", () => {
  if (mode === "play") pause();
  music.pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    music.pause();
    if (mode === "play") pause();
  }
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (mode === "play") pause();
    else if (mode === "pause") {
      listen();
      play();
    } else menu();
  }
});
let last = 0,
  acc = 0;
// Los menús no necesitan repintarse al ritmo de una pantalla de 120 Hz.
let previousMode;
function frame(now) {
  if (
    previousMode === mode &&
    mode !== "play" &&
    mode !== "fall" &&
    mode !== "clear" &&
    now - last < 32
  ) {
    requestAnimationFrame(frame);
    return;
  }
  previousMode = mode;
  let d = Math.min(0.05, (now - last) / 1000);
  last = now;
  t += d;
  g.clearRect(0, 0, W, H);
  if (mode === "home") home();
  else if (mode === "ending") epilogue(finale, t - finaleStart);
  else if (l && mode !== "map" && mode !== "memory") {
    if (mode === "play" && !aim && !suspended) {
      const focus =
        l.n === 1 && l.p.ready && l.p.ground < 0 && Math.abs(l.p.vy) < 180;
      acc += d * (focus ? 0.42 : save.calm ? 0.7 : 1);
      while (acc >= dt && mode === "play" && !suspended) {
        acc -= dt;
        update();
      }
      if (suspended) acc = 0;
      cam += (Math.max(0, l.p.y - 50) - cam) * (1 - Math.exp(-7 * d));
    }
    if (mode === "play") hud();
    if (mode === "fall" || mode === "clear") {
      delay -= d;
      if (delay <= 0) {
        if (mode === "clear") win();
        else {
          pendingLift = suspended = false;
          revive(l);
          remember();
          cam = l.p.y;
          trail = [];
          play();
          notice("Otra vez");
        }
      }
    }
    for (let a of particles) {
      a.life -= d;
      a.x += a.vx * d;
      a.y += a.vy * d;
      a.vy -= 310 * d;
    }
    particles = particles.filter((a) => a.life > 0);
    scene();
  } else motes();
  requestAnimationFrame(frame);
}
menu();
requestAnimationFrame(frame);
if ("serviceWorker" in navigator && location.protocol !== "file:")
  navigator.serviceWorker.register("./sw.js").catch(() => {});
