import {
  hex,
  homes,
  shrines,
  mid,
  owner,
  at,
  water,
  sides,
  climates,
  locationName,
  tools,
  maps,
  create,
  act,
  tick,
  preview,
  paths,
  route,
  chain,
  required,
  peakIn,
  progress,
  hint,
  houses,
  read,
  clamp,
} from "./game.js";
import { markup, icon, escape as esc } from "./ui.js";
import { createView } from "./view.js";
import { makeLink } from "./link.js";
import { sound } from "./sound.js";
import license from "../node_modules/three/LICENSE";
document.body.innerHTML = markup;
const $ = (id) => document.getElementById(id),
  board = $("island"),
  hud = $("sky"),
  c = hud.getContext("2d"),
  dialog = $("panel");
const prefs = {
  volume: 48,
  muted: false,
  alt: false,
  lite: (navigator.hardwareConcurrency || 6) <= 4,
  simple: false,
  contrast: false,
  reduce: matchMedia("(prefers-reduced-motion: reduce)").matches,
};
const slot = "gezeitenhain.v1",
  settings = slot + ".settings";
let storage = true,
  recovered = false,
  corrupt = false,
  g = create(),
  speed = 1,
  selected = -1,
  hover = -1,
  key = "up",
  drawer = "",
  elapsed = 0,
  mode = "",
  tipTimer,
  completed = 0,
  dirty = true,
  previous = null,
  fxTime = -3000;
try {
  let p = JSON.parse(localStorage.getItem(settings) || "{}");
  for (let k in prefs) if (typeof p[k] === typeof prefs[k]) prefs[k] = p[k];
  completed = JSON.parse(localStorage.getItem(slot + ".chapter") || "[]");
  if (!Array.isArray(completed)) completed = [];
  let raw = localStorage.getItem(slot);
  if (raw) {
    try {
      g = read(raw);
      recovered = g.started;
      g.paused = g.started;
    } catch {
      corrupt = true;
    }
  }
  localStorage.setItem(settings, JSON.stringify(prefs));
} catch {
  storage = false;
  completed = [];
}
const view = createView(board, prefs),
  snd = sound(prefs);
