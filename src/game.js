// Axial hexes. Only integer seconds, bounded actions and a seeded generator affect play.
export const hex = [],
  index = new Map();
for (let r = -7; r <= 7; r++)
  for (let q = -14; q <= 14; q++) {
    const x = q + r / 2;
    if (Math.abs(x) > 11) continue;
    index.set(q + "," + r, hex.length);
    hex.push({ q, r, x, z: r * 0.8660254, id: hex.length });
  }
export const at = (q, r = 0) => index.get(q + "," + r);
for (let h of hex)
  h.near = [
    [1, 0],
    [0, 1],
    [-1, 1],
    [-1, 0],
    [0, -1],
    [1, -1],
  ]
    .map(([x, y]) => at(h.q + x, h.r + y))
    .filter(Number.isInteger);
export const dist = (i, j) => {
  let a = hex[i],
    b = hex[j];
  return Math.max(
    Math.abs(a.q - b.q),
    Math.abs(a.r - b.r),
    Math.abs(a.q + a.r - b.q - b.r),
  );
};
export const homes = [at(-6), at(6)],
  shrines = [at(-4), at(0), at(4)],
  mid = at(0);
export const sides = ["Morgenbund", "Abendbund"],
  climates = ["Lindenmeer", "Safranküste", "Reiffjord", "Glutinseln"];
