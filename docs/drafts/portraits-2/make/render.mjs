// Draws mosaic portraits outside a browser with the mosaic editor's own code (tools/mosaic-editor.html),
// pulled out the same way scripts/build-mosaic-runtime.mjs does, on a Node canvas (@napi-rs/canvas).
// Usage: node render.mjs <repo> <looks.json> <outDir> [width=192]
// Needs @napi-rs/canvas (npm install @napi-rs/canvas in a scratch folder; it is not in the game's package.json).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createCanvas, Path2D } from "@napi-rs/canvas";
const [repo, looksPath, outDir, widthArg] = process.argv.slice(2);
const width = Number(widthArg || 192);
const html = readFileSync(`${repo}/tools/mosaic-editor.html`, "utf8");
const lines = html.split("\n");
const at = (start) => { const i = lines.findIndex((l) => l.startsWith(start)); if (i < 0) throw new Error(`not found: ${start}`); return i; };
const pieces = [
  [at("const PAL=["), at("const NPAL=PAL.length;") + 1],
  [at("function rng("), at("const imgP={};")],
  [at("function mosaic(o){"), at("const SKINS=")],
  [at("const SKINS="), at("function portraitDims(L)") + 1],
  [at("function drawFrame("), at("function paintSource(")],
  [at("function buildPortrait("), at("function renderLook(") + 1],
];
let body = "";
for (const [a, b] of pieces) {
  let end = b;
  if (lines[b - 1].startsWith("function renderLook(")) while (!/return n}\s*$/.test(lines[end - 1])) end++;
  body += lines.slice(a, end).join("\n") + "\n";
}
const looks = JSON.parse(readFileSync(looksPath, "utf8"));
const document = { createElement: () => createCanvas(1, 1) };
const make = new Function("document", "Path2D", "settings", `const S={finish:settings.finish,clear:settings.clear,frame:{portrait:settings.frame}};\n${body}\nreturn {renderLook,newLook,portraitDims,sanitizeLook:typeof sanitizeLook==='function'?sanitizeLook:null};`);
const M = make(document, Path2D, { finish: looks.finish, clear: looks.clearOutside, frame: looks.frame });
mkdirSync(outDir, { recursive: true });
for (const p of looks.people) {
  const L = Object.assign(M.newLook(p.id, p.name, p.faction), p);
  const oc = createCanvas(1, 1);
  M.renderLook(L, oc, width, looks.tiles);
  // quality 0.85, as the editor's "save all" uses
  writeFileSync(`${outDir}/${p.id}.webp`, await oc.encode("webp", 85));
}
console.log(`drew ${looks.people.length} faces at ${width} px`);
