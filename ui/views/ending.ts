// The end of a reign, as a stele.
import { seasonName, reckoningOf, oracleVerdict } from "../../src/core/index.ts";
import type { GameState } from "../../src/core/index.ts";
import { esc, linkNames } from "../lib/text.ts";

export function ending(g: GameState) {
  const o = g.over!;
  const title = { killed: "You are dead", exiled: "Exile", deposed: "Deposed", fallen: "The city falls", survived: "You held Syracuse", fled: "Flight", abdicated: "You stepped down" }[o.reason] ?? "The end";
  const n = (k: string) => g.counters[k] ?? 0;
  return `<div class="ending ${esc(o.reason)}">
    <h2>${esc(title)}</h2>
    <p class="small muted">${esc(seasonName(o.season))}</p>
    <div class="meander" aria-hidden="true"></div>
    <p>${linkNames(o.text)}</p>
    <div class="counts"><span><b>${n("plots")}</b>plots against you</span><span><b>${n("rivals")}</b>enemies made</span><span><b>${n("politicalRivals")}</b>political rivals</span><span><b>${n("tyrantSeasons")}</b>seasons as tyrant</span></div>
    ${oracleHtml(g)}
    ${reckoningHtml(g)}
    <p><button class="primary" id="again">Play again</button> <button type="button" data-view="chronicle">Read the chronicle of your rule</button></p>
  </div>`;
}

// Switch "reckoning": two historians, then what became of your house and city.
function reckoningHtml(g: GameState): string {
  const r = reckoningOf(g);
  if (!r) return "";
  return `<div class="reckoning">
    <h3>Two historians</h3>
    <p class="small muted">A friend who served you, as Philistus served Dionysius:</p>${r.friend.map((t) => `<p>${esc(t)}</p>`).join("")}
    <p class="small muted">An enemy of tyrants, as Timaeus was:</p>${r.enemy.map((t) => `<p>${esc(t)}</p>`).join("")}
    <h3>What became of them</h3><ul class="ladder">${r.slides.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
  </div>`;
}

// Switch "prophecy": which reading of the oracle came true, if any.
function oracleHtml(g: GameState): string {
  const v = oracleVerdict(g);
  if (!v) return "";
  return `<div class="oracle-end"><h3>The oracle</h3><p class="small muted">It had said: <i>&ldquo;${esc(v.saying)}&rdquo;</i></p><p>${esc(v.line)}</p></div>`;
}
