// The battle screen: the field on top, the line under it, then what has happened and what you can do. It draws core/battle.ts and decides nothing.
import "./battle.css";
import { LINK_ART } from "../../ui/look/look.ts";
import { LINE_MAX, PUSH, ROUT, oddsText, stakes, type Battle, type Choice } from "../core/battle.ts";
import * as G from "../core/engine.ts";
import { TOWNS, YOU, dateOf } from "../core/data.ts";
import type { Scene, State } from "../core/types.ts";
import { sfx } from "../sound/sound.ts";
import { field } from "./field.ts";
import { esc } from "./tips.ts";
import { actUi } from "./acts.ts";

interface Kit { face: (id: string, cls?: string) => string; chips: (xs?: string[]) => string; paras: (x: string) => string; say: (x: string) => string; about: (id: string) => string; backs: Record<string, string> }
const at = (line: number) => 50 + (line / LINE_MAX) * 47, sgn = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");
const moves = (n: number) => (n > 0 ? `<span class="mv up">Line ${sgn(n)}</span>` : n < 0 ? `<span class="mv dn">Line ${sgn(n)}</span>` : `<span class="mv">Line stays</span>`);
const isLink = (t?: string): t is keyof typeof LINK_ART => !!t && t in LINK_ART;

function choice(b: Battle, c: Choice, i: number, k: Kit): string {
  const o = c.odds, end = b.moment!.stage === "end", dice = o ? `<span class="dice" aria-label="${oddsText(o)}">${Array.from({ length: 6 }, (_, n) => `<i class="${n < o.lo ? "on" : n < o.hi ? "maybe" : ""}"></i>`).join("")}<em>${oddsText(o)}${o.note ? `, ${esc(o.note)}` : ""}</em></span>` : "";
  const goal = (n?: number) => (n === undefined || end || c.home ? "" : moves(n)), body = c.blocked ? `<span class="no">${esc(c.blocked)}</span>` : o
    ? `${dice}${c.chips.length ? k.chips(c.chips) : ""}<span class="ifs"><span><u>If it works</u>${goal(c.winLine)}${k.chips(c.win)}</span><span><u>If not</u>${goal(c.loseLine)}${k.chips(c.lose)}</span></span>`
    : `<span class="row">${goal(c.line)}${k.chips(c.chips)}</span>`;
  return `<button class="opt bopt${c.tag ? " bond" : ""}" ${c.blocked ? "disabled" : ""} data-do="choose|${i}" ${end || c.blocked ? "" : `data-to="${b.line + (c.winLine ?? c.line ?? 0)}|${o ? b.line + (c.loseLine ?? 0) : ""}"`}>${isLink(c.tag) ? `<img src="${LINK_ART[c.tag]}" alt="">` : ""}<b>${k.say(c.label)}${c.cost ? `<small>${c.cost} silver</small>` : ""}</b>${c.hint ? `<small class="hint">${esc(c.hint)}</small>` : ""}${body}</button>`;
}
const worth = (b: Battle, k: Kit) => { const w = stakes(b); return w ? `<p class="worth"><span><u>Win</u>${k.chips(w.win)}</span>${w.rout ? `<span><u>Win by ${ROUT} or more</u>${k.chips(w.rout)}</span>` : ""}<span><u>Lose</u>${k.chips(w.lose)}</span></p>` : ""; };
const where = (b: Battle, foe: string) => (b.kind === "town" ? TOWNS[b.town!].name : foe);
/** Who stands where. The man the moment is about comes forward. */
function heads(s: State, b: Battle, k: Kit): string {
  const m = b.moment, now = m?.who, fig = (id: string, role: string, cls = "") => `<figure class="${cls}${now && now === id ? " now" : now ? " dim" : ""}">${k.face(id)}<figcaption><b>${id === YOU ? "You" : esc(G.short(id))}</b><small>${role}</small></figcaption></figure>`, dead = (id: string | null) => !!id && id !== YOU && s.men[id]?.status !== "table";
  const ours = [b.lead ? fig(b.lead, b.lead === YOU ? "in command" : "commands", dead(b.lead) ? "gone" : "") : "", b.second && b.second !== b.lead ? fig(b.second, "second", `two${dead(b.second) ? " gone" : ""}`) : ""].join("");
  const punic = b.kind !== "town" || s.towns[b.town!]?.holder === "carthage", foeId = actUi(s)?.foeFace?.(s) ?? ["himilcon", "magon"][s.cycle] ?? "hanno";
  return `<div class="ours">${ours}</div>${punic ? `<div class="theirs"><figure>${k.face(foeId)}<figcaption><b>${esc(G.foe(s))}</b><small>Carthage</small></figcaption></figure></div>` : ""}`;
}
export function battleView(s: State, sc: Scene, k: Kit): string {
  const b = sc.fight as Battle, m = b.moment, l = b.beats[b.beats.length - 1], place = where(b, G.foe(s)), over = b.won !== null, shown = b.line;
  const lead = b.lead && b.lead !== YOU && b.kind === "town" && !b.beats.length ? `<p class="note">${G.away(s, YOU) || s.hurt > s.t ? "" : "You rode out to see it done. "}${esc(G.short(b.lead))} gives the orders in the field, and sends to you for the large ones.</p>` : "";
  const roll = l?.roll ? `<span class="roll ${l.roll.ok ? "ok" : "bad"}" title="He needed ${l.roll.needed} or less"><i>${l.roll.got}</i>${l.roll.ok ? "It worked" : "It failed"}. Needed ${l.roll.needed} or less.</span>` : "";
  const push = l?.push ? `<p class="push">${l.push.why.map((w) => `${k.say(w.text)} <span class="mv ${w.n > 0 ? "up" : "dn"}">${sgn(w.n)}</span> `).join("")}The enemy pushed back. <span class="mv dn">Line ${sgn(l.push.n)}</span></p>` : "";
  const past = l ? `<div class="past">${roll}<p>${k.say(l.text)}</p>${push}${over && b.hitText && (m || b.kind === "siege") ? `<p><b>${k.say(b.hitText)}</b></p>` : ""}${k.chips(l.chips)}</div>` : "";
  const ruled = over ? (b.won ? "The day is yours" : "The day is lost") : shown >= 0 ? "You're winning" : shown >= -2 ? "You're losing" : "You're losing badly";
  const rail = `<div class="rail ${over ? (b.won ? "won" : "lost") : ""}"><span class="side l">Syracuse</span><div class="track"><i class="half"></i>${Array.from({ length: LINE_MAX * 2 + 1 }, (_, i) => `<i class="tick${i === LINE_MAX ? " mid" : ""}" style="left:${at(i - LINE_MAX)}%"></i>`).join("")}<i class="ghost w"></i><i class="ghost b"></i><i class="mark" style="left:${at(shown)}%"></i></div><span class="side r">${esc(place)}</span><p><b class="${l?.push ? "late" : ""}">${ruled}.</b> ${over ? "" : m?.stage === "open" ? `Finish at the middle or past it to win. Once it starts they push back by ${-PUSH}, and by less if the man in command is good and means it.` : "Finish at the middle or past it to win. This is the last order you'll have time for."}</p>${over ? "" : worth(b, k)}</div>`;
  const body = m ? `<div class="tale">${past}<h2>${k.say(m.title)}</h2>${k.paras(m.text)}${m.who && m.who !== YOU ? k.about(m.who) : ""}${lead}${m.source ? `<p class="src">${m.history ? "Real" : "Inspired by"}: ${esc(m.source)}</p>` : ""}</div><div class="opts bopts n${m.choices.length}">${m.choices.map((c, i) => choice(b, c, i, k)).join("")}</div>`
    : `<div class="tale">${past}</div><div class="bopts"><button class="go next" data-do="next">Go on</button></div>`;
  return `<div class="screen battle k-${b.kind}${over ? (b.won ? " iswon" : " islost") : ""}"><div class="field"><img class="back" src="${k.backs[b.back] ?? ""}" alt=""><canvas></canvas><i class="shade"></i><p class="kick">${dateOf(s.t)}. ${b.kind === "town" ? `Before ${esc(place)}` : b.kind === "camp" ? "The attack on the camp" : b.kind === "landing" ? "Off Catana" : "The siege of Syracuse"}</p>${heads(s, b, k)}</div>${rail}<div class="below">${body}</div></div>`;
}

