// The island: real relief, coloured by who holds the land around each town.
import sicily from "../../ui/art/sicily.json" with { type: "json" };
import regions from "../../ui/look/art/regions.json" with { type: "json" };
import frame from "../../ui/look/art/map.json" with { type: "json" };
import { TOWNS } from "../core/data.ts";
import type { State } from "../core/types.ts";

export const W = 802, H = 494;
const K = 260, LEFT = 70, COS = Math.cos((37.5 * Math.PI) / 180);
const px = (lon: number, lat: number): [number, number] => [LEFT + (lon - sicily.box.w) * COS * K, (sicily.box.n - lat) * K];
const path = (sicily.rings as number[][][]).map((r) => "M" + r.map(([a, b]) => px(a, b).map((n) => n.toFixed(1)).join(" ")).join("L") + "Z").join("");
// Each town's land, bounded by ridges and rivers (scripts/look/make_map.py).
const cells = regions as Record<string, string>;
export const COLOURS: Record<string, string> = { you: "#b5472c", ally: "#c98a3c", free: "#cdbb8f", tribute: "#8f7f9c", carthage: "#5b3a78", exiles: "#6f7f58" };

const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(3)}%`, [PL, PT] = frame.pad, FULL = W + frame.pad[0] + frame.pad[2];
export const mapSvg = (art: string) => `<img class="terrain" style="--tl:${pct(-PL, W)};--tt:${pct(-PT, H)};--tw:${pct(FULL, W)}" src="${art}" alt="" draggable="false"><svg class="land" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><clipPath id="coast"><path d="${path}"/></clipPath>${Object.entries(cells).map(([id, d]) => `<clipPath id="in-${id}"><path d="${d}"/></clipPath>`).join("")}</defs><g clip-path="url(#coast)">${Object.entries(cells).map(([id, d]) => `<g clip-path="url(#in-${id})"><path class="cell" id="cell-${id}" d="${d}"/><path class="rim" id="rim-${id}" d="${d}"/></g>`).join("")}${Object.values(cells).map((d) => `<path class="march" d="${d}"/>`).join("")}</g></svg>`;
export function paint(root: ParentNode, s: State) {
  for (const id of Object.keys(TOWNS)) { const c = root.querySelector<SVGPathElement>(`#cell-${id}`), r = root.querySelector<SVGPathElement>(`#rim-${id}`), h = s.towns[id].holder; if (c && r) { c.style.fill = r.style.stroke = COLOURS[h]; c.style.opacity = h === "free" ? "0" : h === "you" ? "0.6" : "0.34"; r.style.strokeOpacity = h === "free" ? "0" : ""; } }
}
