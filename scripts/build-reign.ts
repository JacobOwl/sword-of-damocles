// Builds Bonds of Adamant into one self-contained page, reign/dist/index.html. Safe to rerun.
import { build, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { MEN } from "../reign/core/data.ts";

const b64 = (f: string) => `data:image/webp;base64,${readFileSync(f).toString("base64")}`;
/** `lent`: heads that stand in for people of another reign, by id. Faces, scene pictures and the shaded map go in as one table the page reads before its own code runs. */
export function art(lent: Record<string, string> = {}): Plugin {
  return {
    name: "reign-art",
    transformIndexHtml() {
      const faces: Record<string, string> = {}, scenes: Record<string, string> = {}, paint: Record<string, string> = {}, old: string[] = [];
      for (const id of [...Object.keys(MEN), "dionysius", "aristus", "himilcon", "magon", "hanno", "damocles", ...Object.keys(lent)]) {
        const f = [...(lent[id] ? [`ui/look/art/men/${lent[id]}.webp`] : []), `ui/look/art/men/${id === "dionysius" ? "you" : id}.webp`, ...(id === "damocles" ? ["ui/art/portraits/doricus.webp"] : []), `ui/art/portraits/${id}.webp`, `ui/art/town-faces/${MEN[id]?.face}.webp`].find((x) => existsSync(x));
        const key = id === "dionysius" ? "you" : id;
        if (f) faces[key] = b64(f);
        if (!f?.startsWith("ui/look")) old.push(key); // still a mosaic: drawn as a round
      }
      const pdir = "ui/look/art/scenes"; // paintings first; the old red-figure rounds stand in where there isn't one yet
      for (const f of existsSync(pdir) ? readdirSync(pdir).filter((x) => x.endsWith(".webp")) : []) paint[f.replace(".webp", "")] = b64(`${pdir}/${f}`);
      const battle: Record<string, string> = {}, bdir = "ui/look/art/battle"; // the five fields the battles are fought on
      for (const f of existsSync(bdir) ? readdirSync(bdir).filter((x) => x.endsWith(".webp")) : []) battle[f.replace(".webp", "")] = b64(`${bdir}/${f}`);
      const coins: Record<string, string> = {}, relief: Record<string, string> = {}, cdir = "ui/look/art/coins"; // struck coins; an icon in relief stands in until there's a picture
      for (const f of existsSync(cdir) ? readdirSync(cdir).filter((x) => x.endsWith(".webp")) : []) coins[f.replace(".webp", "")] = b64(`${cdir}/${f}`);
      for (const [k, f] of Object.entries({ sword: "game/sword", gate: "new/siegetower", dolphins: "new/dolphin", helmet: "game/helmet", legs: "new/triskeles", wall: "new/citywalls", ship: "new/trireme", bolt: "new/catapult", porch: "new/stoa", gorgon: "new/lionmask", grain: "new/sheaf", hands: "new/handshake", pen: "new/tablet" })) if (!coins[k]) relief[k] = readFileSync(`assets/library/made/icons/${f}.svg`, "utf8").replace(/<title>.*?<\/title>|<desc>.*?<\/desc>|<style>.*?<\/style>/gs, "").replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, "");
      const dir = "assets/library/made/events/game";
      for (const f of readdirSync(dir).filter((x) => x.endsWith(".svg"))) {
        const id = f.replace(".svg", ""); if (paint[id]) continue;
        let s = readFileSync(`${dir}/${f}`, "utf8").replace(/<title>.*?<\/title>|<desc>.*?<\/desc>/gs, "").replace(/width="240" height="240"/, 'class="tondo" aria-hidden="true"');
        const st = s.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? ""; // each picture's own rules, kept to itself
        s = s.replace(/<style>[\s\S]*?<\/style>/, `<style>${st.replace(/(^|})\s*([^{}]+)\{/g, (_m, a, sel) => `${a}${sel.split(",").map((x: string) => `.t-${id} ${x.trim()}`).join(",")}{`)}</style>`).replace('class="tondo"', `class="tondo t-${id}"`);
        scenes[id] = s;
      }
      return [{ tag: "script", children: `window.__ART=${JSON.stringify({ faces, scenes, paint, battle, old, coins, relief }).replace(/<\//g, "<\\/")};`, injectTo: "body-prepend" as const }];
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
