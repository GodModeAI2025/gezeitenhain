# Gezeitenhain

Die Flut trennt zwei Dörfer und verschluckt den Weg zum Spiegelstein. Hebe das Watt an, leite die Schilfleute über den neuen Damm und versorge die Feuer über mehrere Hochwasser.

**[Spielpaket](Gezeitenhain.zip)** · [Einzelne HTML-Datei](index.html) · [Spielanleitung](ANLEITUNG.md) · [Prüfbericht](PRUEFUNG.md) · [Lizenzen](LICENSES.md)

Die HTML-Datei herunterladen oder das Paket entpacken und `index.html` im Browser öffnen. Auf einem statischen HTTPS-Server genügt diese Datei ebenfalls. Alle Spieldateien sind enthalten.

![Zwei Dörfer bei Ebbe](proof/start.png)

## Erster Zug

Hebe die zwei Wattfelder am goldenen Pfeil auf Stufe 2. Schicke mit **Zeichen → Vorstoß** eine Gruppe zum Spiegelstein und halte die Verbindung zwei Hochwasser lang. Im Menü oben links findest du die vierteilige Kampagne, freie Welten und das Browserduell. Direkte WebRTC-Kopplung und wahlweise eigene STUN- oder TURN-Dienste sind in der [Duellanleitung](ANLEITUNG.md#duell-mit-zwei-menschen) beschrieben.

## Entwicklung

Für das fertige Spiel ist kein Build nötig. Der Quellstand nutzt Node.js und npm.

```sh
npm ci
npm run build
npm test
npm run scenes
npm run package
```

Der Build bündelt die Module und die zusammengehörigen UI-Abschnitte in einer einzigen Datei. Die Prüfung erwartet lokal Google Chrome. Der optionale WebKit-Lauf benötigt die passende Playwright-Installation. Details stehen im Prüfbericht des Quellprojekts. Das Duell im Test nutzt einen nur während der Prüfung laufenden STUN-Responder auf dem eigenen Rechner. Er gehört nicht zum ausgelieferten Spiel.

Das Skript `tests/relay.js` startet auf ausdrücklichen Aufruf einen isolierten coturn-Testdienst. Er ist ebenfalls kein Bestandteil der HTML-Ausgabe. Für beide Tests wird ein anderer, freier UDP-Bereich gewählt.

| Bereich | Datei |
| --- | --- |
| Gezeiten, Wegsuche, Versorgung, KI, Speicherungsschema | `src/game.js` |
| 3D-Diorama, Projektion, Ersatzansicht | `src/view.js` |
| Zeichen, Wetter und Effekte | `src/overlay.js` |
| Eingaben und Spieluhr | `src/controls.js` |
| Spielmenüs, Oberfläche und Zustandswechsel | `src/dialogs.js`, `src/ui.js`, `src/style.css`, `src/main.js` |
| WebRTC | `src/link.js` |
| Web Audio | `src/sound.js` |
