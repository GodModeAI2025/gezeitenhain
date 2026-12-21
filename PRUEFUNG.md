# Gezeitenhain 1.0 · Prüfbericht

Geprüft am 21. Dezember 2026 auf einem Mac mit Node 24.19.0, Playwright 1.61.1, Google Chrome 159.0.8154.113 und Playwright-WebKit 26.5. Maßgeblich sind die Prüfsummen der beiden gelieferten Dateien. Die Browserläufe verwenden die gebaute HTML-Datei.

| Datei | Bytes | SHA-256 |
| --- | ---: | --- |
| [index.html](index.html) | 574720 | `91938dd0a5c722f06314ad2afa094615e28f128e9aa03a877f1737fc85756170` |
| [Gezeitenhain.zip](Gezeitenhain.zip) | 165275 | `8221035592180c95be36396551b83cc4210f3dd9dde10f2f66e087ff359184df` |

Die ZIP-Prüfung mit `unzip -t` und der byteweise Vergleich aller drei enthaltenen Dateien mit den Originalen waren erfolgreich. Mit der frisch entpackten Datei gelang in Chrome bei abgeschaltetem Netzwerk und 320 × 660 ein Touch-Eingriff. Der gespeicherte Zugzähler sprang auf 1. Keine HTTP-Aufrufe oder Seitenfehler.

## Spielverlauf und Wiederherstellung

[Regel- und Browserprotokoll](proof/tests.txt) · [Regeltests](tests/rules.js) · [Browserabläufe](tests/browser.js)

- 512 Weltcodes ergaben 512 verschiedene Höhenkarten aus vier Klimazonen. Pro Bund wurden der Weg bei Ebbe, das Fehlen eines durchgehenden Flutwegs zu Beginn und ein bezahlbarer, hochwasserfester Ausbau geprüft. Das ist eine Stichprobe. Es gab keinen vollständigen Spielverlauf für jeden dieser Codes.
- Die Simulation prüft alle 15 Werkzeuge und ihre Kosten, die Stufenänderungen, Gegenmittel, Wartezeiten, Kraftzuwachs aus leerem Vorrat, Bau, Wachstum, Wegsuche und den Ausschluss automatischer Gegnerzüge im Duell. Die Kampagnentests verwenden dieselben Eingriffsfunktionen wie das Spiel.
- In Chrome führten echte Mausklicks im Lernspiel zum Sieg. Nach dem Wechsel in Kapitel vier gewann die KI bei passivem Spiel. Drehung und Zoom vor dem zweiten Eingriff trafen das erwartete Nachbarfeld. Lava und anschließende Quelle änderten das Feld und den Kraftvorrat. Ein abgebrochener Neuanfang behielt die laufende Partie.
- Ein echter JSON-Download wurde mit dem vollständigen Zustand verglichen. Eine ungeeignete Version wurde abgewiesen. Nach dem absichtlichen Absturz des Renderers mit `Page.crash` öffnete ein neuer Tab desselben Browserprofils den zuletzt gesicherten Stand in Pause. Anschließend stellte der Import der zuvor heruntergeladenen Datei den älteren Zustand wieder her.
- Web Audio wurde erst nach einer Aktion aktiv. Der Test maß das Signal hinter der Lautstärkestufe und prüfte die Stummschaltung. Die Lautsprecherausgabe wurde nicht akustisch beurteilt.
- Chrome lud die Datei offline. Playwright-WebKit mit gesperrten HTTP- und HTTPS-Anfragen bestand Touch, Pause, Speicherung und erneutes Öffnen. Ohne WebGL funktionierten Canvas, Touch in Hoch- und Querformat, Weltcode und Tastatur. Playwright-WebKit ist keine Abnahme in Safari auf einem physischen Gerät.

| Kapitel | Eigener Sieg im Regeltest | Sieg der KI bei Passivität |
| --- | ---: | ---: |
| Erstes Licht | 72 s | 120 s |
| Die Salzstraße | 72 s | 120 s |
| Unter dem Eis | 126 s | 126 s |
| Herz der Caldera | 242 s | 110 s |

Die Zeiten sind Spielsekunden aus diesen Durchläufen. Im letzten Kapitel wurden gegnerische Sperren aktiv beseitigt.

## Zwei Browser und Wiederbeitritt