export const maps = [
  [
    "Erstes Licht",
    "TAU",
    0,
    2,
    0,
    "Die Flut hat das Band der beiden Feuer zerrissen. Führe die Schilfleute über den Grund des Meeres.",
  ],
  [
    "Die Salzstraße",
    "SALZ",
    1,
    2,
    1,
    "Drei flache Sandbänke trennen das Dorf vom Spiegelstein. Sichere zwei Hochwasser und errichte vier Häuser.",
  ],
  [
    "Unter dem Eis",
    "FROST",
    2,
    3,
    1,
    "Kurze Tage, lange Wege. Erhalte drei Hochwasser in Folge die Feuer und ernähre zehn Reisende.",
  ],
  [
    "Herz der Caldera",
    "GLUT",
    3,
    3,
    2,
    "Der Abendbund fordert den Hain. Halte die Verbindung für drei Hochwasser und bewahre 15 Korn.",
  ],
];
export const tools = {
  up: [
    "Heben",
    3,
    "Eine Stufe höher. Ab Stufe 2 bleibt der Weg bei Flut trocken.",
  ],
  down: ["Senken", 3, "Eine Stufe tiefer. Im Watt versinken Häuser bei Flut."],
  shelf: ["Terrasse", 8, "Feld und Nachbarn auf sichere Stufe 2 setzen."],
  gather: [
    "Sammeln",
    0,
    "Schicke die Hälfte zum Zeichen. Sie hält dort die Stellung.",
  ],
  expand: [
    "Ausbreiten",
    0,
    "Schicke Bauleute auf freie Ebenen rund um das Zeichen.",
  ],
  rescue: [
    "Bergen",
    0,
    "Rufe alle zu einem sicheren Ort. Schiffbrüchige kehren sofort zurück.",
  ],
  guard: [
    "Verteidigen",
    1,
    "Eine Wache aus halber Mannschaft verstärkt das nahe Feuer.",
  ],
  push: [
    "Vorstoß",
    1,
    "Bis auf zwei Versorger rücken alle vor. Starke Präsenz, wenig Ernte.",
  ],
  pilot: [
    "Leuchtträger",
    4,
    "Sende Lio mit der Laterne. Dreifache Stimme und sicher durchs Watt.",
  ],
  spring: [
    "Quelle",
    5,
    "30 Sekunden mehr Ernte im Umkreis. Löscht dort Lava und Sturm.",
  ],
  storm: [
    "Sturm",
    8,
    "Verweht alle im Umkreis zum Dorf und sperrt den Boden für 7 Sekunden.",
  ],
  quake: ["Beben", 9, "Senkt ungeschützten Boden im Umkreis um eine Stufe."],
  mud: [
    "Schlick",
    6,
    "Hebt Watt auf Stufe 2 und düngt Felder im Umkreis für 22 Sekunden.",
  ],
  lava: [
    "Lava",
    7,
    "Sperrt das Feld für 15 Sekunden. Erkaltet zu höherem Land.",
  ],
  flood: [
    "Flut",
    10,
    "Überflutet für 10 Sekunden alle Stufen unter 3 auf beiden Seiten.",
  ],
};
export const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
export const hash = (s) =>
  [...s].reduce(
    (n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0,
    2166136261,
  );
export function dice(seed) {
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
export function create(mode = "lesson", stage = 0, code = "AUE", level = 1) {
  const authored = ["lesson", "campaign"].includes(mode);
  if (authored) {
    code = maps[stage][1];
    level = maps[stage][4];
  }
  const seed = hash(code),
    rnd = dice(seed),
    climate = authored ? maps[stage][2] : seed % 4;
  const period = climate === 2 ? 36 : climate === 3 ? 44 : 48;
  const g = {
    v: 1,
    mode,
    stage,
    code,
    level,
    seed,
    climate,
    period,
    t: 0,
    surge: 0,
    end: -1,
    step: 0,
    turn: 0,
    tiles: [],
    teams: [],
    flames: [-8, 0, 8],
    events: [],
    fx: [],
    revision: 0,
    started: false,
    paused: false,
  };
  const channel = authored ? 0 : (seed >>> 6) % 4;
  const bulge = authored ? [1, 0, 1.1, 0.2][stage] : rnd() * 2 - 1,
    slope = authored ? [0.4, -0.8, 0.9, -1][stage] : rnd() * 2 - 1;
  const islands = Array.from({ length: 5 }, () => [
    rnd() * 9 + 1,
    rnd() * 12 - 6,
    1 + rnd() * 1.8,
  ]);
  for (const { x, z, id } of hex) {
    let a = Math.abs(x),
      b = x < 0 ? -z : z,
      noise = authored
        ? Math.sin(a * 4 + b * 3) + 0.5 * Math.cos(a * 7 - b * 4)
        : Math.sin((seed % 77) + a * 2 + b * 4);
    const d = Math.hypot(
      (a - 6.55) / 0.89,
      (b + slope * (a - 5) * 0.49) / 1.07,
    );
    let h =
      d < 3.12 + noise * 0.45 + bulge * 0.28
        ? 2
        : d < 3.65 + noise * 0.54 + bulge * 0.26
          ? 1
          : 0;
    let peak = Math.hypot(a - 7.5, b + 2 + bulge);
    if (peak < 2.22 + noise * 0.26)
      h = Math.max(h, 3 + Math.floor((2.5 - peak) * 1.45));
    if (artEdge(a, b, stage, authored, islands, noise))
      h = Math.max(h, 2 + (noise > 0.38 ? 1 : 0));
    const center = Math.hypot(a * 1.35, b + 0.28);
    if (center < 2.42 + noise * 0.32) h = center < 1.6 + noise * 0.27 ? 2 : 1;
    if (a >= 1.8 && a <= 3.25 && (a < 2.75 || Math.abs(b) < 4))
      h = Math.min(1, h);
    if (a === 0 && Math.abs(b) > 2 && Math.abs(b) < 4) h = 0;
    if (homes.some((k) => dist(k, id) <= 1) || shrines.includes(id)) h = 2;
    if (z === 0 && a <= 6) {
      h = a === 2 || a === 3 || (a === 1 && climate === 1) ? 1 : 2;
      if (channel === 1 && a === 2) h = 0;
      if (channel === 2 && a === 1) h = 3;
      if (channel === 3 && a === 3) h = 2;
    }
    if (channel === 2 && Math.abs(z) > 0.2 && Math.abs(z) < 1 && a <= 1.5)
      h = 2;
    if (
      channel === 1 &&
      Math.abs(z) > 0.2 &&
      Math.abs(z) < 1 &&
      a >= 1.5 &&
      a <= 3.5
    )
      h = 1;
    g.tiles.push({
      h: clamp(h, 0, 6),
      house: -1,
      field: -1,
      road: false,
      effect: "",
      until: 0,
    });
  }
  function artEdge(a, b, k, fixed, rocks, n) {
    if (!fixed)
      return rocks.some(([u, v, r]) => Math.hypot(a - u, b - v) < r + n * 0.35);
    const [u, v, r] = [
      [2.3, -4.7, 1.55],
      [8, 4, 1.8],
      [5.3, 4.6, 1.8],
      [1, -4.3, 1.85],
    ][k];
    return Math.hypot(a - u, b - v) < r + n * 0.36;
  }
  for (let s = 0; s < 2; s++) {
    let home = homes[s],
      near = hex[home].near;
    for (let i of [home, near[1], near[4]]) g.tiles[i].house = s;
    for (let i of [near[2], near[5]]) g.tiles[i].field = s;
    for (let i of [home, ...near, shrines[2 * s]]) g.tiles[i].road = true;
    g.teams.push({
      power: 22,
      food: 12,
      order: "expand",
      goal: home,
      lamp: home,
      score: 0,
      people: Array.from({ length: 8 }, (_, n) => person(near[n % 6])),
      last: -3,
    });
  }
  return g;
}
function person(i) {
  return { i, from: i, job: "Wandern", wait: 0, target: i };
}
export const water = (g) =>
  g.surge > g.t
    ? 2.45
    : 0.97 - 0.64 * Math.cos((2 * Math.PI * (g.t % g.period)) / g.period);
export const peakIn = (g) =>
  (g.period * 1.5 - (g.t % g.period)) % g.period || g.period;
export const safe = (g, i, w = water(g)) =>
  g.tiles[i].h > w && !["storm", "lava"].includes(g.tiles[i].effect);
export const fixed = (i) =>
  homes.some((h) => dist(h, i) <= 1) || shrines.includes(i);
export const around = (i) => [i, ...hex[i].near];
export function paths(g, start, w = water(g), swim = false) {
  const prev = new Int16Array(hex.length).fill(-1),
    q = [];
  if (swim || safe(g, start, w)) {
    prev[start] = start;
    q.push(start);
  }
  for (let i of q)
    for (let k of hex[i].near) {
      if (
        prev[k] === -1 &&
        (safe(g, k, w) ||
          (swim &&
            g.tiles[k].h === 1 &&
            !["storm", "lava"].includes(g.tiles[k].effect))) &&
        Math.abs(g.tiles[k].h - g.tiles[i].h) <= 1
      ) {
        prev[k] = i;
        q.push(k);
      }
    }
  return prev;
}
export function route(p, i) {
  if (p[i] < 0) return [];
  const line = [i];
  while (i !== p[i]) line.push((i = p[i]));
  return line;
}
export const owner = (n) => (n <= -5 ? 0 : n >= 5 ? 1 : -1);
export const houses = (g, s) => g.tiles.filter((t) => t.house === s).length;
export function chain(g, s, w = water(g)) {
  let p = paths(g, homes[s], w);
  return (
    [1, s * 2].every((k) => owner(g.flames[k]) === s && p[shrines[k]] >= 0) &&
    g.teams[s].food >= 2
  );
}
export function extra(g, s) {
  const a = g.teams[s];
  if (g.mode === "campaign") {
    if (g.stage === 1 && houses(g, s) < 4) return "4 Häuser nötig";
    if (g.stage === 2 && a.people.length < 10) return "10 Reisende nötig";
    if (g.stage === 3 && a.food < 15) return "15 Korn nötig";
  }
  return "";
}
export const required = (g) => (g.mode === "campaign" ? maps[g.stage][3] : 2);
export function progress(g, s) {
  const p = paths(g, homes[s], 1.61),
    a = g.teams[s];
  if (owner(g.flames[s * 2]) !== s || p[shrines[s * 2]] < 0)
    return "Heimfeuer zurückholen";
  if (p[mid] < 0) return "Flutweg zum Spiegelstein fehlt";
  if (owner(g.flames[1]) !== s) return "Spiegelstein besetzen";
  if (a.food < 2) return "2 Korn für die Feuer fehlen";
  return extra(g, s) || "Band hält bei normaler Flut";
}
function changes(g, key, i) {
  const wide = ["quake", "shelf", "mud", "spring", "storm"].includes(key);
  return (wide ? around(i) : [i]).map((j) => {
    let t = g.tiles[j],
      h = t.h;
    if (!fixed(j))
      h = clamp(
        key === "shelf"
          ? 2
          : key === "mud" && h === 1
            ? 2
            : key === "up"
              ? h + 1
              : ["down", "quake"].includes(key)
                ? h - 1
                : h,
        0,
        6,
      );
    return { j, h, delta: h - t.h };
  });
}
export function preview(g, s, key, i) {
  const no = (reason) => ({ reason, list: [], path: [] });
  if (!Object.hasOwn(tools, key) || !Number.isInteger(i) || !hex[i])
    return no("Wähle ein Feld im Hain.");
  const a = g.teams[s],
    t = g.tiles[i],
    list = changes(g, key, i),
    cost = tools[key][1];
  const order = [
    "gather",
    "expand",
    "rescue",
    "guard",
    "push",
    "pilot",
  ].includes(key);
  if (g.end >= 0) return no("Diese Partie ist beendet.");
  if (g.paused) return no("Setze die Partie zuerst fort.");
  if (a.power < cost)
    return no(
      "Noch " +
        Math.ceil(cost - a.power) +
        " Kraft nötig. Sie wächst von selbst.",
    );
  if (
    !list.some((c) => c.delta) &&
    ["up", "down", "shelf", "quake"].includes(key)
  )
    return no(
      fixed(i)
        ? "Dorfkern und heilige Steine sind geschützt."
        : "Hier ändert sich keine Stufe.",
    );
  if (["storm", "lava"].includes(key) && fixed(i))
    return no("Geschützt. Ziele neben Dorf oder Feuer.");
  if (key === "spring" && !t.h) return no("Quellen brauchen Land.");
  if (key === "mud" && !list.some((c) => c.h))
    return no("Im tiefen Wasser haftet kein Schlick.");
  if (key === "flood" && g.surge > g.t) return no("Die große Flut läuft noch.");
  if (order && (!t.h || (key === "rescue" && !safe(g, i, 1.61))))
    return no("Setze das Zeichen auf Land. Bergen braucht Stufe 2 oder höher.");
  const dest = order ? i : mid,
    after = { ...g, tiles: g.tiles.slice() };
  let lost = 0;
  for (let c of list) {
    let u = (after.tiles[c.j] = { ...g.tiles[c.j], h: c.h });
    if ((key === "storm" || key === "lava") && !fixed(c.j)) u.effect = key;
    if (key === "spring") u.effect = key;
    if (u.house >= 0 && (u.h < 2 || u.effect === "lava")) lost++;
  }
  const high = key === "flood" ? 2.45 : 1.61;
  const p = paths(
    after,
    homes[s],
    key === "flood" ? high : water(g),
    key === "pilot",
  );
  const clear = paths(after, homes[s], high, key === "pilot")[dest] >= 0;
  return {
    list,
    path: route(p, dest),
    clear,
    lost,
    cost,
    order,
    detail: clear
      ? "Flutweg frei"
      : p[dest] >= 0
        ? "Nur jetzt passierbar"
        : "Weg gesperrt",
  };
}
function log(g, s, msg) {
  g.events.unshift({ s, msg, t: g.t });
  g.events.length = Math.min(12, g.events.length);
}
export function act(g, s, key, i) {
  if (s !== 0 && s !== 1) return false;
  const p = preview(g, s, key, i);
  if (p.reason) return false;
  const a = g.teams[s];
  a.power = Math.round((a.power - p.cost) * 100) / 100;
  if (p.order) {
    if (key === "pilot") a.lamp = i;
    else {
      a.order = key;
      a.goal = i;
      if (key === "rescue") a.lamp = homes[s];
    }
    if (key === "rescue")
      for (let u of a.people)
        if (u.wait || paths(g, i)[u.i] < 0) {
          u.i = u.from = i;
          u.wait = 0;
          u.job = "Geborgen";
        }
  } else if (key === "flood") g.surge = g.t + 10;
  else
    for (let c of p.list) {
      let t = g.tiles[c.j];
      t.h = c.h;
      if (
        key === "spring" ||
        (key === "mud" && !["lava", "storm"].includes(t.effect)) ||
        (!fixed(c.j) && ["storm", "lava"].includes(key))
      ) {
        t.effect = key;
        t.until = g.t + { mud: 22, spring: 30, storm: 7, lava: 15 }[key];
      }
      if (t.h < 2 || t.effect === "lava") {
        t.house = t.field = -1;
        t.road = false;
      }
    }
  if (key === "storm") {
    for (let team of g.teams)
      for (let u of team.people)
        if (dist(u.i, i) <= 1 && !homes.includes(u.i)) {
          u.wait = 5;
          u.job = "Verweht";
        }
  }
  g.started = true;
  a.last = g.t;
  g.revision++;
  g.turn++;
  g.fx.push({ s, key, i, t: g.t });
  if (g.fx.length > 16) g.fx.shift();
  log(g, s, tools[key][0] + " · " + locationName(i));
  if (g.mode === "lesson" && !s) {
    if (g.step === 0 && paths(g, homes[0], 1.61)[mid] >= 0) g.step++;
    if (
      g.step === 1 &&
      ["gather", "push", "guard", "pilot"].includes(key) &&
      i === mid
    )
      g.step++;
  }
  return true;
}
export const locationName = (i) =>
  ["Westfeuer", "Spiegelstein", "Ostfeuer"][shrines.indexOf(i)] ||
  String.fromCharCode(65 + hex[i].r + 7) + Math.round(hex[i].x + 12);

function ai(g) {
  const s = 1,
    a = g.teams[s],
    l = g.level;
  if (
    g.mode === "lesson" ||
    g.mode === "duel" ||
    g.t < [19, 10, 5][l] ||
    g.t % [12, 7, 5][l] !== 0
  )
    return;
  const doIt = (k, i) => act(g, 1, k, i);
  for (let q = 5; q > 0; q--) {
    let i = at(q),
      t = g.tiles[i];
    if (t.effect === "lava" || t.effect === "storm") {
      if (doIt("spring", i)) return;
    }
    if (t.h !== 2 && doIt(t.h < 2 ? "up" : "down", i)) return;
  }
  const target = owner(g.flames[2]) === 1 ? mid : shrines[2];
  if (a.goal !== target || a.order === "expand") {
    doIt(l ? "push" : "gather", target);
    return;
  }
  if (l && a.lamp !== target && doIt("pilot", target)) return;
  if (l === 2 && chain(g, 0) && a.power > 11 && doIt("lava", at(-2))) return;
  if (
    l === 2 &&
    owner(g.flames[1]) !== 1 &&
    g.t % 25 === 0 &&
    a.power > 10 &&
    doIt("storm", at(-1))
  )
    return;
  if (g.stage === 3 && a.food < 17 && doIt("spring", homes[1])) return;
  if (l && a.power > 16 && g.t % 3 === 0) doIt("mud", at(5));
}
function live(g, s) {
  const a = g.teams[s],
    home = homes[s],
    people = a.people,
    count = people.length;
  const reach = paths(g, home);
  const fields = [],
    sites = [],
    open = [];
  for (let i = 0; i < hex.length; i++) {
    const t = g.tiles[i];
    if (reach[i] === -1) continue;
    if (t.field === s) fields.push(i);
    if (
      t.h === 2 &&
      !shrines.includes(i) &&
      t.field < 0 &&
      t.house < 0 &&
      hex[i].near.some((j) => g.tiles[j].h === 2)
    ) {
      if (dist(home, i) < 4) open.push(i);
      if (dist(i, a.order === "expand" ? a.goal : home) < 4) sites.push(i);
    }
  }
  const build =
    houses(g, s) < Math.min(8, 3 + Math.floor(g.t / 10)) && a.food >= 4;
  sites.sort((i, j) => dist(i, a.goal) - dist(j, a.goal));
  for (let n = 0; n < count; n++) {
    let u = people[n],
      lamp = n === 0;
    u.from = u.i;
    if (u.wait) {
      u.wait--;
      if (!u.wait) {
        u.from = u.i = home;
        u.job = "Heimkehr";
      }
      continue;
    }
    if (
      !safe(g, u.i) &&
      !(
        lamp &&
        g.tiles[u.i].h === 1 &&
        !["lava", "storm"].includes(g.tiles[u.i].effect)
      )
    ) {
      let coast = hex[u.i].near.find((j) => safe(g, j));
      if (coast !== undefined && g.tiles[u.i].effect !== "storm") {
        u.i = coast;
        u.job = "Flucht";
      } else {
        u.wait = a.order === "rescue" ? 1 : 5;
        u.job = "Auf See";
      }
      continue;
    }
    const front =
      (lamp && a.lamp !== home) ||
      (!lamp &&
        n <= (a.order === "push" ? count - 3 : Math.floor(count / 2)) &&
        !["expand", "rescue"].includes(a.order));
    let task = "Wandern",
      dest;
    if (front) {
      dest = lamp ? a.lamp : a.goal;
      task = lamp ? "Licht tragen" : a.order === "guard" ? "Wache" : "Vorstoß";
    } else if (a.order === "rescue") {
      dest = a.goal;
      task = "Bergen";
    } else if (!lamp && n === count - 1 && build && sites.length) {
      dest = sites[0];
      task = "Bauen";
    } else if (!lamp && fields.length && n >= count - 2) {
      dest = fields[n % fields.length];
      task = "Ernten";
    } else if (!lamp && fields.length < Math.floor(count / 3) && open.length) {
      dest = open[0];
      task = "Säen";
    } else {
      const roads = hex[home].near;
      dest = roads[(n + Math.floor((g.t + n) / 4)) % 6];
      if (a.order === "expand" && n % 3 === 2 && reach[a.goal] >= 0)
        dest = a.goal;
    }
    let p = paths(g, dest, water(g), lamp);
    if (p[u.i] < 0) {
      const local = paths(g, u.i, water(g), lamp);
      let best = dist(u.i, dest),
        edge = u.i;
      for (let j = 0; j < local.length; j++)
        if (local[j] >= 0 && dist(j, dest) < best) {
          best = dist(j, dest);
          edge = j;
        }
      p = paths(g, edge, water(g), lamp);
      task = "Warten";
    }
    u.target = dest;
    u.job = task;
    if (p[u.i] >= 0 && p[u.i] !== u.i) {
      if (g.tiles[u.i].h === 2 && !g.tiles[u.i].road) {
        g.tiles[u.i].road = true;
        g.revision++;
      }
      u.i = p[u.i];
      continue;
    }
    if (u.i !== dest) continue;
    const t = g.tiles[dest];
    if (task === "Bauen") {
      t.house = s;
      t.road = true;
      a.food -= 3;
      g.revision++;
      log(g, s, "Neues Haus · " + locationName(dest));
    }
    if (task === "Säen" && t.house < 0 && t.field < 0) {
      t.field = s;
      g.revision++;
    }
    if (task === "Ernten" && g.t % 4 === 0) {
      const bonus = around(dest).some((i) =>
        ["mud", "spring"].includes(g.tiles[i].effect),
      );
      a.food = Math.min(40, a.food + (bonus ? 5 : 2));
    }
  }
  if (g.t % 10 === 0) {
    a.food = Math.max(0, a.food - Math.ceil(count / 6));
    if (a.food >= 5 && count < Math.min(16, houses(g, s) * 2 + 2)) {
      people.push(person(home));
      a.food -= 2;
    }
  }
  a.power = clamp(
    Math.round(
      (a.power +
        0.21 +
        (a.food ? 0.024 : 0.008) * people.filter((u) => !u.wait).length) *
        100,
    ) / 100,
    0,
    45,
  );
}
export function tick(g) {
  if (g.paused || !g.started || g.end >= 0) return;
  g.t++;
  for (let t of g.tiles)
    if (t.effect && g.t >= t.until) {
      if (t.effect === "lava") t.h = Math.min(6, t.h + 1);
      t.effect = "";
      g.revision++;
    }
  ai(g);
  for (let s of [g.t % 2, 1 - (g.t % 2)]) live(g, s);
  shrines.forEach((i, k) => {
    const strength = g.teams.map((a, s) =>
      a.people.reduce(
        (v, u, n) =>
          v +
          (u.wait || dist(i, u.i) > 0
            ? 0
            : n === 0
              ? 3
              : a.order === "guard"
                ? 1.5
                : 1),
        0,
      ),
    );
    const old = owner(g.flames[k]),
      delta = clamp(strength[1] - strength[0], -2, 2);
    g.flames[k] = clamp(g.flames[k] + delta, -8, 8);
    const next = owner(g.flames[k]);
    if (old !== next) {
      log(g, next, locationName(i) + (next === -1 ? " erlischt" : " leuchtet"));
      g.revision++;
    }
  });
  if (g.t % g.period === g.period / 2)
    for (let s = 0; s < 2; s++) {
      const a = g.teams[s];
      if (chain(g, s) && !extra(g, s)) {
        a.score++;
        a.food -= 2;
        log(g, s, "Lichtband · " + a.score + " von " + required(g));
        if (a.score >= required(g)) g.end = s;
      } else {
        if (a.score || !s)
          log(
            g,
            s,
            "Band gerissen · " +
              (g.surge > g.t ? "Große Flut" : progress(g, s)),
          );
        a.score = 0;
      }
    }
}
export function hint(g) {
  if (g.step === 0) {
    let j = [-3, -2, -1, -5].map((x) => at(x)).find((i) => g.tiles[i].h !== 2);
    return [
      j !== undefined && g.tiles[j].h > 2 ? "down" : "up",
      j ?? at(-3),
      "Hebe die zwei Wattfelder zwischen Dorf und Stein auf Stufe 2.",
    ];
  }
  if (g.step === 1)
    return [
      "push",
      mid,
      "Wähle Vorstoß und tippe auf den Spiegelstein in der Mitte.",
    ];
  if (owner(g.flames[1]) !== 0)
    return [
      "pilot",
      mid,
      "Sende Lio mit dem Leuchtträger-Zeichen zum Spiegelstein.",
    ];
  return [
    "spring",
    homes[0],
    "Halte das Band über zwei Hochwasser. Eine Quelle am Dorf stärkt die Ernte.",
  ];
}
// Parse untrusted saves and peer snapshots before swapping the active world.
export function read(raw) {
  if (typeof raw !== "string" || raw.length > 180000) throw Error("Dateigröße");
  const g = JSON.parse(raw);
  const ok = (v) => {
    if (!v) throw Error("Spielstand ungültig oder veraltet");
  };
  const num = (n, a = 0, b = 1e9) => Number.isInteger(n) && n >= a && n <= b;
  const id = (i) => num(i, 0, hex.length - 1);
  const tool = (k) => typeof k === "string" && Object.hasOwn(tools, k);
  const arr = (x, n) => Array.isArray(x) && x.length === n;
  ok(
    g.v === 1 &&
      ["free", "campaign", "lesson", "duel"].includes(g.mode) &&
      num(g.stage, 0, 3) &&
      num(g.level, 0, 2) &&
      typeof g.code === "string" &&
      /^[A-Z0-9-]{1,20}$/.test(g.code),
  );
  const base = create(g.mode, g.stage, g.code, g.level);
  for (let k of ["code", "seed", "period", "climate", "level"])
    ok(base[k] === g[k]);
  for (let k of ["t", "step", "turn", "revision", "surge"]) ok(num(g[k]));
  ok(
    typeof g.started === "boolean" &&
      typeof g.paused === "boolean" &&
      num(g.end, -1, 1) &&
      arr(g.teams, 2) &&
      arr(g.flames, 3) &&
      g.flames.every((f) => Number.isFinite(f) && Math.abs(f) <= 8) &&
      arr(g.tiles, hex.length),
  );
  g.tiles.forEach((t, i) =>
    ok(
      num(t.h, 0, 6) &&
        (!fixed(i) || t.h === 2) &&
        num(t.house, -1, 1) &&
        num(t.field, -1, 1) &&
        typeof t.road === "boolean" &&
        ["", "lava", "spring", "storm", "mud"].includes(t.effect) &&
        num(t.until),
    ),
  );
  for (let a of g.teams) {
    ok(
      Number.isFinite(a.power) &&
        a.power >= 0 &&
        a.power <= 45 &&
        num(a.food, 0, 40) &&
        num(a.score, 0, 3) &&
        id(a.goal) &&
        id(a.lamp) &&
        ["push", "guard", "expand", "gather", "rescue"].includes(a.order),
    );
    ok(
      Array.isArray(a.people) && a.people.length >= 8 && a.people.length <= 16,
    );
    for (let u of a.people)
      ok(
        id(u.i) &&
          id(u.from) &&
          id(u.target) &&
          num(u.wait, 0, 5) &&
          typeof u.job === "string" &&
          u.job.length < 24,
      );
  }
  ok(
    Array.isArray(g.events) &&
      g.events.length <= 12 &&
      g.events.every(
        (e) =>
          num(e.s, -1, 1) &&
          typeof e.msg === "string" &&
          e.msg.length < 120 &&
          num(e.t),
      ),
  );
  ok(
    Array.isArray(g.fx) &&
      g.fx.length <= 16 &&
      g.fx.every((f) => id(f.i) && tool(f.key) && num(f.s, 0, 1) && num(f.t)),
  );
  return g;
}
