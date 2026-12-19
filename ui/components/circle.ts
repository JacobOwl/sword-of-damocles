// Switch "circle" (and the other city politics switches): the people closest to you as a ring, with the ties between
// them drawn as lines, one voice for the season, who has gone, the men who remember you, the houses and the debts.
// Council of 2026-12-18 (docs/council/2026-12-18-city-politics.md): Jacob skips people lists, so the court lives here,
// on the screen he reads, in one picture. It reads the state and changes nothing.
import { PLAYER, capital, circleOn, circleMembers, circleWord, opposedPairs, tiesWith, tieWord, strongTie, markedMen, nemesisShownOn, housesOn, openDebts, debtLine, seasonName } from "../../src/core/index.ts";
import type { GameState, Person } from "../../src/core/index.ts";
import { portrait } from "./portraits.ts";
import { esc, who } from "../lib/text.ts";

const SIZE = 7;
const short = (p: Person) => capital(p.name.split(",")[0].replace(/^the /, ""));
const WORD_CLASS: Record<string, string> = { Devoted: "good", Loyal: "good", Wary: "muted", Bitter: "warn" };

// Where seat i of seven sits on the ring, in percent of the box.
const at = (i: number) => {
  const a = (-90 + (360 / SIZE) * i) * (Math.PI / 180);
  return { x: 50 + 38 * Math.cos(a), y: 50 + 38 * Math.sin(a) };
};

function tieText(g: GameState, p: Person) {
  const ts = tiesWith(g, p.id);
  const parts = ts.map((t) => `${tieWord(t)} (${t.strength}): ${t.why}`);
  return parts.length ? parts.join(". ") : "No tie to you beyond what they think of you.";
}

// Lines between members: kin, a quarrel at your table, or two who want the same seat.
function links(g: GameState, ms: Person[]) {
  const out: { a: number; b: number; kind: "kin" | "opposed" | "friends" }[] = [];
  const opp = opposedPairs(g);
  for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) {
    const a = ms[i], b = ms[j];
    if (opp.some(([x, y]) => (x.id === a.id && y.id === b.id) || (x.id === b.id && y.id === a.id))) out.push({ a: i, b: j, kind: "opposed" });
    else if (a.kin.includes(b.id) || b.kin.includes(a.id)) out.push({ a: i, b: j, kind: "kin" });
    else if (g.dinners?.bonds.some((t) => (t.a === a.id && t.b === b.id) || (t.a === b.id && t.b === a.id))) out.push({ a: i, b: j, kind: "friends" });
  }
  return out;
}

function ring(g: GameState) {
  const ms = circleMembers(g);
  const lines = links(g, ms).map((l) => { const p = at(l.a), q = at(l.b); return `<line class="${l.kind}" x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}"/>`; }).join("");
  const spokes = ms.map((p, i) => { const q = at(i); return `<line class="spoke ${strongTie(g, p.id) ? "strong" : ""}" x1="50" y1="50" x2="${q.x}" y2="${q.y}"/>`; }).join("");
  const seats = Array.from({ length: SIZE }, (_, i) => {
    const q = at(i);
    const p = ms[i];
    if (!p) return `<div class="seat empty" style="left:${q.x}%;top:${q.y}%"><span class="hole" aria-hidden="true"></span><span class="nm muted">empty</span></div>`;
    const w = circleWord(g, p);
    return `<div class="seat" style="left:${q.x}%;top:${q.y}%"><span class="tipped" data-tip="person" tabindex="0" data-tip-text="${esc(tieText(g, p))}">${portrait(p.id, "m")}</span><span class="nm">${who(p.id, short(p))}</span><span class="wd small ${WORD_CLASS[w]}">${w}</span></div>`;
  }).join("");
  return `<div class="circle-ring" role="group" aria-label="Your circle: ${ms.length} of ${SIZE} seats filled">
    <svg viewBox="0 0 100 100" aria-hidden="true" preserveAspectRatio="none">${spokes}${lines}</svg>
    <div class="seat you" style="left:50%;top:50%">${portrait(PLAYER, "m")}<span class="nm">You</span></div>
    ${seats}
  </div>`;
}

export function circleBlock(g: GameState): string {
  if (!g.politics) return "";
  const parts: string[] = [];
  if (circleOn(g)) {
    const v = g.politics.voice;
    const gone = g.politics.circle.gone.slice(-3).map((x) => `${who(x.id)} (${esc(x.why)})`).join(", ");
    const key = `<p class="small muted circle-key"><span class="k kin"></span>kin <span class="k opposed"></span>will not share a table <span class="k friends"></span>friends. A thick spoke is a strong tie to you.</p>`;
    parts.push(`${ring(g)}${v ? `<p class="voice">${esc(v.text)}</p>` : ""}${gone ? `<p class="small muted">Gone from your circle: ${gone}.</p>` : ""}${key}`);
  }
  const debts = openDebts(g);
  if (debts.length) parts.push(`<p class="small"><b>Debts.</b> ${debts.map((d) => `${who(d.patron)}: ${esc(debtLine(g, d))} <span class="muted">Next reckoning ${esc(seasonName(d.next))}.</span>`).join(" ")}</p>`);
  if (housesOn(g)) {
    const hs = g.politics.houses.map((h) => `${esc(h.name)} (${h.strength}): ${h.head === PLAYER ? "<b>yours</b>" : h.head ? `follow ${who(h.head)}` : `<span class="warn">no one leads them</span>`}`).join("; ");
    parts.push(`<p class="small"><b>Houses.</b> ${hs}.</p>`);
  }
  if (nemesisShownOn(g)) {
    const ms = markedMen(g);
    parts.push(ms.length
      ? `<div class="marked"><h3>Men who remember you</h3><ul>${ms.map(({ p, m }) => `<li>${portrait(p.id, "s")} ${who(p.id)}${p.rival?.rank === 4 ? ` <b class="warn">Nemesis</b>` : ""}: ${esc(capital(m.deed))}, ${esc(seasonName(m.season))}. <span class="small muted">${p.status === "outside" ? "Abroad. " : ""}${m.climbed ? `His following has grown ${m.climbed === 1 ? "once" : `${m.climbed} times`} while you left him alone.` : ""}</span></li>`).join("")}</ul></div>`
      : `<p class="small muted">No man has survived you yet. The first who does will remember it.</p>`);
  }
  return parts.length ? `<div class="circle-block"><h2>Your circle</h2>${parts.join("")}</div>` : "";
}
