// The empire act: the screen. The same table and the same men as the first act, with a wider map behind them. It draws the state and calls ../core.ts; it decides nothing.
import "../../../ui/look/theme.css";
import "../../ui/style.css";
import "../../../ui/look/board.css";
import "../../../ui/look/stage.css";
import "../../../ui/look/panels.css";
import "../../../ui/look/faces.css";
import "../../../ui/look/towncoins.css";
import "./empire.css";
import wide from "../art/wide.webp";
import swordArt from "../../../ui/look/art/sword.webp";
import { LINK_ART, drawChain, linksReady, pen, type Bond } from "../../../ui/look/look.ts";
import { townCoin } from "../../../ui/look/towncoins.ts";
import { emblem } from "../../../ui/look/emblems.ts";
import { clothRules, faceStyle } from "../../../ui/look/faces.ts";
import { embers } from "../../../ui/look/fx.ts";
import { panelHead, seasonArt } from "../../../ui/look/seasons.ts";
import { icon } from "../../../ui/components/icons.ts";
import { battleView, mountBattle } from "../../ui/battle.ts";
import { chipTip, gloss, tips } from "../../ui/gloss.ts";
import { esc } from "../../ui/tips.ts";
import { ambience, sfx, soundOn, toggleSound } from "../../sound/sound.ts";
import * as G from "../../core/engine.ts";
import * as T_ from "../../core/ties.ts";
import { MEN, MOODS, TRAITS, WANTS, YOU, YOURS, dateOf as seasonOf } from "../../core/data.ts";
import type { Call, Decree, Scene, Skill, State, Step } from "../../core/types.ts";
import * as M from "../core.ts";
import * as C from "../crowns.ts";
import * as D from "../end.ts";
import type { EScene, Letter } from "../types.ts";
import { empireTip } from "./tips.ts";

const ART = (window as any).__ART as { faces: Record<string, string>; scenes: Record<string, string>; paint: Record<string, string>; battle: Record<string, string>; old: string[] };
const $ = (q: string, el: ParentNode = document) => el.querySelector<HTMLElement>(q)!;
const PLACES = M.PLACES, SK: Skill[] = ["war", "silver", "tongue", "secrets"];
/** The part of the wide map that shows: everything you can reach, with Syracuse above the table. */
const VIEW = { x: 105, y: 50, w: 1296, h: 800 };
const at = (x: number, y: number) => `left:${(((x - VIEW.x) / VIEW.w) * 100).toFixed(2)}%;top:${(((y - VIEW.y) / VIEW.h) * 100).toFixed(2)}%`;

type Sel = { k: "man" | "place" | "seat" | "job" | "chair" | "carth" | "tonight" | "works" | "war"; id: string; by?: string } | null;
interface Ui { peek?: boolean; sel: Sel; tab: "bind" | "pull" | "break"; way: string; heir: string; seen: number; moment: Step | null; queue: Step[]; other: boolean; log: boolean; sure: string; endTab: string; verdict: any }
const fresh = (): Ui => ({ sel: null, tab: "bind", way: "", heir: "", seen: 1e9, moment: null, queue: [], other: false, log: false, sure: "", endTab: "stood", verdict: null });
export interface Hooks { save?: (s: State) => void; leave: () => void }
let s: State = null as unknown as State, ui = fresh(), hooks: Hooks = { leave: () => {} }, wired = false, on = false;
let TIPS: { hide: () => void };

/** Draw this reign's second act over the page. The page needs #app, #scenes and #tip. Returns a function that puts it away. */
export function mountEmpire(state: State, h: Hooks): () => void {
  s = state; hooks = h; ui = fresh(); on = true; document.body.classList.add("empire"); $("#app").innerHTML = ""; for (const k in last) delete last[k]; wire(); draw();
  return () => { on = false; $("#scenes").style.top = ""; document.body.className = ""; delete document.body.dataset.peril; $("#app").innerHTML = ""; $("#scenes").innerHTML = ""; for (const k in last) delete last[k]; ambience(""); };
}

