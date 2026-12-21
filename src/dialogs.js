const button = (id, label, pic = "", cls = "") =>
  '<button id="' +
  id +
  '" class="' +
  cls +
  '">' +
  (pic ? icon(pic) : "") +
  "<span>" +
  label +
  "</span></button>";
function show(name, title, content) {
  mode = name;
  $("heading").textContent = title;
  $("content").innerHTML = content;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function menu() {
  show(
    "menu",
    "Gezeitenhain",
    `
 <p>${esc(g.code)} · ${climates[g.climate]} · ${g.t} s<br><small>${g.mode === "duel" ? "Duell läuft auch im Menü weiter. Zum Unterbrechen Pause wählen." : "Das Spiel ruht, solange das Menü geöffnet ist."}</small></p>
 ${button("resume", g.end >= 0 ? "Ergebnis" : g.paused ? "Fortsetzen" : "Zum Hain", "play", "action")}
 ${button("campaign", "Kampagne <small>Vier Kapitel der Schilfleute</small>", "pilot")}
 ${button("free", "Freie Partie <small>Weltcode und Gegenwehr wählen</small>", "crest")}
 ${button("duel", "Duell <small>Zwei Browser direkt koppeln</small>", "people")}
 ${button("lessonNew", "Lernspiel beginnen", "up")}
 ${button("rules", "Spielanleitung und Chronik", "help")}
 ${button("settings", "Einstellungen und Browserprüfung", "audio")}
 ${button("backup", "Sichern und Laden", "guard")}
 ${button("about", "Herkunft und Lizenzen", "eye")}`,
  );
}
let pending;
dialog.addEventListener("close", () => {
  if (dialog.open) return;
  pending = null;
  for (const k of ["turnUser", "turnPass", "turn", "stun", "input", "output"])
    if ($(k)) $(k).value = "";
});
function replace(next, after, force = false) {
  function perform() {
    link.close();
    corrupt = false;
    previous = null;
    changeWorld(next);
    save();
    refresh();
    dialog.close();
    after?.();
  }
  if (
    force ||
    g.started ||
    g.turn ||
    corrupt ||
    g.mode === "duel" ||
    link.role
  ) {
    pending = perform;
    show(
      "replace",
      "Aktuellen Stand ersetzen?",
      `<p>Der bisherige lokale Stand wird überschrieben. Ein laufendes Duell wird getrennt. Exportiere vorher eine Kopie, wenn du weiterspielen möchtest.</p>
  ${button("cancel", "Zurück", "close")}${button("confirm", "Stand ersetzen")}`,
    );
  } else perform();
}
function campaign() {
  show(
    "campaign",
    "Die Schilfleute",
    "<p>Im Sturm zerbrach der Spiegel des Hains. Bewahre das Licht von Küste zu Küste. Jedes Kapitel lässt sich einzeln spielen.</p>" +
      maps
        .map(([name, code, k, n, l, text], i) =>
          button(
            "stage" + i,
            (completed.includes(i) ? "✓ " : "") +
              (i + 1) +
              " · " +
              name +
              "<small>" +
              climates[k] +
              " · " +
              (l === 0 ? "Sanft" : l === 1 ? "Wachsam" : "Entschlossen") +
              "</small><small>" +
              text +
              "</small>",
            "pilot",
          ),
        )
        .join("") +
      "<small>Vier entworfene Karten mit prozeduraler Bepflanzung. Das Lernspiel nutzt Kapitel eins ohne Gegenzüge.</small>",
  );
}
const randomCode = () => Math.random().toString(36).slice(2, 10).toUpperCase();
const codeEntry = () =>
  '<label>Weltcode<input id="code" maxlength="20" value="' +
  randomCode() +
  '" autocapitalize="characters"></label><small>1 bis 20 Zeichen aus A–Z, 0–9 und Bindestrich</small>';
function code() {
  const v = $("code").value.trim().toUpperCase();
  if (!/^[A-Z0-9-]{1,20}$/.test(v)) {
    $("code").setCustomValidity(
      "Erlaubt sind A bis Z, Ziffern und Bindestrich.",
    );
    $("code").reportValidity();
    $("code").oninput = () => $("code").setCustomValidity("");
    return;
  }
  return v;
}
function free() {
  show(
    "free",
    "Freie Partie",
    "<p>Der Code bestimmt Klima, Felsen und Inselumrisse. Beide Dörfer haben denselben Zugang zur Mitte.</p>" +
      codeEntry() +
      '<label>Abendbund<select id="level"><option value="0">Sanft</option><option value="1" selected>Wachsam</option><option value="2">Entschlossen</option></select></label>' +
      button("startFree", "Welt erzeugen", "crest", "action"),
  );
}
function rules() {
  show(
    "rules",
    "Wie der Hain lebt",
    `
 <p>Im Sturm zerbrach der Spiegel des Hains. Nun suchen zwei Völker im Watt nach dem Weg für ihre Boote. Du behütest die Schilfleute des Morgenbunds im Westen. Das goldene Auge in der Mitte heißt Spiegelstein. Bei jedem Hochwasser zählt, wer den Stein und sein Heimfeuer mit Korn versorgt.</p>
 <h2>Dein erster Weg</h2>
 <p>Hebe am goldenen Pfeil das Watt von 1 auf 2. Schließe auch die zweite Lücke. Wähle unter Zeichen den Vorstoß und setze ihn auf den Spiegelstein. Lio, der Leuchtträger, kann folgen.</p>
 <p>Das Lichtband muss bei zwei aufeinanderfolgenden Hochwassern halten. Jede Wertung kostet zwei Korn. Ein Ausfall setzt die Serie zurück. Der Abendbund gewinnt nach denselben Regeln. In der Kampagne gelten zusätzlich die Kapitelziele.</p>
 <details open><summary>Bedienung</summary>
 <p>Mit der Maus zeigen, mit einem Klick einfache Aufträge erteilen. Auf Touch und bei großen Eingriffen zuerst auswählen, dann erneut tippen oder mit dem Haken bestätigen. Mit Blick untersuchst du jedes Feld.</p>
 <p>Ziehen verschiebt, Rechtsziehen dreht und neigt. Mausrad oder zwei Finger zoomen. Mit zwei Fingern kannst du auch drehen. Das Haus zeigt wieder die ganze Karte.</p>
 <p>Pfeile bewegen die Auswahl, Eingabe bestätigt, 1 bis 6 wählen die Werkzeuggruppen, Q/E drehen, +/− zoomen, 0 setzt die Kamera zurück. Leertaste pausiert, H hilft und Escape schließt.</p></details>
 <details><summary>Wege und Stimmen</summary>
 <p>Bis zu einer Stufe Höhenunterschied ist passierbar. Der Pegel schwankt zwischen 0,33 und 1,61. Bei großer Flut steigt er auf 2,45. Ein heller Pfad hält bei Flut, Gelb zeigt den nur jetzt offenen Weg. Dorfkern und Steine sind geschützt.</p>
 <p>Jede Person direkt auf einem Stein hat eine Stimme, Wachen haben anderthalb, Lio drei. Ab fünf Punkten Vorsprung auf der Leiste gehört das Feuer einem Bund. Vertreibe das andere Aufgebot oder trenne seine Versorgung.</p>
 <p>Ab Stufe 2 bleiben Häuser stehen. Auf ebenen, verbundenen Feldern bauen die Schilfleute für drei Korn neue Häuser. Alle zehn Sekunden essen sie und können zuziehen. Gedüngte Felder bringen mehr Ernte. Kraft wächst auch bei Hunger.</p>
 <p>Wer von Wasser eingeschlossen wird, kehrt nach fünf Sekunden ins Dorf zurück. Sturm vertreibt auch die eigenen Leute. Eine Quelle löscht Lava und beruhigt Stürme. Eine Terrasse repariert Beben.</p></details>
 <details><summary>Zeichen und Wunder</summary>${Object.entries(tools)
   .map(
     ([k, [name, cost, desc]]) =>
       '<div class="line">' +
       icon(k) +
       "<span>" +
       name +
       " · " +
       cost +
       " Kraft<small>" +
       desc +
       "</small></span></div>",
   )
   .join("")}</details>
 ${button("journal", "Chronik und Wertung", "food")}${button("back", "Spielmenü", "menu")}`,
  );
}
function journal() {
  show(
    "journal",
    "Das Lichtband",
    "<p>Hochwasser in " +
      peakIn(g) +
      " Spielsekunden. Aktueller Pegel " +
      water(g).toFixed(2).replace(".", ",") +
      ".</p>" +
      g.teams
        .map(
          (a, s) =>
            "<h2>" +
            sides[s] +
            " · " +
            a.score +
            " / " +
            required(g) +
            "</h2><p>" +
            progress(g, s) +
            "<small>" +
            houses(g, s) +
            " Häuser · " +
            a.food +
            " Korn · " +
            a.people.length +
            " Reisende · " +
            Math.floor(a.power) +
            " Kraft</small><small>" +
            tools[a.order][0] +
            " bei " +
            locationName(a.goal) +
            " · Lio bei " +
            locationName(a.lamp) +
            "</small></p>",
        )
        .join("") +
      (g.mode === "campaign" ? "<p>" + maps[g.stage][5] + "</p>" : "") +
      "<h2>Chronik</h2>" +
      g.events
        .map(
          (e) =>
            "<p>" +
            e.t +
            " s · " +
            (sides[e.s] || "Gezeit") +
            "<br>" +
            esc(e.msg) +
            "</p>",
        )
        .join("") +
      button("rules", "Spielanleitung", "help"),
  );
}
function options() {
  show(
    "settings",
    "Einstellungen",
    `
 <label>Lautstärke<input id="volume" type="range" min="0" max="100" value="${prefs.volume}"></label>
 ${[
   ["muted", "Stumm"],
   ["reduce", "Bewegung reduzieren"],
   ["alt", "Blau und Orange"],
   ["contrast", "Mehr Kontrast"],
   ["lite", "Weniger Details"],
   ["simple", "Vereinfachte Karte beim nächsten Öffnen"],
 ]
   .map(
     ([k, label]) =>
       "<label>" +
       label +
       '<input type="checkbox" id="' +
       k +
       '" ' +
       (prefs[k] ? "checked" : "") +
       "></label>",
   )
   .join("")}
 ${g.mode === "duel" ? "" : button("tempo", "Spieltempo · " + speed + "×", "play")}
 <h2>Browserprüfung</h2>
 <p>${view.webgl ? "WebGL 2 aktiv" : "Vereinfachte Karte aktiv"}<br>
 ${storage ? "Lokaler Speicher verfügbar" : "Kein lokaler Speicher. Export nutzen."}<br>
 ${window.AudioContext ? "Web Audio verfügbar" : "Web Audio fehlt"}<br>
 ${window.RTCPeerConnection ? "WebRTC vorhanden. Kopplung separat prüfen." : "WebRTC fehlt. Solo ist verfügbar."}</p>
 ${button("back", "Spielmenü", "menu")}`,
  );
  $("content").oninput = (e) => {
    let el = e.target;
    if (!Object.hasOwn(prefs, el.id)) return;
    prefs[el.id] = el.type === "range" ? +el.value : el.checked;
    savePrefs();
    refresh();
    resize();
    snd.unlock();
  };
}
function backups() {
  show(
    "backup",
    "Lokaler Spielstand",
    `
 <p>${storage ? "Nach jedem Zug und jeder Spielsekunde wird der aktuelle Stand in diesem Browser gesichert." : "Automatisches Sichern ist nicht verfügbar."} Beim nächsten Öffnen beginnt er in Pause. Ein Export schützt auch beim Wechsel von Gerät, Browser oder Dateipfad.</p>
 ${guest() ? "<p>Im Duell sichert nur der Gastgeber. Dein eigener Stand bleibt erhalten.</p>" : button("export", "Stand als JSON exportieren", "down")}
 ${button("import", "JSON auswählen und prüfen", "up")}<p id="fileStatus" role="status"></p>${button("back", "Spielmenü", "menu")}`,
  );
}
$("file").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  e.target.value = "";
  try {
    if (f.size > 180000) throw Error();
    const next = read(await f.text());
    next.paused = true;
    replace(next, null, true);
  } catch {
    if ($("fileStatus"))
      $("fileStatus").textContent =
        "Kein gültiger Gezeitenhain-Stand der Version 1. Deine Partie bleibt erhalten.";
  }
};
function server() {
  const address = (id) => $(id)?.value.trim() || "";
  const stun = address("stun"),
    turn = address("turn"),
    username = address("turnUser"),
    credential = $("turnPass")?.value || "";
  const invalid = (id, message) => {
    const field = $(id);
    field.closest("details").open = true;
    field.setCustomValidity(message);
    field.reportValidity();
    field.oninput = () => field.setCustomValidity("");
    return null;
  };
  if (stun && !/^stun:[a-z0-9.-]+(:[0-9]{1,5})?$/i.test(stun))
    return invalid(
      "stun",
      "Erwartet wird stun:Hostname oder stun:Hostname:Port.",
    );
  if (turn || username || credential) {
    if (
      !/^turns?:([a-z0-9.-]+|\[[0-9a-f:]+\])(:[0-9]{1,5})?(\?transport=(udp|tcp))?$/i.test(
        turn,
      )
    )
      return invalid(
        "turn",
        "Erwartet wird turn:Host:Port oder turns:Host:Port, optional mit ?transport=tcp oder ?transport=udp.",
      );
    if (!username)
      return invalid("turnUser", "Gib deinen TURN-Benutzernamen ein.");
    if (!credential) return invalid("turnPass", "Gib dein TURN-Passwort ein.");
    return { servers: [{ urls: turn, username, credential }], relay: true };
  }
  return { servers: stun ? [{ urls: stun }] : [], relay: false };
}
function duel() {
  const available = !!window.RTCPeerConnection;
  let active = g.mode === "duel" && g.end === -1 && !guest();
  show(
    "link",
    "Browserduell",
    `
 <p>Morgenbund richtet die Partie aus, Abendbund tritt bei. Beide können pausieren. Nur der Morgenbund sichert den gemeinsamen Stand.</p>
 <p><small>WebRTC ohne Vermittlungsdienst. Verbindungsdaten können Netzwerkadressen enthalten. Codes nur privat austauschen. Direkte Netze im selben WLAN sind am geeignetsten. Falls der direkte Weg scheitert, optional eigenes TURN einstellen und neue Codes tauschen.</small></p>
 <p id="connection" role="status"></p>
 ${
   !link.role && available
     ? `<details id="iceOptions"><summary>Eigene Server für STUN oder TURN</summary>
 <p>Leer lassen für eine direkte Verbindung. STUN kann beim Finden des Wegs helfen. Bei einer TURN-Adresse nutzt dieser Browser ausschließlich das Relay, auch wenn STUN eingetragen ist.</p>
 <label>STUN<input id="stun" placeholder="stun:Host:Port" autocomplete="off"></label>
 <label>TURN<input id="turn" placeholder="turn:Host:Port" autocomplete="off" spellcheck="false"></label>
 <label>Benutzername<input id="turnUser" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
 <label>Passwort<input type="password" id="turnPass" autocomplete="off"></label>
 <small>Der gewählte Dienst sieht deine Netzwerkadresse. TURN leitet die Verbindung weiter. Verwende nur vertrauenswürdige Dienste. Jede Seite trägt ihre eigenen Daten ein. Das Spiel speichert keine Zugangsdaten. Bei einem neuen Versuch erneut eingeben.</small></details>`
     : ""
 }
 ${
   !available
     ? "<p>WebRTC fehlt in diesem Browser.</p>"
     : link.connected
       ? button("disconnect", "Verbindung trennen", "close")
       : (link.role
           ? ""
           : active
             ? button("host", "Diese Partie erneut anbieten", "guard")
             : codeEntry() + button("host", "Angebot erzeugen", "guard")) +
         '<div id="gift" hidden><label for="output">Eigener Code</label><textarea rows="3" readonly id="output"></textarea>' +
         button("copy", "Code kopieren") +
         "</div>" +
         (guest()
           ? ""
           : '<label for="input">' +
             (link.role === "host"
               ? "Antwort einsetzen"
               : "Oder fremdes Angebot einsetzen") +
             '</label><textarea rows="3" id="input" spellcheck="false"></textarea>' +
             button(
               "connect",
               link.role === "host"
                 ? "Antwort übernehmen"
                 : "Als Abendbund antworten",
               "people",
             )) +
         (link.role
           ? button("retry", "Abbrechen und erneut versuchen", "spin")
           : "")
 }
 ${button("back", "Spielmenü", "menu")}`,
  );
  linkStatus();
}
function linkStatus() {
  if (!$("connection")) return;
  $("connection").textContent = link.status;
  if ($("gift")) {
    $("gift").hidden = !link.out;
    $("output").value = link.out;
  }
  if (link.connected && $("gift")) duel();
  if (!link.role && link.status && $("iceOptions")) $("iceOptions").open = true;
}
function ending() {
  const won = g.end === side();
  const epilogue =
    g.mode === "campaign"
      ? [
          "Über das Watt zieht ein Streifen aus Licht. Zum ersten Mal seit dem Sturm finden die Boote im Dunkeln nach Hause.",
          "Zwischen den neuen Dächern trocknen die Segel. Lio bringt den ersten Sack Salz über den Damm.",
          "Zehn Laternen stehen im Schnee. Das letzte Boot ist durch das Eis gekommen.",
          "Die Glut erlischt. In der Stille spiegelt jedes Fenster das Feuer der anderen Küste. Die Schilfleute legen wieder ab.",
        ][g.stage]
      : g.mode === "lesson"
        ? "Lio setzt die Laterne ab. Die Küste antwortet mit einem zweiten Licht. Jetzt kennst du den Weg."
        : "Über den Wellen bleibt ein helles Band. Die Schilfleute folgen ihm nach Hause.";
  show(
    "end",
    won ? "Sieg im Gezeitenhain" : "Das Band ist gerissen",
    '<div class="finale">' +
      icon(won ? "crest" : "flood") +
      "<span>" +
      (won
        ? epilogue
        : "Die Boote des anderen Bundes passieren das Watt. Bei der nächsten Flut kann ein Sturm nahe dem Spiegelstein die Wachen vertreiben.") +
      "</span></div><p>Der " +
      sides[g.end] +
      " hat die beiden Feuer bei " +
      required(g) +
      " Hochwassern in Folge versorgt. Die Partie dauerte " +
      g.t +
      " Spielsekunden.</p>" +
      (g.mode === "campaign" && won && g.stage < 3
        ? button("stage" + (g.stage + 1), "Nächstes Kapitel", "next", "action")
        : g.mode === "lesson"
          ? button("campaign", "Zur Kampagne", "next", "action")
          : "") +
      button("journal", "Wertung ansehen", "eye") +
      button("back", "Spielmenü", "menu"),
  );
}
function tempo() {
  speed = { 1: 2, 2: 4, 4: 0.5, 0.5: 1 }[speed];
  refresh();
}
function disconnect() {
  let old = guest() && previous;
  link.close();
  if (old) {
    changeWorld(old);
    previous = null;
  } else if (g.mode === "duel") {
    g.paused = true;
    save();
  }
  refresh();
  duel();
}
const actions = {
  menu,
  back: menu,
  cancel: () => {
    pending = null;
    menu();
  },
  confirm: () => {
    const run = pending;
    pending = null;
    run?.();
  },
  retry: () => {
    disconnect();
    $("iceOptions")?.setAttribute("open", "");
  },
  help: rules,
  rules,
  settings: options,
  backup: backups,
  campaign,
  free,
  duel,
  lessonNew: () => replace(create()),
  resume() {
    dialog.close();
    if (g.paused || g.end >= 0) pause();
  },
  about: () =>
    show(
      "about",
      "Herkunft",
      '<p>Gezeitenhain · Version 1.0<br>Spiel, Figuren, Karten, Modelle, Symbole, Wasser und Klang werden mit eigenem Code erzeugt. Die Schrift stammt vom System. Keine externen Medien, Analyse oder Cloud-Sicherung.</p><p>Three.js ist eingebettet. esbuild, Prettier und Playwright dienen nur Bau und Prüfung.</p><a href="https://github.com/GodModeAI2025/gezeitenhain" target="_blank" rel="noopener noreferrer">Privates Projekt auf GitHub</a><pre>' +
        esc(license) +
        "</pre>",
    ),
  close: () => dialog.close(),
  startFree() {
    if (code()) replace(create("free", 0, code(), +$("level").value));
  },
  journal,
  tide: journal,
  supply: journal,
  apply: () => pick(selected),
  clear() {
    selected = hover = -1;
    reading();
    dirty = true;
  },
  guide() {
    if (g.mode !== "lesson") return journal();
    const [k, i] = hint(g);
    if (g.paused) pause();
    selected = i;
    choose(k);
    const [x, y] = view.point(g, i);
    if (x < 50 || x > innerWidth - 50 || y < 90 || y > innerHeight - 144)
      view.center(i);
    reading();
  },
  audio() {
    prefs.muted = !prefs.muted;
    savePrefs();
    snd.unlock();
    snd.tone("call");
    refresh();
    toast(prefs.muted ? "Ton aus" : "Ton an");
  },
  pause,
  speed: tempo,
  tempo() {
    tempo();
    options();
  },
  plus: () => view.move(0, 1.22),
  minus: () => view.move(0, 1 / 1.22),
  spin: () => view.move(0.52, 1),
  home: () => view.reset(),
  export() {
    let url = URL.createObjectURL(
        new Blob([JSON.stringify(g)], { type: "application/json" }),
      ),
      a = document.createElement("a");
    a.href = url;
    a.download = "Gezeitenhain-" + g.code + "-" + g.t + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  },
  import: () => $("file").click(),
  host() {
    let config = server();
    if (config === null) return;
    const start = () => {
      g.paused = true;
      g.started = true;
      save();
      link.start("host", "", config);
      duel();
      refresh();
    };
    if (g.mode === "duel" && !guest() && g.end < 0) start();
    else if (code()) replace(create("duel", 0, code(), 1), start);
  },
  connect() {
    const config = server();
    if (config === null) return;
    const role = link.role ? "answer" : "guest";
    link.start(role, $("input").value, config);
    duel();
  },
  async copy() {
    $("output").select();
    try {
      await navigator.clipboard.writeText(link.out);
      $("copy").textContent = "Kopiert";
    } catch {
      $("copy").textContent = "Markiert · bitte manuell kopieren";
    }
  },
  disconnect,
};
document.addEventListener("click", (e) => {
  let b = e.target.closest("button");
  if (!b) return;
  snd.unlock();
  dirty = true;
  if (b.dataset.key) return choose(b.dataset.key);
  if (/^stage[0-3]$/.test(b.id))
    return replace(create("campaign", +b.id.slice(-1)));
  actions[b.id]?.();
});
