# Gezeitenhain 1.0

Karten, Figuren, Geometrie, Farbwelten, Wasser-Shader, Oberfläche, SVG-Pfade, Texte, Spielregeln und prozeduraler Ton wurden für dieses Spiel entwickelt. Es wurden keine fremden Spieldateien, Bilder, Klänge oder Schriften eingebunden. Für die Textdarstellung verwendet der Browser Systemschriften. Die Projektdateien sind privat. Es wird keine allgemeine Nutzungs- oder Weitergabelizenz für den eigenen Spielinhalt erteilt.

## Eingebettete Laufzeitbibliothek

[Three.js 0.180.0](https://github.com/mrdoob/three.js/tree/r180) aus dem npm-Paket `three` übernimmt die WebGL-Darstellung und die Kameramathematik. Die Lizenz steht auch im Spiel unter Herkunft und Lizenzen.

```text
The MIT License

Copyright © 2010-2025 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

## Werkzeuge für Entwicklung und Tests

Die ausführbaren Werkzeuge sind nicht Teil des Spielpakets. Die konkreten npm-Pakete und Bezugsorte stehen in der Sperrdatei des Quellprojekts.

- [esbuild 0.25.12](https://github.com/evanw/esbuild/tree/v0.25.12) zum Bündeln, MIT
- [Prettier 3.7.4](https://github.com/prettier/prettier/tree/3.7.4) zur Formatierung, MIT
- [Playwright 1.61.1](https://github.com/microsoft/playwright/tree/v1.61.1) für Browserprüfungen, Apache-2.0
- [coturn 4.6.3](https://github.com/coturn/coturn/tree/4.6.3) für zeitlich begrenzte lokale TURN-Tests, BSD-3-Clause
