import { build } from "esbuild";
import { readFileSync as file, writeFileSync } from "node:fs";
const src = (name) => file("src/" + name, "utf8");
const result = await build({
  stdin: {
    contents: ["main", "overlay", "dialogs", "controls"]
      .map((k) => src(k + ".js"))
      .join("\n;\n"),
    resolveDir: "src",
    sourcefile: "game-ui.js",
  },
  bundle: true,
  format: "iife",
  write: false,
  minify: true,
  legalComments: "inline",
  loader: { "": "text" },
  target: "es2021",
});
const page = `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Gezeitenhain · Zwischen Ebbe und Flut</title>
<meta name="theme-color" content="#092731"><link rel="icon" href="data:,">
<style>${src("style.css")}</style></head>
<body><noscript>Dieses Spiel braucht JavaScript.</noscript>
<script>${result.outputFiles[0].text.replaceAll(/<\/script/gi, "<\\/script")}</script></body></html>`;
writeFileSync("index.html", page);
