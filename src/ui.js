export const icons = {
  crest:
    "M2 14Q6 10 12 14T22 14 M3 18Q6 15 12 18T21 18 M6 9A6 6 0 0 1 18 9 M12 2V0 M2 6l2 1m16 0 2-1 M12 6l2 3-2 3-2-3Z",
  up: "M2 18l6-8 4 5 3-3 7 6H2ZM12 10V2m-4 4 4-4 4 4",
  down: "M2 17l5-4 5 6 5-6 5 4M12 2v12m-5-5 5 5 5-5",
  shelf: "M2 19h20M2 15h5v-4h5V7h5V3h5M9 15h7v-4h6M18 15h4",
  gather: "M5 22V3m0 1q4-3 8 0t8 0v9q-4 3-8 0t-8 0",
  expand: "M12 3v18M3 12h18M9 6l3-3 3 3M6 9l-3 3 3 3m12 0 3-3-3-3m-9 9 3 3 3-3",
  rescue: "M2 14q10 15 20 0ZM12 2v11M8 6l4-4 4 4",
  guard: "M12 2l9 4q0 12-9 16Q3 18 3 6ZM12 7v9m-4-5h8",
  push: "M3 21 20 4M10 4h10v10M4 13l1 6 6 1",
  pilot: "M9 5V4a3 3 0 0 1 6 0v1M4 8l8-4 8 4-2 12H6ZM5 9h14M12 11l2 4-2 3-2-3Z",
  spring: "M12 2Q5 10 5 14a7 7 0 0 0 14 0Q19 10 12 2ZM8 14q0 3 3 4",
  storm: "M2 8h13a3 3 0 1 0-3-3M4 12h15a2 2 0 1 1-2 2M2 16h8a3 3 0 1 1-3 3",
  quake: "M3 3h7l-2 6 6 2-6 10h13M15 3h6M3 21h2",
  mud: "M12 21V10Q12 3 3 4q0 9 9 9M12 17q0-9 9-9 0 9-9 9M3 21h18",
  lava: "M2 21l8-12h5l7 12ZM9 11l2 4 3-3 4 4M12 6V2m-4 5L5 4m11 3 3-3",
  flood: "M2 11Q12 0 22 7q-8 0-6 7M2 16q5-4 10 0t10 0M2 20q5-4 10 0t10 0",
  power:
    "M12 1Q13 11 22 12 13 13 12 23 11 13 2 12 11 11 12 1ZM20 2v5m-2.5-2.5h5",
  people: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21q0-7 8-7t8 7",
  food: "M5 22 19 5M8 18Q2 14 5 9q5 3 3 9ZM13 12q-5-4-2-9 5 4 2 9ZM8 18q6-3 10 0-5 4-10 0ZM13 12q6-4 9-1-3 4-9 1Z",
  pause: "M8 5v14m8-14v14",
  play: "M6 3l14 9-14 9Z",
  menu: "M3 6h18M3 12h18M3 18h18",
  mute: "M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6",
  audio: "M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q6 7 0 14",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3v.2",
  plus: "M4 12h16M12 4v16",
  minus: "M4 12h16",
  spin: "M20 6v6h-6M20 12a8 8 0 1 0-2 5",
  home: "M2 11l10-9 10 9M5 10v11h14V10M10 21v-7h4v7",
  close: "M5 5l14 14m0-14L5 19",
  next: "M8 5l7 7-7 7",
  apply: "M3 12l6 6L21 5",
  eye: "M2 12q10-15 20 0-10 15-20 0Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
};
export function icon(name) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
    icons[name] +
    '"/></svg>'
  );
}
export const btn = (id, label, pic = id, txt = "") =>
  '<button type="button" id="' +
  id +
  '" aria-label="' +
  label +
  '" title="' +
  label +
  '">' +
  (pic ? icon(pic) : "") +
  txt +
  "</button>";
export const escape = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const markup = `
<canvas id="island" tabindex="0" aria-label="Insel. Mit Pfeiltasten wählen, mit Eingabe wirken. H öffnet Hilfe."></canvas>
<canvas id="sky" aria-hidden="true"></canvas>
<header>
 <button id="menu" aria-label="Spielmenü" class="glass">${icon("crest")}<span>Gezeitenhain<small id="world"></small></span>${icon("menu")}</button>
 <button id="tide" class="glass" aria-label="Gezeiten und Lichtband"><span id="phase"></span><span id="timer"></span><span id="meter"></span></button>
 <div id="playback" class="glass">${btn("audio", "Ton")}${btn("help", "Hilfe")}${btn("speed", "Spieltempo", null, "1×")}${btn("pause", "Pause")}</div>
</header>
<button id="supply" class="glass" aria-label="Dorf und Vorräte">${icon("power")}<b id="mana"></b>${icon("people")}<b id="pop"></b>${icon("food")}<b id="food"></b></button>
<div id="buoy"></div>
<div id="camera" class="glass">${btn("plus", "Vergrößern")}${btn("minus", "Verkleinern")}${btn("spin", "Kamera drehen")}${btn("home", "Gesamtansicht")}</div>
<div id="toast" role="status"></div>
<div id="lower">
 <div id="detail" class="glass" hidden><span id="reading" aria-live="polite"></span>${btn("apply", "Hier wirken", "apply", "Wirken")}${btn("clear", "Auswahl schließen", "close")}</div>
 <div id="lesson" class="glass"><span id="lessonText"></span>${btn("guide", "Zum Ziel", "next")}</div>
 <div id="drawer" class="glass" hidden></div>
 <nav id="tools" class="glass" aria-label="Werkzeuge"></nav>
</div>
<dialog id="panel" aria-labelledby="heading"><div id="head"><h1 id="heading"></h1>${btn("close", "Schließen")}</div><div id="content"></div></dialog>
<input hidden id="file" type="file" accept=".json,application/json">
`;
