// Switches "twoBonds", "strain", "scars" (thread 52): yourself, at the top of the city column. What the city calls
// you, your two bonds in words, the strain you carry and where, and the scars and virtues ruling has given you.
import { COLUMNS, B_MAX, adamantWord, goodwillWord, columnName, columnSays, scarDef, strainTotal, titleWords, rulerIf, bondsOn, strainOn, strainWarnAt } from "../../src/core/index.ts";
import type { GameState } from "../../src/core/index.ts";
import { esc } from "../lib/text.ts";

export function rulerBlock(g: GameState): string {
  const r = rulerIf(g);
  if (!r) return "";
  const parts: string[] = [];
  if (bondsOn(g)) {
    const bondTip = "Fear (Adamant) adds to your defense, up to 3, but hard rule breeds hatred: +1 to every plot from 5, +2 from 8. It never falls.\nGoodwill weakens plots (−1 from 6, −2 from 9) but fades each year you show no kindness. Goodwill with no fear behind it (fear 1 or less, goodwill 4 or more) breeds contempt: +1 to every plot.";
    parts.push(`<p><b>${esc(titleWords(r.title).replace(/^./, (c) => c.toUpperCase()))}.</b>${r.turned !== undefined ? ` <span class="small muted">You have renounced the harsh road.</span>` : ""}</p>
      <p class="small"><span class="tipped" data-tip="bonds" data-tip-text="${esc(bondTip)}" tabindex="0">Rule by fear: <b>${esc(adamantWord(r.adamant))}</b> (${r.adamant} of ${B_MAX}) · Goodwill: <b>${esc(goodwillWord(r.goodwill))}</b> (${r.goodwill} of ${B_MAX})</span></p>`);
  }
  if (strainOn(g)) {
    const total = strainTotal(g);
    const cols = COLUMNS.filter((c) => r.strain[c]).map((c) => `${columnName(c).toLowerCase()} ${r.strain[c]}`).join(", ");
    const warn = total >= strainWarnAt();
    parts.push(`<p class="small ${warn ? "warn" : ""}">Strain: <b>${total}</b>${cols ? ` (${esc(cols)})` : ""}. You carry it in your ${esc(columnName(r.carry).toLowerCase())}: ${esc(columnSays(r.carry))}.${warn ? " Something may give soon." : ""}</p>`);
  }
  const marks = [...r.scars, ...r.virtues].map((id) => {
    const d = scarDef(id);
    return `<li><b>${esc(d.name)}</b>${r.virtues.includes(id) ? " <span class=\"small muted\">(a virtue)</span>" : ""}: <span class="small">${esc(d.gain)}${d.cost ? `; but ${esc(d.cost)}` : ""}.</span></li>`;
  });
  if (marks.length) parts.push(`<ul class="ladder">${marks.join("")}</ul>`);
  return `<div class="yourself"><h2>Yourself</h2>${parts.join("")}</div>`;
}