let seen = "", kept = 0, beats = -1;
/** Called after the page has been drawn: starts the field, moves the mark and makes the noise. */
export function mountBattle(root: HTMLElement, s: State, sc: Scene) {
  const el = root.querySelector<HTMLElement>(".battle"), cv = el?.querySelector("canvas"); if (!el || !cv || el.dataset.on) return; el.dataset.on = "1";
  const b = sc.fight as Battle, id = `${s.seed}|${s.t}|${b.kind}|${b.town ?? ""}`, fresh = id !== seen, l = b.beats[b.beats.length - 1], mark = el.querySelector<HTMLElement>(".mark")!; if (fresh) { seen = id; kept = b.start; beats = b.beats.length; sfx("horns"); }
  let line = b.line; const moved = !fresh && b.beats.length !== beats; beats = b.beats.length;
  if (moved && l) { // first what you did, then what they did
    line = l.to; mark.style.transition = "none"; mark.style.left = `${at(l.from)}%`; void mark.offsetWidth; mark.style.transition = ""; mark.style.left = `${at(l.to)}%`;
    const ending = b.won !== null && b.moment?.stage === "end", quiet = b.done && b.kind !== "siege"; if (!quiet) sfx(b.kind === "landing" || b.front === "ships" ? "ram" : "clash");
    if (l.push) setTimeout(() => { line = b.line; mark.style.left = `${at(b.line)}%`; if (el.isConnected) { el.classList.add("hit"); sfx("clash"); } }, 1100); else line = b.line;
    if (ending || (b.done && b.kind === "siege")) setTimeout(() => el.isConnected && sfx(b.won ? "cheer" : "rout"), 700);
  }
  const punic = b.kind !== "town" || s.towns[b.town!]?.holder === "carthage", mode = b.kind === "landing" || b.front === "ships" ? "sea" : b.front === "walls" || b.back === "battle-town" ? "walls" : "land";
  field(cv, () => ({ mode, punic, line, won: b.won, dead: b.beats.length, assault: b.kind === "town" }), fresh ? b.start : kept, (x) => { kept = x; });
  // pointing at a choice shows where it would leave the line
  const show = (e: Event) => { const o = (e.target as HTMLElement).closest<HTMLElement>("[data-to]"), w = el.querySelector<HTMLElement>(".ghost.w")!, x = el.querySelector<HTMLElement>(".ghost.b")!; w.style.opacity = x.style.opacity = "0"; if (!o || e.type === "mouseleave") return; const [p, q] = o.dataset.to!.split("|"), cl = (n: number) => Math.max(-LINE_MAX, Math.min(LINE_MAX, n)); w.style.left = `${at(cl(+p))}%`; w.style.opacity = "1"; if (q !== "") { x.style.left = `${at(cl(+q))}%`; x.style.opacity = "1"; } };
  el.addEventListener("mouseover", show); el.addEventListener("focusin", show); el.addEventListener("mouseleave", show);
}
