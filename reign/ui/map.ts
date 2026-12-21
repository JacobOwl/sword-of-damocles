// The island: real relief, coloured by who holds the land around each town.
import sicily from "../../ui/art/sicily.json" with { type: "json" };
import { TOWNS } from "../core/data.ts";
import type { State } from "../core/types.ts";

export const W = 802, H = 494;
const K = 260, LEFT = 70, COS = Math.cos((37.5 * Math.PI) / 180);
const px = (lon: number, lat: number): [number, number] => [LEFT + (lon - sicily.box.w) * COS * K, (sicily.box.n - lat) * K];
const path = (sicily.rings as number[][][]).map((r) => "M" + r.map(([a, b]) => px(a, b).map((n) => n.toFixed(1)).join(" ")).join("L") + "Z").join("");
export const COLOURS: Record<string, string> = { you: "#b5472c", ally: "#c98a3c", free: "#cdbb8f", tribute: "#8f7f9c", carthage: "#5b3a78", exiles: "#6f7f58" };

// One path per town: the part of the island nearer to it than to any other (a Voronoi cell, cut to the coast by a clip path).
function cell(id: string): string {
  const me = TOWNS[id]; let poly: [number, number][] = [[-50, -50], [W + 50, -50], [W + 50, H + 50], [-50, H + 50]];
  for (const o of Object.values(TOWNS)) {
    if (o.id === id) continue;
    const mx = (me.x + o.x) / 2, my = (me.y + o.y) / 2, nx = o.x - me.x, ny = o.y - me.y, side = (q: [number, number]) => (q[0] - mx) * nx + (q[1] - my) * ny, out: [number, number][] = [];
    poly.forEach((q, i) => { const r = poly[(i + 1) % poly.length], a = side(q), b = side(r); if (a <= 0) out.push(q); if (a * b < 0) { const t = a / (a - b); out.push([q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t]); } });
    poly = out;
  }
  return poly.length ? "M" + poly.map((q) => q.map((n) => n.toFixed(1)).join(" ")).join("L") + "Z" : "";
}
const cells = Object.fromEntries(Object.keys(TOWNS).map((id) => [id, cell(id)]));

export const mapSvg = (relief: string) => {
  let waves = ""; // engraved sea: short strokes, thinning away from the coast
  for (let y = -230; y < H + 230; y += 13) for (let x = -500 + (((y * 7) % 34) + 34) % 34; x < W + 500; x += 46) waves += `M${x} ${y}q5 -4 10 0t10 0`;
  return `<svg class="land" viewBox="0 0 ${W} ${H}" aria-hidden="true">
<defs><clipPath id="coast"><path d="${path}"/></clipPath>
<radialGradient id="sea" cx=".62" cy=".5" r=".8"><stop offset="0" stop-color="#2f6470"/><stop offset=".55" stop-color="#1f4854"/><stop offset="1" stop-color="#122c36"/></radialGradient></defs>
<rect x="-600" y="-300" width="2000" height="1100" fill="url(#sea)"/><path d="${waves}" fill="none" stroke="#8fb8b4" stroke-opacity=".16" stroke-width=".8"/>
<path d="${path}" fill="none" stroke="#a9cfc6" stroke-opacity=".12" stroke-width="16" stroke-linejoin="round"/><path d="${path}" fill="none" stroke="#a9cfc6" stroke-opacity=".2" stroke-width="7" stroke-linejoin="round"/>
<path d="${path}" transform="translate(1.6 2.6)" fill="#08161b" opacity=".55"/>
<g clip-path="url(#coast)"><rect width="${W}" height="${H}" fill="#e6d5a8"/>
${Object.entries(cells).map(([id, d]) => `<path class="cell" id="cell-${id}" d="${d}"/>`).join("")}
<image href="${relief}" width="${W}" height="${H}" style="mix-blend-mode:multiply"/>
${Object.entries(cells).map(([, d]) => `<path d="${d}" fill="none" stroke="#3a2513" stroke-opacity=".28" stroke-width=".8" stroke-dasharray="3 2.4"/>`).join("")}</g>
<path d="${path}" fill="none" stroke="#2b1a0e" stroke-width="1.1" stroke-linejoin="round"/></svg>`;
};
export function paint(root: ParentNode, s: State) {
  for (const id of Object.keys(TOWNS)) { const c = root.querySelector<SVGPathElement>(`#cell-${id}`); if (c) { c.style.fill = COLOURS[s.towns[id].holder]; c.style.opacity = s.towns[id].holder === "free" ? "0.15" : "0.62"; } }
}
