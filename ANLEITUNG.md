# Gezeitenhain

Ein Götterspiel zwischen Ebbe und Flut. Du beschützt die Schilfleute. Sie entscheiden selbst, wo sie bauen und ernten. Du veränderst den Boden unter ihren Füßen.

[Spiel öffnen](index.html) · [Lizenzen](LICENSES.md)

Die ZIP-Datei entpacken und **index.html** in einem aktuellen Browser öffnen. Beim Herunterladen aus dem privaten Repository die Datei über den Download-Knopf speichern. Die Quelltextansicht von GitHub führt die Seite nicht aus. Das Solo-Spiel funktioniert ohne Internet, Anmeldung oder Installation. Für statisches HTTPS genügt die unveränderte HTML-Datei als Startseite. Sie enthält Skript, Grafikbibliothek und Stile.

## Die erste Gezeit

1. **Heben** ist schon gewählt. Hebe die beiden hellen Wattfelder am goldenen Pfeil von 1 auf 2. Die Spielzeit beginnt mit deinem ersten Eingriff oder mit ▶.
2. Wähle **Zeichen → Vorstoß**, dann den goldenen Spiegelstein in der Mitte. Unter **Zeichen → Leuchtträger** kannst du Lio dorthin schicken. Rechts neben der Lernaufgabe zeigt der Pfeil das passende Werkzeug und Ziel. Mit dem Haken bestätigst du.
3. Halte dein Heimfeuer und den Spiegelstein über zwei aufeinanderfolgende Hochwasser verbunden. Für jede Wertung braucht der Bund zwei Korn. Der Knopf oben in der Mitte zeigt die verbleibenden Spielsekunden. Öffne ihn für Wertung und Chronik.
4. Über das Emblem oben links gelangst du zu Kampagne, freier Partie und Duell. Das Lernspiel nutzt die erste Landschaft ohne aktive Gegenbefehle. In allen anderen Solopartien versucht der Abendbund, selbst zu gewinnen.

### Was deine Zeichen bewirken

| Werkzeug | Wirkung |
| --- | --- |
| Heben, Senken, Terrasse | Verändere eine Höhe um eine Stufe oder ebne ein Feld und seine Nachbarn auf Stufe 2 ein. Geschützte Dorfkerne und heilige Steine bleiben bestehen. |
| Sammeln, Verteidigen, Vorstoß | Lenke die Hälfte der Reisenden, verstärke ihre Stimmen als Wachen oder sende fast alle aus. |
| Ausbreiten, Bergen | Verlege den Siedlungsschwerpunkt oder hole Gestrandete auf sicheren Boden. Nach dem Bergen wieder einen Arbeitsauftrag geben. |
| Leuchtträger | Lio kann Watt auch bei Flut durchqueren. Die Laterne zählt wie drei Stimmen. |
| Quelle, Schlick | Verbessere die Ernte. Schlick hebt Watt. Die Quelle löscht Lava und beruhigt Stürme. |
| Sturm, Beben | Vertreibe auch eigene Reisende im Umkreis oder senke benachbarte Felder. Ziele neben den Stein, um seine Wachen zu vertreiben. |
| Lava, Flut | Sperre einen Weg bis die Lava zu höherem Land erkaltet oder überflute zehn Sekunden lang beide Küsten bis einschließlich Stufe 2. |
| Blick | Prüfe Boden, Häuser, laufende Effekte und Tätigkeiten. |

Eine Stufe Unterschied ist begehbar. Der gewöhnliche Pegel schwankt zwischen 0,33 und 1,61. In der Vorschau bedeutet Gelb, dass die gezeigte Verbindung nur vorübergehend offen ist. Der helle Weg übersteht eine normale Flut. Bei jedem Hochwasser zählt der Zustand in genau diesem Moment. Ein Ausfall unterbricht die Serie. Die andere Seite hat das gleiche Ziel. Kraft wächst auch bei leerem Vorrat nach, in gesunden Dörfern schneller.

Auf verbundenen Ebenen der Stufe 2 suchen Bauleute selbst freie Plätze. Ein Haus kostet drei Korn. Alle zehn Spielsekunden verbraucht das Dorf Nahrung und nimmt bei freiem Platz und guten Vorräten Zuzügler auf. Ernte und Bau brauchen freie Hände. Die Mannschaft auf einem Stein gewinnt Einfluss nach der Differenz ihrer Stimmen. Ab fünf Punkten in einer Richtung leuchtet das Feuer für den entsprechenden Bund.

### Landschaften

Vier entworfene Kapitel verwenden festgelegte Reliefparameter, Küsten, Sonderinseln und Aufgaben mit prozeduralen Details. Sie sind einzeln zugänglich. Das erste Kapitel führt den Abendbund ein. Danach zählen vier Häuser, zehn Reisende oder 15 Korn zusätzlich zur Feuerkette. Im Reiffjord und auf den Glutinseln brauchst du drei Hochwasser in Folge.

Freie Partien und Duelle erzeugen Land aus einem Code mit 1 bis 20 Zeichen aus A–Z, Ziffern und Bindestrich. Derselbe Code erzeugt in dieser Version dasselbe freie Gelände. Die Kerne, Spiegelsteine und grundsätzliche Anordnung bleiben erhalten. Küsten, Übergänge, Klimate, Flachwasser und Nebeninseln variieren. Kapitelcodes bezeichnen eigene Entwürfe. Drei Schwierigkeitsstufen steuern die Häufigkeit und Auswahl der gegnerischen Eingriffe. Die KI nutzt dieselben Kosten und Geländeregeln.

