// Godot trial: writes the few game icons the Godot screens use as plain SVG files in godot/assets/icons/.
// The icons are drawn as SVG text in ui/components/icons.ts (read here, not changed) and styled by CSS classes in
// ui/styles/art.css. Godot loads SVG through ThorVG, which understands a <style> block, so each file carries the
// three class rules it needs. The body is white so Godot can tint it (modulate) to a side's colour; "cut" parts are
// left transparent, so the ground shows through, as the page colour does in the browser.
//
// Usage, from the repo root:  node godot/tools/export-icons.ts      (safe to rerun: same input, same bytes)
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { iconBody } from "../../ui/components/icons.ts";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "icons");
const NAMES = ["helmet", "palm", "citadel", "fleet", "silver", "grain", "land", "defense", "influence", "city", "treasury", "mint", "generalship", "assembly", "sword"];
const STYLE = ".line{fill:none;stroke:#fff;stroke-linecap:round;stroke-linejoin:round}.cut{fill:none}.cut.line{fill:none;stroke:none}";
mkdirSync(out, { recursive: true });
for (const n of NAMES) {
  const body = iconBody(n);
  if (!body) { console.log(`no icon called ${n}; skipped`); continue; }
  writeFileSync(join(out, `${n}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><style>${STYLE}</style><g fill="#fff">${body.replace(/\s*\n\s*/g, "")}</g></svg>\n`);
}
console.log(`Wrote ${NAMES.length} icons to ${out}.`);
