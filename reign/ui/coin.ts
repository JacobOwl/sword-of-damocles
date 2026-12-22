// Draws a coin: the struck picture if there is one, or else an icon raised out of silver with light on it.
import { FRONTS, BACKS, type Coin } from "../core/coins.ts";
const ART = (window as any).__ART as { coins: Record<string, string>; relief: Record<string, string> };
const KEY = "reign-coins";
export const purse = (): Coin[] => { try { const x = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(x) ? x : []; } catch { return []; } };
export function keep(c: Coin) { const all = purse(); if (all.some((x) => x.seed === c.seed && x.year === c.year && x.front === c.front)) return; try { localStorage.setItem(KEY, JSON.stringify([...all, c].slice(-60))); } catch { /* private window */ } }
let n = 0;
function struck(k: string, front: boolean, mine: boolean) {
  if (ART.coins[k]) return `<img src="${ART.coins[k]}" alt="">`;
  const id = `cn${n++}`, wob = [...Array(40)].map((_, i) => { const a = (i / 40) * Math.PI * 2, r = 96 + Math.sin(a * 3 + k.length) * 1.6 + Math.sin(a * 7 + k.charCodeAt(0)) * 1.1; return `${(100 + Math.cos(a) * r).toFixed(1)},${(100 + Math.sin(a) * r).toFixed(1)}`; }).join(" ");
  const dots = [...Array(56)].map((_, i) => { const a = (i / 56) * Math.PI * 2; return `<circle cx="${(100 + Math.cos(a) * 88).toFixed(1)}" cy="${(100 + Math.sin(a) * 88).toFixed(1)}" r="1.9"/>`; }).join("");
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="${id}g" cx="36%" cy="30%" r="80%"><stop offset="0" stop-color="#e9e6dc"/><stop offset=".5" stop-color="#aaa69b"/><stop offset="1" stop-color="#4d4a45"/></radialGradient>
<filter id="${id}f" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.7" result="b"/><feDiffuseLighting in="b" surfaceScale="7" diffuseConstant="1.05" lighting-color="#e6e2d6" result="d"><feDistantLight azimuth="225" elevation="42"/></feDiffuseLighting><feSpecularLighting in="b" surfaceScale="6" specularConstant=".7" specularExponent="18" lighting-color="#fff" result="s"><feDistantLight azimuth="225" elevation="48"/></feSpecularLighting><feComposite in="d" in2="SourceAlpha" operator="in" result="d2"/><feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/><feDropShadow in="SourceAlpha" dx="2.5" dy="3" stdDeviation="2.2" flood-color="#17130e" flood-opacity=".75" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="d2"/><feMergeNode in="s2"/></feMerge></filter>
<path id="${id}p" d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0"/></defs><polygon points="${wob}" fill="url(#${id}g)" stroke="#2c2925" stroke-width="1.5"/><g filter="url(#${id}f)" fill="#999" color="#999">${dots}<g class="rel" transform="translate(${front ? "48 50" : "40 42"}) scale(${front ? 4.35 : 5})">${ART.relief[k] ?? ""}</g>${front ? `<text font-size="15" font-weight="700" letter-spacing="5"><textPath href="#${id}p" startOffset="${mine ? 9 : 5}%">${mine ? "ΔΙΟΝΥΣΙΟΥ" : "ΣΥΡΑΚΟΣΙΩΝ"}</textPath></text>` : ""}</g></svg>`;
}
export const side = (k: string, front: boolean, mine = false) => `<span class="coinface">${struck(k, front, mine)}</span>`;
export function coinHtml(c: Coin, cls = "") { return `<button class="coin ${cls}" data-do="flip" aria-label="Turn the coin over"><span class="turn">${side(c.front, true, c.mine)}${side(c.back, false)}</span></button>`; }
export const coinSays = (c: Coin) => { const f = FRONTS[c.front], b = BACKS[c.back]; return `${f.name}, because ${f.says}. On the back, ${b.name.replace(/^The/, "the").replace(/^Arethusa/, "Arethusa")}, because ${b.says}.`; };
/** The box of coins on the title screen: every front and back you've struck, and the ones you haven't. */
export function box(): string {
  const all = purse(); if (!all.length) return "";
  const seen = new Set(all.flatMap((c) => [c.front, c.back])), total = Object.keys(FRONTS).length + Object.keys(BACKS).length;
  return `<div class="purse"><p>Your coins. ${seen.size} of ${total} designs struck.</p><div>${[...all].reverse().slice(0, 5).map((c) => `<span class="pc" tabindex="0" data-tip="text|Dionysius ${c.epithet.replace(/[|"<>&]/g, "")}. ${coinSays(c)}">${side(c.front, true, c.mine)}</span>`).join("")}</div></div>`;
}
