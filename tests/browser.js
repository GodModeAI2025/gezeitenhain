import { chromium, webkit, firefox } from "playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { at, mid, read } from "../src/game.js";
const url = new URL("../index.html", import.meta.url).href;
const cfg = {
  channel: process.env.CHANNEL || "chrome",
  args: ["--enable-unsafe-swiftshader"],
};
const errors = [],
  requests = [];
const click = (p, id) => p.locator("#" + id).click();
const wait = (p, f) => p.waitForFunction(f, null, { timeout: 65000 });
const state = (p) =>
  p.evaluate(() => JSON.parse(localStorage.getItem("gezeitenhain.v1")));
const shot = (p, name) => p.screenshot({ path: "proof/" + name + ".png" });
async function setup(p) {
  p.setDefaultTimeout(9500);
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log("Seitenfehler", e.message);
  });
  p.on("request", (r) => {
    if (/^https?:/.test(r.url())) requests.push(r.url().split("?")[0]);
  });
  await p.addInitScript(() => {
    window.tones = 0;
    window.snapshots = [];
    window.sent = [];
    window.audioStarted = false;
    if (window.AudioContext) {
      const gain = AudioContext.prototype.createGain;
      AudioContext.prototype.createGain = function (...args) {
        const node = gain.apply(this, args);
        if (!window.analyser) {
          window.analyser = this.createAnalyser();
          node.connect(window.analyser);
        }
        return node;
      };
      window.signal = () => {
        let a = new Float32Array(window.analyser.fftSize);
        window.analyser.getFloatTimeDomainData(a);
        return Math.max(...a);
      };
      const old = AudioContext.prototype.createOscillator;
      AudioContext.prototype.createOscillator = function (...args) {
        window.tones++;
        window.audioStarted = this.state === "running";
        const node = old.apply(this, args);
        return node;
      };
    }
    if (window.RTCDataChannel) {
      let send = RTCDataChannel.prototype.send;
      RTCDataChannel.prototype.send = function (data) {
        const x = JSON.parse(data);
        if (x.snapshot) window.sent.push(JSON.stringify(x.snapshot));
        if (x.key) window.lastAction = { i: x.i, key: x.key };
        return send.call(this, data);
      };
      const receive = Object.getOwnPropertyDescriptor(
        RTCDataChannel.prototype,
        "onmessage",
      );
      Object.defineProperty(RTCDataChannel.prototype, "onmessage", {
        ...receive,
        set(handler) {
          receive.set.call(this, (e) => {
            const x = JSON.parse(e.data);
            if (x.snapshot) window.snapshots.push(JSON.stringify(x.snapshot));
            return handler(e);
          });
        },
      });
    }
  });
  await p.goto(url);
  await p.locator("#tools button").first().waitFor();
}
async function solo() {
  const b = await chromium.launch(cfg);
  try {
    const context = await b.newContext({
      offline: true,
      viewport: { width: 1280, height: 800 },
    });
    const p = await context.newPage();
    await setup(p);
    assert.equal(
      await p.evaluate(
        () => !!document.querySelector("#island").getContext("webgl2"),
      ),
      true,
    );
    assert.equal(await p.evaluate(() => window.tones), 0);
    await p.mouse.click(490, 431);
    assert.equal((await state(p))?.tiles[at(-3)].h, 2);
    assert.equal(Math.floor((await state(p)).teams[0].power), 19);
    await click(p, "spin");
    await click(p, "plus");
    await p.mouse.click(511, 362);
    assert.equal((await state(p)).tiles[at(-2)].h, 2);
    console.log(
      "Offline WebGL und Maustreffer vor und nach Drehung und Zoom bestanden",
    );
    await click(p, "home");
    await p.locator("[data-key=orders]").click();
    await p.locator("[data-key=push]").click();
    await p.mouse.click(640, 374);
    assert.equal((await state(p)).teams[0].goal, mid);
    await p.locator("[data-key=orders]").click();
    await p.locator("[data-key=pilot]").click();
    await p.mouse.click(640, 374);
    assert.equal((await state(p)).teams[0].lamp, mid);
    await click(p, "speed");
    await click(p, "speed");
    await wait(
      p,
      () => JSON.parse(localStorage.getItem("gezeitenhain.v1")).t >= 17,
    );
    await shot(p, "play");
    await click(p, "pause");
    let g = await state(p);
    assert.ok(g.paused && g.flames[1] <= -5);
    await p.mouse.move(1, 1);
    assert.ok(await p.evaluate(() => window.tones >= 6 && window.audioStarted));
    assert.ok(await p.evaluate(() => window.signal() > 0.00001));
    await click(p, "audio");
    let tones = await p.evaluate(() => window.tones);
    await click(p, "menu");
    await click(p, "backup");
    const download = p.waitForEvent("download");
    await click(p, "export");
    const raw = readFileSync(await (await download).path(), "utf8");
    assert.deepEqual(read(raw), g);
    await p.setInputFiles("#file", {
      name: "bad.json",
      mimeType: "application/json",
      buffer: Buffer.from('{"v":99}'),
    });
    await p
      .locator("#fileStatus")
      .filter({ hasText: "Kein gültiger" })
      .waitFor();
    assert.deepEqual(await state(p), g);
    await click(p, "close");
    await click(p, "pause");
    await wait(
      p,
      () => JSON.parse(localStorage.getItem("gezeitenhain.v1")).t >= 30,
    );
    await click(p, "pause");
    assert.equal(await p.evaluate(() => window.tones), tones);
    assert.ok(await p.evaluate(() => window.signal() < 0.00001));
    const held = await state(p);
    const session = await context.newCDPSession(p);
    const crashed = p.waitForEvent("crash");
    session.send("Page.crash").catch(() => {});
    await crashed;
    await p.close().catch(() => {});
    const q = await context.newPage();
    await setup(q);
    assert.deepEqual(await state(q), held);
    assert.equal(await q.locator("#buoy").innerText(), "Pause");
    await click(q, "menu");
    await click(q, "backup");
    await q.setInputFiles("#file", {
      name: "saved.json",
      mimeType: "application/json",
      buffer: Buffer.from(raw),
    });
    await click(q, "confirm");
    assert.deepEqual(await state(q), g);
    console.log(
      "AudioContext, Stumm, Download, ungültiger Import, Page.crash, Wiederherstellung und Dateiimport bestanden",
    );
    await click(q, "speed");
    await click(q, "speed");
    await click(q, "pause");
    await wait(q, () =>
      document.getElementById("heading").textContent.startsWith("Sieg"),
    );
    assert.equal((await state(q)).end, 0);
    await shot(q, "victory");
    await click(q, "back");
    await click(q, "campaign");
    await click(q, "stage3");
    await click(q, "confirm");
    await click(q, "speed");
    await click(q, "speed");
    await click(q, "pause");
    await wait(q, () =>
      document.getElementById("heading").textContent.includes("gerissen"),
    );
    assert.equal((await state(q)).end, 1);
    await shot(q, "defeat");
    console.log("Echte Eingaben bis Sieg und Niederlage bestanden");
  } finally {
    await b.close();
  }
}
async function touch() {
  const b = await chromium.launch({ ...cfg, args: ["--disable-webgl"] });
  try {
    const p = await b.newPage({
      offline: true,
      viewport: { width: 320, height: 660 },
      isMobile: true,
      hasTouch: true,
    });
    await setup(p);
    assert.ok(
      await p.evaluate(
        () => !!document.querySelector("#island").getContext("2d"),
      ),
    );
    await p.touchscreen.tap(155, 364);
    assert.ok((await p.locator("#reading").innerText()).includes("1 → 2"));
    await p.locator("#apply").tap();
    assert.equal((await state(p)).tiles[at(-3)].h, 2);
    await p.setViewportSize({ width: 512, height: 320 });
    await p.locator("#guide").tap();
    await p.locator("#apply").tap();
    assert.equal((await state(p)).tiles[at(-2)].h, 2);
    await p.locator("#guide").tap();
    await p.locator("#apply").tap();
    assert.equal((await state(p)).teams[0].goal, mid);
    await p.setViewportSize({ width: 390, height: 844 });
    await shot(p, "fallback");
    await p.keyboard.press("h");
    await click(p, "back");
    await click(p, "free");
    await p.fill("#code", "MEER-17");
    await click(p, "startFree");
    await click(p, "confirm");
    assert.equal((await state(p)).code, "MEER-17");
    await p.keyboard.press("ArrowRight");
    await p.keyboard.press("Enter");
    assert.ok((await state(p)).turn > 0);
    console.log(
      "Canvas-Ersatz, Touch 320 und 512 × 320, Weltcode und Tastatur bestanden",
    );
  } finally {
    await b.close();
  }
}
async function duel() {
  const relay = process.env.TURNSERVER
    ? await (await import("./relay.js")).relay()
    : null;
  const stun =
    !relay && process.env.STUN !== "0"
      ? await (await import("./local-ice.js")).localIce()
      : null;
  const aConfig = {
    ...cfg,
    args: cfg.args.concat(
      process.env.DIRECT
        ? ["--disable-features=WebRtcHideLocalIpsWithMdns"]
        : [],
    ),
  };
  const engine = process.env.FIREFOX ? firefox : chromium;
  const opt = process.env.FIREFOX
    ? { executablePath: process.env.FIREFOX }
    : aConfig;
  console.log(
    "Duell",
    engine.name(),
    process.env.DIRECT ? "Direkte ICE-Kandidaten im Testprofil" : "Standard",
  );
  const b = await engine.launch(opt),
    d = process.env.MIXED ? await webkit.launch() : await engine.launch(opt);
  console.log(
    "Gast",
    d.browserType().name(),
    relay ? "TURN erzwungen" : "Direkter Weg",
  );
  try {
    const a = await b.newPage(),
      z = await d.newPage();
    for (const p of [a, z]) {
      p.on("console", (m) => {
        if (m.text().startsWith("Zustand")) console.log(m.text());
      });
      await p.addInitScript(() => {
        window.RTCPeerConnection = class extends RTCPeerConnection {
          constructor(opts) {
            super(opts);
            window.currentPeer = this;
            this.addEventListener("icecandidate", (e) => {
              if (e.candidate)
                console.log(
                  "Zustand Kandidat",
                  e.candidate.type,
                  e.candidate.protocol,
                  e.candidate.address?.endsWith(".local") ? "mDNS" : "IP",
                );
            });
            this.addEventListener("iceconnectionstatechange", () =>
              console.log("Zustand ICE", this.iceConnectionState),
            );
          }
        };
      });
    }
    await setup(a);
    await setup(z);
    if (relay && !process.env.MIXED) {
      await click(a, "menu");
      await click(a, "duel");
      await relay.fill(a);
      await a.evaluate(
        () => (document.getElementById("turnPass").value += "x"),
      );
      await click(a, "host");
      await a.waitForFunction(
        () =>
          document
            .querySelector("#connection")
            .textContent.includes("Kein Relay"),
        null,
        { timeout: 17000 },
      );
      assert.equal(await a.inputValue("#output"), "");
      assert.ok(
        await a.evaluate(
          () =>
            !document.querySelector("#turnUser").value &&
            !document.querySelector("#turnPass").value,
        ),
      );
      await relay.fill(a);
      await click(a, "host");
      await wait(a, () =>
        document.querySelector("#output")?.value.startsWith("HAIN1."),
      );
      await click(a, "retry");
      assert.ok(
        await a.evaluate(
          () =>
            !document.querySelector("#turnUser").value &&
            !document.querySelector("#turnPass").value,
        ),
      );
      await click(a, "close");
      console.log(
        "Falsches TURN-Kennwort abgewiesen, kein Direktfallback, neuer Versuch und Abbruch bestanden.",
      );
    }
    async function pair() {
      for (let p of [a, z]) {
        await click(p, "menu");
        await click(p, "duel");
        if (relay) await relay.fill(p);
        if (stun) {
          if (!(await p.locator("#stun").isVisible()))
            await p.locator("summary").click();
          await p.fill("#stun", stun.url);
        }
      }
      await click(a, "host");
      await wait(a, () =>
        document.querySelector("#output")?.value.startsWith("HAIN1."),
      );
      let offer = await a.inputValue("#output");
      relay?.verify(Buffer.from(offer.slice(6), "base64").toString());
      await z
        .locator("#input")
        .evaluate((el, value) => (el.value = value), offer);
      await click(z, "connect");
      await wait(z, () =>
        document.querySelector("#output")?.value.startsWith("HAIN1."),
      );
      let answer = await z.inputValue("#output");
      relay?.verify(Buffer.from(answer.slice(6), "base64").toString());
      await a
        .locator("#input")
        .evaluate((el, value) => (el.value = value), answer);
      await click(a, "connect");
      await a.waitForTimeout(1700);
      console.log(
        "Kopplung",
        await a.textContent("#connection"),
        await z.textContent("#world"),
      );
      await z.waitForFunction(
        () => document.querySelector("#world").textContent === "Abendbund",
        null,
        { timeout: 13000 },
      );
      await wait(a, () =>
        document.getElementById("connection").textContent.includes("verbunden"),
      );
      await click(a, "close");
      for (let p of [a, z]) {
        const via = await p.evaluate(async () => {
          const stats = await window.currentPeer.getStats();
          const entries = Array.from(stats.values());
          const pair =
            entries.find(
              (x) =>
                x.type === "candidate-pair" &&
                x.state === "succeeded" &&
                (x.nominated || x.selected),
            ) ||
            entries.find(
              (x) => x.type === "candidate-pair" && x.state === "succeeded",
            );
          return [
            stats.get(pair?.localCandidateId)?.candidateType,
            stats.get(pair?.remoteCandidateId)?.candidateType,
            window.currentPeer.getConfiguration().iceTransportPolicy,
          ];
        });
        console.log("Kandidatenpaar", via.join(" / "));
        if (relay) {
          assert.equal(via[2], "relay");
          if (p === a) assert.deepEqual(via.slice(0, 2), ["relay", "relay"]);
        } else assert.ok(!via.includes("relay"));
      }
    }
    await pair();
    await click(a, "pause");
    await z.waitForTimeout(500);
    await z.mouse.click(775, 320);
    await wait(
      a,
      () => JSON.parse(localStorage.getItem("gezeitenhain.v1")).turn === 1,
    );
    assert.equal((await state(a)).teams[1].power < 22, true);
    await a.mouse.click(505, 377);
    await wait(z, () => window.snapshots.length >= 6);
    await click(z, "pause");
    await wait(
      a,
      () => JSON.parse(localStorage.getItem("gezeitenhain.v1")).paused,
    );
    let saved = await state(a);
    assert.equal(saved.turn, 2);
    async function equal() {
      await z.waitForTimeout(450);
      const sent = await a.evaluate(() => window.sent),
        got = await z.evaluate(() => window.snapshots);
      assert.ok(
        sent.length >= 6 && JSON.stringify(sent) === JSON.stringify(got),
      );
      assert.deepEqual(JSON.parse(got.at(-1)), await state(a));
      if (relay) {
        relay.verify(JSON.stringify(got));
        for (const p of [a, z])
          relay.verify(
            await p.evaluate(() =>
              JSON.stringify([localStorage, sessionStorage]),
            ),
          );
      }
      assert.equal(
        await a.locator("#timer").innerText(),
        await z.locator("#timer").innerText(),
      );
      for (const p of [a, z]) await click(p, "tide");
      assert.equal(
        await a.innerText("#content"),
        await z.innerText("#content"),
      );
      for (const p of [a, z]) await click(p, "close");
      console.log(
        "Zwei unabhängige Browserprozesse. Identische WebRTC-Zustände",
        sent.length,
        "Spielzeit",
        (await state(a)).t,
      );
    }
    await equal();
    await click(z, "menu");
    await click(z, "duel");
    await click(z, "disconnect");
    await click(z, "close");
    await wait(a, () =>
      document.getElementById("buoy").textContent.includes("unterbrochen"),
    );
    await pair();
    await equal();
    assert.deepEqual(await state(a), saved);
    await click(z, "pause");
    await a.waitForTimeout(2100);
    await click(a, "pause");
    await equal();
    assert.ok((await state(a)).t > saved.t);
    if (!relay) {
      await shot(a, "host");
      await shot(z, "guest");
    } else
      console.log(
        "TURN-Zugangsdaten fehlen in Codes, Spielständen und Webspeicher.",
      );
    console.log("Abbruch und Wiederbeitritt bestanden");
  } finally {
    stun?.stop();
    await relay?.stop();
    await b.close();
    await d.close();
  }
}
async function miracles() {
  const b = await chromium.launch(cfg);
  try {
    const p = await b.newPage({
      offline: true,
      viewport: { width: 1440, height: 900 },
    });
    await setup(p);
    await p.locator("[data-key=magic]").click();
    await p.locator("[data-key=lava]").click();
    await p.mouse.click(549, 483);
    assert.match(await p.innerText("#reading"), /Lava · 7 Kraft/);
    await click(p, "apply");
    let lava = await state(p);
    assert.equal(lava.tiles[at(-3)].effect, "lava");
    assert.ok(lava.teams[0].power < 16);
    await p.locator("[data-key=magic]").click();
    await p.locator("[data-key=spring]").click();
    await p.mouse.click(549, 483);
    await click(p, "apply");
    const spring = await state(p);
    assert.equal(spring.tiles[at(-3)].effect, "spring");
    assert.ok(spring.teams[0].power < lava.teams[0].power - 2);
    await click(p, "menu");
    await click(p, "campaign");
    await click(p, "stage2");
    await click(p, "cancel");
    assert.equal((await state(p)).mode, "lesson");
    await click(p, "campaign");
    await click(p, "stage2");
    await click(p, "confirm");
    for (let j = 0; j < 3; j++) await click(p, "plus");
    await p.mouse.move(400, 200);
    await p.mouse.down();
    await p.mouse.move(765, 110, { steps: 10 });
    await p.mouse.up();
    await p.mouse.move(3, 3);
    await p.waitForTimeout(650);
    await shot(p, "fjord");
    console.log(
      "Lava, Kraft, Quelle, geschützter Neuanfang und Kamerafahrt bestanden",
    );
  } finally {
    await b.close();
  }
}
async function apple() {
  const b = await webkit.launch({ executablePath: process.env.WEBKIT });
  try {
    const p = await b.newPage({
      viewport: { width: 820, height: 1180 },
      isMobile: true,
      hasTouch: true,
    });
    await p.route(/^https?:/, (r) => r.abort());
    await setup(p);
    await p.locator("#guide").tap();
    await p.locator("#apply").tap();
    assert.equal((await state(p)).tiles[at(-3)].h, 2);
    await p.locator("#pause").tap();
    await p.reload();
    await p.locator("#buoy").filter({ hasText: "Pause" }).waitFor();
    console.log("WebKit offline, Touch, Sichern und Wiederöffnen bestanden");
  } finally {
    await b.close();
  }
}
for (let [name, test] of Object.entries({
  solo,
  touch,
  miracles,
  duel,
  apple,
})) {
  if ((!process.argv[2] && name !== "apple") || process.argv[2] === name)
    await test();
}
assert.deepEqual(errors, []);
assert.deepEqual(requests, []);
console.log("Keine Seitenfehler und keine HTTP-Abrufe.");
