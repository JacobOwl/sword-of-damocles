// Builds the younger Dionysius's reign on its own page, reign/second/dist/index.html. Safe to rerun.
// It borrows the pictures from the first act's build, so that one is built too.
import { build } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { readFileSync } from "node:fs";
import { art } from "./build-reign.ts";
import { heads } from "../reign/second/heads.ts";
await build({
  root: "reign/second/ui", base: "./", publicDir: false, configFile: false, logLevel: "warn",
  plugins: [art(heads), viteSingleFile({ removeViteModuleLoader: true })],
  build: { outDir: "../dist", emptyOutDir: true, assetsInlineLimit: 1e8, reportCompressedSize: false, minify: !process.env.PLAIN },
  server: { fs: { allow: ["../../.."] } },
});
console.log(`Built reign/second/dist/index.html (${Math.round(readFileSync("reign/second/dist/index.html").length / 1024)} KB).`);