// ---------- small pieces ----------
const e = () => M.emp(s);
const nm = (id: string) => G.short(id), isYou = (id: string) => id === YOU, you = (id: string, a: string, b: string) => (isYou(id) ? a : b);
const T = (key: string) => `data-tip="${esc(key)}"`, says = (x: string) => `data-tip="${esc(`text|${x}`)}"`;
const paras = (x: string) => esc(x).split("\n\n").map((q) => `<p>${q}</p>`).join("");
const old = (x: string) => esc(x.replace(/Himilcon/g, G.foe(s)));
const face = (id: string, cls = "") => `<span class="face ${cls}${ART.old.includes(id) ? " mosaic" : ""}"${faceStyle(id)}><img src="${ART.faces[id] ?? ""}" alt="" draggable="false"></span>`;
const BAD = /^(Hates|Bitter|Nothing gained)|no family left|One bond gone|enemies|hate|less yours|colder|sooner|will hear|dies|dead|breach|lost|nobody in it|Only his heart|can't leave|Heart −|: heart −|snaps|may refuse|walks out bigger/i, UP_BAD = /^(Dread|The plot|Carthage's next army) \+|^Silver −|^Good name −|might \+/, UP_GOOD = /^(Dread|The plot|Carthage's next army) −|: might −/;
const chip = (x: string) => `<span ${chipTip(x) ? T(chipTip(x)) : ""} class="fx ${UP_GOOD.test(x) ? "good" : /might \+/.test(x) ? "mixed" : UP_BAD.test(x) || BAD.test(x) || /−/.test(x) ? "bad" : "good"}">${old(x)}</span>`;
const chips = (xs?: string[]) => (xs?.length ? `<span class="fxs">${xs.map(chip).join("")}</span>` : "");
const pips = (n: number, max = 5) => `<span class="pips" aria-label="${n} of ${max}">${Array.from({ length: Math.max(max, n) }, (_, i) => `<i${i < n ? ' class="on"' : ""}></i>`).join("")}</span>`;
const skills = (id: string) => `<div class="skills">${SK.map((k) => `<div ${T(`skill|${k}`)}><span>${G.SKILL_NAME[k]}</span>${pips(G.skillIn(s, id, k))}</div>`).join("")}</div>`;
const painted = (id: string) => !!ART.paint[id];
const pic = (id: string) => (painted(id) ? `<img class="paint" src="${(e()?.turn ?? 0) % 2 ? ART.paint[`${id}-2`] ?? ART.paint[id] : ART.paint[id]}" alt="">` : ART.scenes[id] ?? `<img class="paint" src="${ART.paint.dagger}" alt="">`);
const picBox = (id: string, inner = "") => `<div class="pic${painted(id) ? " painted" : ""}">${pic(id)}${inner}</div>`;
const cast = (ids: string[]) => (ids.length ? `<div class="cast n${ids.length}">${ids.map((id) => `<figure>${face(id)}<figcaption>${id === "damocles" ? "Damocles" : esc(nm(id))}</figcaption></figure>`).join("")}</div>` : "");
const close = `<button class="x" data-do="back" aria-label="Close">×</button>`;
const sum = (xs: { label: string; n: number }[], total = "") => `<ul class="sum">${xs.map((r) => `<li><span>${esc(r.label)}</span><b>${G.sgn(r.n)}</b></li>`).join("")}${total ? `<li class="tot"><span>${total}</span><b>${xs.reduce((a, r) => a + r.n, 0)}</b></li>` : ""}</ul>`;
const spotName = (sp: string) => { const [k, a] = sp.split(":"), n = PLACES[a]?.name; return k === "post" ? M.SEATS.find((x) => x.id === a)?.name ?? a : k === "gov" ? `Rules ${n}` : k === "job" ? (() => { const j = e().jobs.find((x) => x.uid === a); return j ? M.jobDef(j).title : ""; })() : k === "talk" ? `Talks to ${n}` : k === "found" ? `Founds ${n}` : a === "carthage" ? `Fights ${G.foe(s)}` : `Marches on ${n}`; };
const occupant = (sp: string) => (sp.startsWith("post:") ? G.occupant(s, sp) : Object.keys(s.plan).find((id) => s.plan[id] === sp) ?? null);
/** A scene can be put down for a moment, to look at the map and the men it's about. */
const canPeek = () => !e().over && !ui.log && !ui.verdict && !!(ui.moment || (ui.seen >= e().steps.length && (s.scenes[0] || e().scenes[0])));
const canPlan = () => !ui.peek && !e().over && !e().scenes.length && !s.scenes.length && !s.trial && !e().pending;
const money = () => s.silver - M.spent(s);
const kingFace = (id: string) => `<span class="king">${face(id, "token")}<svg viewBox="0 0 24 12" aria-hidden="true"><path d="M2 11 1 3l6 4 5-6 5 6 6-4-1 8z"/></svg></span>`;

/** The links under his name at the table. */
const chainHtml = (id: string) => { const ls = G.links(s, id).flatMap((l) => Array.from({ length: l.kind === "debt" || l.kind === "fear" ? l.n : 1 }, () => l.kind)); return `<span class="links${ls.length ? "" : " none"}" ${T(`chain|${id}`)}>${ls.length ? ls.map((k) => `<img src="${LINK_ART[k]}" alt="">`).join("") : "nothing"}</span>`; };

// ---------- chains: at the table, and across the sea ----------
let chainT = 0; const forged: Record<string, number> = {};
async function chains() {
  await linksReady; if (!on) return; const cv = document.querySelector<HTMLCanvasElement>("#chains"), me = document.querySelector("#men .you .who")?.getBoundingClientRect(); if (!cv || !me) return;
  const box = cv.getBoundingClientRect(); if (!box.width) return; const mx = me.left + me.width / 2 - box.left, my = me.top + (me.height - 52) * 0.8 - box.top + 16, t0 = performance.now(), turn = ++chainT;
  const spec = M.atHome(s).flatMap((id) => { const r = document.querySelector(`#men [data-man="${id}"]`)?.getBoundingClientRect(); if (!r) return []; const x = r.left + r.width / 2 - box.left, left = x < mx, n = G.chain(s, id), rd = G.reading(s, id), was = forged[id] ?? 0; forged[id] = n; const look = rd.tone === "bad" ? 0.95 : rd.tone === "poor" ? 0.72 : rd.tone === "mask" ? 0.45 : 0.1; return [{ d: Math.abs(x - mx), n, fresh: n > was, from: { x: mx + (left ? -52 : 52), y: my }, to: { x: x + (left ? 30 : -30), y: r.bottom - 68 - box.top }, strain: Math.max(0, look - n * 0.08) }]; }).sort((a, b) => b.d - a.d);
  const frame = (now: number) => { if (turn !== chainT || !on) return; const c = pen(cv), k = Math.min(1, (now - t0) / 700); let again = k < 1;
    for (const q of spec) { if (!q.n) { c.strokeStyle = "#e9d3a0"; c.lineWidth = 1; c.beginPath(); c.moveTo(q.from.x, q.from.y); c.quadraticCurveTo((q.from.x + q.to.x) / 2, Math.max(q.from.y, q.to.y) + 26, q.to.x, q.to.y); c.stroke(); continue; } drawChain(c, { from: q.from, to: q.to, sag: 8 + q.d * 0.05, kinds: [], strain: q.strain, size: 34, grown: q.fresh ? k : 1 }, now); if (q.strain > 0.6 && !matchMedia("(prefers-reduced-motion:reduce)").matches && now - t0 < 2600) again = true; }
    if (again) requestAnimationFrame(frame); };
  requestAnimationFrame(frame); sea();
}
/** One chain to each man you've sent away. The further he is, the less of it there is. With nothing on it but his heart, it's a hair. */
function sea() {
  const cv = document.querySelector<HTMLCanvasElement>("#seachains"); if (!cv) return; const c = pen(cv), r = cv.getBoundingClientRect(), k = r.width / VIEW.w, p = (x: number, y: number) => ({ x: (x - VIEW.x) * k, y: (y - VIEW.y) * k }), home = p(M.HOME.x, M.HOME.y), size = Math.max(11, 21 * k);
  for (const pl of Object.values(e().places)) { // a thread from each town to its mark
    const d = PLACES[pl.id], a = p(d.x, d.y), b = p(...d.tag); c.strokeStyle = "#f1dcae99"; c.lineWidth = 1.2; c.setLineDash([]); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.fillStyle = "#f6e3bb"; c.strokeStyle = "#1a0f08"; c.beginPath(); c.arc(a.x, a.y, 3.6, 0, 7); c.fill(); c.stroke(); }
  for (const id of G.table(s)) { const pl = M.placeOf(s, id); if (!pl) continue; const d = PLACES[pl], to = p(...d.tag), n = M.farChain(s, id, pl), len = Math.hypot(to.x - home.x, to.y - home.y), l = e().letters.find((x) => x.who === id), odd = l && ["sweet", "excuse", "greed", "luck"].includes(l.tone);
    if (n <= 0) { c.save(); c.strokeStyle = "#ffe2a8"; c.shadowColor = "#000"; c.shadowBlur = 4; c.lineWidth = 1.4; c.beginPath(); c.moveTo(home.x, home.y); c.quadraticCurveTo((home.x + to.x) / 2, (home.y + to.y) / 2 + len * 0.08, to.x, to.y); c.stroke(); c.restore(); } else drawChain(c, { from: home, to, size, sag: len * 0.07, kinds: G.links(s, id).flatMap((x) => Array.from({ length: Math.min(2, x.n) }, () => x.kind as Bond)), strain: odd ? 0.75 : n <= 1 ? 0.45 : 0 }); }
}
function hang() {
  const el = document.querySelector<HTMLElement>("#sword"), me = document.querySelector<HTMLElement>("#men .you .who"), main = document.querySelector("#map"); if (!el || !me || !main) return;
  const g = G.guardNow(s), q = G.plotGuess(s), near = s.plot ? Math.min(1, (q.lo + q.hi) / 2 / Math.max(1, g)) : 0, m = main.getBoundingClientRect(), r = me.getBoundingClientRect(), h = Math.min(160, m.height * 0.22), room = r.top + r.height * 0.1 - m.top - h; document.body.dataset.peril = near > 0.85 ? "3" : near > 0.55 ? "2" : s.plot ? "1" : "0";
  el.style.left = `${r.left + r.width / 2 - m.left}px`; el.style.setProperty("--h", `${h}px`); el.style.setProperty("--y", `${Math.max(0, room * (0.06 + 0.94 * near))}px`); el.className = near >= 1 ? "s3" : near > 0.75 ? "s2" : near > 0.4 ? "s1" : "";
}

// ---------- the board ----------
function top() {
  const E = e(), inc = M.income(s).reduce((a, x) => a + x.n, 0), force = M.carthForce(s), stat = (k: string, label: string, v: number, em: string, extra = "") => `<div class="stat ${k}" tabindex="0" ${T(k)}>${em}<b data-n="${k}">${v}</b><span>${label}</span>${extra}</div>`;
  const beads = Array.from({ length: M.LAST + 1 }, (_, i) => `<i style="background-image:url(${LINK_ART.plain})" class="${i < E.turn ? "past" : i === E.turn ? "now" : ""}${i >= 11 ? " siege" : ""}" ${says(i < E.turn ? `${M.bc(E, i)} BC. Gone.` : `${M.bc(E, i)} BC. You'd be ${34 + 2 * i}.${i >= M.LAST ? " Nobody has seen you live longer than this." : i >= 11 ? " An old man, and everybody will be thinking about who comes next." : ""}`)}></i>`).join("");
  return `<div class="when"><strong>${M.bc(E)} BC. You're ${M.age(E)}</strong><div class="beads">${beads}</div></div>
<div class="stats">${stat("silver", "Silver", money(), emblem("silver"), `<em class="${inc < 0 ? "bad" : ""}">${G.sgn(inc)}</em>`)}${stat("people", `People: ${G.PEOPLE(s.people).toLowerCase()}`, s.people, emblem("bread"))}${stat("dread", `Dread: ${G.DREAD(s.dread).toLowerCase()}`, s.dread, `<img class="emblem" src="${LINK_ART.fear}" alt="">`)}${stat("name", `Good name: ${E.name <= 2 ? "a tyrant" : E.name <= 4 ? "doubted" : E.name <= 6 ? "decent" : "admired"}`, E.name, emblem("tongue"))}${stat("ships", "Ships", s.ships, emblem("ships"))}${stat("army", "Army", s.army, emblem("army"))}</div>
<div class="right">${canPeek() ? `<button class="peek${ui.peek ? " on" : ""}" data-do="peek" ${says(ui.peek ? "Go back to what was waiting for you." : "Put this down, look at the map and your men, and come back to it. Nothing happens meanwhile.")}>${ui.peek ? "Go back" : "Look at the map"}</button>` : ""}<button class="foe${E.carth.here ? " here" : ""}" data-do="carth" ${T("carth")}>${face(G.foe(s).toLowerCase())}<span><b data-n="storm">${force}</b><small>${E.carth.here ? "is in Sicily" : `lands by ${M.bc(E, E.carth.next)}`}</small></span></button>
<button class="round" data-do="log" ${says("Your reign so far")} aria-label="Your reign so far">${icon("court")}</button><button class="round" data-do="sound" ${says(`Sound is ${soundOn() ? "on" : "off"}`)} aria-label="Sound">${icon(soundOn() ? "lyre" : "mute")}</button></div>`;
}
/** What the man you've picked could do in a town: rule it, talk to it, found it or march on it. */
function ways(id: string): string[] { const p = e().places[id], d = PLACES[id]; return p.holder === "you" ? [`gov:${id}`] : p.holder === "ally" ? (p.king ? [] : [`talk:${id}`]) : p.holder === "empty" ? [] : d.found ? [`found:${id}`] : [`war:${id}`, ...(d.talk && !p.king && p.holder === "free" ? [`talk:${id}`] : [])]; }
const picked = () => (ui.sel?.k === "man" && canPlan() ? ui.sel.id : null);
function bestWay(id: string): string { const w = ways(id), by = picked(); if (!by || w.length < 2) return w[0] ?? ""; const t = M.preview(s, by, w[1]); return t.ok && t.result === "sure" ? w[1] : w[0]; }
const odds = (sp: string) => { const by = picked(); if (!by || !sp) return { cls: "", html: "" }; const v = M.preview(s, by, sp); return v.ok ? { cls: ` can ${v.result}`, html: v.need !== undefined ? `<span class="odds ${v.result}">${v.total}/${v.need}</span>` : "" } : { cls: " cannot", html: "" }; };
const HOLD: Record<string, string> = { you: "Yours", ally: "Free, and a friend", free: "Free", carthage: "Carthage's", rebel: "A king of its own", empty: "Emptied" };
function pins() {
  const E = e(), out = [`<div class="town home" style="${at(M.HOME.x, M.HOME.y)}" ${says("Syracuse. Yours, and it has to be standing when you've gone.")}><i>${townCoin("syracuse", "you")}</i><span>Syracuse</span></div>`], rows = ui.sel?.k === "tonight" ? D.reckon(s, heir(), false) : null;
  for (const p of Object.values(E.places)) { const d = PLACES[p.id], gov = M.govOf(s, p.id), sp = bestWay(p.id), o = odds(sp), going = ways(p.id).map(occupant).find((x) => x) ?? null, l = E.letters.find((x) => x.place === p.id), r = rows?.find((x) => x.id === p.id), bare = p.holder === "you" && !gov;
    const mark = gov ? face(gov, "token") : p.king ? kingFace(p.king) : p.holder === "ally" && s.men[p.patron ?? ""]?.status === "table" ? `<i class="h-ally"></i>${face(p.patron!, "patron")}` : `<i class="h-${p.holder}"></i>`;
    out.push(`<button class="place h-${p.holder}${o.cls}${bare ? " bare" : ""}${(ui.sel?.k === "place" && ui.sel.id === p.id) || (gov && ui.sel?.id === gov) ? " picked" : ""}${r ? (r.holds ? " stands" : " falls") : ""}" style="${at(...d.tag)}" data-do="place|${p.id}" data-spot="${sp}" ${T(`place|${p.id}`)}>${mark}${going && going !== gov ? face(going, "token going") : ""}${l && l.sent < l.owed ? `<b class="short" ${says(`${l.sent} of ${l.owed} silver came`)}>${l.sent}/${l.owed}</b>` : ""}${E.ears.includes(p.id) ? `<b class="eared" ${says("You've put ears in his house. You'll hear with the next letters.")}>${emblem("spies")}</b>` : ""}<span class="nm">${d.name}</span>${bare ? '<em class="warn1">Nobody in it</em>' : ""}${o.html}</button>`); }
  const seen: [number, number][] = [...Object.values(PLACES).map((d) => d.tag), [M.HOME.x, M.HOME.y - 20]];
  for (const j of E.jobs) { const d = M.jobDef(j), sp = `job:${j.uid}`, who = occupant(sp), o = odds(sp), [x, y] = open(d.at, seen); seen.push([x, y]); out.push(`<button class="job${who ? " taken" : ""}${d.star ? " star" : ""}${o.cls}${ui.sel?.id === j.uid ? " picked" : ""}" style="${at(x, y)}" data-do="job|${j.uid}" data-spot="${sp}" ${says(`${d.title}. Needs ${G.SKILL_NAME[d.skill]} ${j.need}.${d.star ? " Whoever does it will be famous." : ""}`)}>${who ? face(who, "token") : `<i>${emblem(d.skill)}</i>`}<span>${esc(d.title)}</span>${o.html}</button>`); }
  if (E.carth.here) { const sp = "war:carthage", who = occupant(sp), o = odds(sp); out.push(`<button class="job camp${o.cls}${ui.sel?.k === "war" ? " picked" : ""}" style="${at(468, 556)}" data-do="war" data-spot="${sp}" ${T("carth")}>${face(G.foe(s).toLowerCase(), "token foe-token")}${who ? face(who, "token going") : ""}<span>${G.foe(s)}'s army, ${M.carthForce(s)}</span>${o.html}</button>`); }
  return out.join("");
}
/** Jobs from the edge of the world come in to where you can click them, and keep off the towns, the seats and the table. */
function open([x0, y0]: [number, number], taken: [number, number][]): [number, number] {
  const keep = (x: number, y: number): [number, number] => { x = Math.max(VIEW.x + 80, Math.min(VIEW.x + VIEW.w - 80, x)); y = Math.max(VIEW.y + 128, Math.min(700, y)); if (x < 470 && y > 560) y = 540; if (x > 1040 && y > 620) y = 620; return [x, y]; }, ok = ([x, y]: [number, number]) => !taken.some(([a, b]) => Math.abs(a - x) < 104 && Math.abs(b - y) < 78);
  let p = keep(x0, y0); const [cx, cy] = p; for (let n = 1; n < 240 && !ok(p); n++) { const r = 11 * Math.sqrt(n); p = keep(cx + Math.cos(n * 2.4) * r * 1.4, cy + Math.sin(n * 2.4) * r); } return p;
}
const seats = () => `<h3>Syracuse</h3><div class="seatrow">${M.SEATS.map((d) => { const sp = `post:${d.id}`, who = occupant(sp), o = odds(sp); return `<button class="seat${who ? " full" : ""}${o.cls}${ui.sel?.k === "seat" && ui.sel.id === d.id ? " picked" : ""}" data-do="seat|${d.id}" data-spot="${sp}" ${T(`seat|${d.id}`)}>${who ? face(who, "token") : `<i>${emblem(d.id)}</i>`}${who ? emblem(d.id, "own") : ""}<span>${d.name.replace(/^(The|Your) /, "").replace(/^./, (c) => c.toUpperCase())}</span></button>`; }).join("")}</div>`;
function man(id: string) {
  const m = s.men[id], r = G.reading(s, id), j = G.jobOf(s, id);
  return `<div class="man${ui.sel?.id === id ? " picked" : ""}${j ? "" : " idle"}${m.hurt > s.t ? " hurt" : ""}${s.plot?.known.includes(id) || (e().crown?.known && e().crown?.who === id) ? " caught" : ""}"><button class="who" data-do="man|${id}" data-man="${id}" ${T(`man|${id}`)}>${face(id, "free")}<b class="might" ${T("might")}>${m.might}</b><span class="plate lk-edge"><strong>${esc(nm(id))}</strong><small>${j ? esc(spotName(j)) : "No work"}</small></span></button><span class="mood ${r.tone}" ${T(`heart|${id}`)}>${r.label}</span>${chainHtml(id)}${tieMark(id)}</div>`;
}
function tieMark(id: string) { const p = ui.sel?.k === "man" ? ui.sel.id : ""; if (!p || p === id || isYou(p)) return ""; const x = T_.tied(s, p, id); if (x?.known) return `<em class="tie ${x.kind}">${x.kind === "marriage" ? "Kin by marriage" : x.a === id ? `${nm(p)} owes him` : `Owes ${nm(p)}`}</em>`; return G.isRival(s, p, id) ? '<em class="tie foe">Enemy</em>' : G.isFriend(s, p, id) ? '<em class="tie">Friend</em>' : ""; }
const range = (q: { lo: number; hi: number }) => (q.lo === q.hi ? `${q.lo}` : `${q.lo} to ${q.hi}`);
function tableRow() {
  const t = M.atHome(s), half = Math.floor((t.length + 1) / 2), j = s.plan[YOU] ?? G.jobOf(s, YOU), room = G.table(s).length < 7;
  const me = `<div class="man you${ui.sel?.id === YOU ? " picked" : ""}${s.hurt > s.t ? " hurt" : ""}"><button class="who" data-do="man|you" data-man="you" ${says("You. You can take a seat or go yourself, but your guard drops by 3 while you're away.")}>${face(YOU, "free")}<span class="plate lk-edge"><strong>You</strong><small>${j ? esc(spotName(j)) : s.hurt > s.t ? "In bed, wounded" : "In the citadel"}</small></span></button><span class="versus"><span ${T("plot")}>Plot <b>${s.plot ? range(G.plotGuess(s)).replace(" to ", "–") : "?"}</b></span><span ${T("guard")}>Guard <b>${G.guardNow(s)}</b></span></span></div>`;
  return `${t.slice(0, half).map(man).join("")}${me}${t.slice(half).map(man).join("")}${room ? `<div class="man chair${ui.sel?.k === "chair" ? " picked" : ""}"><button class="who" data-do="chair" ${says("An empty chair. Raise a new man, for silver and one of your two orders.")}><i>+</i><span class="plate lk-edge"><strong>Empty chair</strong><small>Raise a man</small></span></button></div>` : ""}`;
}

// ---------- the side panel ----------
function panel(): string {
  const x = ui.sel; if (!x) return years();
  if (x.k === "man") return isYou(x.id) ? youPanel() : s.men[x.id]?.status === "table" ? manPanel(x.id) : years();
  if (x.k === "place") return placePanel(x.id); if (x.k === "seat") return spotPanel(`post:${x.id}`); if (x.k === "job") return spotPanel(`job:${x.id}`); if (x.k === "war") return spotPanel("war:carthage");
  return x.k === "chair" ? chairPanel() : x.k === "carth" ? carthPanel() : x.k === "works" ? worksPanel() : tonightPanel();
}
const heir = () => (ui.heir && D.heirs(s).some((h) => h.id === ui.heir) ? ui.heir : D.bestHeir(s).id);
function letter(l: Letter) {
  const r = M.PLACES[l.place];
  return `<li class="let ${l.sent < l.owed ? "thin" : ""}"><button data-do="man|${l.who}">${face(l.who)}<span><b>${esc(nm(l.who))}, ${esc(r.name)}</b> <small class="${l.sent < l.owed ? "bad" : ""}">${l.sent < l.owed ? `${l.sent} of ${l.owed}` : l.sent} silver</small><q>${esc(l.text)}</q>${l.sure ? `<em>${esc(l.sure)}</em>` : ""}</span></button></li>`;
}
function years() {
  const E = e(), first = E.turn === 0, st = D.stands(D.reckon(s, heir(), false)), bare = M.held(s).filter((p) => !M.govOf(s, p.id)), carth = E.carth.here || E.carth.next - E.turn <= 2, best = [YOU, ...G.table(s)].map((id) => ({ id, v: M.preview(s, id, "war:carthage") })).filter((x) => x.v.ok).sort((a, b) => b.v.total! - a.v.total!)[0];
  const jobs = E.jobs.map((j) => { const d = M.jobDef(j), w = occupant(`job:${j.uid}`), lose = M.fxText(s, d.skip, j.q ? { Q: j.q } : {}).join(", "); return `<li><button data-do="job|${j.uid}">${w ? face(w) : `<i class="ic">${emblem(d.skill)}</i>`}<span><b>${esc(d.title)}</b><br>${w ? `${nm(w)} ${you(w, "are", "is")} going.` : `Needs ${G.SKILL_NAME[d.skill]} ${j.need}. ${lose ? `If nobody goes: ${esc(lose.replace(/^(Silver|People|Dread|Good|Ships|Army|One|Your)/, (c) => c.toLowerCase()))}.` : "Nothing happens if nobody goes."}`}</span></button></li>`; }).join("");
  return `<header><h2>${M.bc(E)} BC</h2>${first ? '<p class="hint">Two years go by each time. Put a man in every town you hold, take or talk round another, and give your two orders. Then let the years pass.</p>' : ""}</header>
<section class="goal"><button data-do="tonight" class="aimrow" ${says("When you die the fear goes with you, and so do the debts, and the hostages go home. Look at what would be left.")}><span><b>If you died tonight</b><br>${st.city ? "Syracuse would stand" : "<em>Syracuse would fall</em>"}, and ${st.far} other ${st.far === 1 ? "town" : "towns"}. You want ${D.NEED}.</span><i>${Array.from({ length: Math.max(D.NEED, st.far) }, (_, i) => `<u class="${i < st.far ? "on" : ""}"></u>`).join("")}</i></button></section>
${s.plot ? plotBox() : ""}${busy()}
${carth ? `<section class="arms"><h3>${E.carth.here ? `${G.foe(s)} is in Sicily` : `${G.foe(s)} lands ${E.carth.next - E.turn <= 1 ? "next" : `in ${M.bc(E, E.carth.next)}`}`}</h3><p>${E.carth.here ? `He has <b>${M.carthForce(s)}</b>. ` : `He'll have about <b>${M.carthForce(s)}</b>. `}${best ? `The best you could send against him is ${isYou(best.id) ? "yourself" : nm(best.id)} with <b>${best.v.total}</b>.` : ""}</p>${best && best.v.total! < M.carthForce(s) && !E.carth.here ? `<p class="warn">It isn't enough. Soldiers cost silver${M.friends(s) >= 3 && M.held(s).length < 3 ? ", and towns that you've let go free don't pay you any" : ""}.</p>` : ""}${E.carth.here ? `<button class="go quiet" data-do="war">Choose who fights him</button>` : ""}</section>` : ""}
${bare.length ? `<section class="todo"><h3>Nobody in it</h3><ul class="list">${bare.map((p) => `<li><button data-do="place|${p.id}"><i class="ic bad">${icon("city")}</i><span><b>${PLACES[p.id].name}</b><br>Send a man, or it's lost when the years pass.</span></button></li>`).join("")}</ul></section>` : ""}
${E.letters.length ? `<section class="letters"><h3>Letters</h3><ul>${E.letters.map(letter).join("")}</ul></section>` : ""}
${jobs ? `<section class="todo"><h3>While you can</h3><ul class="list">${jobs}</ul></section>` : ""}
<section class="offers"><h3>If you want it</h3>
${offer("Soldiers", "Two more companies.", `${M.hireCost(s, "army")} silver`, "hire|army", E.hires < 2 && money() >= M.hireCost(s, "army") && s.army < 20, "Army +2")}${offer("Warships", "From the sheds in the Little Harbour.", `${M.hireCost(s, "ships")} silver`, "hire|ships", E.hires < 2 && money() >= M.hireCost(s, "ships") && s.ships < 20, "Ships +2")}
${E.building ? `<div class="offer"><span><b>${esc(M.WORKS.find((w) => w.id === E.building)!.name)}</b><br>They're working on it.</span></div>` : offer("Build something", "Dionysius built docks, gymnasia and temples when he had the money.", "See the plans", "works", true, E.works.length ? `${E.works.length} built` : "")}
${offer("Trouble in Carthage", "Three men want to lead her. You can pay one of them, or have a story told about him.", "Look", "carth", true)}${G.feastReady(s) && !s.plot ? offer("Hang a sword over his head", "The feast of the sword. Once in a reign, seat a man in your place, under a blade on a horsehair.", "Hold the feast", "feast", true) : ""}</section>`;
}
const offer = (name: string, tip: string, label: string, does: string, ok: boolean, gives = "") => `<div class="offer"><span ${says(tip)}><b>${esc(name)}</b>${gives ? `<br>${esc(gives)}` : ""}</span><button class="go quiet" data-do="${does}" ${ok ? "" : "disabled"}>${esc(label)}</button></div>`;
function busy() {
  const E = e(), c = C.crownOf(s); if (!c || (!c.traces.length && !c.known)) return ""; const men = C.suspects(s), lst = c.traces[c.traces.length - 1], more = c.traces.slice(0, -1);
  return `<section class="plans"><h3 ${says("One of your men is getting ready to be a king. When he's married enough houses into his, or hired enough spears, he'll do it, and the men he's won will go with him. Put ears in his house, or have it out with him.")}>${c.known ? `${esc(nm(c.who))} means to be a king` : "Somebody means to be a king"}</h3>${c.ear ? "<p>He tells you what he hears, and goes on with it.</p>" : lst ? `<p class="trace">${esc(lst.text)}</p>` : ""}${more.length ? `<p class="hint"><span tabindex="0" ${says(more.map((x) => `${M.bc(E, x.t)} BC: ${x.text}`).join(" "))}>${more.length === 1 ? "One earlier sign" : `${more.length} earlier signs`}</span></p>` : ""}<div class="could"><span>${c.known ? "It's him." : men.length === 1 ? "It could only be" : "It could be"}</span>${men.map((id) => `<button data-do="man|${id}" class="${c.known ? "known" : ""}" ${says(c.known ? `It's ${nm(id)}. You know that for certain.` : `Nothing clears ${nm(id)}.`)}>${face(id)}</button>`).join("")}</div></section>`;
}
function plotBox() {
  const p = s.plot!, g = G.guardNow(s), q = G.plotGuess(s), bad = q.hi >= g, high = Math.max(q.hi, g, 1), dr = s.posts.door, old_ = s.t - p.born;
  const row = M.atHome(s).map((id) => ({ id, n: p.clues.filter((c) => G.seems(s, id, c)).length, q: p.clues.filter((c) => G.seems(s, id, c) === null).length, k: p.known.includes(id) })).sort((a, b) => +b.k - +a.k || b.n + b.q / 2 - a.n - a.q / 2);
  const door = dr && !isYou(dr) && !G.away(s, dr) && (p.known.includes(dr) || p.clues.every((c) => G.seems(s, dr, c) !== false)) ? `<p class="warn">${nm(dr)} is on your door. If he's one of them you have ${g - G.doorMight(s, dr)} on guard, not ${g}.</p>` : "";
  return `<section class="plot${bad ? " bad" : ""}"><h3>There's a plot at home</h3><div class="weigh"><span style="--w:${(q.hi / high) * 100}%;--lo:${(q.lo / q.hi) * 100}%" class="pl" ${T("plot")}><b>${range(q)}</b> strong</span><span style="--w:${Math.min(100, (g / high) * 100)}%" class="gd" ${T("guard")}><b>${g}</b> on guard</span></div>${door}<p class="${old_ >= 1 && bad ? "warn" : "hint"}">${old_ < 1 ? "They won't be ready for another two years." : bad ? "If nothing changes, they may come before the next letters." : "If they come now, your guard should hold."}</p>
${p.clues.length ? `<p class="clueline">${p.clues.slice(-4).map((c, i) => `<span>${esc((i ? c.text.replace(/^One of them /, "one ") : c.text).replace("this season", "these two years")).replace(/\.$/, "")}</span>`).join("; ")}.</p>` : ""}<div class="suspects">${row.map((x) => `<button data-do="man|${x.id}" class="${x.k ? "known" : x.n === p.clues.length ? "all" : x.n + x.q === p.clues.length ? "may" : ""}" ${says(x.k ? `${nm(x.id)} is in it. You know that for certain.` : `${x.n} of ${p.clues.length} clues fit ${nm(x.id)}.`)}>${face(x.id)}<b>${x.k ? "In it" : `${x.n}/${p.clues.length}${x.q ? "?" : ""}`}</b></button>`).join("")}</div>${p.clues.length ? `<p class="hint">Under each man is how many of the ${p.clues.length} ${p.clues.length === 1 ? "clue fits" : "clues fit"} him. A man they all fit is the one to look at.</p>` : ""}${M.atHome(s).length < G.table(s).length ? `<p class="hint">Men who are out of the city can't come for you at night.${G.table(s).some((x) => { const q = M.placeOf(s, x); return q && e().places[q].since === e().turn && !p.known.includes(x); }) ? " Your spies counted before the last ones left." : ""}</p>` : ""}</section>`;
}
function order(kind: Decree["kind"], who: string, label: string, sub: string) {
  const i = M.orderInfo(s, { kind, who }), key = `${kind}|${who}`, grave = ["kill", "example"].includes(kind);
  return `<button class="order${grave ? " grave" : ""}" ${i.ok ? "" : "disabled"} data-do="${grave && ui.sure !== key ? `sure|${key}` : `order|${key}`}"><b>${grave && ui.sure === key ? "Say it again, and it's done" : label}${i.cost ? `<small>${i.cost} silver</small>` : ""}</b><span>${i.ok ? sub : esc(i.why)}</span>${i.ok ? chips(i.gives) : ""}</button>`;
}
function callBtn(id: string, c: Call, label: string, gives?: string) { const i = M.callInfo(s, id, c); return `<button class="order" ${i.ok ? "" : "disabled"} data-do="call|${id}|${c}"><b>${label}<small>1 debt</small></b><span>${esc(i.ok ? gives ?? i.gives : i.why)}</span></button>`; }
function manPanel(id: string): string {
  const m = s.men[id], d = MEN[id], far = M.placeOf(s, id), E = e(), r = M.reading(s, id), ls = G.links(s, id), j = G.jobOf(s, id), plan = canPlan(), l = E.letters.find((x) => x.who === id), p = far ? E.places[far] : null, justSent = !!p && p.since === E.turn, acc = C.accuseInfo(s, id), mem = m.log.filter((x) => x.love).slice(-4).reverse();
  const known = (E.crown?.known && E.crown.who === id) || s.plot?.known.includes(id);
  const away = far ? `<section class="far"><h3>${PLACES[far].name}${justSent ? "" : `, since ${M.bc(E, p!.since)} BC`}</h3>${l ? `<blockquote>${esc(l.text)}</blockquote><p class="${l.sent < l.owed ? "warn" : "hint"}">He sent ${l.sent} of the ${l.owed} silver he owes.</p>${l.sure ? `<p class="note">${esc(l.sure)}</p>` : ""}` : ""}
<div class="held1"><h4>What holds him there, besides his heart</h4>${sum(M.farParts(s, id, far), "In all")}<p class="hint">${(() => { const n = M.farChain(s, id, far), w = String(s.flags[`left_${id}`] ?? "").toLowerCase(); return `${n >= 2 ? "The chain reaches him." : n >= 1 ? "It barely reaches him." : "It doesn't reach him. Only his heart keeps him there."}${w ? ` He was ${w === "hates you" ? "full of hate for you" : w} when he left.` : ""}`; })()}</p></div>
${plan ? `<p class="acts1">${justSent ? `<button class="mini" data-do="free|${id}">Don't send him</button>` : `<button class="mini" data-do="recall|${id}" ${says("He'll be back at your table, and you'll see his face. If he's stopped being yours, he won't come, and you'll have a king.")}>Call him home</button>`} <button class="mini${E.ears.includes(far) ? " on" : ""}" ${M.earsMax(s) && (E.ears.includes(far) || E.ears.length < M.earsMax(s)) ? "" : "disabled"} data-do="ear|${far}" ${says(M.earsMax(s) ? `You can listen in ${M.earsMax(s)} ${M.earsMax(s) === 1 ? "house" : "houses"} at a time. With the next letters you'll know what he feels and what he's doing.` : "You need a man at the ears in Syracuse first.")}>${E.ears.includes(far) ? "Listening" : "Put ears in his house"}</button> <button class="mini" data-do="town|${far}">Send somebody else</button></p>` : ""}</section>` : "";
  const tabs = { bind: () => order("honour", id, "Do him a favour", far ? "A crown, carried over by a man he likes." : "A crown, a front seat at the theatre, his cousin's debts paid.") + order("bind", id, "Marry him into your house", `You have ${s.flags.brides} left to marry.`) + order("oath", id, "Ask for the great oath", "Down the dark stair to the goddesses, torch in hand.") + order("hostage", id, "Bring his son to court", "For the boy's education."),
    pull: () => callBtn(id, "truth", "\"Tell me the truth\"") + callBtn(id, "walk", far ? "\"Remember what you owe me\"" : "\"Whatever it is, leave it tonight\"", far ? "If he's drifting away, he comes back to you. If he's done nothing, he'll be hurt." : undefined) + (C.crownOf(s) ? `<button class="order" ${acc.ok ? "" : "disabled"} data-do="accuse|${id}"><b>"You want to be a king"<small>an order</small></b><span>${esc(acc.ok ? acc.gives : acc.why)}</span></button>` : ""),
    break: () => order("try", id, "Put him on trial", "His peers will vote. It's all quite legal.") + (ui.other ? `<div class="order pick"><b>Against whom?</b><div class="faces">${M.atHome(s).filter((x) => x !== id && !G.isRival(s, x, id)).map((x) => `<button data-do="odds|${id}|${x}">${face(x)}<span>${nm(x)}</span></button>`).join("")}</div></div>` : `<button class="order" ${M.orderInfo(s, { kind: "odds", who: id }).ok ? "" : "disabled"} data-do="other"><b>Set him against a friend</b><span>Two enemies can't share a plot. A man will also tell you what his enemy is doing, if they're neighbours.</span></button>`) + order("strip", id, "Cut him down", "His titles, read out one at a time and taken back.") + order("kill", id, "The knife", "Quick, and everyone will know.") + order("example", id, "Make the example", "Once in a reign. Not the man. The house.") };
  return `${close}<header class="mh${known ? " caught" : ""}">${face(id, "big free")}<div><h2>${esc(d.name)}</h2><p>${esc(d.who)}. <i ${T(`source|${d.kind}|${d.source ?? ""}`)}>${d.kind === "history" ? "Real" : "Invented"}</i></p><p class="line">${esc(d.line)}</p>${m.titles.length || m.scars.length ? `<p class="titles">${[...m.titles, ...m.scars].map((x) => esc(x.replace(/^./, (c) => c.toUpperCase()))).join(". ")}.</p>` : ""}</div></header>
<div class="facts"><div ${T(`heart|${id}`)}><span>His heart</span><b class="mood ${r.tone}">${r.label}</b></div><div ${T("might")}><span>Might</span><b>${m.might}</b></div><div ${T(m.wantKnown ? `want|${m.want}` : "wantq")}><span>Wants</span><b>${m.wantKnown ? WANTS[m.want].name : "Unknown"}</b></div></div>
<p class="traits">${id === s.flags.second ? `<span ${says("Everybody knows that he comes after you. It holds him, and it settles the others now that you're getting old.")}>Your second man</span>` : ""}${m.mood ? `<span class="broke" ${T(`mood|${m.mood}`)}>${MOODS[m.mood].name}</span>` : ""}${m.traits.map((t) => `<span ${T(`trait|${t}`)}>${TRAITS[t].name}</span>`).join("")}</p>${skills(id)}
${away}${plan ? `<div class="acts">${far ? "" : `<p class="job">${j ? `Now: <b>${esc(spotName(j))}</b>` : "He has nothing to do, and he's noticed."}${j ? ` <button class="mini" data-do="free|${id}">${G.postOf(s, id) ? "Take the seat away" : "Call him back"}</button>` : ""}</p><p class="hint">Pick a town, a seat or a job to send him there.</p>`}
<div class="tabs" role="tablist">${(["bind", "pull", "break"] as const).map((t) => `<button role="tab" aria-selected="${ui.tab === t}" data-do="tab|${t}">${{ bind: "Bind him", pull: `Pull${m.owes ? ` (${m.owes})` : ""}`, break: "Break him" }[t]}</button>`).join("")}</div><p class="hint">${ui.tab === "pull" ? "Debts don't use up an order." : E.orders ? `You have ${E.orders === 2 ? "two orders" : "one order"} left.` : "You've given both your orders."}</p><div class="orders">${tabs[ui.tab]()}</div></div>` : ""}
${ties(id)}<section class="held"><h3>His chain</h3>${ls.length ? `<ul>${ls.map((x) => `<li ${T(`link|${x.kind}`)}><img src="${LINK_ART[x.kind]}" alt="">${esc(x.name)}<b>${x.n}</b></li>`).join("")}</ul>` : "<p>Nothing but his own heart.</p>"}</section>
${mem.length ? `<section class="mem"><h3>He remembers</h3><ul>${mem.map((x) => `<li class="${x.love > 0 ? "up" : "down"}">${esc(x.why.replace(/^./, (c) => c.toUpperCase()))}<small>${M.dateOf(s, x.t)}</small></li>`).join("")}</ul></section>` : ""}`;
}
function ties(id: string) {
  const rows: string[] = []; for (const x of T_.tiesOf(s, id)) { const o = x.a === id ? x.b : x.a; if (x.known && s.men[o]?.status === "table") rows.push(`<li>${face(o)}<span>${x.kind === "marriage" ? `His house is married to <b>${nm(o)}</b>'s` : x.a === id ? `<b>${nm(o)}</b> owes him money` : `He owes <b>${nm(o)}</b> money`}.</span></li>`); }
  for (const o of G.table(s)) if (o !== id) { if (G.isRival(s, id, o)) rows.push(`<li>${face(o)}<span>He and <b>${nm(o)}</b> are enemies.</span></li>`); else if (G.isFriend(s, id, o)) rows.push(`<li>${face(o)}<span>He and <b>${nm(o)}</b> are friends.</span></li>`); }
  return rows.length ? `<section class="ties"><h3 ${says("A man will tell you the truth about an enemy who rules the town next to his. A kinsman or a friend next door goes when he goes.")}>Ties to the others</h3><ul>${rows.join("")}</ul></section>` : "";
}
function youPanel() {
  const j = G.jobOf(s, YOU), dr = D.door(s), late = M.age(e()) >= 46;
  return `${close}<header class="mh">${face(YOU, "big free")}<div><h2>Dionysius</h2><p>${M.age(e())} years old</p><p class="line">A clerk, once.</p></div></header><p class="traits">${s.traits.map((t) => `<span ${T(`yours|${t}`)}>${YOURS[t].name}</span>`).join("")}</p>${skills(YOU)}
<section><h3>Your guard tonight: ${G.guardNow(s)}</h3>${sum(G.guardParts(s))}</section><p class="note">${j ? `Now: <b>${esc(spotName(j))}</b>.` : "You're staying in the citadel."} You can take a seat, lead an army or go on an errand. Leave the city and your guard drops by 3. You can't rule another town.${j ? ` <button class="mini" data-do="free|you">Stay home</button>` : ""}</p>
<section class="door"><h3>Getting up</h3><p>Damocles asked if he could leave, and you let him. ${late ? "You could try it yourself." : "You're too young to think about it."}</p><ul class="ticks">${dr.map((x) => `<li class="${x.ok ? "ok" : ""}">${esc(x.label)}</li>`).join("")}</ul>${dr.every((x) => x.ok) ? `<button class="go" data-do="${ui.sure === "up" ? "getup" : "sure|up"}">${ui.sure === "up" ? "Take off the ring" : "Get up from under it"}</button>` : ""}</section>`;
}
function chairPanel() { return `${close}${panelHead("chair")}<header><h2>An empty chair</h2><p class="lede">You make him, so he owes you. He costs an order, and one more dinner.</p></header><div class="orders">${G.candidates(s).filter(Boolean).map((id) => { const i = M.orderInfo(s, { kind: "raise", who: id }), d = MEN[id]; return `<button class="order cand" ${i.ok ? "" : "disabled"} data-do="order|raise|${id}">${face(id, "free")}<b>${esc(d.name)}${i.cost ? `<small>${i.cost} silver</small>` : ""}</b><span>${i.ok ? `${esc(d.who)}. ${esc(d.line)}` : esc(i.why)}</span><span class="sk">${SK.map((k) => `<i>${G.SKILL_NAME[k]}${pips(d.skills[k])}</i>`).join("")}</span></button>`; }).join("") || '<p class="hint">Nobody has come forward.</p>'}</div>`; }
function carthPanel() {
  const E = e(), l = M.leader(E);
  return `${close}${panelHead("camp")}<header><h2>Carthage</h2><p class="lede">${E.carth.here ? `${G.foe(s)} has landed.` : `She'll send another army by ${M.bc(E, E.carth.next)} BC.`} Three men want to say when, and how large.</p></header><section>${sum(M.carthParts(s), "Her army")}</section>
<section class="rivals"><h3>Who leads her</h3>${M.RIVALS.map((r) => { const w = E.carth.weights[r.id], pay = M.carthInfo(s, r.id, "pay"), acc = M.carthInfo(s, r.id, "accuse"); return `<div class="riv${r.id === l.id ? " led" : ""}${w <= 0 ? " out" : ""}">${ART.faces[r.id] ? face(r.id) : `<i class="ic">${icon("carthage")}</i>`}<div><b>${r.name}${r.id === l.id ? ". He leads" : w <= 0 ? ". Finished" : ""}</b>${pips(w, 4)}<p>${esc(r.line)}</p><p class="hint">${esc(r.does)}</p>${w > 0 ? `<button class="mini" ${pay.ok ? "" : "disabled"} data-do="meddle|${r.id}|pay" ${says(pay.ok ? "Pay his debts through a man in Panormus. He rises. It costs one order." : pay.why)}>Pay him, 3 silver</button> <button class="mini" ${acc.ok ? "" : "disabled"} data-do="meddle|${r.id}|accuse" ${says(acc.ok ? "Start a story about public money. He falls back. It costs one order." : acc.why)}>Tell a story, 2 silver</button>` : ""}</div></div>`; }).join("")}</section>`;
}
function worksPanel() {
  const E = e(); return `${close}${panelHead("treasury")}<header><h2>Things that last</h2><p class="lede">One at a time. It's finished when the two years are up.</p></header><div class="orders">${M.WORKS.map((w) => { const done = E.works.includes(w.id), now = E.building === w.id, ok = !done && !E.building && money() >= w.cost; return `<button class="order${done ? " done" : ""}" ${ok ? "" : "disabled"} data-do="build|${w.id}"><b>${esc(w.name)}<small>${done ? "Built" : now ? "Being built" : `${w.cost} silver`}</small></b><span>${esc(w.does)}.</span><span class="src1">${esc(w.source)}</span></button>`; }).join("")}</div>`;
}
function rowsHtml(rows: ReturnType<typeof D.reckon>, end = false) { return `<ul class="rows">${rows.map((r) => `<li class="${r.holds ? "ok" : "no"}" tabindex="0" ${T(`row|${r.id}|${end ? 1 : 0}`)}>${r.who ?? r.friend ? face((r.who ?? r.friend)!) : `<i class="ic">${emblem(r.id === "syracuse" ? "walls" : r.why.startsWith("They") ? "tongue" : "door")}</i>`}<span><b>${esc(r.name)}</b><small>${end ? esc(r.why) : r.holds ? "Would stand" : "Would fall"}</small></span><em>${end ? (r.holds ? "Stood" : r.year ? `${r.year} BC` : "Fell") : G.sgn(r.score)}</em></li>`).join("")}</ul>`; }
function tonightPanel() {
  const h = heir(), rows = D.reckon(s, h, false), st = D.stands(rows), b = e().boy;
  return `${close}${panelHead("walls")}<header><h2>If you died tonight</h2><p class="lede">The fear would go, and the debts, and their sons would go home. ${st.won ? "It would be enough." : `Syracuse and ${D.NEED} other towns have to stand. ${st.city ? "Syracuse would" : "Syracuse wouldn't"}, and ${st.far} of the others.`}</p></header>
<section><h3>And you'd named</h3><div class="heirs">${D.heirs(s).map((x) => `<button class="${x.id === h ? "on" : ""}" data-do="heir|${x.id}" ${says(x.why)}>${x.id === "boy" ? `<i class="ic">${icon("court")}</i>` : face(x.id)}<span>${esc(x.label)}</span></button>`).join("")}</div><p class="hint">${h === "boy" ? `Your son: ${b.able >= 5 ? "able" : b.able >= 3 ? "taught" : b.able >= 1 ? "willing" : "he makes furniture"}, and ${b.heart > 1 ? "fond of you" : b.heart >= 0 ? "polite to you" : "cold to you"}. What you do about him comes up at your table.` : esc(D.heirs(s).find((x) => x.id === h)!.why) + "."}</p></section>
<section><h3>What would be left</h3>${rowsHtml(rows)}<p class="hint">For a man abroad you're going by how he was when he left, unless you've had ears in his house. A marriage, the oath and his own heart are all that outlast you.</p></section>`;
}
const WAY: Record<string, string> = { war: "March on it", talk: "Send an envoy", gov: "Send a governor", found: "Found a city" };
/** Whom a free town listens to, and what that means. */
function friendNote(p: ReturnType<typeof M.emp>["places"][string]): string {
  const E = e(), w = p.patron, man = w && w !== YOU && w !== "none" && s.men[w]?.status === "table" ? w : "", need = M.friendNeed(s, p.id);
  return `<div class="friendly">${man ? `<button data-do="man|${man}">${face(man)}</button>` : ""}<p>${man ? `It listens to <b>${nm(man)}</b>, not to you. Lose him and you lose the town, and when you're dead it will do what he does.` : w === YOU ? "It listens to <b>you</b>. When you're dead it will have nobody here to listen to." : w === "none" ? "<b>It has nobody here to listen to.</b> Send somebody now, or it will go." : "They're your wife's people, and they listen to her."}</p></div><p class="note${E.name < need ? " bad" : ""}">It stays while your good name is ${need} or better, and it's ${E.name} now. The first friend asks for 3, and every two after that ask for one more. If it drops, the newest go first.</p>${w === "none" || w === YOU || man ? `<h3>Give it another friend</h3>` : ""}`;
}
function placePanel(id: string): string {
  const E = e(), p = E.places[id], d = PLACES[id], ws = ways(id); if (!ws.some((w) => w.startsWith(ui.way))) ui.way = ws[0]?.split(":")[0] ?? "";
  const body = ws.length ? `${p.holder === "ally" && !p.king ? friendNote(p) : ""}${ws.length > 1 ? `<div class="tabs">${ws.map((w) => `<button aria-selected="${ui.way === w.split(":")[0]}" data-do="way|${w.split(":")[0]}">${WAY[w.split(":")[0]]}</button>`).join("")}</div>` : ""}${spotBody(ws.find((w) => w.startsWith(ui.way)) ?? ws[0])}` : `<p class="note">Its people live in Syracuse. They'll stand or fall with the city.</p>`;
  return `${close}${panelHead(id === "acragas" ? "acragas" : d.carthage ? "motya" : d.found ? "ships" : d.ring === 1 ? "messana" : "catana")}<header><h2>${d.name}</h2><p class="kind h-${p.holder}">${p.king ? `${nm(p.king)} is king here` : HOLD[p.holder]}. ${["", "Near", "Far", "Very far"][d.ring]}: a man here is held by ${d.ring} less.</p><p class="lede">${esc(d.text)}</p></header><p class="note">${p.holder === "you" ? `Pays ${d.silver} silver. ` : d.found ? "" : `Would pay ${d.silver} silver. `}${esc(d.gift)}</p>${body}`;
}
function spotPanel(sp: string): string {
  const [k, a] = sp.split(":"), E = e();
  if (k === "job") { const j = E.jobs.find((x) => x.uid === a); if (!j) { ui.sel = null; return years(); } const d = M.jobDef(j), w = G.table(s).sort((x, y) => s.men[x].love - s.men[y].love)[0], r = { ...(w ? { W: w } : {}), ...(j.q ? { Q: j.q } : {}) }; return `${close}${panelHead(j.id, d.skill)}<header><h2>${esc(d.title)}</h2><p class="lede">${esc(d.text)}</p></header><p class="need" ${T(`skill|${d.skill}`)}>Needs <b>${G.SKILL_NAME[d.skill]} ${j.need}</b>${d.star ? ". Whoever does it will be famous" : ""}.</p><div class="stakes"><div><span>Done</span>${chips(M.fxText(s, d.win, r))}</div><div><span>If he fails</span>${chips(M.fxText(s, d.lose, r)) || "Nothing"}</div><div><span>Nobody goes</span>${chips(M.fxText(s, d.skip, r)) || "Nothing"}</div></div>${spotBody(sp)}${d.source ? `<p class="src">Real: ${esc(d.source)}</p>` : ""}`; }
  if (k === "post") { const d = M.SEATS.find((x) => x.id === a)!; return `${close}${panelHead(a)}<header><h2>${d.name}</h2><p class="lede">${d.does}</p></header>${spotBody(sp)}`; }
  return `${close}${panelHead("camp")}<header><h2>${G.foe(s)}'s army</h2><p class="lede">If nobody fights him in the field he takes a town of yours every two years, and then he comes to the walls.</p></header>${spotBody(sp)}`;
}
/** Who could go, best first, and what would come of it. */
function spotBody(sp: string) {
  const [k, a] = sp.split(":"), cur = occupant(sp), back = s.backing[sp] ?? 0, plan = canPlan(); if (!plan) return "";
  const rows = [YOU, ...G.table(s)].map((id) => ({ id, v: M.preview(s, id, sp) })).filter((x) => x.v.ok).sort((x, y) => +(y.id === ui.sel?.by) - +(x.id === ui.sel?.by) || +!!M.placeOf(s, x.id) - +!!M.placeOf(s, y.id) || (k === "gov" ? M.farChain(s, y.id, a) + guess(y.id) - M.farChain(s, x.id, a) - guess(x.id) : k === "post" ? rank(y.id, a) - rank(x.id, a) : y.v.total! - x.v.total!)), why = rows.length ? "" : M.preview(s, G.table(s)[0] ?? YOU, sp).why ?? "";
  const need = k === "war" ? `<p class="need" ${T(`need|${a}`)}>Army and general need <b>${M.needOf(s, a)}</b>. Your army is ${s.army}.</p>` : k === "talk" ? `<p class="need" ${T("skill|tongue")}>An envoy needs <b>${e().places[a].holder === "ally" ? 5 : M.talkNeed(s, a)}</b>: his Tongue, and ${Math.floor(e().name / 2)} for your good name.</p>` : k === "found" ? `<p class="need">Costs <b>${PLACES[a].found} silver</b>, and needs a man with Silver 2.</p>` : "";
  const word = { sure: k === "war" ? "You'd win without a fight worth telling" : "It'll be done", close: "It will be fought out, and it can be lost", price: "It'll be done, for 2 more silver", fail: k === "war" ? "You'd be beaten" : "It would fail", steady: "" };
  return `${need}${why ? `<p class="note">${esc(why)}</p>` : ""}${["job", "war", "talk"].includes(k) && rows.length ? `<div class="back"><span>Put silver behind it</span>${[0, 1, 2, 3].map((n) => `<button class="mini${back === n ? " on" : ""}" data-do="back$|${sp}|${n}">${n}</button>`).join("")}</div>` : ""}
<div class="cands">${rows.map(({ id, v }) => { const j = G.jobOf(s, id), far = M.placeOf(s, id), me = isYou(id), by = ui.sel?.by === id && cur !== id; return `<button class="cand2${cur === id ? " cur" : ""}${by ? " by" : ""}" data-do="send|${id}|${sp}">${face(id)}<span class="n"><b>${by ? `Send ${me ? "yourself" : nm(id)}` : nm(id)}</b>${v.need !== undefined ? `<span class="odds ${v.result}">${v.total} of ${v.need}</span>` : k === "gov" ? `<span class="odds ${M.farChain(s, id, a) >= 2 ? "sure" : M.farChain(s, id, a) >= 1 ? "close" : "fail"}" ${says("What would hold him there, besides his heart")}>Chain ${M.farChain(s, id, a)}</span>` : ""}</span><span class="t">${v.need !== undefined ? `${word[v.result]}. <small>${esc(v.parts)}</small>` : k === "gov" ? `${G.reading(s, id).label}, might ${s.men[id].might}.${v.bad ? " Only his heart would hold him." : ""}` : chips(v.gives)}${far && cur !== id ? ` <small class="warn">He'd have to come home from ${PLACES[far].name} first.</small>` : j && cur !== id ? ` <small>Now: ${esc(spotName(j).toLowerCase())}.</small>` : cur === id ? `<small> ${me ? "You're" : "He's"} ${k === "gov" && e().places[a].since < e().turn ? "there" : "going. Click to call back"}.</small>` : ""}</span></button>`; }).join("")}</div>`;
}
const guess = (id: string) => isYou(id) ? 3 : (({ good: 3, mid: 0, poor: -2, bad: -5, mask: -1 }) as Record<string, number>)[M.placeOf(s, id) ? "mask" : G.reading(s, id).tone] ?? 0;
const rank = (id: string, post: string) => (post === "door" ? (isYou(id) ? 3 : G.doorMight(s, id)) + guess(id) / 4 : G.skillIn(s, id, post === "spies" ? "secrets" : "silver"));
function endBar() {
  if (ui.peek) return `<p>You're only looking. Nothing changes until you've answered.</p><button class="end" data-do="peek">Go back</button>`; if (!canPlan()) return ""; const E = e(), idle = M.atHome(s).filter((id) => !G.jobOf(s, id) && s.men[id].hurt <= s.t), bare = M.held(s).filter((p) => !M.govOf(s, p.id)), risk = s.plot && s.t - s.plot.born >= 1 && G.plotGuess(s).hi >= G.guardNow(s), foe = E.carth.here && !occupant("war:carthage");
  const warn = [risk ? "Your guard may be too thin." : "", foe ? `Nobody is going to fight ${G.foe(s)}.` : "", bare.length ? `${bare.map((p) => PLACES[p.id].name).join(" and ")} ${bare.length > 1 ? "have" : "has"} nobody in ${bare.length > 1 ? "them" : "it"}.` : "", idle.length ? `${idle.slice(0, 3).map(nm).join(", ").replace(/, ([^,]*)$/, " and $1")} ${idle.length > 1 ? "have" : "has"} nothing to do.` : "", E.orders ? `You have ${E.orders === 2 ? "two orders" : "an order"} left.` : ""].filter(Boolean).slice(0, 2).join(" ");
  return `<p>${warn || "Everyone has somewhere to be."}</p><button class="end${risk || foe ? " risk" : ""}" data-do="pass">Let two years pass</button>`;
}

// ---------- full-screen moments ----------
function overlay(): string {
  const E = e(); if (ui.log) return logView(); if (ui.peek) return ""; if (ui.moment) return moment(ui.moment); if (ui.verdict) return verdict();
  if (E.over && ui.seen >= E.steps.length) return ending();
  if (s.trial) return trial();
  if (M.answered(s)) return scene(E.scenes[0]);
  if (s.scenes[0]?.kind === "fight") return battleView(s, s.scenes[0], { face, chips, paras: (x) => old(x).split("\n\n").map((q) => `<p>${q}</p>`).join(""), say: old, about: inField, backs: ART.battle }).replace(`<p class="kick">${seasonOf(s.t)}.`, `<p class="kick">${M.bc(E)} BC.`);
  if (s.scenes[0]) return coreScene(s.scenes[0]);
  if (E.pending !== "rest" && ui.seen < E.steps.length) return report(E.steps);
  return E.scenes[0] ? scene(E.scenes[0]) : "";
}
/** Who the man in front of you is, in one line, during a battle. */
const inField = (id: string) => (MEN[id] ? `<p class="whois"><b>${esc(nm(id))}:</b> ${esc(MEN[id].who)}.</p>` : "");
const optBtn = (i: number, label: string, cost: number | undefined, no: string, hint: string, fx: string[], tag = "") => `<button class="opt" ${no ? "disabled" : ""} data-do="choose|${i}"><b>${tag ? `<em>${esc(tag)}</em> ` : ""}${esc(label)}${cost ? `<small>${cost} silver</small>` : ""}</b>${no ? `<span>${esc(no)}</span>` : hint ? `<span>${old(hint)}</span>` : ""}${no ? "" : chips(fx)}</button>`;
function scene(sc: EScene) {
  const E = e(), done = sc.result !== undefined, who = [...new Set([...(sc.who ?? []), ...Object.values(sc.roles ?? {})])].filter((x) => MEN[x] && `${sc.title} ${sc.text} ${sc.result ?? ""}`.includes(nm(x))).slice(0, 3);
  const cs = sc.kind === "carthage" ? [G.foe(s).toLowerCase()] : who, kids = cs.length ? `<div class="cast n${cs.length}">${cs.map((id) => `<figure>${face(id)}<figcaption>${MEN[id] ? esc(nm(id)) : G.foe(s)}</figcaption></figure>`).join("")}</div>` : "";
  const quiet = ["begin", "carthage", "deathbed"].includes(sc.kind), opts = sc.options.map((o, i) => optBtn(i, o.label, o.cost, M.blocked(s, o), o.hint ? `${o.hint}${/[.?!]$/.test(o.hint) ? "" : "."}` : "", quiet ? [] : M.fxText(s, o.fx, sc.roles).filter((x) => !(o.cost && x === `Silver −${o.cost}`)))).join("");
  return `<div class="screen scene k-${sc.kind}"><div class="card">${picBox(sc.art, kids)}<div class="words"><p class="kick">${M.bc(E)} BC</p><h2>${esc(sc.title)}</h2>${done ? `<div class="after">${paras(sc.result!)}${chips(sc.resultFx)}</div><button class="go next" data-do="next">Go on</button>` : `${paras(sc.text)}<div class="opts">${opts}</div>`}${sc.source ? `<p class="src" ${T(`source|${sc.history ? "history" : "invention"}|${sc.source}`)}>${sc.history ? "Real" : "Inspired by"}: ${esc(sc.source)}</p>` : ""}</div></div></div>`;
}
/** A scene from the first act: the feast, a verdict, a broken oath. */
function coreScene(sc: Scene) {
  const done = sc.result !== undefined, who = [sc.who, sc.A, sc.B].filter((x, i, a): x is string => !!x && a.indexOf(x) === i && (x === YOU || x === "damocles" || !!MEN[x])), feast = sc.kind === "feast";
  const opts = feast ? `<div class="faces big">${sc.options.map((o, i) => (M.placeOf(s, o.tag!) ? "" : `<button data-do="choose|${i}">${face(o.tag!)}<span>${esc(o.label)}</span></button>`)).join("")}</div>` : sc.options.map((o, i) => optBtn(i, o.label, o.cost, G.optionBlocked(s, o), o.hint ?? "", G.fxText(s, o.fx, sc as any).filter((x) => x !== "Guard 0"), o.tag ?? "")).join("");
  const pict = feast ? `<div class="couch"><div class="stage"><img class="paint" src="${ART.paint.swordfeast}" alt="">${done && sc.who ? face(sc.who, "guest") : ""}</div></div>` : picBox(sc.art ?? "assembly", cast(who));
  return `<div class="screen scene k-${sc.kind}"><div class="card">${pict}<div class="words"><p class="kick">${M.bc(e())} BC</p><h2>${old(sc.title)}</h2>${done ? `<div class="after">${old(sc.result ?? "").split("\n\n").map((x) => `<p>${x}</p>`).join("")}${chips(sc.resultFx)}</div><button class="go next" data-do="next">Go on</button>` : `${old(sc.text).split("\n\n").map((x) => `<p>${x}</p>`).join("")}<div class="opts">${opts}</div>`}${sc.source ? `<p class="src">${sc.history ? "Real" : "Inspired by"}: ${esc(sc.source)}</p>` : ""}</div></div></div>`;
}
const MOMENT_ART: Record<string, string> = { plot: "dagger", raise: "assembly", bind: "wedding", oath: "temple", hostage: "isle", honour: "herald", strip: "gate", odds: "poison", kill: "dagger", example: "fire", exile: "warship", call: "letter", siege: "siege", town: "harvest", carth: "coins", crown: "hearth", home: "warship", snap: "storm" };
const moment = (x: Step) => `<div class="screen moment"><div class="card one ${x.good ? "good" : "ill"}">${picBox(x.art ?? MOMENT_ART[x.kind] ?? "assembly", x.who ? cast([x.who]) : "")}<div class="words"><h2>${esc(x.title)}</h2>${paras(x.text)}${chips(x.delta)}<button class="go next" data-do="moment">Go on</button></div></div></div>`;
const grand = (x: Step) => (x.kind === "siege" && !x.good) || (x.kind === "plot" && (!!x.who || /stabbed/.test(x.title)));
function report(steps: Step[]) {
  const E = e(), from = M.bc(E) + (E.pending === "" && !E.over ? 2 : 0), rest = steps.filter((x) => !grand(x)), IC: Record<string, string> = { plot: "plot", war: "war", siege: "walls", town: "city", spies: "spies", crown: "plot", work: "walls", seat: "silver", home: "city" };
  return `<div class="screen steps report"><div class="scroll">${seasonArt(E.turn)}<p class="kick">${from} to ${from - 2} BC</p><h2>What two years did</h2><ol>${rest.map((x, i) => `<li style="--d:${Math.min(i, 10) * 0.22}s" class="${["war", "plot", "crown", "siege"].includes(x.kind) ? "big " : ""}${x.good ? "good" : "ill"}">${x.who ? face(x.who) : `<i class="ic">${icon(IC[x.kind] ?? "city")}</i>`}<div><b>${old(x.title)}</b>${x.text ? `<p>${old(x.text)}</p>` : ""}${chips(x.delta)}</div></li>`).join("") || "<li><div><p>Nothing happened that anybody wrote down.</p></div></li>"}</ol><button class="go next" data-do="seen">${E.over ? "And then" : "Go on"}</button></div></div>`;
}
function trial() {
  const tr = s.trial!, vs = G.votes(s), crowd = G.crowdVote(s), yes = vs.filter((v) => v.shown === "guilty").length + (crowd ? 1 : 0), lean = vs.filter((v) => v.shown === "leaning").length, unk = vs.filter((v) => v.shown === "unknown").length, need = Math.floor((vs.length + 1) / 2) + 1, ev = G.evidence(s, tr.who), lab = { guilty: "Guilty", leaning: "Leaning guilty", unknown: "Can't tell", against: "Not guilty" };
  return `<div class="screen trialv"><div class="card wide"><div class="acc">${face(tr.who, "huge")}<h2>The case against ${esc(nm(tr.who))}</h2><p>${ev >= 4 ? "You have him caught in the act. The proof is plain." : ev >= 2 ? "The clues fit him. A decent orator could hang a man on them." : ev === 1 ? "One clue. It's thin." : "You have nothing at all. That's never stopped a court."} ${G.table(s).some((x) => M.placeOf(s, x)) ? " The men abroad vote by letter." : ""}</p></div><div class="tally"><b>${yes}</b> sure${lean ? `, <b>${lean}</b> leaning` : ""}${unk ? `, <b>${unk}</b> you can't read` : ""}. You need <b>${need}</b> of ${vs.length + 1}.</div>
<ul class="jury">${vs.map((v) => `<li class="${v.shown}">${face(v.id)}<b>${esc(nm(v.id))}</b><strong>${lab[v.shown]}</strong><span>${v.why.map(esc).join(". ")}.</span>${v.fixed ? "" : `<div>${s.men[v.id].owes ? `<button class="mini" data-do="jcall|${v.id}">Call in a debt</button>` : ""}<button class="mini" ${s.silver < 2 ? "disabled" : ""} data-do="jbuy|${v.id}">Buy him: 2 silver</button></div>`}</li>`).join("")}<li class="${crowd ? "guilty" : "against"}"><i class="ic">${icon("assembly")}</i><b>The crowd</b><strong>${crowd ? "Guilty" : "Not guilty"}</strong><span>${crowd ? "They'll shout what you like." : "They'd need to like you first (people at 5)."}</span></li></ul>
<div class="foot"><button class="go" data-do="judge">Call the vote</button>${tr.called.length || tr.bought.length ? "" : '<button data-do="drop">Withdraw the charge</button>'}</div></div></div>`;
}
function verdict() {
  const v = ui.verdict; let n = 0; const crowd = v.yes - v.votes.filter((x: any) => x.guilty).length > 0;
  return `<div class="screen trialv"><div class="card wide"><div class="acc">${face(v.who, "huge")}<h2>The pebbles</h2></div><ul class="jury count">${v.votes.map((x: any) => `<li style="--d:${n++ * 0.45}s" class="${x.guilty ? "guilty" : "against"}">${face(x.id)}<b>${esc(nm(x.id))}</b><strong>${x.guilty ? "Guilty" : "Not guilty"}</strong></li>`).join("")}<li style="--d:${n * 0.45}s" class="${crowd ? "guilty" : "against"}"><i class="ic">${icon("assembly")}</i><b>The crowd</b><strong>${crowd ? "Guilty" : "Not guilty"}</strong></li></ul><div class="foot late" style="--d:${(n + 1) * 0.45}s"><p class="tally"><b>${v.yes}</b> guilty, <b>${v.no}</b> not guilty.</p><button class="go" data-do="verdict">Go on</button></div></div></div>`;
}
const story = (from = 0) => `<ul class="story">${s.story.filter((x) => x.t >= from).map((x) => `<li class="${x.big ? "big" : ""}"><small>${esc(x.at ?? M.dateOf(s, x.t))}</small> ${old(x.text)}</li>`).join("")}</ul>`;
const logView = () => `<div class="screen steps"><div class="scroll"><button class="x" data-do="log" aria-label="Close">×</button><h2>Your reign so far</h2>${story(e().t0)}<h3>Before the siege was over</h3>${story().replace(/<ul class="story">/, '<ul class="story before">')}<div class="foot"><button data-do="copy">Copy my game</button><button data-do="quit">Leave this reign</button></div></div></div>`;
const HEART = ["#7c1717", "#8d2a22", "#a2483a", "#b77560", "#c9a184", "#d9c9a3", "#c5c594", "#9fb07a", "#7c9a62", "#5a834e", "#3a6b3f"];
function ending() {
  const E = e(), o = E.over!, t0 = E.t0, ids = s.order.filter((id) => s.men[id].hist.some((x, i) => i >= t0 && x !== undefined && x !== null)), n = s.t - t0 + 1, falls = o.rows.filter((r) => !r.holds).sort((a, b) => b.year - a.year), died = o.how === "legacy" || o.how === "walked";
  // the map goes dark, town by town, in the order they left
  const map = `<div class="endpic endmap"><div class="endboard"><img src="${wide}" alt="">${o.rows.map((r) => { const d = r.id === "syracuse" ? M.HOME : PLACES[r.id], i = falls.indexOf(r); return `<i class="lamp${r.holds ? "" : " out"}" style="${at(d.x, d.y)};--d:${1.2 + i * 0.55}s"></i>`; }).join("")}</div></div>`;
  const killer = [...(o.killers ?? [])].sort((a, b) => s.men[b].might - s.men[a].might)[0];
  const hearts = () => `<ul class="hearts">${ids.map((id) => { const m = s.men[id]; return `<li class="${o.killers?.includes(id) ? "killer" : ""}">${face(id)}<b>${esc(nm(id))}</b><div class="cells">${Array.from({ length: n }, (_, i) => { const v = m.hist[t0 + i]; return `<i style="background:${v === undefined || v === null ? "transparent" : HEART[v + 5]}" ${v === undefined || v === null ? "" : says(`${M.bc(E, i)} BC: ${G.band(v).toLowerCase()}`)}></i>`; }).join("")}</div><span>${o.killers?.includes(id) ? "He held one of the knives." : m.status === "dead" ? "Dead before you." : m.status === "exile" ? (Object.values(E.places).some((p) => p.king === id) ? "He died a king." : "He died in exile.") : m.love <= -3 ? "He hated you." : m.love < 1 ? "He never made up his mind." : m.love < 4 ? "He was loyal." : "He'd have died for you."}</span></li>`; }).join("")}</ul>${E.past.length ? `<h3>The men who meant to be kings</h3><ul class="story">${E.past.map((p) => `<li><small>${M.bc(E, p.turn)} BC</small> ${esc(nm(p.who))} ${esc(p.end)}.</li>`).join("")}</ul>` : ""}`;
  return `<div class="screen endv ${o.won ? "won" : "lost"}"><div class="scroll wide">${o.how === "sword" ? `<div class="couch"><div class="stage"><img class="paint" src="${ART.paint.swordend}" alt="">${killer ? face(killer, "guest") : ""}</div></div>` : o.how === "carthage" ? `<div class="endpic">${pic("sack")}</div>` : map}<div class="endhead"><div><p class="kick">${M.bc(E)} BC. You were ${M.age(E)}</p><h1>${esc(o.title)}</h1>${paras(o.text)}<p class="epithet">They'll call you <b>Dionysius ${esc(o.epithet)}</b>.</p></div></div>
${(() => { const v = D.verdict(s); return `<section class="why"><h3>${v.head}</h3><p>${v.text}</p></section>`; })()}
${o.how === "sword" ? `<section class="why"><h3>Why they came</h3><ul>${(o.killers ?? []).map((id) => `<li><b>${esc(nm(id))}.</b> ${esc(D.why(s, id))}</li>`).join("")}</ul></section>` : ""}
<div class="tabs"><button aria-selected="${ui.endTab === "stood"}" data-do="etab|stood">${died ? "What was left" : "What you left behind"}</button><button aria-selected="${ui.endTab === "hearts"}" data-do="etab|hearts">What they really felt</button><button aria-selected="${ui.endTab === "story"}" data-do="etab|story">The story</button></div>
${ui.endTab === "hearts" ? hearts() : ui.endTab === "story" ? story(t0) : rowsHtml([...o.rows].sort((a, b) => +b.holds - +a.holds || b.year - a.year), true)}<div class="foot"><button class="go" data-do="quit">${o.won ? "Another reign" : "Try again"}</button><button data-do="copy">Copy my game</button></div></div></div>`;
}

// ---------- drawing ----------
const last: Record<string, string> = {}, nums: Record<string, number> = {};
function put(id: string, html: string) { if (last[id] === html) return false; last[id] = html; $(`#${id}`).innerHTML = html; return true; }
function draw() {
  if (!on) return; const app = $("#app"), over = $("#scenes");
  if (!document.querySelector("#seachains")) { app.innerHTML = `<header id="top"></header><main><div id="map"><div id="board" class="wide"><img class="wideland" src="${wide}" alt="" draggable="false" style="left:${(-VIEW.x / VIEW.w) * 100}%;top:${(-VIEW.y / VIEW.h) * 100}%;width:${(1491 / VIEW.w) * 100}%"><canvas id="seachains"></canvas><div id="pins"></div></div><div id="seats"></div><button id="sword" data-do="back" data-tip="plot" aria-label="The plot against you"><i></i><img src="${swordArt}" alt="" draggable="false"></button></div><footer id="table"><canvas id="chains"></canvas><div class="plank lk-wood"></div><div id="men"></div><canvas id="embers"></canvas></footer><aside id="side"><div id="panel"></div><div id="endbar"></div></aside></main>`; if (innerWidth <= 980) { const m = $("#map"); m.scrollLeft = (m.scrollWidth - m.clientWidth) * 0.42; } embers($("#embers") as HTMLCanvasElement, () => Number(document.body.dataset.peril ?? 0) / 3); }
  if (ui.peek && !canPeek() && !ui.log) ui.peek = false;
  if (ui.sel?.k === "man" && ui.sel.id !== YOU && s.men[ui.sel.id]?.status !== "table") ui.sel = null;
  put("top", top()); put("seats", seats()); const a = put("pins", pins()), b = put("men", tableRow()); if (a || b) requestAnimationFrame(chains); hang(); put("endbar", endBar());
  const key = JSON.stringify(ui.sel), y = $("#panel").scrollTop, same = last.selkey === key; if (put("panel", panel())) $("#panel").scrollTop = same ? y : 0; last.selkey = key;
  const c = document.body.classList; c.toggle("sheet", !!ui.sel); c.toggle("sieged", e().carth.here); c.toggle("feared", s.dread >= 7); c.toggle("tonight", ui.sel?.k === "tonight");
  app.querySelectorAll<HTMLElement>("[data-n]").forEach((el) => { const k = el.dataset.n!, n = Number(el.textContent); if (nums[k] !== undefined && nums[k] !== n) el.classList.add(n > nums[k] ? "rose" : "fell"); nums[k] = n; });
  const o = overlay(); if (last.over !== o) { last.over = o; over.innerHTML = o; over.querySelector(".screen")?.scrollTo(0, 0); if (s.scenes[0]?.kind === "fight") mountBattle(over, s, s.scenes[0]); }
  c.toggle("covered", !!o); (app.querySelector("main") as any).inert = !!o; c.toggle("barred", !E0()); over.style.top = E0() ? "0" : `${$("#top").offsetHeight}px`; ambience(e().over ? "" : e().carth.here ? "siege" : "sea");
  gloss(document, ".hint, .need, .note, .lede, .opt small, .arms p"); TIPS?.hide(); hooks.save?.(s);
}
const E0 = () => !!e().over;
const LOOKING = ["peek", "man", "chair", "carth", "tonight", "works", "heir", "seat", "job", "war", "town", "place", "way", "back", "tab", "log", "sound"];
/** After the years pass: read the report first, then the few things that deserve the whole screen, then whoever is waiting to see you. */
function passed() { if (e().pending === "rest") { ui.seen = 1e9; return; } if (ui.seen === 1e9) ui.seen = 0; }

// ---------- doing ----------
function act(verb: string, a: string, b: string) {
  if (ui.peek && !LOOKING.includes(verb)) return; if (verb === "carth" && $("#scenes").innerHTML) return;
  if (verb !== "sure" && verb !== "order") ui.sure = verb === "getup" ? ui.sure : ""; if (verb !== "other") ui.other = false; const toggle = (k: NonNullable<Sel>["k"], id = "") => { ui.sel = ui.sel?.k === k && ui.sel.id === id ? null : { k, id }; sfx("tap"); };
  const go = (sel: NonNullable<Sel>) => { const by = picked(); if (by && by !== sel.id) sel.by = by; ui.sel = sel; sfx("tap"); };
  switch (verb) {
    case "peek": ui.peek = !ui.peek; ui.sel = null; sfx("tap"); break;
    case "sound": toggleSound(); break;
    case "log": ui.log = !ui.log; break;
    case "back": ui.sel = null; break;
    case "man": toggle("man", a); break;
    case "chair": case "carth": case "tonight": case "works": toggle(verb); break;
    case "heir": ui.heir = a; break;
    case "seat": { const by = picked(); if (by && M.preview(s, by, `post:${a}`).ok) { send(by, `post:${a}`); ui.sel = null; break; } toggle("seat", a); break; }
    case "job": go({ k: "job", id: a }); break;
    case "war": go({ k: "war", id: "carthage" }); break;
    case "town": ui.sel = { k: "place", id: a }; ui.way = ""; break;
    case "place": { const by = picked(), gov = M.govOf(s, a); if (gov && (!by || by === gov || !!M.placeOf(s, by))) { toggle("man", gov); break; } ui.way = by ? bestWay(a).split(":")[0] : ""; if (ui.sel?.k === "place" && ui.sel.id === a) ui.sel = null; else go({ k: "place", id: a }); break; }
    case "way": ui.way = a; break;
    case "tab": ui.tab = a as "bind"; break;
    case "other": ui.other = !ui.other; break;
    case "sure": ui.sure = b ? `${a}|${b}` : a; break;
    case "send": if (occupant(b) === a) { if (b.startsWith("gov:") && e().places[b.slice(4)].since < e().turn) break; M.send(s, a, null); sfx("tap"); } else send(a, b); break;
    case "free": M.send(s, a, null); sfx("tap"); break;
    case "recall": { const ok = M.recall(s, a); sfx(ok ? "place" : "snap"); if (ok) { const st = e().steps.pop(); if (st?.kind === "home") ui.moment = st; else if (st) e().steps.push(st); ui.sel = { k: "man", id: a }; } else ui.sel = null; break; }
    case "ear": M.setEar(s, a); sfx("place"); break;
    case "back$": M.setBacking(s, a, +b); sfx("coin"); break;
    case "hire": M.hire(s, a as "army"); sfx("coin"); break;
    case "build": if (M.build(s, a)) sfx("coin"); break;
    case "meddle": ui.moment = M.meddle(s, a, b as "pay"); sfx("coin"); break;
    case "feast": G.holdFeast(s); sfx("blade"); break;
    case "order": case "odds": { const d: Decree = verb === "odds" ? { kind: "odds", who: a, other: b } : { kind: a as "kill", who: b }, x = M.order(s, d); if (!x) break; ui.sure = ""; if (d.kind !== "try") ui.moment = x; if (d.kind === "raise") ui.sel = { k: "man", id: b }; sfx(({ honour: "coin", bind: "link", oath: "link", hostage: "link", raise: "coin", try: "crowd", odds: "tap", strip: "snap", kill: "blade", example: "fire" } as any)[d.kind]); break; }
    case "call": ui.moment = M.call(s, a, b as "truth"); sfx("link"); break;
    case "accuse": { const x = C.accuse(s, a); if (x?.text) ui.moment = x; ui.sel = null; sfx("seal"); break; }
    case "jcall": G.callVote(s, a); sfx("link"); break;
    case "jbuy": G.buyVote(s, a); sfx("coin"); break;
    case "drop": G.dropTrial(s); e().orders++; break;
    case "judge": { const who = s.trial!.who, v = G.judge(s); M.recount(s); if (v) ui.verdict = { ...v, who }; ui.sel = null; sfx("crowd"); break; }
    case "verdict": ui.verdict = null; sfx("seal"); break;
    case "moment": ui.moment = ui.queue.shift() ?? null; if (ui.moment) sfx(ui.moment.good ? "seal" : "snap"); break;
    case "choose": { const fight = s.scenes[0]?.kind === "fight" && !M.answered(s); M.choose(s, +a); if (!fight) sfx("seal"); passed(); break; }
    case "next": M.next(s); passed(); break;
    case "pass": ui.sel = null; ui.heir = ""; ui.seen = 1e9; M.pass(s); passed(); sfx(e().over ? "death" : "season"); break;
    case "seen": ui.seen = 1e8; ui.queue = e().steps.filter(grand); ui.moment = ui.queue.shift() ?? null; if (ui.moment) sfx(ui.moment.good ? "seal" : "snap"); else if (e().over) sfx(e().over!.won ? "win" : e().over!.how === "sword" ? "blade" : "death"); break;
    case "getup": D.getUp(s); sfx("win"); break;
    case "etab": ui.endTab = a; break;
    case "quit": hooks.leave(); return;
    case "copy": navigator.clipboard?.writeText(JSON.stringify(s)).then(() => { const el = document.querySelector('[data-do="copy"]'); if (el) el.textContent = "Copied"; }, () => {}); return;
  }
  draw();
}
function send(id: string, sp: string) { const was = e().scenes.length, no = M.send(s, id, sp); if (!no && e().scenes.length === was) { sfx("place"); if (sp.startsWith("gov:")) ui.sel = null; } else if (e().scenes.length > was) { ui.sel = null; sfx("snap"); } }
const run = (el: HTMLElement) => { const [v, a = "", b = "", c = ""] = el.dataset.do!.split("|"); act(v, a, v === "send" || v === "back$" ? b : b || c); };
let drag: { id: string; x: number; y: number; ghost: HTMLElement | null } | null = null, dragged = false;
function wire() {
  if (wired) return; wired = true; document.head.insertAdjacentHTML("beforeend", `<style>${clothRules()}</style>`);
  TIPS = tips($("#tip"), (k) => (on ? empireTip(s, k, face) : ""), () => !on || !!drag?.ghost);
  addEventListener("resize", () => { if (on) { hang(); requestAnimationFrame(chains); } });
  document.addEventListener("click", (ev) => { if (!on) return; if (dragged) { dragged = false; return; } const el = (ev.target as HTMLElement).closest<HTMLElement>("[data-do]"); if (el && !(el as HTMLButtonElement).disabled) run(el); else if ((ev.target as HTMLElement).closest("#board") && ui.sel) { ui.sel = null; draw(); } });
  document.addEventListener("keydown", (ev) => { if (!on) return; const over = $("#scenes"); if (ev.key === "Escape") { if (ui.log) act("log", "", ""); else if (ui.sel) act("back", "", ""); else if (canPeek()) act("peek", "", ""); } if ((ev.key === "Enter" || ev.key === " ") && (document.activeElement === document.body || !document.activeElement)) { const n = over.querySelector<HTMLElement>(".next, [data-do=verdict]"); if (n) { ev.preventDefault(); run(n); } } if (/^[1-5]$/.test(ev.key)) over.querySelectorAll<HTMLButtonElement>(".opt")[+ev.key - 1]?.click(); });
  document.addEventListener("pointerdown", (ev) => { dragged = false; const m = (ev.target as HTMLElement).closest<HTMLElement>("[data-man]"); if (on && m && canPlan() && ev.pointerType === "mouse" && ev.button === 0) drag = { id: m.dataset.man!, x: ev.clientX, y: ev.clientY, ghost: null }; });
  document.addEventListener("pointermove", (ev) => { if (!drag) return; if (!drag.ghost) { if (Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 7) return; const id = drag.id; ui.sel = { k: "man", id }; draw(); drag = { id, x: ev.clientX, y: ev.clientY, ghost: document.body.appendChild(Object.assign(document.createElement("div"), { className: "ghost", innerHTML: face(id) })) }; document.body.classList.add("dragging"); } drag.ghost!.style.transform = `translate(${ev.clientX}px,${ev.clientY}px)`; document.querySelectorAll(".over").forEach((x) => x.classList.remove("over")); document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[data-spot]")?.classList.add("over"); });
  document.addEventListener("pointerup", (ev) => { if (!drag) return; const d = drag; drag = null; if (!d.ghost) return; d.ghost.remove(); document.body.classList.remove("dragging"); dragged = true; setTimeout(() => { dragged = false; }, 60); const sp = document.elementFromPoint(ev.clientX, ev.clientY)?.closest<HTMLElement>("[data-spot]")?.dataset.spot; if (sp && M.preview(s, d.id, sp).ok) { send(d.id, sp); if (!e().scenes.length) { const [k, a] = sp.split(":"); ui.sel = k === "war" && a !== "carthage" || k === "talk" || k === "found" ? { k: "place", id: a } : null; ui.way = k; } } draw(); });
}
/** For tests in a browser. */
export const peek = { get s() { return s; }, get ui() { return ui; }, draw: () => draw(), M, G, C, D };
