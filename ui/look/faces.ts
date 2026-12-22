// How a man's head fills a small tile, and the dyed cloth that is his alone.
import tiles from "./art/men/tiles.json" with { type: "json" };
const T = tiles as Record<string, { z: number; x: number; y: number; cloth?: string }>;
/** The style for a face tile. Big free-standing heads ignore the crop and keep the colour. */
export const faceStyle = (id: string): string => { const t = T[id]; return t ? ` style="--z:${t.z};--x:${t.x}%;--y:${t.y}%${t.cloth ? `;--cloth:${t.cloth}` : ""}"` : ""; };
/** His colour also runs along his name plate at the table. */
export const clothRules = (): string => Object.entries(T).filter(([, t]) => t.cloth).map(([id, t]) => `[data-man="${id}"]{--cloth:${t.cloth}}`).join("");
