function overlay(t) {
  const w = innerWidth,
    h = innerHeight,
    s = view.scale,
    tm = prefs.reduce ? 0 : t;
  const col = prefs.alt ? ["#6faaff", "#ffb438"] : ["#75ffeb", "#ff8c76"];
  c.clearRect(0, 0, w, h);
  function line(pts, color, width = 1, fill = "") {
    c.beginPath();
    for (let [x, y] of pts) c.lineTo(x, y);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineJoin = "round";
    c.lineCap = "round";
    c.stroke();
    if (fill) {
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    }
  }
  function glow(x, y, r, color) {
    let grad = c.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color.slice(0, 7) + "00");
    c.fillStyle = grad;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function ring(j, color, fill, size = 0.54) {
    const path = view.polygon(g, j, size);
    path.push(path[0]);
    line(path, "#09242baa", 4);
    line(path, color, 2, fill);
  }
  for (let i = 0; i < hex.length; i++) {
    const u = g.tiles[i];
    if (!u.effect && u.house < 0) continue;
    let [x, y] = view.point(g, i, u.house >= 0 ? 0.58 : 0.1);
    if (u.house >= 0) {
      if (water(g) > 0.94) glow(x, y, s * 0.74, "#ffb63f76");
      if (!prefs.lite && !prefs.reduce)
        for (let j = 0; j < 3; j++) {
          let f = (tm * 0.32 + j / 3 + i) % 1;
          glow(
            x + s * (f * 0.24 - 0.14),
            y - s * (0.11 + f * 0.88),
            s * (0.075 + 0.126 * f),
            "#fffce24f",
          );
        }
    }
    if (["storm", "lava", "spring"].includes(u.effect)) {
      glow(x, y, s * 0.56, u.effect === "lava" ? "#ff6001aa" : "#68fbff62");
      for (let j = 0; j < 9; j++) {
        let d = tm * 3 + j * 2.7,
          b = x + Math.sin(d) * s * 0.36,
          v = y - (d % 2) * s * 0.32;
        line(
          [
            [b, v],
            [b + 2, v + (u.effect === "storm" ? -6 : 2)],
          ],
          u.effect === "lava" ? "#ffe075" : "#defff9",
          1.6,
        );
      }
    }
  }
  if (
    g.t % g.period > g.period * 0.34 &&
    g.t % g.period < g.period * 0.54 &&
    !prefs.reduce
  ) {
    for (let j = 0; j < 100; j++) {
      let x = (w + j * 373 - ((tm * 93) % w)) % w,
        y = (j * 77 + tm * 355) % h;
      line(
        [
          [x, y],
          [x - 3, y + 8],
        ],
        "#e4fff951",
      );
    }
  }
  for (let [k, i] of shrines.entries()) {
    let team = owner(g.flames[k]),
      hue = col[team] || "#ffde8d",
      [x, y] = view.point(g, i, 0.84);
    glow(x, y, s * 0.79, hue + "80");
    for (let j = 0; j < 5; j++)
      glow(
        x + Math.sin(j * 8 + tm) * s * 0.29,
        y - s * ((tm * 0.42 + j * 0.2) % 1),
        s * 0.073,
        hue,
      );
    if (team >= 0 && k !== 1 && chain(g, team))
      line(
        route(paths(g, homes[team]), mid).map((i) => view.point(g, i, 0.24)),
        hue + "b8",
        2,
      );
    if (g.started || k === 1) {
      const bar = Math.min(34, s * 0.72);
      c.fillStyle = "#061d2ac7";
      c.fillRect(x - bar / 2, y - s * 0.72, bar, 4);
      c.fillStyle = hue;
      c.fillRect(
        x - bar / 2,
        y - s * 0.72,
        (bar * Math.abs(g.flames[k])) / 8,
        4,
      );
    }
  }
  for (let [n, a] of g.teams.entries()) {
    if (a.goal === homes[n]) continue;
    let [x, y] = view.point(g, a.goal, 0.12);
    x += s * (n ? 0.25 : -0.25);
    line(
      [
        [x, y],
        [x, y - s * 0.83],
      ],
      "#372f29",
      2,
    );
    line(
      [
        [x, y - s * 0.86],
        [x + s * 0.35, y - s * 0.76],
        [x, y - s * 0.63],
        [x, y - s * 0.86],
      ],
      "#ffffeb",
      1,
      col[n],
    );
  }
  let j = selected >= 0 ? selected : hover;
  if (g.mode === "lesson" && g.step < 2 && !g.paused) {
    let i = hint(g)[1],
      [x, y] = view.point(g, i, g.step === 1 ? 1.52 : 0.48);
    ring(i, "#fff0a7", "#ffdb6755", 0.549);
    y += Math.sin(tm * 3) * 3;
    glow(x, y, 20, "#ffdf899c");
    let pts = [
      [x - 8, y - 7],
      [x, y],
      [x + 8, y - 7],
    ];
    line(pts, "#4e3515", 6);
    line(pts, "#fff0a6", 3);
  }
  if (j >= 0) {
    const p = preview(g, side(), key, j);
    if (!p.reason) {
      line(
        p.path.map((i) => view.point(g, i, 0.096)),
        p.clear ? "#ecffca" : "#ffce67",
        2.4,
      );
      for (let u of p.list) if (u.j !== j) ring(u.j, "#f8f2bf", "#fff8a522");
    }
    ring(j, p.reason && key !== "eye" ? "#ff846b" : "#ffffff", "#fffad136");
  }
  if (!prefs.reduce && g.fx.length && performance.now() - fxTime < 1100) {
    let f = g.fx.at(-1),
      [x, y] = view.point(g, f.i),
      a = (performance.now() - fxTime) / 1100;
    c.globalAlpha = clamp(1 - a, 0, 1);
    glow(x, y, s, "#ffe689dd");
    c.beginPath();
    c.ellipse(x, y, s * (0.42 + a), s * (0.23 + a * 0.65), 0, 0, Math.PI * 2);
    c.strokeStyle = "#fff4c4";
    c.lineWidth = 3;
    c.stroke();
    c.globalAlpha = 1;
  }
}
