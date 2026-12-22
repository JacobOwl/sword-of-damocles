// Builds the clarity mock-up into one page, mock/clear/dist/index.html. Safe to rerun. It never touches the game's own page.
import { build, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { readFileSync, readdirSync } from "node:fs";
const b64 = (f: string) => `data:image/webp;base64,${readFileSync(f).toString("base64")}`;
const art: Plugin = { name: "mock-art", transformIndexHtml() {
  const faces = Object.fromEntries(["you", "leptines", "philistus", "damon", "aristotle", "theodorus"].map((id) => [id, b64(`ui/look/art/men/${id}.webp`)])), dir = "ui/look/art/coins", coins = Object.fromEntries(readdirSync(dir).filter((f) => /^(town-|dolphins)/.test(f)).map((f) => [f.replace(".webp", ""), b64(`${dir}/${f}`)]));
  return [{ tag: "script", children: `window.__ART=${JSON.stringify({ faces, coins, paint: { swordfeast: b64("ui/look/art/scenes/swordfeast.webp") }, battle: {} })};`, injectTo: "body-prepend" as const }];
} };
await build({ root: "mock/clear", base: "./", publicDir: false, configFile: false, logLevel: "warn", plugins: [art, viteSingleFile({ removeViteModuleLoader: true })], build: { outDir: "dist", emptyOutDir: true, assetsInlineLimit: 1e8, reportCompressedSize: false }, server: { fs: { allow: ["../.."] } } });
console.log(`Built mock/clear/dist/index.html (${Math.round(readFileSync("mock/clear/dist/index.html").length / 1024)} KB).`);
