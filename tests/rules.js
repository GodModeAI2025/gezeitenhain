import assert from "node:assert/strict";
import {
  create,
  at,
  act,
  tick,
  mid,
  progress,
  read,
  paths,
  homes,
  owner,
  tools,
  houses,
  hex,
  water,
  chain,
  preview,
} from "../src/game.js";
function pass(g, t) {
  for (let j = 0; j < t && g.end < 0; j++) tick(g);
}
const codes = new Set(),
  climates = new Set();
for (let n = 0; n < 512; n++) {
  const code = "G-" + n,
    g = create("free", 0, code);
  climates.add(g.climate);
  const sig = g.tiles.map((t) => t.h).join("");
  codes.add(sig);
  assert.deepEqual(g, create("free", 0, code));
  for (const s of [0, 1]) {
    const dir = s ? 1 : -1;
    assert.ok(paths(g, homes[s])[mid] >= 0);
    assert.ok(paths(g, homes[s], 1.61)[mid] < 0);
    for (let q = 1; q <= 3; q++) {
      const j = at(q * dir);
      while (g.tiles[j].h !== 2)
        assert.ok(act(g, s, g.tiles[j].h < 2 ? "up" : "down", j));
    }
    assert.ok(paths(g, homes[s], 1.61)[mid] >= 0);
  }
  assert.deepEqual(read(JSON.stringify(g)), g);
}
console.log(
  "512 Weltcodes, unterschiedliche Höhenkarten",
  codes.size,
  "Klimate",
  climates.size,
);
assert.ok(codes.size > 450);
const g = create();
assert.equal(act(g, 0, "up", homes[0]), false);
assert.equal(act(g, 0, "quake", -1), false);
assert.equal(act(g, 0, "__proto__", mid), false);
assert.equal(act(g, 2, "up", mid), false);
assert.equal(g.turn, 0);
assert.ok(paths(g, homes[0])[mid] >= 0);
g.started = true;
pass(g, 24);
assert.ok(water(g) > 1.6 && paths(g, homes[0])[mid] < 0);
let j = at(-2);
assert.ok(preview(g, 0, "shelf", j).clear);
assert.ok(act(g, 0, "shelf", j));
assert.ok(paths(g, homes[0])[mid] >= 0);
assert.ok(act(g, 0, "quake", j));
assert.ok(paths(g, homes[0])[mid] < 0);
pass(g, 24);
assert.ok(paths(g, homes[0])[mid] >= 0);
for (let k of Object.keys(tools)) {
  const w = create(),
    cost = tools[k][1];
  assert.ok(act(w, 0, k, k === "rescue" ? mid : j), k);
  assert.equal(w.teams[0].power, 22 - cost);
  if (k === "lava") {
    pass(w, 15);
    assert.equal(w.tiles[j].h, 2);
    assert.equal(w.tiles[j].effect, "");
  }
  if (k === "storm") {
    pass(w, 7);
    assert.equal(w.tiles[j].effect, "");
  }
  if (k === "flood") {
    assert.ok(water(w) > 2);
    pass(w, 10);
    assert.ok(water(w) < 2);
  }
  if (k === "quake") assert.equal(w.tiles[j].h, 0);
  if (k === "mud") assert.equal(w.tiles[j].h, 2);
  if (k === "pilot") assert.equal(w.teams[0].lamp, j);
  if (k === "up") assert.equal(w.tiles[j].h, 2);
}
const m = create();
act(m, 0, "lava", j);
act(m, 0, "spring", j);
assert.ok(paths(m, homes[0])[mid] >= 0);
m.teams[0].power = 0;
assert.equal(act(m, 0, "up", j), false);
pass(m, 12);
assert.ok(act(m, 0, "up", j));
const e = create("duel");
e.started = true;
pass(e, 120);
assert.equal(e.turn, 0);
assert.equal(e.end, -1);
assert.throws(() => read('{"v":99}'));
e.tiles[mid].h = 55;
assert.throws(() => read(JSON.stringify(e)));
console.log(
  "Wasser, Pfade, 15 Werkzeuge, Gegenmittel, Kraft, Validierung und Duell ohne KI bestanden",
);
for (let i = -1; i < 4; i++) {
  let g = create(i < 0 ? "lesson" : "campaign", Math.max(i, 0));
  for (let x of [-3, -2, -1])
    if (g.tiles[at(x)].h === 1) act(g, 0, "up", at(x));
  act(g, 0, "push", mid);
  act(g, 0, "pilot", mid);
  for (let t = 0; t < 310 && g.end === -1; t++) {
    if (i === 3) {
      for (let q of [-1, -2, -3]) {
        let j = at(q),
          u = g.tiles[j];
        if (u.effect === "lava" || u.effect === "storm") act(g, 0, "spring", j);
        if (u.h > 2) act(g, 0, "down", j);
      }
      if (g.t > 19 && owner(g.flames[1]) !== 0 && g.teams[0].power > 12)
        act(g, 0, "storm", at(1));
    }
    tick(g);
    if (g.t === 16) g = read(JSON.stringify(g));
  }
  assert.equal(g.end, 0);
  assert.ok(houses(g, 0) > 3);
  let a = create("campaign", Math.max(i, 0));
  a.started = true;
  pass(a, 350);
  assert.equal(a.end, 1);
  console.log(
    g.code,
    "Sieg",
    g.t,
    "s, Bevölkerung",
    g.teams[0].people.length,
    "Häuser",
    houses(g, 0),
    "KI-Sieg bei Passivität",
    a.t,
    "s",
  );
}
