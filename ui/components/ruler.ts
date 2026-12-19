// Switches "twoBonds", "strain", "scars" (thread 52): yourself, at the top of the city column. What the city calls
// you, your two bonds in words, the strain you carry and where, and the scars and virtues ruling has given you.
import { prophecyIf, oracleSayingDef, PROPHECY, fearfulTrait, COURT, court, courtOn, tableOn, beliefsOn, guestsOn, freedmenOn, tableDef, sayingDef, guestDef, slotsFree, freedWord, lifeOn, bookOn, lifeReported, lifeParts, nextMeasure, measureDef, houseOn, household, stateWord, houseGuarded, tieHolds, HOUSE, capital, COLUMNS, B_MAX, adamantWord, goodwillWord, columnName, columnSays, scarDef, strainTotal, titleWords, rulerIf, bondsOn, strainOn, strainWarnAt } from "../../src/core/index.ts";
import type { GameState } from "../../src/core/index.ts";
import { esc } from "../lib/text.ts";
import { LIBRARY_PICTURES } from "./library-pictures.ts";

export function rulerBlock(g: GameState): string {
  return yourselfBlock(g) + cityBlock(g);
}
function yourselfBlock(g: GameState): string {
  const r = rulerIf(g);
  const kin = houseBlock(g) + courtBlock(g) + oracleBlock(g);
  if (!r) return kin ? `<div class="yourself"><h2>Yourself</h2>${kin}</div>` : "";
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
  if (kin) parts.push(kin);
  return `<div class="yourself"><h2>Yourself</h2>${parts.join("")}</div>`;
}

// Switch "prophecy": what the oracle told you, in a closed fold (the saying, never its meaning).
function oracleBlock(g: GameState): string {
  const p = prophecyIf(g);
  if (!p) return "";
  const d = oracleSayingDef(p.saying);
  const told = p.told ? `<p class="small muted">You told ${esc(capital(g.people[p.told]?.name ?? "a friend"))}.</p>` : `<p class="small muted">No one else knows. You may tell one friend (Court).</p>`;
  const src = d.kind === "history" ? `<p class="small muted">Diodorus tells of this saying given to Dionysius, who, he says, held back from beating Carthage for fear of it (${esc(d.source)}).</p>` : "";
  const B = PROPHECY.belief;
  const t = fearfulTrait(g);
  const how = `<p class="small">${esc(p.believed ? B.heldText : B.scornedText)}${p.believed && t ? ` ${esc(B.fearfulRuler.replace("{trait}", t))}` : ""}</p>`;
  return `<details class="oracle"><summary>What the oracle told you</summary><p><i>&ldquo;${esc(d.text)}&rdquo;</i></p>${how}${src}${told}</details>`;
}

// Switches "yourTable", "beliefs", "wiseGuests", "freedmen" (thread 63): your table, what you believe, your guest, the freed men.
function courtBlock(g: GameState): string {
  if (!courtOn(g)) return "";
  const c = court(g);
  const out: string[] = [];
  if (tableOn(g)) {
    const d = tableDef(c.table);
    const lav = c.table === "syracusan" || c.table === "hidden";
    const tip = `${d.source}.${lav ? "\nEach season in a row at this table it pleases you less (Xenophon, Hiero 1.25). Every four seasons it softens your rule by fear (Plutarch, Dion 7)." : ""}`;
    out.push(`<p class="small">Your table: <span class="tipped" data-tip="table" data-tip-text="${esc(tip)}" tabindex="0"><b>${esc(d.short)}</b></span>${d.cost ? ` (${d.cost} silver a season)` : ""}.${lav && c.lavishRun > COURT.table.lavishSeasonReliefUntil ? " <span class=\"warn\">It no longer pleases you.</span>" : ""}${c.flatterers.length ? ` Flatterers: ${esc(c.flatterers.map((i) => COURT.table.flatterers[i].name).join("; "))}.` : ""}</p>`);
  }
  if (beliefsOn(g)) {
    const held = c.sayings.map((h) => { const d = sayingDef(h.id); return `<li class="belief${h.settled ? "" : " settling"}"><img class="belief-coin" src="${esc(LIBRARY_PICTURES[`belief:${h.id}`] ?? "")}" alt="" width="34" height="34"><span class="tipped" data-tip="belief" data-tip-text="${esc(`"${d.quote}" (${d.source})`)}" tabindex="0"><b>${esc(d.name)}</b></span>: <span class="small">${esc(h.settled ? d.solution : `settling; ${d.problem}`)}.</span></li>`; }).join("");
    const offered = c.offered.map((o) => `<li class="small">A saying stays with you: <b>${esc(sayingDef(o.id).name)}</b> <span class="muted">(take it to heart under Court, ${o.until - g.season} ${o.until - g.season === 1 ? "season" : "seasons"} left)</span></li>`).join("");
    out.push(`<h3 class="label">What you believe <span class="small muted">(${slotsFree(g)} of ${COURT.beliefs.slots} free)</span></h3>${held || offered ? `<ul class="ladder">${held}${offered}</ul>` : `<p class="small muted">Nothing yet. Sayings come rarely: from a guest, or a line said at dinner.</p>`}`);
  }
  if (guestsOn(g) && c.guest) { const d = guestDef(c.guest.id); out.push(`<p class="small">At your court: <b>${esc(d.name)}</b>, ${esc(d.what)} (until ${esc(["autumn", "winter", "spring", "summer"][c.guest.until % 4])}).</p>`); }
  const w = freedWord(g);
  if (freedmenOn(g) && w) out.push(`<p class="small ${w === "betrayed" || w === "uneasy" ? "warn" : ""}">The freed men: <b>${esc(COURT.freedmen.words[w])}</b>.</p>`);
  return out.join("");
}