Alle Duelle liefen zwischen getrennten Browserprozessen mit eigenen temporären Profilen auf demselben Mac. Angebot und Antwort wurden über die sichtbaren Eingabefelder ausgetauscht. Ein Spielzug pro Rolle veränderte den gemeinsamen Zustand. Der Gast pausierte, die Verbindung wurde getrennt, der Gastgeber bot den Stand erneut an und die Spielzeit lief nach dem Wiederbeitritt weiter. In jedem abschließenden Lauf stimmten zwölf gesendete und empfangene Zustände in Reihenfolge und Inhalt überein. Außerdem wurden lokaler Stand, Zeitanzeige und sichtbare Chronik beider Seiten verglichen. Diese Nachweise decken eine kurze reale Partie bis zum Wiederbeitritt ab. Sieg und Niederlage wurden separat im Solo geprüft.

| Aufbau | Ergebnis |
| --- | --- |
| Zwei Chrome-Profile, mDNS ohne Server | Auf diesem Rechner kam die reine Standardkopplung nicht zuverlässig zustande. Auch ein Versuch mit Firefox scheiterte. |
| [Chrome direkt ohne Server](proof/direct-ip.txt) | Mit direkten lokalen IP-Kandidaten ausschließlich im isolierten Testprofil erfolgreicher Host-zu-Host-Weg. Keine Änderung der installierten Browserprofile. |
| [Chrome mit lokalem STUN](proof/tests.txt) | Standardeinstellungen der Browser, temporärer STUN-Responder auf Loopback. Die ausgewählten Kandidatenpaare verwendeten kein Relay. [Früherer Nachweis vor TURN](proof/before-turn.txt) separat aufbewahrt. |
| [Chrome mit Chrome über TURN](proof/relay.txt) | Auf beiden Seiten Relay erzwungen und in den Verbindungsstatistiken vor und nach Wiederbeitritt als ausgewähltes Paar bestätigt. Ein falsches Kennwort lieferte keinen Code. Neuer Versuch und Abbruch wurden ebenfalls geprüft. |
| [Chrome mit WebKit über TURN](proof/relay-mixed.txt) | Gleiches Prüfverfahren und ausgewählte Relay-Paare auf beiden Seiten, einschließlich Wiederbeitritt. |

Die TURN-Prüfung nutzte coturn 4.6.3 als isolierten UDP-Prozess mit temporärem Zugang, freien Ports und auf 127.0.0.1 begrenztem Listener und Relay. Die Testprozesse wurden wieder beendet. Die Tests suchten in den dekodierten Angebot- und Antwortdaten, übertragenen Zuständen, localStorage und sessionStorage nach Testzugang und Schlüssel. Keine Treffer. Die Protokolle enthalten keine ausgegebenen Codes oder Kennwörter. Im Spiel ist kein Anbieter voreingestellt. Die Verbindungscodes enthalten notwendige WebRTC-Sitzungsdaten und sind privat zu behandeln.

Nicht geprüft wurden externe Netze, reale NAT-Grenzen, ein entfernter Relay-Dienst, TURN über TCP oder TLS, physische Mobilgeräte, Screenreader oder öffentliche Bereitstellung. Das Spiel hat keine automatische Vermittlung und keine vom Gastgeber unabhängige Instanz zur Streitentscheidung.

## Bildprüfung

[Start 1440 × 900](proof/start.png) · [Spiel bei steigender Flut](proof/play.png) · [Reiffjord](proof/fjord.png) · [320 × 660](proof/mobile.png) · [512 × 320](proof/wide.png) · [Tablet](proof/tablet.png) · [Canvas](proof/fallback.png) · [Sieg](proof/victory.png) · [Niederlage](proof/defeat.png) · [Morgenbund](proof/host.png) · [Abendbund](proof/guest.png)

Nach der Sichtprüfung wurde die Kamera im flachen Querformat neu ausgerichtet. Die Gruppe am Stein steht weiter auseinander und direkt vor den Leuchtsteinen wachsen weniger Bäume. Auch das Überblenden eines Hinweises aus der vorigen Partie wurde korrigiert.

## Wiederholen

Nach `npm ci` mit installiertem Chrome und passender Playwright-WebKit-Version im Projektverzeichnis ausführen. Für die optionalen letzten beiden Befehle muss `turnserver` verfügbar sein. Das Testprogramm startet und beendet eigene Instanzen. Diese Anleitung setzt eine lokale Testumgebung voraus.

```sh
npm run build
npm test
npm run webkit
npm run scenes
STUN=0 DIRECT=1 node tests/browser.js duel
TURNSERVER="$(command -v turnserver)" node tests/browser.js duel
MIXED=1 TURNSERVER="$(command -v turnserver)" node tests/browser.js duel
```
