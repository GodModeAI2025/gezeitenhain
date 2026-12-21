const fingers = new Map();
let drag = false,
  px = 0,
  py = 0;
function pair() {
  const [a, b] = fingers.values();
  return b
    ? [Math.hypot(b.x - a.x, b.y - a.y), Math.atan2(b.y - a.y, b.x - a.x)]
    : null;
}
board.onpointerdown = (e) => {
  snd.unlock();
  board.setPointerCapture(e.pointerId);
  board.focus({ preventScroll: true });
  px = e.clientX;
  py = e.clientY;
  fingers.set(e.pointerId, { x: px, y: py });
  drag = fingers.size > 1 || e.button !== 0;
};
board.onpointermove = (e) => {
  const x = e.clientX,
    y = e.clientY,
    old = fingers.get(e.pointerId);
  if (old) {
    if (Math.hypot(x - px, y - py) > 5) drag = true;
    let before = pair();
    fingers.set(e.pointerId, { x, y });
    if (drag) {
      hover = -1;
      let after = pair();
      if (after)
        view.move(after[1] - before[1], after[0] / Math.max(1, before[0]));
      else if (e.buttons === 2 || e.shiftKey)
        view.move((x - old.x) * 0.012, 1, 0, 0, (y - old.y) * 0.007);
      else view.move(0, 1, x - old.x, y - old.y);
      reading();
      dirty = true;
    }
  } else if (e.pointerType === "mouse" && selected < 0) {
    let j = view.pick(g, x, y);
    if (j !== hover) {
      hover = j;
      reading();
      dirty = true;
    }
  }
};
board.onpointerup = (e) => {
  if (
    !drag &&
    fingers.has(e.pointerId) &&
    Math.hypot(e.clientX - px, e.clientY - py) <= 6
  )
    pick(view.pick(g, e.clientX, e.clientY), e.pointerType === "mouse");
  fingers.delete(e.pointerId);
};
board.onpointercancel = (e) => fingers.delete(e.pointerId);
board.onpointerleave = () => {
  hover = -1;
  reading();
  dirty = true;
};
board.oncontextmenu = (e) => e.preventDefault();
board.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    view.move(0, Math.exp(clamp(-e.deltaY * 0.002, -0.3, 0.3)));
    dirty = true;
  },
  { passive: false },
);
document.addEventListener("keydown", (e) => {
  if (dialog.open || e.altKey || e.metaKey || e.ctrlKey) return;
  let k = e.key.toLowerCase(),
    a = hex[selected] || hex[hint(g)[1]];
  if (e.target.closest("button") && (k === "enter" || k === " ")) return;
  if (k.startsWith("arrow")) {
    board.focus({ preventScroll: true });
    const i = at(
      a.q + ({ arrowleft: -1, arrowright: 1 }[k] || 0),
      a.r + ({ arrowup: -1, arrowdown: 1 }[k] || 0),
    );
    if (i !== undefined) {
      selected = i;
      reading();
      let [x, y] = view.point(g, i);
      if (x < 40 || x > innerWidth - 40 || y < 110 || y > innerHeight - 160)
        view.center(i);
    }
  } else if (k === "enter") {
    if (selected < 0) {
      selected = a.id;
      reading();
    } else pick(selected);
  } else if (k === "escape") {
    drawer = "";
    selected = hover = -1;
    toolbar();
    reading();
  } else if (k === "h") rules();
  else if (k === " ") pause();
  else if (k === "0") view.reset();
  else if (k === "+" || k === "=") actions.plus();
  else if (k === "-") actions.minus();
  else if (k === "q" || k === "e") view.move(k === "q" ? -0.24 : 0.24, 1);
  else if (/^[1-6]$/.test(k))
    choose(["up", "down", "shelf", "orders", "magic", "eye"][+k - 1]);
  else return;
  e.preventDefault();
  dirty = true;
});
let previousTime = performance.now(),
  frameTime = 0;
function frame(now) {
  const dt = Math.max(0, Math.min(0.5, (now - previousTime) / 1000));
  previousTime = now;
  const running =
    g.started &&
    !g.paused &&
    g.end < 0 &&
    (!dialog.open || g.mode === "duel") &&
    (!document.hidden || g.mode === "duel");
  if (running) {
    elapsed += dt * (g.mode === "duel" ? 1 : speed);
    if (!guest())
      while (elapsed >= 1 && g.end < 0) {
        elapsed--;
        advance();
      }
    else elapsed = Math.min(1, elapsed);
  }
  if (dirty || now - frameTime > (prefs.reduce ? 380 : prefs.lite ? 50 : 30)) {
    frameTime = now;
    dirty = false;
    view.render(g, now / 1000, Math.min(1, elapsed * 1.35));
    overlay(now / 1000);
  }
  requestAnimationFrame(frame);
}
board.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  prefs.simple = true;
  savePrefs();
  if (!g.paused && g.started) pause();
  show(
    "gpu",
    "Grafik unterbrochen",
    "<p>Beim nächsten Öffnen ist die vereinfachte Karte aktiv. Der Spielstand wurde angehalten.</p>" +
      button("reload", "Neu öffnen"),
  );
});
actions.reload = () => location.reload();
addEventListener("resize", resize);
addEventListener("pagehide", () => {
  if (!guest()) {
    if (g.mode === "duel") g.paused = true;
    save();
  } else if (previous) {
    changeWorld(previous);
    previous = null;
  }
  link.close();
  refresh();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && g.mode === "duel" && link.connected && !g.paused)
    issue({ pause: true });
});
resize();
savePrefs();
toolbar();
refresh();
requestAnimationFrame(frame);
if (recovered) toast("Stand wiederhergestellt · Mit ▶ fortsetzen");
if (corrupt)
  toast("Stand unlesbar. Für neue Sicherungen eine neue Partie wählen.");
if (!storage) toast("Speicher nicht verfügbar · Bitte exportieren");
if (g.end >= 0) ending();
