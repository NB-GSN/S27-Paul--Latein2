// Baut das Spiel als eine einzige HTML-Datei aus den Quelldateien in src/.
// Aufruf: node src/build.js   ->   index.html (für GitHub Pages und zum Offline-Spielen)
const fs = require("fs");
const path = require("path");
const src = p => fs.readFileSync(path.join(__dirname, p), "utf8");
const FILES = ["data.js", "grammar.js", "art.js", "core.js", "fight.js", "hub.js", "screens.js"];
// Bilder aus img/ (WebP) werden eingebettet, damit das Spiel eine einzige Datei bleibt.
const imgDir = path.join(__dirname, "..", "img");
const imgs = fs.existsSync(imgDir) ? fs.readdirSync(imgDir).filter(f => f.endsWith(".webp")).sort() : [];
const IMGJS = "const IMG_B64 = {\n" + imgs.map(f => `  ${JSON.stringify(f.replace(".webp", ""))}: "${fs.readFileSync(path.join(imgDir, f)).toString("base64")}"`).join(",\n") + "\n};\n";
const html = '<!doctype html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n' +
  '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
  src("head.html").replace("</style>", src("style.css") + "</style>") +
  '\n</head>\n<body>\n<main id="app" lang="de"></main>\n<script>\n"use strict";\n' +
  "/* ===== Bilder ===== */\n" + IMGJS + FILES.map(f => "/* ===== " + f + " ===== */\n" + src(f)).join("\n") +
  "\n</script>\n</body>\n</html>\n";
fs.writeFileSync(path.join(__dirname, "..", "index.html"), html);
console.log("gebaut: index.html (" + Math.round(html.length / 1024) + " KB)");