function toast(msg) {
  clearTimeout(tipTimer);
  $("toast").textContent = msg;
  tipTimer = setTimeout(() => ($("toast").textContent = ""), 2900);
}
function save() {
  if (guest() || corrupt) return;
  try {
    localStorage.setItem(slot, JSON.stringify(g));
    storage = true;
  } catch {
    if (storage)
      toast("Automatisches Sichern nicht möglich. Bitte exportieren.");
    storage = false;
  }
}
function savePrefs() {
  document.body.classList.toggle("contrast", prefs.contrast);
  snd.volume();
  try {
    localStorage.setItem(settings, JSON.stringify(prefs));
  } catch {
    storage = false;
  }
}
function changeWorld(next) {
  clearTimeout(tipTimer);
  $("toast").textContent = "";
  fxTime = -3000;
  g = next;
  selected = hover = -1;
  key = "up";
  drawer = "";
  elapsed = 0;
  speed = 1;
  view.invalidate();
  view.reset();
  toolbar();
  dirty = true;
  recovered = false;
}
const guest = () => link.role === "guest";
const side = () => (guest() && previous ? 1 : 0);
const link = makeLink({
  get: () => g,
  set(raw, reason) {
    let next = read(raw);
    if (next.mode !== "duel") throw Error();
    if (!previous) {
      previous = g;
      changeWorld(next);
      dialog.close();
      toast("Abendbund · Die rechte Insel gehört dir.");
    } else {
      if (next.t < g.t) throw Error();
      if (next.t !== g.t) elapsed = 0;
      if (next.turn !== g.turn) {
        fxTime = performance.now();
        snd.tone(next.fx.at(-1)?.key);
      }
      g = next;
    }
    if (reason) toast(reason);
    refresh();
    checkEnd();
    dirty = true;
  },
  onStatus() {
    if (dialog.open && mode === "link") linkStatus();
    else if (link.status) toast(link.status);
    refresh();
  },
  command,
  onDrop(role) {
    if (role === "guest" && previous) {
      changeWorld(previous);
      previous = null;
    } else if (g.mode === "duel") {
      g.paused = true;
      save();
    }
    if (dialog.open && mode === "link") duel();
    refresh();
  },
});
function command(s, m) {
  if (g.end >= 0) return "Partie beendet.";
  if (g.mode === "duel" && !link.connected)
    return "Verbinde zuerst beide Rollen im Spielmenü.";
  if (typeof m.pause === "boolean") {
    g.paused = m.pause;
    g.started = true;
  } else {
    let plan = preview(g, s, m.key, m.i);
    if (plan.reason) return plan.reason;
    if (!act(g, s, m.key, m.i)) return "Eingriff fehlgeschlagen.";
    snd.tone(m.key, (2 * view.point(g, m.i)[0]) / innerWidth - 1);
    fxTime = performance.now();
    if (s !== side()) toast(sides[s] + " · " + g.events[0].msg);
  }
  save();
  refresh();
  dirty = true;
  return "";
}
function issue(m) {
  snd.unlock();
  if (guest()) {
    if (!previous || !link.request(m)) return toast("Kanal nicht bereit.");
  } else {
    let reason = command(0, m);
    if (reason) {
      toast(reason);
      return;
    }
    link.sync();
  }
  selected = hover = -1;
  drawer = "";
  toolbar();
  reading();
}
function pause() {
  if (g.end !== -1) {
    ending();
    return;
  }
  if (g.mode === "duel" && !link.connected) {
    duel();
    return;
  }
  issue({ pause: !g.paused && g.started });
}
function checkEnd() {
  if (g.end === -1) return;
  if (g.mode === "campaign" && g.end === 0 && !completed.includes(g.stage)) {
    completed.push(g.stage);
    try {
      localStorage.setItem(slot + ".chapter", JSON.stringify(completed));
    } catch {}
  }
  if (mode !== "end" || !dialog.open) {
    snd.tone(g.end === side() ? "win" : "loss");
    ending();
  }
}
function advance() {
  const prev = g.turn,
    flames = g.flames.map(owner).join("");
  tick(g);
  if (g.turn !== prev) {
    fxTime = performance.now();
    let f = g.fx.at(-1);
    snd.tone(f.key, (view.point(g, f.i)[0] * 2) / innerWidth - 1);
    toast("Abendbund · " + tools[f.key][0] + " auf " + locationName(f.i));
  }
  if (g.flames.map(owner).join("") !== flames) {
    snd.tone("call");
    toast(g.events[0].msg);
  }
  if (g.t % g.period === g.period / 2) {
    snd.tone("peak");
    toast(
      g.events.find((e) => e.t === g.t && e.s === 0)?.msg || progress(g, 0),
    );
  }
  snd.waves(water(g));
  save();
  link.sync();
  refresh();
  checkEnd();
}
function toolbar() {
  let menu = [
    ["up", "Heben"],
    ["down", "Senken"],
    ["shelf", "Terrasse"],
    ["orders", "Zeichen"],
    ["magic", "Wunder"],
    ["eye", "Blick"],
  ];
  let groups = {
    orders: ["gather", "expand", "rescue", "guard", "push", "pilot"],
    magic: ["spring", "storm", "quake", "mud", "lava", "flood"],
  };
  function tool(k, label) {
    const grp = groups[k],
      active = grp ? grp.includes(key) : key === k,
      pic = grp ? (active ? key : k === "orders" ? "gather" : "power") : k;
    return (
      '<button data-key="' +
      k +
      '" title="' +
      (tools[k]?.[2] || label) +
      '" aria-pressed="' +
      (active || drawer === k) +
      '">' +
      icon(pic) +
      (active && grp
        ? { pilot: "Lio", guard: "Wache", expand: "Siedeln" }[key] ||
          tools[key][0]
        : label) +
      (tools[k]?.[1] ? "<sup>" + tools[k][1] + "</sup>" : "") +
      "</button>"
    );
  }
  $("tools").innerHTML = menu.map((x) => tool(...x)).join("");
  $("drawer").hidden = !drawer;
  $("drawer").innerHTML = drawer
    ? groups[drawer].map((k) => tool(k, tools[k][0])).join("")
    : "";
  dirty = true;
}
function choose(k) {
  if (["orders", "magic"].includes(k)) drawer = drawer === k ? "" : k;
  else {
    key = k;
    drawer = "";
    if (!hex[selected])
      toast(tools[key]?.[2] || "Tippe auf ein Feld, um es zu untersuchen.");
  }
  toolbar();
  reading();
}
function reading() {
  const i = selected >= 0 ? selected : hover,
    visible = i >= 0 && !drawer;
  $("detail").hidden = !visible;
  $("detail").classList.toggle("hovering", selected < 0);
  $("lesson").hidden =
    (visible && (selected >= 0 || g.mode !== "lesson" || g.step >= 2)) ||
    !!drawer ||
    g.end >= 0;
  if (!visible) return;
  const tile = g.tiles[i],
    s = side(),
    p = preview(g, s, key, i),
    watch = key === "eye";
  let name = locationName(i),
    found = g.teams.flatMap((a, k) =>
      a.people
        .filter((u) => !u.wait && u.i === i)
        .map((u) => sides[k] + " · " + u.job),
    );
  let effect = tile.effect
    ? " · " + tools[tile.effect][0] + " " + (tile.until - g.t) + " s"
    : "";
  let text = watch
    ? [
        (tile.house >= 0
          ? "Haus des " + sides[tile.house] + "s"
          : tile.field >= 0
            ? "Kornfeld"
            : tile.h === 1
              ? "Watt"
              : tile.h
                ? "Land"
                : "Meer") + effect,
        ...found.slice(0, 2),
      ].join(" · ")
    : p.reason ||
      [
        tools[key][0] + " · " + p.cost + " Kraft",
        p.detail,
        p.lost ? p.lost + " Hausverlust(e)" : "",
      ]
        .filter(Boolean)
        .join(" · ");
  const delta = p.list.find((z) => z.j === i)?.delta;
  $("reading").innerHTML =
    "<strong>" +
    name +
    " · " +
    tile.h +
    (delta ? " → " + (tile.h + delta) : "") +
    " · Pegel " +
    water(g).toFixed(1).replace(".", ",") +
    "</strong><br>" +
    esc(text);
  $("apply").hidden = watch || selected < 0;
  $("apply").disabled = !!p.reason;
  $("clear").hidden = selected < 0;
}
function refresh() {
  let s = side(),
    a = g.teams[s],
    lesson = g.mode === "lesson",
    duel = g.mode === "duel";
  $("mana").textContent = Math.floor(a.power);
  $("food").textContent = a.food;
  $("pop").textContent = a.people.length;
  $("world").textContent = lesson
    ? "Die erste Gezeit"
    : duel
      ? sides[s]
      : g.mode === "campaign"
        ? maps[g.stage][0]
        : climates[g.climate] + " · " + g.code;
  $("phase").textContent =
    g.t < g.surge
      ? "Sturmflut"
      : water(g) < 0.49
        ? "Ebbe"
        : water(g) > 1.49
          ? "Hochwasser"
          : g.t % g.period < g.period / 2
            ? "Flut steigt"
            : "Wasser fällt";
  $("timer").textContent = "↑ " + peakIn(g) + " s";
  $("meter").style.setProperty(
    "--amount",
    Math.min(100, (water(g) / 1.61) * 100) + "%",
  );
  $("speed").hidden = duel;
  $("speed").textContent = speed + "×";
  $("pause").innerHTML = icon(
    g.paused || !g.started || g.end >= 0 ? "play" : "pause",
  );
  $("pause").setAttribute(
    "aria-label",
    g.end >= 0
      ? "Ergebnis"
      : g.paused
        ? "Fortsetzen"
        : !g.started
          ? "Spielen"
          : "Pause",
  );
  $("pause").title = $("pause").getAttribute("aria-label");
  $("audio").innerHTML = icon(prefs.muted ? "mute" : "audio");
  $("audio").setAttribute(
    "aria-label",
    prefs.muted ? "Ton einschalten" : "Stummschalten",
  );
  $("audio").title = $("audio").getAttribute("aria-label");
  $("buoy").textContent =
    g.paused && g.end < 0
      ? duel && !link.connected
        ? "Duell unterbrochen"
        : "Pause"
      : "";
  let goal = lesson ? hint(g)[2] : progress(g, s);
  if (!lesson && a.score === required(g) - 1) goal = "Letzte Flut · " + goal;
  if (!lesson && g.teams[1 - s].score === required(g) - 1)
    goal = "Letzte Chance! Trenne das gegnerische Band.";
  if (lesson && g.step >= 2 && paths(g, homes[0], 1.61)[mid] < 0)
    goal = "Repariere den Weg. Prüfe Höhe 2 zwischen den Steinen.";
  $("lessonText").innerHTML =
    "<strong>" +
    (lesson && g.step < 2
      ? "Schritt " + (g.step + 1) + " / 3"
      : "Lichtband " + a.score + " / " + required(g)) +
    "</strong>" +
    esc(goal);
  $("guide").title = lesson
    ? "Passendes Werkzeug und Ziel wählen"
    : "Gezeiten und Lichtband";
  reading();
  dirty = true;
}
function pick(i, quick = false) {
  if (!hex[i]) return;
  if (drawer) {
    drawer = "";
    toolbar();
    reading();
    return;
  }
  if (g.paused || g.end >= 0) {
    pause();
    return;
  }
  if (
    key !== "eye" &&
    (selected === i ||
      (quick &&
        [
          "up",
          "down",
          "gather",
          "push",
          "guard",
          "expand",
          "pilot",
          "rescue",
        ].includes(key)))
  ) {
    let p = preview(g, side(), key, i);
    if (!p.reason && (!p.lost || selected === i)) return issue({ key, i });
    if (p.reason) toast(p.reason);
  }
  selected = i;
  reading();
  dirty = true;
}
function resize() {
  let d = Math.min(2, devicePixelRatio);
  hud.width = innerWidth * d;
  hud.height = innerHeight * d;
  c.setTransform(d, 0, 0, d, 0, 0);
  view.resize();
  dirty = true;
}
