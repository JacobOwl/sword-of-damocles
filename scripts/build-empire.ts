// Builds the empire act on its own page, reign/empire/dist/index.html, with four reigns that really won the siege to start from. Safe to rerun.
// It borrows the pictures from the first act's build, so that one is built too.
import { build, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { readFileSync } from "node:fs";
import { art } from "./build-reign.ts";
import { wonReign } from "../reign/empire/bots.ts";
import * as G from "../reign/core/engine.ts";
import type { State } from "../reign/core/types.ts";

/** Four different winners: the careful one, the hard one, the generous one and the lucky one. */
function starts(): State[] {
  const won: State[] = []; for (let i = 1; i <= 160 && won.length < 30; i++) { const s = wonReign(i); if (s && G.table(s).length >= 5) won.push(s); }
  const take = (score: (s: State) => number) => won.splice(won.indexOf(won.reduce((a, b) => (score(b) > score(a) ? b : a))), 1)[0], ties = (s: State) => G.table(s).reduce((a, id) => a + G.chain(s, id), 0);
  return [take((s) => ties(s) + s.guard), take((s) => s.dread * 2 - s.people), take((s) => s.people * 2 - s.dread), take((s) => -ties(s) - s.guard - s.silver / 3)];
}
const data: Plugin = { name: "empire-starts", transformIndexHtml: () => [{ tag: "script", children: `window.__STARTS=${JSON.stringify(starts()).replace(/<\//g, "<\\/")};`, injectTo: "body-prepend" as const }] };
await build({
  root: "reign/empire/ui", base: "./", publicDir: false, configFile: false, logLevel: "warn",
  plugins: [art(), data, viteSingleFile({ removeViteModuleLoader: true })],
  build: { outDir: "../dist", emptyOutDir: true, assetsInlineLimit: 1e8, reportCompressedSize: false, minify: !process.env.PLAIN },
  server: { fs: { allow: ["../../.."] } },
});
console.log(`Built reign/empire/dist/index.html (${Math.round(readFileSync("reign/empire/dist/index.html").length / 1024)} KB).`);