// Switch "householdPays": your kin, each with one word, the tie with Hermocrates' house, and whether your door is guarded.
function houseBlock(g: GameState): string {
  if (!houseOn(g)) return "";
  const rows = household(g).map((m) => {
    const w = stateWord(g, m.id);
    const bad = w === "hurt" || w === "gone" || w === "estranged";
    return `<li>${esc(capital(g.people[m.id].name))} <span class="small muted">(${esc(m.relation)})</span>: <span class="${bad ? "warn" : w === "safe" ? "" : "muted"}">${esc(w)}</span></li>`;
  }).join("");
  const tie = g.house?.tieBroken !== undefined ? "Hermocrates' house has broken with you." : tieHolds(g) ? `${HOUSE.tie.name}: every plot is 1 weaker.` : "";
  const door = houseGuarded(g) ? "Your guard is at your door." : "Your house is unguarded: if a plot strikes, your kin may pay.";
  return `<h3 class="label">Your house</h3><ul class="ladder">${rows}</ul><p class="small${houseGuarded(g) ? " muted" : " warn"}">${esc(door)}${tie ? ` ${esc(tie)}` : ""}</p>`;
}

// Switches "cityLife" and "tyrantsBook": how the city lives (as you are told it), and the measures that stand.
function cityBlock(g: GameState): string {
  if (!lifeOn(g) && !bookOn(g)) return "";
  const out: string[] = [];
  if (lifeOn(g)) {
    const rep = lifeReported(g);
    const tip = rep.true ? lifeParts(g).map((p) => `${p.value >= 0 ? "+" : "−"}${Math.abs(p.value)} ${p.label}`).join("\n") : "As your officials report it. Go among the people (a feast, a dinner, grain or a petition) to see for yourself.";
    out.push(`<p>How the city lives: <span class="tipped" data-tip="life" data-tip-text="${esc(tip)}" tabindex="0"><b>${esc(rep.word)}</b></span>${rep.true ? "" : ` <span class="small muted">(as your officials report it)</span>`}</p>`);
  }
  if (bookOn(g)) {
    const done = (g.slide?.signed ?? []).map((x) => `<li>${esc(measureDef(x.id).name)}</li>`).join("");
    const n = nextMeasure(g);
    out.push(`${done ? `<p class="small">Measures you have signed:</p><ul class="ladder small">${done}</ul>` : `<p class="small muted">You have signed no measures.</p>`}${n ? `<p class="small ${n.open ? "warn" : "muted"}">Next in the book: ${esc(n.def.name)}. ${n.open ? `Open now: ${esc(n.why)}.` : esc(capital(n.why)) + "."}</p>` : ""}`);
  }
  return `<div class="city-life"><h2>The city under you</h2>${out.join("")}</div>`;
}