### Bedienung

| Eingabe | Aktion |
| --- | --- |
| Maus zeigen, klicken | Vorschau und einfacher Eingriff. Große Eingriffe und angekündigte Hausverluste erfordern eine Bestätigung. |
| Tippen | Vorauswahl, dann erneut tippen oder Haken. |
| Ziehen, Mausrad, Rechtsziehen | Verschieben, zoomen, drehen und neigen. Zwei Finger zoomen und drehen. |
| Pfeiltasten und Eingabe | Feld auswählen und wirken. |
| 1 bis 6, Q/E, +/−, 0 | Werkzeuggruppen, Drehung, Zoom und Gesamtansicht. |
| H, Leertaste, Escape | Hilfe, Pause und Schließen. |

Solo läuft mit 0,5×, 1×, 2× oder 4×. Das Menü pausiert Solo. Im Duell den Pausenknopf verwenden. Unter **Einstellungen** findest du Lautstärke, Stummschaltung, weniger Bewegung, Kontrast, alternative Farben, reduzierte Details, die vereinfachte Karte und die Browserprüfung. Der Ton startet erst nach einer Eingabe. Bei fehlendem WebGL 2 gibt es dieselben Spielregeln auf einer einfacheren Canvas-Karte.

## Duell mit zwei Menschen

1. Beide öffnen dieselbe Spielversion und wählen **Spielmenü → Duell**.
2. Der Morgenbund wählt einen Weltcode und **Angebot erzeugen**. Das Angebot privat an die zweite Person weitergeben. Den Tab offen lassen.
3. Der Abendbund setzt das Angebot ein, wählt **Als Abendbund antworten** und sendet seinen eigenen Antwortcode zurück.
4. Der Morgenbund setzt die Antwort ein und wählt **Antwort übernehmen**. Nach der Kopplung das Fenster schließen und ▶ drücken. Beide dürfen pausieren. Jede Person bewegt ihre Kamera unabhängig.
5. Bei Verbindungsverlust pausiert das Spiel beim Morgenbund. Der Morgenbund öffnet den gesicherten Stand und wählt **Diese Partie erneut anbieten**. Mit neuen Codes koppeln und fortsetzen. Für die Gastrolle bleibt der eigene vorherige Stand getrennt.

Die WebRTC-Datenverbindung braucht einen direkten Weg zwischen den Browsern. Die Verbindungscodes enthalten private Verbindungsdaten und können Netzwerkadressen enthalten. Teile sie nur mit der vorgesehenen Person. Ohne ausdrückliche Angabe ist kein STUN- oder Relay-Dienst eingetragen. Wenn lokale Namen nicht aufgelöst werden oder Netzgrenzen stören, können beide vor der Kopplung unter **Optional eigener STUN-Server** einen vertrauenswürdigen STUN-Dienst eintragen. Dieser sieht die anfragende Netzwerkadresse. Manche Netze verhindern selbst damit eine direkte Kopplung.

### Wenn die direkte Verbindung scheitert

1. **Abbrechen und erneut versuchen** wählen oder nach dem Hinweis erneut **Duell** öffnen. Unter **Eigene Server für STUN oder TURN** kannst du ein selbst gewähltes TURN-Relay angeben. Ohne eigenen Dienst bleiben die Felder leer.
2. Trage Adresse (etwa im Format `turn:Host:Port?transport=udp` oder `turns:Host:Port?transport=tcp`), Benutzername und Passwort ein. Beide Seiten tragen die Zugangsdaten ihres Dienstes selbst ein. Bei gesetzter TURN-Adresse nutzt dieser Browser ausschließlich das Relay. Wenn die Anmeldung fehlschlägt, prüfe die Eingaben und versuche es erneut.
3. Neue Codes tauschen. Der Morgenbund kann dieselbe Partie erneut anbieten. Der eigene TURN-Zugang ist nur für diese Verbindung bestimmt. Das Spiel speichert ihn nicht und nimmt ihn nicht in die Einladung auf. Unabhängig davon enthalten die Codes die technischen Daten der WebRTC-Sitzung und gehören in einen privaten Kanal.

Ein Relay leitet Verbindungsdaten weiter und sieht Netzwerkadressen. Du wählst den Betreiber selbst. Es gibt keinen voreingestellten Anbieter. Bei einem neuen Versuch gibst du die Zugangsdaten erneut ein. Die Erreichbarkeit hängt von beiden Browsern, Netzen und dem Dienst ab.

Der Morgenbund führt den verbindlichen Spielstand. Der Gast sendet nur Aufträge oder Pausenwünsche. Der Gastgeber prüft sie und sendet den gemeinsamen Zustand zurück. Das setzt Vertrauen in den Gastgeber voraus. Es gibt keinen externen Schiedsrichter.

## Sichern und Weitergeben

Ein Spielstand je Browser und Speicherbereich wird nach jedem Eingriff und jeder Spielsekunde lokal gespeichert, sofern der Browser das erlaubt. Beim Wiederöffnen einer laufenden Partie steht die Uhr still. **Spielmenü → Sichern und Laden** exportiert eine JSON-Datei der Version 1 oder prüft eine Datei vor dem Ersetzen. Ein Neustart über einen vorhandenen Fortschritt erfordert Bestätigung. Im Duell sichert nur der Morgenbund. Kopien der HTML-Datei, verschiedene Browser oder private Fenster können getrennte oder flüchtige Speicher haben. Exportiere vor einem Wechsel und spiele pro Speicherbereich nur eine Partie gleichzeitig.
