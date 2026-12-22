// Builds Bonds of Adamant into one self-contained page, reign/dist/index.html. Safe to rerun.
import { build, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { MEN } from "../reign/core/data.ts";

const b64 = (f: string) => `data:image/webp;base64,${readFileSync(f).toString("base64")}`;
/** Faces, scene pictures and the shaded map go in as one table the page reads before its own code runs. */
export function art(): Plugin {
  return {
    name: "reign-art",
    transformIndexHtml() {
      const faces: Record<string, string> = {}, scenes: Record<string, string> = {}, paint: Record<string, string> = {}, old: string[] = [];
      for (const id of [...Object.keys(MEN), "dionysius", "himilcon", "magon", "hanno", "damocles"]) {
        const f = [`ui/look/art/men/${id === "dionysius" ? "you" : id}.webp`, ...(id === "damocles" ? ["ui/art/portraits/doricus.webp"] : []), `ui/art/portraits/${id}.webp`, `ui/art/town-faces/${MEN[id]?.face}.webp`].find((x) => existsSync(x));
        const key = id === "dionysius" ? "you" : id;
        if (f) faces[key] = b64(f);
        if (!f?.startsWith("ui/look")) old.push(key); // still a mosaic: drawn as a round
      }
      const pdir = "ui/look/art/scenes"; // paintings first; the old red-figure rounds stand in where there isn't one yet
      for (const f of existsSync(pdir) ? readdirSync(pdir).filter((x) => x.endsWith(".webp")) : []) paint[f.replace(".webp", "")] = b64(`${pdir}/${f}`);
      const dir = "assets/library/made/events/game";
      for (const f of readdirSync(dir).filter((x) => x.endsWith(".svg"))) {
        const id = f.replace(".svg", ""); if (paint[id]) continue;
        let s = readFileSync(`${dir}/${f}`, "utf8").replace(/<title>.*?<\/title>|<desc>.*?<\/desc>/gs, "").replace(/width="240" height="240"/, 'class="tondo" aria-hidden="true"');
        const st = s.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? ""; // each picture's own rules, kept to itself
        s = s.replace(/<style>[\s\S]*?<\/style>/, `<style>${st.replace(/(^|})\s*([^{}]+)\{/g, (_m, a, sel) => `${a}${sel.split(",").map((x: string) => `.t-${id} ${x.trim()}`).join(",")}{`)}</style>`).replace('class="tondo"', `class="tondo t-${id}"`);
        scenes[id] = s;
      }
      return [{ tag: "script", children: `window.__ART=${JSON.stringify({ faces, scenes, paint, old }).replace(/<\//g, "<\\/")};`, injectTo: "body-prepend" as const }];
    },
  };
}
await build({
  root: "reign/ui", base: "./", publicDir: false, configFile: false, logLevel: "warn",
  plugins: [art(), viteSingleFile({ removeViteModuleLoader: true })],
  build: { outDir: "../dist", emptyOutDir: true, assetsInlineLimit: 1e8, reportCompressedSize: false },
  server: { fs: { allow: ["../.."] } },
});
console.log(`Built reign/dist/index.html (${Math.round(readFileSync("reign/dist/index.html").length / 1024)} KB).`);
