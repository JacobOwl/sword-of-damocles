// Bonds of Adamant: the page. It draws the state and turns clicks into engine calls; every rule lives in ../core.
import "../../ui/look/theme.css";
import "./style.css";
import "../../ui/look/board.css";
import "../../ui/look/stage.css";
import "../../ui/look/panels.css";
import "../../ui/look/faces.css";
import "../../ui/look/towncoins.css";
import terrain from "../../ui/look/art/map.webp";
import swordArt from "../../ui/look/art/sword.webp";
import { LINK_ART, drawChain, linksReady, pen, type Bond } from "../../ui/look/look.ts";
import { strike } from "../core/coins.ts";
import { coinHtml, coinSays, keep, box } from "./coin.ts";
import { obituary } from "../core/obituary.ts";
import * as GW from "../core/works.ts";
import * as G from "../core/engine.ts";
import * as E from "../core/enemy.ts";
import { held } from "../core/sayings.ts";
import { storyOf, grudgesOf, epilogue } from "../arcs/arcs.ts";
import { MEN, POSTS, TOWNS, TRAITS, WANTS, YOURS, YOU, MOODS, matterDef, dateOf } from "../core/data.ts";
import type { Call, Decree, Mode, Scene, Skill, State, Step } from "../core/types.ts";
import { emblem } from "../../ui/look/emblems.ts";
import { clothRules, faceStyle } from "../../ui/look/faces.ts";
import { bigCoin, townCoin } from "../../ui/look/towncoins.ts";
import { embers } from "../../ui/look/fx.ts";
import { panelHead, seasonArt, seasonBand, turnSeason } from "../../ui/look/seasons.ts";
import { icon } from "../../ui/components/icons.ts";
import { mapSvg, paint, W, H } from "./map.ts";
import { esc, tip } from "./tips.ts";
import { chipTip, gloss, tips } from "./gloss.ts";
import { words, wordsPage } from "./words.ts";
import { battleView, mountBattle } from "./battle.ts";
import { ambience, sfx, toggleSound, soundOn } from "../sound/sound.ts";
import * as T_ from "../core/ties.ts";
import * as Sparta from "../core/sparta.ts";
import * as R from "../core/rivals.ts";
import * as C from "../core/clear.ts";
import { agenda, type Item } from "./agenda.ts";

const ART = (window as any).__ART as { faces: Record<string, string>; scenes: Record<string, string>; paint: Record<string, string>; battle: Record<string, string>; old: string[] };
const $ = (q: string, el: ParentNode = document) => el.querySelector<HTMLElement>(q)!;
const app = $("#app"), over = $("#scenes"), tipEl = $("#tip");

// ---------- what the page remembers ----------
interface Ui { words?: boolean; told?: number; shown?: number; prev?: State | null; peek?: boolean; lead?: { text: string; fx?: string[] }; sel: { k: "man" | "spot" | "chair" | "enemy"; id: string; by?: string } | null; tab: "bind" | "pull" | "break"; way: "war" | "talk"; seen: number; moment: Step | null; queue?: Step[]; other: boolean; log: boolean; sure: string; feast: boolean; endTab: "hearts" | "plans" | "story"; verdict: ReturnType<typeof G.judge> & { who: string } | null }
let s: State | null = null;
let ui: Ui = fresh();
function fresh(): Ui { return { sel: null, tab: "bind", way: "war", seen: 0, moment: null, other: false, log: false, sure: "", feast: false, endTab: "hearts", verdict: null }; }
const KEY = "adamant-reign-1";
const save = () => { try { s ? localStorage.setItem(KEY, JSON.stringify({ s, ui })) : 0; } catch { /* private window */ } };
/** The stories of your last two reigns, so that the next one tells you others. */
const SEEN = "reign-seen", seenBefore = (): string[] => { try { return (JSON.parse(localStorage.getItem(SEEN) ?? "[]") as string[][]).flat(); } catch { return []; } };
function remember(st: State) { if (st.flags.counted) return; st.flags.counted = true; const now = [...Object.keys(st.flags).filter((k) => k.startsWith("a_")).map((k) => k.slice(2)), ...[...(st.flags.arcs?.done ?? []), ...(st.flags.arcs?.live ?? [])].map((x: { arc: string }) => `arc:${x.arc}`)]; try { const old = JSON.parse(localStorage.getItem(SEEN) ?? "[]") as string[][]; localStorage.setItem(SEEN, JSON.stringify([now, ...old].slice(0, 2))); } catch { /* private window */ } }
const stored = (): { s: State; ui: Ui } | null => { try { const j = JSON.parse(localStorage.getItem(KEY) ?? "null"); return j?.s?.men ? j : null; } catch { return null; } };

// ---------- small pieces ----------
const say = (x: string) => esc(s ? E.fillE(s, x.replace(/Himilcon/g, G.foe(s))) : x);
const paras = (x: string) => say(x).split("\n\n").map((q) => `<p>${q}</p>`).join("");
const face = (id: string, cls = "") => `<span data-who="${esc(id)}" class="face ${cls}${ART.old.includes(id) ? " mosaic" : ""}"${faceStyle(id)}><img src="${ART.faces[id] ?? ""}" alt="" draggable="false"></span>`;
const painted = (id?: string) => !!ART.paint[id ?? ""];
const pic = (id?: string) => (painted(id) ? `<img class="paint" src="${ART.paint[(s?.t ?? 0) % 2 ? `${id}-2` : id!] ?? ART.paint[id!]}" alt="">` : ART.scenes[id ?? ""] ?? `<img class="paint" src="${ART.paint.dagger}" alt="">`);
const picBox = (id: string | undefined, inner = "") => `<div class="pic${painted(id) ? " painted" : ""}">${pic(id)}${inner}</div>`;
const MOMENT_ART: Record<string, string> = { tie: "coins", plot: "dagger", raise: "assembly", bind: "wedding", oath: "temple", hostage: "isle", honour: "herald", strip: "gate", odds: "poison", kill: "dagger", exile: "warship", call: "letter" };
/** The couch under the sword, with whoever is lying on it. */
const couch = (id: string | null, end = false) => `<div class="couch"><div class="stage"><img class="paint" src="${ART.paint[end ? "swordend" : "swordfeast"]}" alt="">${id ? face(id, "guest") : ""}</div></div>`;
const BAD = /knows what you did|Two houses, one side| owes (?!you)|You don.t know who|kin will help|may refuse, or lie|walks out bigger|haunted|treaty|envy|insulted|snaps|sleep lightly|wounded|Spends a debt|buys one of your men|: strength \+|has a hold on|plans may be one|wants your chair now|every heart sinks|isn't yours|^You lose |^Himilcon \+|joins Himilcon/i;
const chip = (x: string) => `<span ${chipTip(x) ? T(chipTip(x)) : ""} class="fx ${/^(Hates you|Bitter|Nothing gained)/.test(x) ? "bad" : /^Unsure/.test(x) ? "mixed" : BAD.test(x) ? "bad" : /^The table votes|^Convict/.test(x) ? "mixed" : /might \+/i.test(x) ? "mixed" : /−|dies|dead|breach|enemies|lost|sooner|joins Himilcon|more loyal/i.test(x) ? (/^(Dread|Himilcon|The plot) −|: might −|: strength −/.test(x) ? "good" : "bad") : /^(Dread|Himilcon|The plot) \+/.test(x) ? "bad" : "good"}">${say(x)}</span>`;
const chips = (xs?: string[]) => (xs?.length ? `<span class="fxs">${xs.map(chip).join("")}</span>` : "");
const pips = (n: number, max = 5) => `<span class="pips" aria-label="${n} of ${max}">${Array.from({ length: Math.max(max, n) }, (_, i) => `<i${i < n ? ' class="on"' : ""}></i>`).join("")}</span>`;
const T = (key: string) => `data-tip="${esc(key)}"`;
document.head.insertAdjacentHTML("beforeend", `<style>${clothRules()}</style>`);
const isYou = (id: string) => id === YOU;
const nm = (id: string) => G.short(id);
const SPOT_ICON: Record<Skill, string> = { war: "war", silver: "silver", tongue: "embassy", secrets: "spies" };
/** What you need to hear first in a season's report. */
const weight = (x: Step) => (x.kind === "plot" ? 0 : x.kind === "siege" || x.kind === "snap" ? 1 : x.kind === "rival" || x.kind === "town" || x.kind === "war" || x.kind === "slack" ? 2 : x.kind === "goal" ? 3 : 4);
const spotName = (sp: string) => { const [k, a] = sp.split(":"); return k === "post" ? POSTS.find((p) => p.id === a)!.name : k === "matter" ? matterDef(s!.matters.find((m) => m.uid === a)!.id).title : k === "camp" ? `${G.foe(s!)}'s camp` : k === "war" ? `March on ${TOWNS[a].name}` : `Talk to ${TOWNS[a].name}`; };
const LINK_NAME = { debt: "Debt", marriage: "Marriage", oath: "Oath", hostage: "His son", seat: "Seat", fear: "Fear" };

/** The links that hold a man, as small pictures under his name. None: a single hair. */
function chainHtml(id: string) {
  const ls = G.links(s!, id).flatMap((l) => Array.from({ length: l.kind === "debt" || l.kind === "fear" ? l.n : 1 }, () => l.kind));
  return `<span class="links${ls.length ? "" : " none"}" data-do="man|${id}" ${T(`chain|${id}`)}>${ls.length ? ls.map((k) => `<img src="${LINK_ART[k]}" alt="">`).join("") : "no ties"}</span>`;
}
/** Draw the real chains, from you to each man, behind the heads. A man near the end of his chain pulls it tight. */
let forged: Record<string, number> = {}, chainT = 0;
async function chains() {
  await linksReady; const cv = document.querySelector<HTMLCanvasElement>("#chains"); if (!cv || !s || !s.order.length) return;
  const st = s, box = cv.getBoundingClientRect(), me = document.querySelector("#men .you .who")?.getBoundingClientRect(); if (!me || !box.width) return;
  const mx = me.left + me.width / 2 - box.left, my = me.top + (me.height - 52) * 0.8 - box.top + 16, ids = G.table(st), t0 = performance.now(), turn = ++chainT;
  const spec = ids.map((id) => { const r = document.querySelector(`[data-man="${id}"]`)!.getBoundingClientRect(), x = r.left + r.width / 2 - box.left, y = r.bottom - 68 - box.top, left = x < mx, n = G.chain(st, id), rd = G.reading(st, id), was = forged[id] ?? 0; forged[id] = n;
    const seen = rd.tone === "bad" ? 0.95 : rd.tone === "poor" ? 0.72 : rd.tone === "mask" ? 0.45 : 0.1; // only what you can see, never the truth
    return { id, d: Math.abs(x - mx), n, fresh: n > was, from: { x: mx + (left ? -52 : 52), y: my }, to: { x: x + (left ? 30 : -30), y }, kinds: G.links(st, id).flatMap((l) => Array.from({ length: Math.min(2, l.n) }, () => l.kind as Bond)), strain: Math.max(0, seen - n * 0.08) }; }).sort((a, b) => b.d - a.d);
  const frame = (now: number) => { if (turn !== chainT) return; const c = pen(cv), k = Math.min(1, (now - t0) / 700); let again = k < 1;
    for (const q of spec) { if (!q.n) { c.strokeStyle = "#e9d3a0"; c.lineWidth = 1; c.beginPath(); c.moveTo(q.from.x, q.from.y); c.quadraticCurveTo((q.from.x + q.to.x) / 2, Math.max(q.from.y, q.to.y) + 26, q.to.x, q.to.y); c.stroke(); continue; }
      drawChain(c, { from: q.from, to: q.to, sag: 8 + q.d * 0.05, kinds: [], strain: q.strain, size: 34, grown: q.fresh ? k : 1 }, now); if (q.strain > 0.6 && !matchMedia("(prefers-reduced-motion:reduce)").matches && now - t0 < 2600) again = true; }
    if (again) requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
}
/** Hang the sword over your head: the nearer the plot is to your guard, the longer the hair. */
function hang() {
  const el = document.querySelector<HTMLElement>("#sword"), me = document.querySelector<HTMLElement>("#men .you .who"), main = document.querySelector("#map"); if (!el || !me || !main || !s) return;
  const g = G.guardNow(s), near = s.plot ? Math.min(1, (G.plotGuess(s).lo + G.plotGuess(s).hi) / 2 / Math.max(1, g)) : 0, m = main.getBoundingClientRect(), r = me.getBoundingClientRect(), h = Math.min(230, m.height * 0.3), room = r.top + r.height * 0.1 - m.top - h; document.body.dataset.peril = near > 0.85 ? "3" : near > 0.55 ? "2" : s.plot ? "1" : "0";
  el.style.left = `${r.left + r.width / 2 - m.left}px`; el.style.setProperty("--h", `${h}px`); el.style.setProperty("--y", `${Math.max(0, room * (0.06 + 0.94 * near))}px`); el.className = near >= 1 ? "s3" : near > 0.75 ? "s2" : near > 0.4 ? "s1" : "";
  // a town's coin steps aside so that the blade never lies across it
  const x = r.left + r.width / 2, tip = m.top + h + Math.max(0, room * (0.06 + 0.94 * near)), half = h / 6;
  document.querySelectorAll<HTMLElement>("#pins .town").forEach((t) => { t.style.translate = ""; const i = t.querySelector("i")?.getBoundingClientRect(); if (!i?.width || i.top > tip) return; const c = i.left + i.width / 2, need = i.width / 2 + half + 5 - Math.abs(c - x); if (need > 0) t.style.translate = `${(c < x ? -need : need).toFixed(1)}px 0`; });
}
addEventListener("resize", () => { hang(); requestAnimationFrame(chains); });

// ---------- the board ----------
/** Something is waiting for an answer, and you may put it down and look round first. Not on the way up: there's no table yet. */
const canPeek = () => !!s && !settling() && !s.over && !ui.log && !ui.words && s.scenes[0]?.kind !== "rise" && !!covering();
const covering = () => (!s ? "" : ui.moment ? ui.moment.title : ui.verdict ? "The verdict" : !waiting() && s.steps.length > ui.seen ? "What the season did" : s.trial ? "The trial" : s.scenes[0]?.fight ? "The battle" : s.scenes[0]?.title ?? "");
const asideBtn = () => (canPeek() ? `<button class="peek${ui.peek ? " on" : ""}" data-do="peek" ${T(`text|${ui.peek ? "Go back to what was waiting for you." : "Put this down, look at the map and your men, and come back to it. Nothing happens meanwhile."}`)}>${ui.peek ? "Go back" : "Look at the city"}</button>` : "");
function top() {
  const st = s!, fc = st.phase === "plan" && !st.over && !settling() ? C.forecast(st) : null, go = (k: C.Counted) => { const n = fc?.[k].n ?? 0; return n ? `<em class="${(k === "dread" ? n > 0 : n < 0) ? "bad" : ""}">${G.sgn(n)}</em>` : ""; };
  const stat = (k: string, label: string, v: number | string, extra = "") => `<div class="stat ${k}" tabindex="0" ${T(k)}>${k === "dread" ? `<img class="emblem" src="${LINK_ART.fear}" alt="">` : emblem(k === "people" ? "bread" : k)}<div class="n"><b data-n="${k}">${typeof v === "number" ? climbing(k, v) : v}</b>${extra}</div><span>${label}</span></div>`;
  const beads: string[] = [], from = Math.max(0, st.landing - 12), to = Math.max(G.endAt(st), st.t);
  for (let t = from; t <= to; t++) beads.push(`<i style="background-image:url(${LINK_ART.plain})" class="${t < st.t ? "past" : t === st.t ? "now" : ""}${t === st.landing ? " landfall" : t > st.landing ? " siege" : ""}${t % 4 === 0 ? " year" : ""}" ${T(`season|${t}`)}></i>`);
  return `<div class="when"><strong>${dateOf(st.t)}</strong><div class="beads">${beads.join("")}</div></div>
<div class="stats">${stat("silver", "Silver", st.silver - G.committed(st), go("silver"))}${stat("people", `People: ${G.PEOPLE(st.people).toLowerCase()}`, st.people, go("people"))}${stat("dread", `Dread: ${G.DREAD(st.dread).toLowerCase()}`, st.dread, go("dread"))}${C.shut(st, "walls") ? "" : stat("walls", "Walls", st.walls, go("walls")) + stat("ships", "Ships", st.ships, go("ships"))}${stat("army", "Army", st.army, go("army"))}</div>
<div class="right">${asideBtn()}<div class="foe${st.landed ? " here" : ""}" tabindex="0" ${T("storm")}>${face(["himilcon", "magon", "hanno"][Math.min(2, st.cycle)])}<div><b data-n="storm">${st.storm}</b><span>${st.landed ? `<i class="wide">${G.foe(st)}. </i>Breaches ${st.breaches} of 3` : `${G.foe(st)}<i class="wide"> lands</i> in ${st.landing - st.t}`}</span></div></div>
<button class="round" data-do="log" ${T("text|Your reign so far")} aria-label="Your reign so far">${icon("court")}</button><button class="round" data-do="sound" ${T(`text|Sound is ${soundOn() ? "on" : "off"}`)} aria-label="Sound">${icon(soundOn() ? "lyre" : "mute")}</button></div>`;
}
/** How a man would do at a spot, for the badge on the map while he's picked. */
function badge(sp: string): string {
  if (ui.sel?.k !== "man" || s!.phase !== "plan") return "";
  if (!sp.startsWith("post:") && G.occupant(s!, sp)) return ""; const pv = G.preview(s!, ui.sel.id, sp); return pv.ok ? ` can ${pv.result}` : " cannot";
}
/** The number on the map: his who's going there, or, if nobody is, the man you've picked. */
const mark = (sp: string) => { const id = G.occupant(s!, sp) ?? (ui.sel?.k === "man" ? ui.sel.id : ""); if (!id) return ""; const pv = G.preview(s!, id, sp); return pv.ok && pv.need !== undefined ? `<span class="odds ${pv.result}">${pv.total}/${pv.need}</span>` : ""; };
function pins() {
  const st = s!, out: string[] = [], pos = (x: number, y: number) => `style="left:${((x / W) * 100).toFixed(2)}%;top:${((y / H) * 100).toFixed(2)}%"`;
  for (const t of Object.values(TOWNS)) {
    const h = st.towns[t.id].holder, war = G.occupant(st, `war:${t.id}`), talk = G.occupant(st, `talk:${t.id}`), who = war ?? talk;
    if (t.id === "syracuse") { out.push(`<div class="town you home" ${pos(t.x, t.y)} ${T("town|syracuse")}><i>${townCoin("syracuse", "you")}</i><span>Syracuse</span></div>`); continue; }
    const act = h !== "you" && G.canMarch(st, t.id) && !st.landed, sp = `war:${t.id}`, best = act && t.talk && (h !== "ally" || st.flags.courted?.town === t.id) && ui.sel?.k === "man" && G.preview(st, ui.sel.id, `talk:${t.id}`).result === "sure" ? `talk:${t.id}` : talk ? `talk:${t.id}` : sp;
    out.push(`<button class="town t-${t.id} ${h}${["sacked", "moved"].includes(st.towns[t.id].fate ?? "") ? " fallen" : ""}${act ? " act" : ""}${act ? badge(best) : ""}${ui.sel?.k === "spot" && ui.sel.id.endsWith(`:${t.id}`) ? " picked" : ""}" ${pos(t.x, t.y)} data-do="spot|${sp}" data-spot="${act ? best : ""}" ${T(`town|${t.id}`)}><i>${townCoin(t.id, h)}</i>${who ? face(who, "token") : ""}<span>${t.name}</span>${act ? mark(best) : ""}</button>`);
  }
  for (const m of st.matters) {
    const d = matterDef(m.id), sp = `matter:${m.uid}`, who = G.occupant(st, sp); jobSkill.set(E.fillE(st, d.title), d.skill);
    out.push(`<button class="job ${who ? "taken" : ""}${d.star ? " star" : ""}${m.siege ? " siege" : ""}${badge(sp)}${ui.sel?.id === sp ? " picked" : ""}" ${pos(...jobAt(m.uid, d.at))} data-do="spot|${sp}" data-spot="${sp}" ${T(`text|${E.fillE(st, d.title)}. Needs ${G.SKILL_NAME[d.skill]} ${m.need}.${d.star ? " Whoever does it will be famous." : ""}`)}>${who ? face(who, "token") : d.id.startsWith("n_") && E.enemy(st) ? face(E.enemy(st)!.face, "token foe-token") : `<i>${emblem(d.skill)}</i>`}<span>${say(d.title)}</span>${mark(sp)}</button>`);
  }
  if (st.landed) { const who = G.occupant(st, "camp"); out.push(`<button class="job camp${badge("camp")}${ui.sel?.id === "camp" ? " picked" : ""}" ${pos(690, 420)} data-do="spot|camp" data-spot="camp" ${T("storm")}>${who ? face(who, "token") : `<i>${icon("carthage")}</i>`}<span>${G.foe(st)}'s camp</span>${mark("camp")}</button>`); }
  return out.join("");
}
/** Jobs near the city would sit on top of each other and of the town's name, so the page nudges them apart. */
function jobAt(uid: string, at: [number, number]): [number, number] {
  const placed: [number, number][] = Object.values(TOWNS).map((t) => [t.x, t.y]); if (s!.landed) placed.push([690, 420]);
  let out: [number, number] = at; // and off the panel of seats, bottom left
  for (const m of s!.matters) {
    let [x, y] = matterDef(m.id).at;
    const keep = () => { x = Math.min(752, Math.max(40, x)); y = Math.min(450, Math.max(34, y)); if (x < 470 && y > 325) y = 325; if (x < 262 && y > 208) x = 262; }; // his label mustn't slide under the seats
    // the nearest open place, looking outward in rings
    keep(); const free = () => !placed.some(([a, b]) => Math.abs(a - x) < 82 && y - b < 62 && b - y < 58), [x0, y0] = [x, y];
    for (let n = 1; n < 160 && !free(); n++) { const a = n * 2.4, r = 9 * Math.sqrt(n); x = x0 + Math.cos(a) * r * 1.5; y = y0 + Math.sin(a) * r; keep(); }
    placed.push([x, y]); if (m.uid === uid) out = [x, y];
  }
  return out;
}
function seats() {
  const st = s!;
  return `<h3>The seats of Syracuse</h3><div class="seatrow">${C.openPosts(st).map((p) => {
    const sp = `post:${p.id}`, who = G.occupant(st, sp), away = st.posts[p.id] && !who, a = st.attacks.find((x) => x.on === p.id), d = a ? { total: G.defence(st, a.on).total + G.readied(st, a.on) } : null, fresh = st.flags.staged && st.t > 0 && C.shut({ ...st, t: st.t - 1 } as State, p.id);
    const pays = !who || a ? "" : p.id === "door" ? `+${isYou(who) ? 3 : G.doorMight(st, who)}` : p.id === "spies" ? "" : /[+]\d+/.exec(G.preview(st, who, sp).gives[0] ?? "")?.[0] ?? "0", ten = who && !isYou(who) && p.id !== "spies" && p.id !== "door" ? Math.min(3, st.men[who].tenure) : 0;
    return `<button class="seat${who ? " full" : " open"}${fresh ? " fresh" : ""}${badge(sp)}${ui.sel?.id === sp ? " picked" : ""}${a ? (d!.total >= a.force ? " held" : " danger") : ""}" data-do="spot|${sp}" data-spot="${sp}" ${T(`post|${p.id}`)}>${who ? face(who, "token") : `<i>${emblem(p.id)}</i>`}${who ? emblem(p.id, "own") : ""}<span>${p.name.replace(/^The |^Your /, "").replace(/^./, (c) => c.toUpperCase())}</span>${pays ? `<b class="pays">${pays}</b>` : ""}${ten ? `<em class="ten" aria-label="${ten} of 3 seasons">${"<i></i>".repeat(ten)}</em>` : ""}${a ? `<b class="raid">${a.force} v ${d!.total}</b>` : away ? '<b class="gone">away</b>' : who ? "" : '<b class="gone">empty</b>'}</button>`; }).join("")}</div>`;
}
/** Whether you hold him, and the catch: a chain can hold a man who hates you. */
const holdName = (id: string) => { const k = C.risk(s!, id).k, l = G.reading(s!, id).label; return k === "held" && l === "Bitter" ? "Held, but bitter" : k === "held" && l === "Hates you" ? "Held, but hates you" : C.RISK[k]; };
/** What he's best at, on his plate, so that you can choose without opening every man. */
const best = (id: string) => { const k = (["war", "silver", "tongue", "secrets"] as Skill[]).map((x) => [G.skillIn(s!, id, x), x] as [number, Skill]).sort((a, b) => b[0] - a[0]); return `${G.SKILL_NAME[k[0][1]]} ${k[0][0]}`; };
function man(id: string) {
  const st = s!, m = st.men[id], r = G.reading(st, id), j = G.jobOf(st, id), int = st.intents.find((i) => i.who === id), hurt = m.hurt > st.t;
  return `<div class="man${ui.sel?.id === id ? " picked" : ""}${j ? "" : " idle"}${hurt ? " hurt" : ""}${st.plot?.known.includes(id) ? " caught" : ""}"><button class="who" data-do="man|${id}" data-man="${id}" ${T(`man|${id}`)}>${face(id, "free")}<b class="might" ${T("might")}>${m.might}</b>${int && agenda(st).some((x) => !x.done && x.tone === "may" && x.do === `man|${id}`) ? `<em class="bang" aria-label="He wants something">!</em>` : ""}<span class="plate lk-edge"><strong>${esc(nm(id))}</strong><small${j ? "" : ` class="bs"`}>${j ? say(spotName(j)) : (hurt ? "Wounded" : `Free: ${best(id)}`)}</small></span></button><span class="mood risk ${C.risk(st, id).k}" ${T(`risk|${id}`)}>${holdName(id)}${m.mood ? `<i class="broke${m.mood === "frank" ? " fine" : ""}" ${T(`mood|${m.mood}`)}>${MOODS[m.mood].name}</i>` : ""}</span>${chainHtml(id)}${tieMark(id)}</div>`;
}
const span = (q: { lo: number; hi: number }) => (q.lo === q.hi ? `${q.lo}` : `${q.lo} to ${q.hi}`);
function tableRow() {
  const st = s!, g = G.guardNow(st), p = span(G.plotGuess(st)).replace(" to ", "–"), t = G.table(st), half = Math.floor(Math.min(7, t.length + 1) / 2), j = st.plan[YOU] ?? G.jobOf(st, YOU);
  const you = `<div class="man you${ui.sel?.id === YOU ? " picked" : ""}${st.hurt > st.t ? " hurt" : ""}"><button class="who" data-do="man|you" data-man="you" ${T("you")}>${face(YOU, "free")}<span class="plate lk-edge"><strong>You</strong><small>${j ? say(spotName(j)) : "In the citadel"}</small></span></button><span class="versus">${C.shut(st, "plot") ? "" : `<span ${T("plot")}>Plot ${st.plot ? `<b>${p}</b>` : "<i>none seen</i>"}</span>`}<span ${T("guard")}>Guard <b>${g}</b></span></span></div>`;
  const chair = t.length < 7 && !C.shut(st, "raise") ? `<div class="man chair${ui.sel?.k === "chair" ? " picked" : ""}"><button class="who" data-do="chair" ${T("text|An empty chair. Raise a new man, for 1 silver and your one order this season.")}><i>+</i><span class="plate lk-edge"><strong>Empty chair</strong><small>Raise a man</small></span></button></div>` : "";
  return `${t.slice(0, half).map(man).join("")}${you}${t.slice(half).map(man).join("")}${chair}`;
}

// ---------- the side panel ----------
function panel() {
  if (settling()) return reportPanel();
  if (!ui.sel) return season();
  if (ui.sel.k === "chair") return chairPanel();
  if (ui.sel.k === "enemy") return enemyPanel();
  if (ui.sel.k === "man") return isYou(ui.sel.id) ? youPanel() : manPanel(ui.sel.id);
  return spotPanel(ui.sel.id);
}
const close = `<button class="x" data-do="back" aria-label="Close">×</button>`;
function season() {
  const st = s!, t = G.table(st), en = E.enemy(st), items = agenda(st), left = items.filter((x) => !x.done), done = items.filter((x) => x.done);
  const enemyRow = en && en.status !== "dead" && en.status !== "seated" && en.status !== "peace" ? `<ul class="list"><li><button class="nemrow" data-do="enemy" ${T(`text|${esc(en.said ?? en.who + ".")}`)}>${face(en.face)}<span><b>${esc(E.enemyFull(en))}</b><br>Your enemy. <em>Might ${en.might}.</em></span></button></li></ul>` : "";
  const wk = G.weakArms(st), tense = !!(st.plot || st.attacks.length || R.rows(st).length);
  const news = C.news(st).map((x) => `<section class="new"><h3>New: ${esc(x.title.replace(/^(The|A|An) /, (q) => q.toLowerCase()))}</h3><p>${say(x.text)}</p></section>`).join("");
  const offers = offerRow("Hang a sword over his head", "The feast of the sword. Once in a reign, seat a man in your place, under a blade on a horsehair. Nobody lies there.", "Hold the feast", "feast", ui.feast) + workRow()
    + offerRow("Ships from Campania", `${st.flags.hired ? "They've come back, and they've told their cousins." : "There are men on them with their own shields, looking for a paymaster."} They'll want feeding.`, `${G.hireCost(st)} silver`, "hire", G.canHire(st), "Army +3.");
  return `<header><h2>${dateOf(st.t)}</h2>${st.t === 0 ? `<p class="lede">${GOAL} Until then, the men at your own table are the danger.</p>` : ""}</header>
${news}${soldiers()}<section class="todo"><h3>${st.t === 0 ? "What to do this season" : "This season"}</h3><ol class="needs">${left.filter((x) => x.tone !== "may").map((x) => needRow(x)).join("")}</ol>${left.some((x) => x.tone === "may") ? `<h4>If you like</h4><ol class="needs opt2">${left.filter((x) => x.tone === "may").map((x) => needRow(x)).join("")}</ol>` : ""}${done.length ? `<ol class="needs fin">${done.map((x) => needRow(x)).join("")}</ol>` : ""}</section>
${st.plot ? plotBox() : st.flags.broken && st.flags.broken.t >= st.t - 1 ? `<section class="over"><h3>The plot is over</h3><p>${esc(nm(st.flags.broken.who))} was the last man in it, and he isn't any more. Nobody is planning to kill you this season, as far as anyone knows.</p></section>` : ""}${plansBox()}${enemyRow}${Sparta.standing(s!) ? `<section class="abroad"><h3>Sparta</h3><p>${esc(Sparta.standing(s!)!)}</p></section>` : ""}
${!wk.length && !st.landed && st.t >= 1 && !C.shut(st, "walls") && !st.cycle ? siegeAhead() : ""}${wk.length ? `<section class="arms"><h3>Not ready for ${G.foe(st)}</h3><p ${T("text|Men in those chairs add to them every season, and a commander with War counts too.")}>${wk.map((x) => `Your ${x.on}: <b>${x.have}</b> against his <b>${x.need}</b>.`).join(" ")}</p></section>` : ""}
${offers ? `<section class="offers"><h3>If you want it</h3>${offers}</section>` : ""}
<section class="heard"><h3>Overheard</h3><div class="said">${face("damocles")}<q>${esc(G.flattery(st).replace(/^"|"$/g, ""))}</q></div>${heard(st, t, tense ? 1 : 2)}</section>`;
}
const needRow = (x: Item) => `<li class="${x.done ? "done" : x.tone}"><button data-do="${esc(x.do)}"><i class="tk"></i><span><b>${esc(x.what)}</b>${x.done ? "" : `<small>${esc(x.why)}</small>`}</span>${x.face ? face(x.face) : x.art ? `<i class="ic">${emblem(x.art) || emblem("bread")}</i>` : ""}</button></li>`;
const GOAL = "<b>Stay alive for four years.</b> Carthage lands in three. Win if you still rule Syracuse when her ships go home, a year after that.";
/** The narrow layout: the season's list comes first, then the men, the seats and the map. */
const phone = () => matchMedia("(max-width:980px)").matches;
/** The same list, short, on the open sea: it stays there whatever you've clicked. */
function pinned() {
  const st = s!; if (st.phase !== "plan" || (!ui.sel && !phone()) || settling()) return "";
  return `${phone() && st.t === 0 ? `<p>${GOAL}</p>` : ""}<h3>This season</h3><ol>${agenda(st).filter((x) => !x.what.startsWith("This year")).slice(0, 7).map((x) => `<li class="${x.done ? "done" : x.tone}"><button data-do="${esc(x.do)}" ${T(`text|${esc(x.why)}`)}><i class="tk"></i>${esc(x.what)}</button></li>`).join("")}</ol>`;
}
/** Where the soldiers stand this season: some of the field army can go to the walls or the harbour. */
function soldiers(only = "") {
  const st = s!; if (!st.landed || st.phase !== "plan" || !st.attacks.length) return "";
  const PLACE = { walls: "Walls", ships: "Harbour", army: "Field" }, rows = (["walls", "ships", "army"] as const).map((on) => ({ on, a: st.attacks.find((x) => x.on === on), n: on === "army" ? G.field(st) : (st.flags.lent?.[on] ?? 0) as number, have: G.defence(st, on).total + G.readied(st, on) })).filter((x) => x.on === "army" || ((x.a || x.n) && (!only || only === x.on)));
  if (rows.length < 2) return "";
  return `<section class="men2"><h3>Where your soldiers stand</h3><ul>${rows.map((x) => `<li><span><b>${PLACE[x.on]}</b><small class="${!x.a ? "" : x.have > x.a.force ? "good" : x.have === x.a.force ? "may" : "bad"}">${x.a ? `${x.have} against ${x.a.force}` : "Not attacked"}</small></span>${x.on === "army" ? `<em>${x.n}</em>` : `<button class="mini" data-do="lend|${x.on}|-2" ${x.n ? "" : "disabled"} aria-label="Two fewer to the ${PLACE[x.on].toLowerCase()}">−</button><em>${x.n}</em><button class="mini" data-do="lend|${x.on}|2" ${G.field(st) > 0 ? "" : "disabled"} aria-label="Two more to the ${PLACE[x.on].toLowerCase()}">+</button>`}</li>`).join("")}</ul><p class="hint">They go back to the field when the season ends.</p></section>`;
}
/** What the siege will ask for, from the first year on. */
function siegeAhead() {
  const st = s!, need = G.blow(st), row = (["walls", "ships", "army"] as const).map((on) => ({ on, have: G.defence(st, on).total }));
  return `<section class="ahead"><h3>If ${G.foe(st)} came today</h3><p>Each season he'd bring about <b>${need}</b> against the weakest of these.</p><ul>${row.map((x) => `<li ${T(`text|${{ walls: "Your walls", ships: "Your ships", army: "Your army" }[x.on]}, and the War of the man in that seat. Three breaches and the city falls.`)}><span>${{ walls: "Walls", ships: "Harbour", army: "Field" }[x.on]}</span><i style="--w:${Math.min(100, (x.have / need) * 100)}%"></i><b>${x.have}</b></li>`).join("")}</ul></section>`;
}
/** One line for a thing you may buy or start: what it is on the left, the button on the right, and the rest when you point at it. */
function offerRow(name: string, tip: string, label: string, does: string, show = true, gives = "", ok = true) { return show ? `<div class="offer"><span ${T(`text|${esc(tip)}`)}><b>${esc(name)}</b>${gives ? `<br>${esc(gives)}` : ""}</span><button class="go quiet" data-do="${does}" ${ok ? "" : "disabled"}>${esc(label)}</button></div>` : ""; }
function heard(st: State, t: string[], n: number) { const vow = (id: string) => +(st.flags.vows?.[id]?.t === st.t); /* a promise is said where you'll hear it */ const ids = t.filter((id) => st.barks[id]).sort((a, b) => vow(b) - vow(a) || ((st.seed + st.t * 7 + a.length * 5 + a.charCodeAt(1)) % 13) - ((st.seed + st.t * 7 + b.length * 5 + b.charCodeAt(1)) % 13)).slice(0, n); return ids.map((id) => `<button class="said" data-do="man|${id}">${face(id)}<q>${esc(st.barks[id].replace(/^"|"$/g, ""))}</q></button>`).join(""); }
function workRow() {
  const st = s!, w = GW.work(st), ok = GW.afford(st);
  if (!w) return offerRow("Build something great", "One in a reign: 4 silver a season for three seasons, and one of your men in charge of it.", ok ? "See the plans" : "Needs 4 silver", "work|start", GW.canStart(st) && st.silver >= GW.PRICE, "", ok);
  const d = GW.workDef(w.id), left = GW.STAGES - w.paid; if (!left) return "";
  const here = st.men[w.who]?.status === "table";
  return `<div class="offer work"><span ${T(`text|${esc(d.does)}.`)}><b>${esc(d.name)}</b><span class="stages" aria-label="${w.paid} of 3 paid">${[0, 1, 2].map((i) => `<i class="${i < w.paid ? "on" : ""}"></i>`).join("")}</span>${here ? `${nm(w.who)} has charge of it, and grows by it.` : "It has stopped. Nobody has charge of it."}</span>${w.last < st.t ? `<button class="go quiet" data-do="work|pay" ${ok ? "" : "disabled"}>${ok ? "Pay 4 silver" : "Needs 4 silver"}</button>` : `<em>Paid</em>`}</div>`;
}
/** The men with plans of their own: what they've left behind them, and who it could be. */
function plansBox() {
  const st = s!; return R.rows(st).filter((x) => !(x.who && st.plot?.members.includes(x.who))).map((x) => {
    const last = x.traces[x.traces.length - 1], old = x.traces.slice(0, -1), men = x.who ? [x.who] : x.suspects;
    return `<section class="plans"><h3 ${T(`text|${x.tip}`)}>${esc(x.title)}</h3>${x.who ? `<p>${esc(x.text)}</p>` : ""}<p class="hint">One man's own scheme. It isn't the plot${x.who && st.plot ? ", and he isn't known to be in it" : ""}.</p><p class="trace"><b>${dateOf(last.t)}.</b> ${esc(last.text)}</p>${old.length ? `<p class="hint"><span tabindex="0" ${T(`text|${old.map((c) => `${dateOf(c.t)}: ${esc(c.text)}`).join(" ")}`)}>${old.length === 1 ? "One earlier sign" : `${old.length} earlier signs`}</span></p>` : ""}<div class="could"><span>${x.who ? "It's him." : men.length === 1 ? "It could only be" : men.length === G.table(st).length ? "It could be anyone." : "It could be"}</span>${men.map((id) => `<button data-do="man|${id}" class="${x.who ? "known" : ""}" aria-label="${esc(nm(id))}" ${T(`text|${x.who ? `It's ${nm(id)}. You know that for certain. ${esc(x.text)}` : `Nothing clears ${nm(id)}.`}`)}>${face(id)}</button>`).join("")}</div></section>`; }).join("");
}
/** What would happen tonight if this man were one of them. */
function ifs(ids: string[]) {
  const st = s!, q = G.plotGuess(st), all = G.guardNow(st), sure = st.plot!.known; if (!ids.length || ids.length > 3 && !sure.length) return "";
  return `<ul class="ifs">${ids.map((id) => { const door = st.posts.door === id && !G.away(st, id), you = all - (door ? G.doorMight(st, id) : 0), out = G.away(st, id), bad = q.lo > you, may = !bad && q.hi > you; return `<li class="${out ? "good" : bad ? "bad" : may ? "may" : "good"}"><button data-do="man|${id}">${face(id)}<span><b>${sure.includes(id) ? `${nm(id)} is in it` : `If it's ${nm(id)}`}</b><small>${out ? "He's out of the city, so he can't strike." : door ? "He's on your door, and he opens it." : bad ? "They'd be stronger than your guard." : may ? "They might be stronger than your guard." : "Your guard would hold tonight."}</small></span>${out ? "" : `<em><small>${span(q)} against ${you}</small>${bad ? "Too thin" : may ? "Maybe too thin" : "Enough"}</em>`}</button></li>`; }).join("")}</ul>`;
}
function plotBox() {
  const st = s!, p = st.plot!, g = G.guardNow(st), t = G.table(st), q = G.plotGuess(st), bad = q.hi >= g, sure = q.lo >= g, top = Math.max(q.hi, g, 1);
  const row = t.map((id) => ({ id, n: p.clues.filter((c) => G.seems(st, id, c)).length, q: p.clues.filter((c) => G.seems(st, id, c) === null).length, k: p.known.includes(id) })).sort((a, b) => +b.k - +a.k || b.n + b.q / 2 - a.n - a.q / 2);
  return `<section class="plot${bad ? " bad" : ""}"><h3>Who wants you dead?</h3><p class="hint">Men at your own table have agreed to kill you. They come when they're stronger than your guard.</p><div class="weigh"><span style="--w:${(q.hi / top) * 100}%;--lo:${(q.lo / q.hi) * 100}%" class="pl" ${T("plot")}><b>${span(q)}</b> strong</span><span style="--w:${Math.min(100, (g / top) * 100)}%" class="gd" ${T("guard")}><b>${g}</b> on guard</span></div>
${(() => { const dr = st.posts.door; if (row.filter((x) => x.k || x.n + x.q === p.clues.length).length <= 3 || !dr || isYou(dr) || G.away(st, dr) || !p.clues.every((c) => G.seems(st, dr, c) !== false) && !p.known.includes(dr)) return ""; const w = g - G.doorMight(st, dr); return `<p class="warn">${nm(dr)} is on your door${p.known.includes(dr) ? ", and he's in it. That leaves" : ". If he's one of them, you have"} ${w} on guard, not ${g}.</p>`; })()}${bad ? `<p class="warn">${st.t - p.born < 2 ? `They ${sure ? "are" : "may be"} strong enough, but they aren't ready. You have this season to act.` : sure ? "If nothing changes, they'll come this season." : "They may be strong enough to come this season."}</p>` : ""}${p.grew ? `<p class="grew">${esc(p.grew)}</p>` : ""}<p class="clueline">${p.clues.length ? "" : "You know nothing about him yet"}${p.clues.slice(-5).map((c, i) => `<span>${esc(i ? c.text.replace(/^One of them /, "one ") : c.text).replace(/\.$/, "")}</span>`).join("; ")}.</p>
<div class="suspects" aria-label="How many clues fit each man">${row.map((x) => `<button data-do="man|${x.id}" class="${x.k ? "known" : x.n === p.clues.length ? "all" : x.n + x.q === p.clues.length ? "may" : ""}" ${T(`text|${x.k ? `${nm(x.id)} is in it. You know that for certain.` : `${x.n} of ${p.clues.length} clues fit ${nm(x.id)}.${x.q ? ` You don't know enough about him to judge ${x.q === 1 ? "one of them" : `${x.q} of them`}. Spies, or a debt, would tell you.` : ""}`}`)}>${face(x.id)}<b>${x.k ? "In it" : `${x.n}/${p.clues.length}${x.q ? "?" : ""}`}</b></button>`).join("")}</div>${ifs(row.filter((x) => x.k || (x.n + x.q === p.clues.length && p.clues.length)).slice(0, 4).map((x) => x.id))}${narrow(row.filter((x) => !x.k && x.n + x.q === p.clues.length).map((x) => x.id))}</section>`;
}
/** How to find out more, when more than one man fits. */
function narrow(ids: string[]) {
  const st = s!; if (ids.length < 2 || st.plot!.known.length) return "";
  const ways = [...(C.shut(st, "watch") || st.watch ? [] : ["have one of them watched"]), ...(ids.some((x) => st.men[x].owes) ? ["call in a debt"] : []), ...(st.posts.spies || C.shut(st, "spies") ? [] : ["put a man on the spies"])];
  return `<p class="hint">${ids.length} men fit what you've heard. ${ways.length ? `To find out more, ${ways.join(", or ")}.` : st.watch ? "Your man is watching one of them. You'll hear when the season ends." : "Your spies will bring more when the season ends."}</p>`;
}
/** Which skill each job on the map asked for, so the season's report can show its medal. */
const jobSkill = new Map<string, string>();
const skillsRow = (id: string) => `<div class="skills">${(["war", "silver", "tongue", "secrets"] as Skill[]).map((k) => `<div ${T(`skill|${k}`)}><span>${G.SKILL_NAME[k]}</span>${pips(G.skillIn(s!, id, k))}</div>`).join("")}</div>`;
const cap1 = (x: string) => x.replace(/^./, (c) => c.toUpperCase());
/** An order that doesn't change where he stands, said in words. */
const still = (k: C.Risk["k"]) => ({ could: `he <i class="risk could">could still turn</i>`, would: `he'd still be <i class="risk would">ready to turn</i>`, says: `he'd still only <i class="risk says">say he's loyal</i>`, held: `he'd still be <i class="risk held">held</i>`, in: `he'd still be <i class="risk in">in the plot</i>` })[k];
function order(kind: Decree["kind"], who: string, label: string, sub: string) {
  const st = s!, i = G.decreeInfo(st, { kind, who }), now = C.risk(st, who), then = i.ok ? C.after(st, { kind, who }) : null, key = `${kind}|${who}`, grave = ["kill", "example"].includes(kind);
  return `<button class="order${grave ? " grave" : ""}" ${i.ok ? T(`text|${esc(i.gives.join(". "))}.`) : "disabled"} data-do="${grave && ui.sure !== key ? `sure|${key}` : `order|${key}`}"><b>${grave && ui.sure === key ? "Say it again, and it's done" : label}${i.cost ? `<small>${i.cost} silver</small>` : ""}</b><span>${i.ok ? sub : esc(i.why)}</span>${then ? `<span class="then">${then.k === now.k ? (now.k === "held" ? "You hold him already, so this can wait." : now.k === "says" ? "If he means what he says, you hold him already." : `Not enough by itself: ${still(then.k)}${then.need > now.need ? `. It makes him mightier, so he'd need ${then.need} and not ${now.need}` : ""}`) : `<i class="risk ${now.k}">${C.RISK[now.k]}</i> becomes <i class="risk ${then.k}">${C.RISK[then.k]}</i>`}</span>` : ""}${i.ok ? chips(then ? i.gives.filter((x) => BAD.test(x) || /−|Dread|^Might/.test(x)) : i.gives) : ""}</button>`;
}
function manPanel(id: string): string {
  const st = s!, m = st.men[id], d = MEN[id]; if (!m || m.status !== "table") { ui.sel = null; return season(); }
  const r = G.reading(st, id), ls = G.links(st, id), int = st.intents.find((i) => i.who === id), j = G.jobOf(st, id), plan = st.phase === "plan";
  const mem = m.log.filter((x) => x.love).slice(-4).reverse();
  const evs = st.plot ? (st.plot.known.includes(id) ? "He's in the plot. You know it for certain." : (() => { const n = st.plot!.clues.filter((c) => G.seems(st, id, c)).length; return `${n} of ${st.plot!.clues.length} clues fit him.`; })()) : "";
  const call = (c: Call, label: string) => { const i = G.callInfo(st, id, c); return `<button class="order" ${i.ok ? "" : "disabled"} data-do="call|${id}|${c}"><b>${label}<small>1 debt</small></b><span>${i.ok ? i.gives : i.why}</span>${i.ok && c === "small" ? (() => { const now = C.risk(st, id), then = C.risk(st, id, -G.humbled(st, id), -1, -2); return `<span class="then">${then.k === now.k ? cap1(still(then.k)) : `<i class="risk ${now.k}">${C.RISK[now.k]}</i> becomes <i class="risk ${then.k}">${C.RISK[then.k]}</i>`}</span>`; })() : ""}</button>`; };
  if (C.shut(st, "try") && ui.tab === "break" || C.shut(st, "bind") && !m.owes && ui.tab === "pull") ui.tab = "bind";
  const only = (k: string, x: () => string) => (C.shut(st, k) ? "" : x());
  const tabs = { bind: () => order("honour", id, "Do him a favour", "The cheapest way to win a man. A crown, or a front seat at the theatre.") + only("bind", () => order("bind", id, "Marry him into your house", id === "leptines" && st.flags.brides ? "The strongest tie there is. She's his own niece, and in these families it's done." : st.flags.brides ? `The strongest tie there is. You have ${st.flags.brides === 1 ? "one girl" : `${["no", "one", "two", "three"][st.flags.brides] ?? st.flags.brides} girls`} left to marry off.` : "You have nobody left to marry off.")) + only("oath", () => order("oath", id, "Ask for the great oath", "Costs no silver, and holds him hard. If you ever break your side of it, every other oath goes too.")) + only("hostage", () => order("hostage", id, "Bring his son to court", "A strong tie, and he'll never forgive it. You say that it's for the boy's education.")),
    pull: () => call("truth", "\"Tell me the truth\"") + call("small", "\"Turn your honours down\"") + call("walk", "\"Whatever it is, leave it tonight\"") + (R.rows(st).length || R.planOf(st, id)?.known ? (() => { const i = R.accuseInfo(st, id); return `<button class="order" ${i.ok ? "" : "disabled"} data-do="accuse|${id}"><b>\"I know what you're doing\"<small>no debt</small></b><span>${esc(i.ok ? i.gives : i.why)}</span></button>`; })() : ""),
    break: () => order("try", id, "Put him on trial", "Kill him by law, if the table votes guilty. If they don't, he walks out stronger.") + (ui.other ? `<div class="order pick"><b>Against whom?</b><div class="faces">${G.table(st).filter((x) => x !== id && !G.isRival(st, x, id)).map((x) => `<button data-do="odds|${id}|${x}">${face(x)}<span>${nm(x)}</span></button>`).join("")}</div></div>` : `<button class="order" ${G.decreeInfo(st, { kind: "odds", who: id }).ok ? "" : "disabled"} data-do="other"><b>Set him against a friend</b><span>Two enemies won't join the same plot.</span></button>`) + order("strip", id, "Cut him down", "For a man who has grown too strong. His titles are read out and taken back.") + order("kill", id, "Have him killed", "Certain, and tonight. Everyone will know.") + order("example", id, "Wipe out his house", "Him, his sons and his brothers. It ends any plot, and none starts for a year. Once in a reign.") };
  return `${close}<header class="mh${st.plot?.known.includes(id) ? " caught" : ""}">${face(id, "big free")}<div><h2>${esc(d.name)}</h2><p>${esc(d.who)}. <i ${T(`source|${d.kind}|${d.source ?? ""}`)}>${d.kind === "history" ? "Real" : "Invented"}</i></p><p class="line">${esc(d.line)}</p>${m.titles.length || m.scars.length ? `<p class="titles">${[...m.titles, ...m.scars].map((x) => esc(x.replace(/^./, (c) => c.toUpperCase()))).join(". ")}.</p>` : ""}</div></header>
${stand(id)}<div class="facts two"><div ${G.armyMen(st, id) ? T(`text|He has your army. In a plot, ${G.armyMen(st, id)} more would come from the soldiers he drills. It grows as the army does.`) : T("might")}><span>Might</span><b>${m.might}${G.armyMen(st, id) ? ` <small>+${G.armyMen(st, id)} army</small>` : ""}</b></div><div ${T(m.wantKnown ? `want|${m.want}` : "wantq")}><span>Wants</span><b>${m.wantKnown ? WANTS[m.want].name : "Unknown"}</b></div></div>
${skillsRow(id)}
${plan ? `<div class="acts"><p class="job">${j ? `This season: <b>${say(spotName(j))}</b>` : "He has nothing to do, and he likes you less for it every season."}${st.plan[id] || G.postOf(st, id) ? ` <button class="mini" data-do="free|${id}" ${st.plan[id] ? "" : T("term|seat")}>${st.plan[id] ? "Call him back" : "Take the seat away"}</button>` : ""}${!C.shut(st, "watch") && G.occupant(st, "post:spies") && G.occupant(st, "post:spies") !== id ? ` <button class="mini${st.watch === id ? " on" : ""}" data-do="watch|${id}" ${T("text|Your spymaster follows him instead of hunting for clues. You'll learn what he feels, what he wants, and whether he's in it.")}>${st.watch === id ? "Being watched" : "Have him watched"}</button>` : ""}</p><p class="hint">${phone() ? `To ${j ? "move" : "use"} him, close this and tap` : j ? "To move him, click" : "To use him, click"} a seat, a job or a town on the map.</p>${leaving(id)}
<div class="tabs" role="tablist">${(["bind", "pull", "break"] as const).filter((x) => (x !== "break" || !C.shut(st, "try")) && (x !== "pull" || m.owes || !C.shut(st, "bind"))).map((t) => `<button role="tab" aria-selected="${ui.tab === t}" data-do="tab|${t}" ${T(`term|${t}`)}>${{ bind: "Win him", pull: `He owes you${m.owes ? `: ${m.owes}` : ""}`, break: "Get rid of him" }[t]}</button>`).join("")}</div>${st.decreeUsed && ui.tab !== "pull" ? `<p class="hint">You've given your one order this season.</p>` : ui.tab !== "pull" ? `<p class="hint">One order a season, for one man.</p>` : `<p class="hint">Ask for what he owes. It uses up a debt, but not your order.</p>`}<div class="orders">${tabs[ui.tab]()}</div></div>` : ""}
${int || evs ? `<p class="note">${int ? (int.kind === "seat" ? `He wants ${esc(POSTS.find((p) => p.id === int.post)!.name.toLowerCase())} this season.` : int.kind === "feast" ? (G.away(st, id) || st.watch === id ? "He meant to feast the soldiers this season. Now he can't." : "He's feasting the soldiers this season, unless he's sent away or watched.") : `He's about to fall out with ${nm(int.other!)}.`) : ""} ${evs}</p>` : ""}
${st.flags.holds?.[id] ? `<p class="note hold" ${T("text|He did something for you, and he could tell the city. He'll come and ask for something. What he knows dies with him.")}>He knows about <b>${({ stairs: "the stairs", corn: "the dear winter", letter: "the letter with the soft wax", spring: "the spring at Dascon", boy: "how the boy came here" } as Record<string, string>)[st.flags.holds[id]]}</b>.</p>` : ""}
${plan ? seatNote(id) : ""}<p class="traits">${m.mood ? `<span class="broke${m.mood === "frank" ? " fine" : ""}" ${T(`mood|${m.mood}`)}>${MOODS[m.mood].name}</span>` : ""}${m.traits.map((t) => `<span ${T(`trait|${t}`)}>${TRAITS[t].name}</span>`).join("")}</p><details class="about"><summary>More about ${esc(nm(id))}</summary>${st.barks[id] ? `<blockquote>${esc(st.barks[id])}</blockquote>` : ""}${tiesHtml(id)}
${(() => { const h = [...storyOf(st, id), ...grudgesOf(st, id)]; return h.length ? `<section class="mem"><h3>His story so far</h3>${h.map((x) => `<p>${say(x)}</p>`).join("")}</section>` : ""; })()}
${mem.length ? `<section class="mem"><h3>He remembers</h3><ul>${mem.map((x) => `<li class="${x.love > 0 ? "up" : "down"}">${esc(x.why.replace(/^./, (c) => c.toUpperCase()))}<small>${dateOf(x.t)}</small></li>`).join("")}</ul></section>` : ""}</details>`;
}
/** Everything you've heard about the plot could be about him, and you don't know yet. */
const fits = (id: string) => { const p = s!.plot; return !!p && p.clues.length > 0 && !p.known.includes(id) && p.clues.every((c) => G.seems(s!, id, c)); };
/** The one thing to know about a man: is he held, and the sum behind it. */
function stand(id: string) {
  const st = s!, m = st.men[id], r = C.risk(st, id), l = G.reading(st, id).label, span2 = (a: number, b: number) => (a === b ? G.sgn(a) : `${G.sgn(a)} to ${G.sgn(b)}`);
  const says = r.k === "in" ? `You know it for certain. ${esc(G.between(st, id).join(" "))}`.trim() : m.mood === "vengeful" ? "He'll join any plot, whatever holds him." : r.k === "held" ? (fits(id) ? "You seem to hold him, but what you've heard about the plot fits him." : "You hold him for now. A friend could still talk him into something.") : r.k === "says" ? "If he means it, you hold him. One man at your table is a good liar." : r.k === "could" ? (r.masked ? "He's afraid of you, so you can't tell what he feels." : "He's close to the line.") : "He'd join a plot tomorrow.";
  const sure = G.reading(st, id).sure, f = m.found, knew = f && !sure && st.t - f.t <= 8 && f.label !== l ? ` You last knew for certain in ${dateOf(f.t).replace(/^./, (c) => c.toLowerCase())}: ${({ "Hates you": "he hated you", Bitter: "he was bitter", Unsure: "he was undecided", Loyal: "he was loyal", Devoted: "he was devoted" } as Record<string, string>)[f.label]}.` : "";
  const feels = r.masked && l !== "Says he's loyal" ? "Hides what he feels" : ({ "Hates you": "Hates you", Bitter: "Bitter", Unsure: "Undecided about you", Loyal: sure ? "Loyal" : "Seems loyal", Devoted: sure ? "Devoted" : "Seems devoted", "Says he's loyal": "Says he's loyal" } as Record<string, string>)[l] ?? l;
  return `<div class="stand ${r.k}" ${T(`risk|${id}`)}><b>${holdName(id)}</b><span>${says}${r.need > 2 && r.k !== "in" ? " He wants your chair, so he's harder to hold." : ""}${st.t <= 2 && ["Hates you", "Bitter"].includes(l) && !m.log.some((x) => x.love < 0) ? " He disliked you before you took power." : ""}${knew}</span><ul><li>${feels}<b>${span2(r.lo, r.hi)}</b></li>${G.links(st, id).map((x) => `<li ${T(`link|${x.kind}`)}><img src="${LINK_ART[x.kind]}" alt="">${esc(x.name)}<b>${G.sgn(x.n)}</b></li>`).join("")}<li class="tot">Hold<b>${r.lo === r.hi ? r.lo + r.chain : `${r.lo + r.chain} to ${r.hi + r.chain}`}</b><i>needs ${r.need}</i></li></ul></div>`;
}
/** What he'd be if you took his seat away and gave him nothing. */
function leaving(id: string) {
  const st = s!; if (!G.postOf(st, id) || st.plan[id]) return ""; const now = C.risk(st, id), then = C.risk(st, id, -C.moveCost(st, id, null), -1);
  return then.k === now.k || then.k === "held" ? "" : `<p class="hint">Without his seat: <i class="risk ${now.k}">${C.RISK[now.k]}</i> becomes <i class="risk ${then.k}">${C.RISK[then.k]}</i>.</p>`;
}
/** How long he's had his seat, and what taking it away would do to him. */
function seatNote(id: string) {
  const st = s!, m = st.men[id], p = G.postOf(st, id); if (!p || st.plan[id]) return ""; const n = m.tenure, c = C.moveCost(st, id, null);
  return `<p class="ten3">${pips(Math.min(3, n), 3)} ${n >= 3 ? `He knows the work: ${p === "door" || p === "spies" ? "" : "+1 a season. "}Take it away and he resents it: heart −${c}.` : `${n} of 3 seasons. After three, ${p === "door" || p === "spies" ? "" : "he brings in 1 more, and "}his might grows by 1.${c ? ` Take it away and he likes you less: heart −${c}.` : ""}`}</p>`;
}
function youPanel() {
  const st = s!, j = G.jobOf(st, YOU);
  return `${close}<header class="mh">${face(YOU, "big free")}<div><h2>Dionysius</h2><p>${st.cycle ? "Tyrant of Syracuse" : "General with full powers. It was voted."}</p><p class="line">A clerk, once.</p></div></header><p class="traits">${st.traits.map((t) => `<span ${T(`yours|${t}`)}>${YOURS[t].name}</span>`).join("")}</p>${skillsRow(YOU)}
${held(st).length ? `<section class="creed"><h3>What you live by</h3>${held(st).map((x) => `<blockquote>“${esc(x.quote)}”<small>${esc(x.source)}</small></blockquote>${`<p class="fxs"><span class="fx good">${esc(x.gain)}</span><span class="fx bad">${esc(x.cost)}</span></p>`}`).join("")}</section>` : ""}
<section><h3>Your guard tonight: ${G.guardNow(st)}</h3><ul class="sum">${G.guardParts(st).map((p) => `<li><span>${esc(p.label)}</span><b>${G.sgn(p.n)}</b></li>`).join("")}</ul></section>
<p class="note">${j ? `This season: <b>${say(spotName(j))}</b>.` : "You're staying in the citadel."} You can take a seat, or go yourself.${held(st).some((x) => x.id === "archytas") ? "" : " Leave the city and your guard drops by 3."}${j ? ` <button class="mini" data-do="free|you">Stay home</button>` : ""}</p><p class="hint">Pick a seat, a town or a job on the map to go there.</p>`;
}
function enemyPanel() {
  const st = s!, e = E.enemy(st); if (!e) return season();
  return `${close}<header class="mh caught">${face(e.face, "big free")}<div><h2>${esc(E.enemyFull(e))}</h2><p>${esc(e.who)}.</p><p class="line">${esc(e.line)}</p>${e.scars.length ? `<p class="titles">${e.scars.map(esc).join(". ")}.</p>` : ""}</div></header>
<div class="facts"><div ${T("text|His riders, his silver and his friends. It grows when nobody stops him and shrinks when somebody does. When Carthage lands he brings half of it to them.")}><span>Might</span><b>${e.might}</b></div><div ${T("text|Beat him at what he tries, and he gets away with a few men. The fourth time he's taken alive.")}><span>Beaten</span><b>${e.beaten} of ${E.TAKEN}</b></div></div>${e.said ? `<p class="lede">${esc(e.said)}</p>` : ""}
<section class="mem"><h3>What he has against you</h3><ul>${[...e.grudges].reverse().map((x) => `<li class="down">${esc(x.text)}<small>${x.t ? dateOf(x.t) : "405 BC"}</small></li>`).join("")}</ul></section>
<p class="note">${e.status === "caught" ? "He's in your quarries." : `Beat him down to nothing, or four times, and you'll take him alive. Take Aetna and you take his house.`}</p>`;
}
function chairPanel() {
  const st = s!;
  return `${close}${panelHead("chair")}<header><h2>An empty chair</h2><p class="lede">You make him, so he owes you. That's one debt on the first day. 1 silver, and your order for the season.</p></header><div class="orders">${G.candidates(st).filter(Boolean).map((id) => { const i = G.decreeInfo(st, { kind: "raise", who: id }), d = MEN[id]; return `<button class="order cand" ${i.ok ? "" : "disabled"} data-do="order|raise|${id}">${face(id, "free")}<b>${esc(d.name)}</b><span>${i.ok ? `${esc(d.who)}. ${esc(d.line)}` : esc(i.why)}</span><span class="sk">${(["war", "silver", "tongue", "secrets"] as Skill[]).map((k) => `<i>${G.SKILL_NAME[k]}${pips(d.skills[k])}</i>`).join("")}</span></button>`; }).join("")}</div>`;
}
/** What ties him to the others. You see one end only until a man who's paid to look has looked. */
function tiesHtml(id: string) {
  const st = s!, T2 = T_.tiesOf(st, id), rows: string[] = [];
  for (const x of T2) {
    const o = x.a === id ? x.b : x.a;
    if (!x.known) { if (x.b === id) rows.push(`<li><i>?</i><span>Somebody paid his debts. Have him watched and you'll learn who.</span></li>`); continue; }
    const buy = x.kind === "debt" && x.b === id && st.phase === "plan" ? `<button class="mini" ${st.silver - G.committed(st) >= T_.COST ? "" : "disabled"} data-do="buydebt|${id}" ${T("text|Pay what he owes, and he owes you instead. It doesn't use your order.")}>Buy the debt, ${T_.COST} silver</button>` : "";
    rows.push(`<li>${face(o)}<span>${x.kind === "marriage" ? `His house is married to <b>${nm(o)}</b>'s` : x.a === id ? `<b>${nm(o)}</b> owes him money` : `He owes <b>${nm(o)}</b> money`}.${buy}</span></li>`);
  }
  for (const o of G.table(st)) if (o !== id) { if (G.isRival(st, id, o)) rows.push(`<li>${face(o)}<span>He and <b>${nm(o)}</b> are enemies.</span></li>`); else if (G.isFriend(st, id, o)) rows.push(`<li>${face(o)}<span>He and <b>${nm(o)}</b> are friends.</span></li>`); }
  return rows.length ? `<section class="ties"><h3 ${T("text|Money and marriage between the men. Hurt one and the other feels it. If one plots, he brings in the men who owe him and the men he's married to.")}>Ties to the others</h3><ul>${rows.join("")}</ul></section>` : "";
}
/** On the table row, when one man is picked: what each of the others is to him. */
function tieMark(id: string) {
  const st = s!, p = ui.sel?.k === "man" ? ui.sel.id : ""; if (!p || p === id || isYou(p) || isYou(id)) return "";
  const x = T_.tied(st, p, id); if (x?.known) return `<em class="tie ${x.kind}">${x.kind === "marriage" ? "Kin by marriage" : x.a === id ? `${nm(p)} owes him` : `Owes ${nm(p)}`}</em>`;
  return G.isRival(st, p, id) ? `<em class="tie foe">Enemy</em>` : G.isFriend(st, p, id) ? `<em class="tie">Friend</em>` : "";
}
function spotPanel(sp0: string) {
  const st = s!; let sp = sp0; const [k0, arg] = sp.split(":");
  if (k0 === "matter" && !st.matters.some((m) => m.uid === arg)) { ui.sel = null; return season(); }
  let title = "", text = "", need = "", extra = "";
  if (k0 === "matter") { const m = st.matters.find((x) => x.uid === arg)!, d = matterDef(m.id); title = d.title; text = d.text; need = `<p class="need" ${T(`skill|${d.skill}`)}>Needs <b>${G.SKILL_NAME[d.skill]} ${m.need}</b>${d.star ? ". Whoever does it will be famous" : ""}.</p><div class="stakes"><div><span>Done</span>${chips(G.fxText(st, d.win))}</div><div><span>Not done</span>${chips(G.fxText(st, d.lose))}</div></div>`; extra = d.source ? `<p class="src">Real: ${esc(d.source)}</p>` : ""; }
  else if (k0 === "post") { const d = POSTS.find((p) => p.id === arg)!, a = st.attacks.find((x) => x.on === arg); title = d.name; text = `${d.seat}. ${C.rule(arg)}`; need = a ? `<p class="need"><b>${G.foe(st)} comes here with ${a.force}.</b> You have ${G.defence(st, a.on).total + G.readied(st, a.on)}.</p>${arg === "army" ? "" : soldiers(arg)}` : `<p class="need" ${d.skill === "might" ? T("might") : T(`skill|${d.skill}`)}>Look for <b>${d.skill === "might" ? "might" : G.SKILL_NAME[d.skill as Skill]}</b>${["walls", "ships", "army"].includes(arg) ? ". When Carthage attacks here, his War counts instead" : ""}.</p>${arg === "spies" ? "" : `<p class="hint">After three seasons in ${arg === "door" ? "a seat a man's might grows by 1" : "the seat a man brings in 1 more, and his might grows by 1"}.</p>`}`; const gone = st.posts[arg]; if (gone && !isYou(gone) && G.away(st, gone)) extra += `<p class="note">${nm(gone)} has this seat, and he's out on your work this season. If somebody sits in for him he won't hold it against you, but the seat is that man's afterwards.</p>`; if (arg === "army" && st.army >= 8) extra += `<p class="note">An army this big listens to the man who drills it. If he joined a plot, <b>${G.armySway(st)}</b> more would come with him. In your own hands it threatens nobody but Carthage.</p>`; if (arg === "spies" && st.watch) extra = `<p class="note">Watching ${nm(st.watch)} this season. <button class="mini" data-do="watch|">Stop</button></p>`; }
  else if (k0 === "camp") { title = `${G.foe(st)}'s camp`; text = "Tents to the horizon, on the wettest ground in Sicily. Break it and it's over."; need = `<p class="need">Army and general need <b>${G.campNeed(st)}</b>. You have an army of ${st.army}.${G.fresh(st) ? " His men are fresh this season, and that adds 5." : ""}</p>`; }
  else {
    const t = TOWNS[arg], h = st.towns[arg], wooed = st.flags.courted?.town === arg, can = t.talk && (h.holder !== "ally" || wooed) && h.holder !== "you"; title = t.name; if (!can) ui.way = "war"; sp = `${ui.way}:${arg}`;
    text = { you: h.fate === "sacked" ? "Yours, and burnt. It pays nothing." : h.fate === "moved" ? "Yours, and empty. Its people live in Syracuse." : h.fate === "settled" ? "Yours. Your old soldiers live in the good houses." : "Yours, and grateful, on the whole.", ally: wooed ? "Your ally, for now. There's a Carthaginian staying with the chief magistrate, and he's paying for the festival. Send an envoy this season, or they'll go." : "Your ally. Pays a silver a season.", free: "Free, and hoping you're busy.", tribute: "Pays Carthage to be left alone.", carthage: "Carthaginian. Take it and he comes a season sooner, and weaker.", exiles: t.note ?? "" }[h.holder];
    if (h.holder === "you") return `${close}${panelHead(arg)}${bigCoin(arg, h.holder)}<header><h2>${t.name}</h2><p class="lede">${text}</p></header>${t.blocks ? `<p class="note">It stands in ${G.foe(st)}'s way. He'll land ${t.blocks} weaker if you still hold it.</p>` : ""}`;
    if (can) extra = `<div class="tabs"><button aria-selected="${ui.way === "war"}" data-do="way|war">March on it</button><button aria-selected="${ui.way === "talk"}" data-do="way|talk">Send an envoy</button></div>`;
    need = ui.way === "war" ? `<p class="need" ${T("army")}>Army and general need <b>${G.townNeed(st, arg)}</b>. You have an army of ${st.army}.</p>` : `<p class="need" ${T("skill|tongue")}>An envoy needs <b>${G.talkNeed(st, arg)}</b>: his Speech, and ${Math.floor(st.people / 3)} for your good name.</p>`;
    if (!G.canMarch(st, arg)) need += `<p class="note">You can't reach it yet. Hold ${(t.near ?? []).filter((n) => n !== "syracuse").map((n) => TOWNS[n].name).join(" or ")} first.</p>`;
  }
  const back = st.backing[sp] ?? 0, cur = G.occupant(st, sp), canBack = k0 !== "post";
  const rows = [YOU, ...G.table(st)].map((id) => ({ id, pv: G.preview(st, id, sp) })).filter((x) => x.pv.ok).sort((a, b) => k0 === "post" ? rank(b.id, arg) - rank(a.id, arg) : +(b.id === ui.sel?.by) - +(a.id === ui.sel?.by) || (b.pv.total ?? 0) - (a.pv.total ?? 0));
  const reach = rows.length > 0, word = { sure: k0 === "war" && ui.way !== "talk" ? "You're far stronger. They'll open the gates without a battle" : "He'll do it", price: "He's 1 short. He'll do it, but it costs you 2 silver", close: "It will come to a battle, and it can be lost", fail: "He'll fail", steady: "" };
  return `${close}${panelHead(k0 === "matter" ? st.matters.find((x) => x.uid === arg)!.id : k0 === "camp" ? "camp" : arg, k0 === "matter" ? matterDef(st.matters.find((x) => x.uid === arg)!.id).skill : undefined)}${k0 === "war" || k0 === "talk" ? bigCoin(arg, st.towns[arg].holder) : ""}<header><h2>${say(title)}</h2><p class="lede">${say(text)}</p></header>${ui.way === "talk" || k0 !== "war" || true ? need : ""}${extra}
${canBack && reach ? `<div class="back"><span>Put silver behind it</span>${[0, 1, 2].map((n) => `<button class="mini${back === n ? " on" : ""}" data-do="back$|${sp}|${n}">${n}</button>`).join("")}</div>` : ""}
<div class="cands">${rows.map(({ id, pv }) => { const j = G.jobOf(st, id), gn = G.gain(id, sp, st), you = isYou(id); return `<button class="cand2${cur === id ? " cur" : ""}${ui.sel?.by === id && !cur && pv.result !== "fail" ? " by" : ""}" data-do="send|${id}|${sp}">${face(id)}<span class="n"><b>${ui.sel?.by === id && !cur && pv.result !== "fail" ? `Send ${isYou(id) ? "yourself" : nm(id)}` : nm(id)}</b>${pv.need !== undefined ? `<span class="odds ${pv.result}">${pv.total} of ${pv.need}</span>` : ""}</span><span class="t">${pv.need !== undefined ? `${(you ? word[pv.result].replace(/He'(s|ll)/g, (_, q) => (q === "s" ? "You're" : "You'll")) : word[pv.result])}. <small>${pv.parts}</small>${sentNote(id, sp)}` : `${chips(pv.gives)}${seatWhy(id, arg)}`}${gn ? ` <em>${esc(gn)}</em>` : ""}${j && cur !== id ? `<small> Now: ${say(spotName(j))}.</small>` : cur === id ? `<small> ${you ? "You're" : "He's"} going. Click to call back.</small>` : ""}</span></button>`; }).join("")}</div>`;
}
/** Under a man's name in the list for a seat: his skill, and what moving him would cost. */
const seatWhy = (id: string, post: string) => { const st = s!, d = POSTS.find((p) => p.id === post)!, p = isYou(id) ? null : G.postOf(st, id), c = p && p !== post ? C.moveCost(st, id, post) : 0; return `<small>${d.skill === "might" ? (isYou(id) ? "" : `Might ${st.men[id].might}. `) : `${G.SKILL_NAME[d.skill as Skill]} ${G.skillIn(st, id, d.skill as Skill)}. `}${p === post ? `Season ${st.men[id].tenure + 1} in the seat.` : c ? `He's had his seat for ${st.men[id].tenure} seasons. Moving him: heart −${c}.` : ""}</small>`; };
const sentNote = (id: string, sp: string) => { if (!sp.startsWith("matter:")) return ""; const d = matterDef(s!.matters.find((m) => `matter:${m.uid}` === sp)!.id), x = G.sentFor(s!, id, d); return x ? chips(G.fxText(s!, x.fx, { M: id })) : ""; };
const rank = (id: string, post: string) => { const d = POSTS.find((p) => p.id === post)!, siege = s!.attacks.some((a) => a.on === post); return post === "door" ? (isYou(id) ? 3 : G.doorMight(s!, id)) : G.skillIn(s!, id, siege ? "war" : (d.skill as Skill)); };

function endBar() {
  const st = s!; if (settling()) return `<button class="end" data-do="seen">${st.over ? "And then" : st.scenes.length ? "Go on" : `Go on to ${dateOf(st.t).replace(/^(\w+).*/, (_, q) => q.toLowerCase())}`}</button>`; if (ui.peek) return `<p>You're only looking. Nothing changes until you've answered.</p><button class="end" data-do="peek">Back to: ${esc(st.scenes[0] || ui.moment ? covering().replace(/[.:]$/, "") : covering())}</button>`; if (st.phase !== "plan") return "";
  const left = agenda(st).filter((x) => !x.done && !x.calm && x.tone !== "may"), bad = left.some((x) => x.tone === "bad");
  return `<p>${left.length ? `<button class="nextup" data-do="${esc(left[0].do)}"><b>${left.length === 1 ? "One thing" : `${["", "", "Two", "Three", "Four", "Five", "Six"][left.length] ?? left.length} things`} left:</b> ${esc(left[0].what.replace(/^Who wants you dead\?$/, "Find out who wants you dead").replace(/ Who else\?$/, "").replace(/\.$/, ""))}${left.length > 1 ? `, and ${left.length === 2 ? "one more" : `${left.length - 1} more`}` : ""}</button>` : "Everything is seen to."}</p><button class="end${bad ? " risk" : left.length ? "" : " ready"}" data-do="end">End the season</button>`;
}

// ---------- full-screen moments ----------
/** On a wide screen the season's report settles in the side panel, row by row, beside the map. On a phone it's a page. */
const wide = () => innerWidth > 980;
/** While a season is still being decided (a battle, a taken town), its report waits: one season, one report. */
const waiting = () => !!s && !!s.flags.pending && s.scenes.length > 0 && !s.over;
const settling = () => !!s && !waiting() && wide() && !ui.log && !ui.words && !ui.moment && !ui.verdict && s.steps.length > ui.seen;
let clock = 0;
function settle() { clearTimeout(clock); if (!settling()) return; const n = settledRows(s!.steps.slice(ui.seen)).length; if ((ui.shown ?? 0) >= n) return; const quick = matchMedia("(prefers-reduced-motion:reduce)").matches; clock = window.setTimeout(() => { if (!settling()) return; ui.shown = quick ? n : (ui.shown ?? 0) + 1; draw(); const el = $("#panel").querySelectorAll(".rows li"); if (ui.shown < n) el[el.length - 1]?.scrollIntoView({ block: "nearest" }); else $("#panel").scrollTop = 0; settle(); }, quick ? 0 : 420); }
/** The things that move your numbers, in the order of your list: jobs and marches first, then the seats. */
const settledRows = (xs: Step[]) => { const mine = xs.filter((x) => ["matter", "seat"].includes(x.kind)); return [...mine.filter((x) => x.kind === "matter"), ...mine.filter((x) => x.kind === "seat")]; };
/** What a number was before the season, plus what has settled so far. */
function climbing(k: string, now: number): number {
  const was = s?.flags.before?.[k] as number | undefined; if (!settling() || was === undefined) return now; const rows = settledRows(s!.steps.slice(ui.seen)), n = ui.shown ?? 0; if (n >= rows.length) return now;
  return Math.max(0, was + rows.slice(0, n).flatMap((x) => x.delta ?? []).reduce((a, d) => { const m = /^(\w+) ([+−])(\d+)$/.exec(d); return m && m[1].toLowerCase() === k ? a + (m[2] === "+" ? 1 : -1) * +m[3] : a; }, 0));
}
function reportPanel() {
  const st = s!, xs = st.steps.slice(ui.seen), rows = settledRows(xs), n = Math.min(ui.shown ?? 0, rows.length), all = n >= rows.length, when = Math.max(0, st.t - (st.flags.pending || (st.over && !st.flags.advance) ? 0 : 1)), quiet = (x: Step) => (["tie", "intent"].includes(x.kind) ? !/enemies now|feasts/.test(x.title) : x.kind === "spies" ? !x.delta && !x.good : x.kind === "note" && !!x.good);
  const rest = xs.filter((x) => !rows.includes(x) && !grand(x)).map((x, i) => ({ x, i })).sort((a, b) => weight(a.x) - weight(b.x) || a.i - b.i).map((q) => q.x), news = rest.filter((x) => !quiet(x)), small = rest.filter(quiet), mood = C.took(st, when);
  const mark = (x: Step) => (x.who ? face(x.who) : x.title === G.DUES ? `<i class="ic">${emblem("treasury")}</i>` : jobSkill.has(x.title) ? `<i class="ic medal">${emblem(jobSkill.get(x.title)!)}</i>` : `<i class="ic">${icon({ plot: "plot", rival: "rival", war: "war", siege: "walls", town: "land", goal: "assembly", spies: "spies", snap: "rival", tie: "assembly" }[x.kind] ?? "city")}</i>`);
  const line = (x: Step) => `<li class="${x.good ? "good" : "ill"}">${mark(x)}<div><b>${say(x.title)}</b>${x.text ? `<p>${say(x.text)}</p>` : ""}${chips(x.delta) || (x.kind === "seat" && !x.good ? `<span class="fx bad">You hadn't the silver for it</span>` : "")}</div></li>`;
  return `<div class="after2"><div class="strip">${seasonArt(when)}<h2>What happened in ${dateOf(when).replace(/^(\w+).*/, (_, q) => q.toLowerCase())}</h2></div>
${all && news.length ? `<section class="news"><ul>${news.map(line).join("")}</ul></section>` : ""}${all && mood.length && !st.over ? `<section class="took"><h3>How they took it</h3><ul>${mood.slice(0, 7).map((x) => `<li class="${x.n < 0 ? "down" : "up"}">${face(x.id)}<span><b>${esc(nm(x.id))} ${G.sgn(x.n)}</b> ${say(x.why.replace(/^./, (c) => c.toUpperCase()))}.</span></li>`).join("")}</ul></section>` : ""}<ul class="rows">${rows.slice(0, n).map(line).join("")}</ul>${all && small.length ? `<details class="small"><summary>Smaller news: ${small.length}</summary><ul class="rows">${small.map(line).join("")}</ul></details>` : ""}</div>`;
}
function overlay(): string {
  if (ui.words) return wordsPage();
  if (!s) return title();
  if (ui.log) return logView();
  if (ui.peek) return "";
  if (ui.moment) return stepView([ui.moment], "moment");
  if (ui.verdict) return verdictView();
  if (settling()) return "";
  if (!waiting() && s.steps.length > ui.seen) return stepView(s.steps.slice(ui.seen), "steps");
  if (s.over) return ending();
  if (s.trial) return trial();
  if (s.scenes[0]?.kind === "fight") return battleView(s, s.scenes[0], { face, chips, paras, say, about: inField, backs: ART.battle });
  if (s.scenes[0]) return scene(s.scenes[0]);
  return "";
}
function title() {
  const old = stored();
  return `<div class="screen title"><div class="titleart"><i class="hairline"></i><img class="bigsword" src="${swordArt}" alt="">${face(YOU, "free")}</div><div class="titletext"><h1>The Sword of Damocles</h1><p class="epi">The tyrant of Syracuse used to say he had fastened his rule with adamantine bonds: fear, and force, and ships, and guards.<small>Plutarch, Dion 7 and 10</small></p>
<p>You were a clerk, and now you rule Syracuse. The men at your table can keep you alive or kill you. Hold them by what they owe you, what they swore, and what they're afraid of. In three years Carthage lands. Be alive when she goes home.</p>
<div class="starts">${old && !old.s.over ? `<button class="go" data-do="resume"><b>Go back to your reign</b><span>${dateOf(old.s.t)}</span></button>` : ""}<button class="${old && !old.s.over ? "" : "go"}" data-do="start|learn"><b>A first reign</b><span>Starts small, and adds one thing at a time. A little easier.</span></button><button data-do="start|tyrant"><b>Tyrant</b><span>Everything from the first day.</span></button><button data-do="start|damocles"><b>Under the sword</b><span>For people who've won.</span></button></div>${box()}<p class="small">About an hour. Hover over anything, or hold it on a phone, to see what it means. <button class="link" data-do="words">Words of the time</button></p></div></div>`;
}
/** Under a man's name when he's on stage: how he stands with you, so that nobody has to remember it. */
/** What he shows you, unless you know it for certain. */
const seems = (r: { label: string; sure: boolean }) => (!r.sure && /^(Loyal|Devoted)$/.test(r.label) ? `Seems ${r.label.toLowerCase()}` : r.label);
function about(id: string) {
  const st = s!, m = st.men[id]; if (!m || m.status !== "table" || st.scenes[0]?.kind === "rise") return "";
  const r = G.reading(st, id), ls = G.links(st, id).filter((l) => ["marriage", "oath", "hostage", "debt"].includes(l.kind)).map((l) => ({ marriage: "your kin", oath: "swore to you", hostage: "you have his son", debt: m.owes > 1 ? `owes you ${m.owes}` : "owes you" } as Record<string, string>)[l.kind]).filter((x, i, a) => a.indexOf(x) === i), pl = R.planOf(st, id);
  const bad = st.plot?.known.includes(id) ? "in the plot" : pl?.known ? (pl.aim === "chair" ? "wants your chair" : pl.aim === "gate" ? "talks to Carthage" : "") : "";
  return `<small><i class="${r.tone}">${esc(seems(r))}</i>, might ${m.might}${bad ? `, <i class="bad">${bad}</i>` : ""}${ls.length ? `<br>${ls.join(", ")}` : ""}</small>`;
}
/** The same for a man in trouble on the battlefield, with a line of his story. */
const inField = (id: string) => { const x = about(id), h = storyOf(s!, id); return x ? `<p class="whois"><b>${esc(nm(id))}:</b> ${x.replace(/<\/?small>/g, "").replace("<br>", ", ")}.${h.length ? ` ${say(h[h.length - 1])}` : ""}</p>` : ""; };
/** What can't be undone is a chip, not small print. */
const LASTING = /won't come when|a season\b|^Pays nothing/;
/** At dread 4 men stop showing what they feel. You're told on the choice that takes you there. */
const veiled = (xs: string[]) => { const n = +(/^Dread \+(\d+)$/.exec(xs.find((x) => /^Dread \+/.test(x)) ?? "")?.[1] ?? 0); return n && s!.dread < 4 && s!.dread + n >= 4 ? [...xs, "They'll hide what they feel"] : xs; };
function scene(sc: Scene & { tag?: string }) {
  const st = s!, done = sc.result !== undefined, said = `${sc.title} ${sc.text} ${sc.result ?? ""} ${sc.options.map((o) => o.label).join(" ")}`, who = [sc.who, sc.A, sc.B, sc.kind === "sign" ? sc.X : undefined].filter((x, i, a): x is string => !!x && a.indexOf(x) === i && (x === YOU || x === "damocles" || !!MEN[x]) && (x === sc.who || sc.kind === "sign" || said.includes(nm(x)))); // a man stands on stage only if the scene is about him
  const opts = sc.kind === "feast" || sc.id === "sign:ask" ? `<div class="faces big">${sc.options.map((o, i) => `<button data-do="choose|${i}">${face(o.tag!)}<span>${esc(o.label)}</span></button>`).join("")}</div>` : sc.options.map((o, i) => { const b = G.optionBlocked(st, o), fx = o.hint && !["rise", "fate", "enemy", "break", "guest", "ask"].includes(sc.kind) ? [] : G.fxText(st, o.fx, sc as any), riseTrait = sc.kind === "rise" && o.tag && YOURS[o.tag]; return `<button class="opt" ${b ? "disabled" : ""} data-do="choose|${i}"><b>${o.tag && !riseTrait && sc.kind !== "rise" ? `<em>${esc(o.tag)}</em> ` : ""}${say(o.label)}${o.cost ? `<small>${o.cost} silver</small>` : ""}</b>${b ? `<span>${esc(b)}</span>` : o.cost2 ? `<span class="fxs"><span class="fx good">${esc(o.hint)}</span><span class="fx bad">${esc(o.cost2)}</span></span>` : o.hint ? (LASTING.test(o.hint) ? `<span class="fxs"><span class="fx ${/won't|nothing|dies|leaves/.test(o.hint) ? "bad" : "good"}">${say(o.hint.split(". ")[0])}</span></span>${o.hint.includes(". ") ? `<span>${say(o.hint.slice(o.hint.indexOf(". ") + 2))}</span>` : ""}` : `<span>${say(o.hint)}</span>`) : ""}${b ? "" : chips(veiled(fx.filter((x) => x !== "Guard 0")))}</button>`; }).join("");
  const cast = sc.guest ? `<div class="cast n1"><figure>${face(sc.guest.id)}<figcaption>${esc(sc.guest.name)}</figcaption></figure></div>` : who.length ? `<div class="cast n${who.length}">${who.map((id) => `<figure>${face(id)}<figcaption>${id === "damocles" ? "Damocles" : esc(nm(id))}${about(id)}</figcaption></figure>`).join("")}</div>` : "";
  return `<div class="screen scene k-${sc.kind}"><div class="card">${sc.kind === "feast" ? couch(done ? sc.who ?? null : null) : picBox(sc.art, cast)}<div class="words">${sc.kind === "rise" ? `<p class="kick">The rise. ${esc((sc as any).tag ?? "")}</p>` : `<p class="kick">${dateOf(st.t)}</p>`}<h2>${say(sc.title)}</h2>
${done ? `<div class="after">${(sc.result ? paras(sc.result) : "")}${chips(sc.resultFx?.filter((x) => !/^You are $/.test(x)))}</div><button class="go next" data-do="next">Go on</button>` : `${ui.lead ? `<div class="lead">${paras(ui.lead.text)}${chips(ui.lead.fx)}</div>` : ""}${paras(sc.text)}<div class="opts">${opts}</div>${sc.kind === "rise" ? `<button class="skip" data-do="skip">Skip to your first season</button>` : ""}`}
${sc.source ? `<p class="src" ${T(`source|${sc.history ? "history" : "invention"}|${sc.source}`)}>${sc.history ? "Real" : "Inspired by"}: ${esc(sc.source)}</p>` : ""}</div></div></div>`;
}
/** Shows the grand moments that haven't been shown yet. */
function big() { const st = s!; ui.queue = st.steps.slice(ui.told ?? 0).filter(grand); ui.told = st.steps.length; ui.moment = ui.queue.shift() ?? null; if (ui.moment) sfx(ui.moment.good ? "seal" : "snap"); }
/** The few things in a season that deserve the whole screen. */
const grand = (x: Step) => (x.kind === "war" && !!x.good) || (!x.good && !!x.art && (x.kind === "siege" || x.kind === "town")) || !!x.who && !!MEN[x.who] && (x.kind === "snap" || (x.kind === "plot" && !/keep it in/.test(x.title)));
/** A season plays back as a few lines. The seats go into one line; everything else gets its own. */
function stepView(steps: Step[], kind: "steps" | "moment") {
  const when = Math.max(0, s!.t - (s!.flags.pending || (s!.over && !s!.flags.advance) ? 0 : 1)); // the season just played, not the one that opens
  if (kind === "moment") { const x = steps[0]; return `<div class="screen moment"><div class="card one ${x.good ? "good" : "ill"}">${picBox(x.kind === "example" ? "fire" : x.kind === "snap" ? "storm" : x.kind === "call" ? "letter" : x.art ?? MOMENT_ART[x.kind] ?? "assembly", x.who ? `<div class="cast n1"><figure>${face(x.who)}<figcaption>${esc(nm(x.who))}</figcaption></figure></div>` : "")}<div class="words"><h2>${say(x.title)}</h2>${paras(x.text)}${chips(x.delta)}<button class="go next" data-do="moment">Go on</button></div></div></div>`; }
  const work = steps.filter((x) => x.kind === "seat"), rest = steps.filter((x) => x.kind !== "seat" && !grand(x)).map((x, i) => ({ x, i })).sort((a, b) => weight(a.x) - weight(b.x) || a.i - b.i).map((q) => q.x), big = (x: Step) => ["war", "plot", "snap", "siege", "town"].includes(x.kind);
  const minor = (x: Step) => weight(x) > 3 && (["tie", "intent"].includes(x.kind) ? !/enemies now|feasts/.test(x.title) : x.kind === "spies" ? !x.delta && !x.good : x.kind === "note" && !!x.good), top = rest.filter((x) => weight(x) < 3), low = rest.filter((x) => weight(x) >= 3 && !minor(x)), small = rest.filter(minor);
  const row = (x: Step) => `<li class="${big(x) ? "big " : ""}${x.good ? "good" : "ill"} k-${x.kind}">${x.who ? face(x.who) : jobSkill.has(x.title) ? `<i class="ic medal">${emblem(jobSkill.get(x.title)!)}</i>` : `<i class="ic">${icon({ plot: "plot", rival: "rival", war: "war", siege: "walls", town: "land", goal: "assembly", spies: "spies", snap: "rival", tie: "assembly" }[x.kind] ?? "city")}</i>`}<div><b>${say(x.title)}</b><p>${say(x.text)}</p>${chips(x.delta)}</div></li>`;
  const lines = [...top.map(row), ...(work.length ? [`<li class="work"><div class="ws">${work.map((x) => `<span class="w1${x.good ? "" : " ill"}" ${T(`text|${esc(x.title)}: ${esc(x.text)}`)}>${x.who ? face(x.who) : ""}<b>${esc(x.title.replace(/^The |^Your /, "").replace(/^./, (c) => c.toUpperCase()))}</b>${chips(x.delta) || `<span class="fx bad">You hadn't the silver for it</span>`}</span>`).join("")}</div></li>`] : []), ...low.map(row)];
  const mood = C.took(s!, when), was = s!.flags.before as Record<string, number> | undefined, st = s!, sums = was ? ([["silver", "Silver", st.silver], ["people", "People", st.people], ["dread", "Dread", st.dread], ...(C.shut(st, "walls") ? [] : [["walls", "Walls", st.walls], ["ships", "Ships", st.ships]]), ["army", "Army", st.army], ["guard", "Guard", G.guardNow(st)]] as [string, string, number][]).filter(([k, , n]) => was[k] !== n) : [];
  const tally = sums.length ? `<div class="tally2">${sums.map(([k, l, n]) => `<span class="${(k === "dread" ? n < was![k] : n > was![k]) ? "good" : "bad"}" ${T(k)}>${l} <s>${was![k]}</s> <b>${n}</b></span>`).join("")}</div>` : "";
  const took = mood.length && !s!.over ? `<section class="took"><h3>How they took it</h3><ul>${mood.slice(0, 6).map((x) => `<li class="${x.n < 0 ? "down" : "up"}">${face(x.id)}<span><b>${esc(nm(x.id))} ${G.sgn(x.n)}</b> ${say(x.why.replace(/^./, (c) => c.toUpperCase()))}.</span></li>`).join("")}</ul></section>` : "";
  return `<div class="screen steps report"><div class="scroll">${seasonArt(when)}<p class="kick">${dateOf(when)}</p><h2>What the season did</h2><div class="rep">${tally}<ol>${lines.map((l, i) => l.replace("<li", `<li style="--d:${Math.min(i, 10) * 0.28}s"`)).join("")}</ol>${took}${small.length ? `<details class="small"><summary>Smaller news: ${small.length}</summary><ol>${small.map(row).join("")}</ol></details>` : ""}</div><button class="go next" data-do="seen">${s!.over ? "And then" : s!.scenes.length ? "Go on" : "The next season"}</button></div></div>`;
}
function trial() {
  const st = s!, tr = st.trial!, vs = G.votes(st), crowd = G.crowdVote(st), yes = vs.filter((v) => v.shown === "guilty").length + (crowd ? 1 : 0), lean = vs.filter((v) => v.shown === "leaning").length, unk = vs.filter((v) => v.shown === "unknown").length, need = G.needed(st), ev = G.evidence(st, tr.who);
  const lab = { guilty: "Guilty", leaning: "Leaning guilty", unknown: "Can't tell", against: "Not guilty" };
  return `<div class="screen trialv"><div class="card wide"><div class="acc">${face(tr.who, "huge")}<h2>The case against ${esc(nm(tr.who))}</h2><p>${ev >= 4 ? "You have him caught in the act. The proof is plain." : ev === 2 && G.spared(st, tr.who) ? "He plotted against you before, and you let him live. The court has heard of it." : ev >= 2 ? "The clues fit him. A decent orator could hang a man on them." : ev === 1 ? "One clue. It's thin." : "You have nothing at all. That's never stopped a court."}</p></div>
<div class="tally"><b>${yes}</b> sure${lean ? `, <b>${lean}</b> leaning` : ""}${unk ? `, <b>${unk}</b> you can't read` : ""}. You need <b>${need}</b> of ${vs.length + 1}.</div>
<ul class="jury">${vs.map((v) => `<li class="${v.shown}">${face(v.id)}<b>${esc(nm(v.id))}</b><strong>${lab[v.shown]}</strong><span>${v.why.map(esc).join(". ")}.</span>${v.fixed ? "" : `<div>${st.men[v.id].owes ? `<button class="mini" data-do="jcall|${v.id}">Call in a debt</button>` : ""}<button class="mini" ${st.silver < 2 ? "disabled" : ""} data-do="jbuy|${v.id}">Buy him: 2 silver</button></div>`}</li>`).join("")}<li class="${crowd ? "guilty" : "against"}"><i class="ic">${icon("assembly")}</i><b>The crowd</b><strong>${crowd ? "Guilty" : "Not guilty"}</strong><span>${crowd ? "They'll shout what you like." : "They'd need to like you first (people at 5)."}</span></li></ul>
<div class="foot"><button class="go" data-do="judge">Call the vote</button>${tr.called.length || tr.bought.length ? "" : `<button data-do="drop">Withdraw the charge</button>`}</div></div></div>`;
}
function verdictView() {
  const v = ui.verdict!; let n = 0;
  return `<div class="screen trialv"><div class="card wide"><div class="acc">${face(v.who, "huge")}<h2>The pebbles</h2></div><ul class="jury count">${v.votes.map((x) => `<li style="--d:${n++ * 0.45}s" class="${x.guilty ? "guilty" : "against"}">${face(x.id)}<b>${esc(nm(x.id))}</b><strong>${x.guilty ? "Guilty" : "Not guilty"}</strong>${x.guilty !== (x.shown === "guilty" || x.shown === "leaning") && x.shown !== "unknown" ? "<span>Not what you expected.</span>" : ""}</li>`).join("")}<li style="--d:${n * 0.45}s" class="${v.yes - v.votes.filter((x) => x.guilty).length ? "guilty" : "against"}"><i class="ic">${icon("assembly")}</i><b>The crowd</b><strong>${v.yes - v.votes.filter((x) => x.guilty).length ? "Guilty" : "Not guilty"}</strong></li></ul><div class="foot late" style="--d:${(n + 1) * 0.45}s"><p class="tally"><b>${v.yes}</b> guilty, <b>${v.no}</b> not guilty.</p><button class="go" data-do="verdict">Go on</button></div></div></div>`;
}
/** The face of the man or the coin of the town that a line of the story names first. */
function storyMark(line: string) {
  const at = (n: string) => line.search(new RegExp(`(^|[^\\p{L}])${n.replace(/[^\p{L} ]/gu, "")}(?!\\p{L})`, "u"));
  const men = Object.keys(ART.faces).filter((id) => id !== "you" && s!.men[id]).map((id) => ({ i: at(nm(id)), h: face(id) }));
  const foes = ["himilcon", "magon", "hanno"].filter((id) => ART.faces[id]).map((id) => ({ i: at(id[0].toUpperCase() + id.slice(1)), h: face(id) }));
  const towns = Object.entries(s!.towns).filter(([id]) => id !== "syracuse").map(([id, x]) => ({ i: at(id[0].toUpperCase() + id.slice(1)), h: `<span class="tcm">${townCoin(id, x.holder)}</span>` }));
  return [...men, ...foes, ...towns].filter((x) => x.i >= 0).sort((a, b) => a.i - b.i)[0]?.h ?? "";
}
function logView() {
  const st = s!, by = new Map<number, typeof st.story>(); st.story.forEach((x) => by.set(x.t, [...(by.get(x.t) ?? []), x]));
  return `<div class="screen steps"><div class="scroll"><button class="x" data-do="log" aria-label="Close">×</button><h2>Your reign so far</h2>${[...by].reverse().map(([t, xs]) => `${seasonBand(t, dateOf(t))}<ul class="story">${xs.map((x) => { const m = storyMark(say(x.text)); return `<li class="${x.big ? "big" : ""}${m ? " marked" : ""}">${m}<span>${say(x.text)}</span></li>`; }).join("")}</ul>`).join("")}<div class="foot"><button data-do="words">Words of the time</button><button data-do="copy">Copy my game</button><button data-do="quit">Leave this reign</button></div></div></div>`;
}
const HEART = ["#7c1717", "#8d2a22", "#a2483a", "#b77560", "#c9a184", "#d9c9a3", "#c5c594", "#9fb07a", "#7c9a62", "#5a834e", "#3a6b3f"];
function ending() {
  const st = s!, o = st.over!, ids = st.order.filter((id) => st.men[id].hist.some((x) => x !== undefined)), last = Math.max(...ids.map((id) => st.men[id].hist.length - 1), 0);
  const coin = strike(st); keep(coin);
  const row = (id: string) => { const m = st.men[id], killer = o.killers?.includes(id), end = m.love;
    const fate = epilogue(st, id) ?? (killer ? "He held one of the knives." : m.trueDeath === "innocent" ? "You killed him. He was innocent." : m.trueDeath === "guilty" ? "You killed him. He was guilty." : m.status === "dead" ? "He died for you." : m.status === "exile" ? "He sailed to Carthage." : (m.status as string) === "gone" ? "He left Sicily." : end <= -3 ? "He hated you, and smiled." : end < 0 ? "You'd lost him. He never said." : end < 2 ? "He hadn't decided." : end < 4 ? "He was still loyal to you." : "He'd have died for you.");
    return `<li class="${killer ? "killer" : ""}">${face(id)}<b>${esc(nm(id))}</b><div class="cells">${Array.from({ length: last + 1 }, (_, t) => { const v = m.hist[t]; return `<i style="background:${v === undefined || v === null ? "transparent" : HEART[v + 5]}" ${v === undefined || v === null ? "" : T(`text|${dateOf(t)}: ${G.band(v).toLowerCase()}`)}></i>`; }).join("")}</div><span>${fate}</span></li>`; };
  return `<div class="screen endv ${o.won ? "won" : "lost"}"><div class="scroll wide">${o.how === "sword" ? couch([...(o.killers ?? [])].sort((a, b) => st.men[b].might - st.men[a].might)[0] ?? null, true) : `<div class="endpic">${pic(o.how === "breach" ? "sack" : o.how === "broke" ? "battle" : o.how === "master" ? "herald" : "isle")}</div>`}<div class="endhead"><div><p class="kick">${o.won ? "You won" : "You lost"}. ${dateOf(st.t)}</p><h1>${say(o.title)}</h1>${paras(o.text)}${(() => { const c = chief(st), x = c ? G.between(st, c) : []; return x.length ? `<div class="kept">${face(c!)}<p><b>${esc(nm(c!))}.</b> ${x.map(esc).join(" ")}</p></div>` : ""; })()}<p class="epithet">They'll call you <b>Dionysius ${esc(o.epithet)}</b>.</p></div></div>
<section class="minted">${coinHtml(coin)}<div><h3>The coin of your reign</h3><p>${esc(coinSays(coin))}${coin.mine ? " Your name is on the great work. The coin still says ΣΥΡΑΚΟΣΙΩΝ, of the Syracusans." : ""}</p></div></section>
<section class="obit"><h3>What was written of him</h3><p>${obituary(st).map(esc).join(" ")}</p></section>
${o.won ? "" : `<section class="why"><h3>Why you fell</h3><ul>${why(st).map((x) => `<li>${x}</li>`).join("")}</ul>${(() => { const x = saved(st); return x.length ? `<h3>What would have saved you</h3><ul>${x.map((q) => `<li>${esc(q)}</li>`).join("")}</ul>` : ""; })()}${ui.prev && st.mode === "learn" ? `<button class="go undo" data-do="undo">Play that season again</button>` : ""}</section>`}
<div class="tabs"><button aria-selected="${ui.endTab === "hearts"}" data-do="etab|hearts">What they really felt</button>${R.verdicts(st).length ? `<button aria-selected="${ui.endTab === "plans"}" data-do="etab|plans">What they were after</button>` : ""}<button aria-selected="${ui.endTab === "story"}" data-do="etab|story">The story</button></div>
${ui.endTab === "hearts" ? `<ul class="hearts">${ids.map(row).join("")}</ul><p class="key">Each square is a season. <i style="background:${HEART[0]}"></i> hated you <i style="background:${HEART[5]}"></i> unsure <i style="background:${HEART[10]}"></i> devoted</p>` : ui.endTab === "plans" ? `<div class="aims">${R.verdicts(st).map((v) => `<section>${face(v.who)}<div><h3>${esc(nm(v.who))}</h3><p>${esc(v.aim)}</p><ul class="story">${v.lines.map((l) => `<li class="${l.turn ? "big" : ""}"><small>${dateOf(l.t)}</small> ${say(l.text)}</li>`).join("")}</ul></div></section>`).join("")}</div>` : `<ul class="story">${st.story.map((x) => `<li class="${x.big ? "big" : ""}"><small>${esc(x.at ?? dateOf(x.t))}</small> ${say(x.text)}</li>`).join("")}</ul>`}
<div class="foot">${o.won && o.how !== "master" ? `<button class="go" data-do="ruleon"><b>Rule on</b><span>The next general is already sailing.</span></button>` : ""}<button class="${o.won ? "" : "go"}" data-do="again">Another reign</button><button data-do="copy">Copy my game</button></div></div></div>`;
}
/** What would have stopped them, from how things stood when you ended the season. */
function saved(st: State): string[] {
  const o = st.over!, b = ui.prev, m = /(\d+) strong against your (-?\d+)/.exec(o.text), out: string[] = []; if (o.how !== "sword" || !b || !m) return out;
  const ks = o.killers ?? [], dr = b.posts.door, held = dr && !ks.includes(dr) && !G.away(b, dr) ? (isYou(dr) ? 3 : G.doorMight(b, dr)) : 0, need = +m[1] - +m[2] + held;
  const good = G.table(b).filter((x) => !ks.includes(x) && x !== dr && G.doorMight(b, x) >= need).map(nm); if (good.length) out.push(`${good.slice(0, 3).join(" or ")} on your door.`);
  if (ks.length === 1) out.push(`${nm(ks[0])} sent out of the city that season, where he couldn't reach you.`); else { const big = [...ks].sort((x, y) => b.men[y].might - b.men[x].might)[0], left = +m[1] - b.men[big].might; if (left <= +m[2]) out.push(`${nm(big)} sent out of the city that season. The others weren't strong enough without him.`); }
  if (G.away(b, YOU)) out.push("Staying at home. You were away, and that cost you 3 on guard.");
  return out;
}
/** The plain reasons a reign ended, worst first. */
/** The man who sat down in your place. */
const chief = (st: State) => [...(st.over?.killers ?? [])].sort((a, b) => st.men[b].might - st.men[a].might)[0] as string | undefined;
function why(st: State): string[] {
  const o = st.over!, out: string[] = [];
  if (o.how === "sword") {
    for (const id of o.killers ?? []) { const m = st.men[id], ls = G.links(st, id), worst = [...m.log].filter((x) => x.love < 0 && x.why !== "gratitude fades").reduce<Record<string, number>>((a, x) => { a[x.why] = (a[x.why] ?? 0) - x.love; return a; }, {}), top = Object.entries(worst).sort((a, b) => b[1] - a[1])[0]; out.push(`<b>${esc(nm(id))}</b>${st.plot?.free === id ? " loved you, and wanted the city to be free" : m.want === "power" ? (st.flags.outgrown?.includes(id) ? " grew great under you, and began to want your chair" : " wanted your chair from the start") : top ? `: ${esc(top[0])}` : ""}. ${(() => { const d = st.plot?.drew?.[id]; return d ? `${esc(nm(d.by))} brought him in, ${d.kind === "debt" ? "for the money he owed" : "for the marriage between them"}. ` : ""; })()}${ls.length ? `Only ${esc(ls.map((l) => l.name.toLowerCase()).join(" and "))} held him.` : "Nothing held him at all."} Might ${m.might}.${id === chief(st) ? "" : ` ${G.between(st, id).map(esc).join(" ")}`}`); }
    const first = st.story.find((x) => (x.k === "plotBegan" || x.text.startsWith("A plot began")) && x.t >= (st.plot?.born ?? 0)); if (first && st.plot) out.push(`The plot was ${st.t - st.plot.born} season${st.t - st.plot.born === 1 ? "" : "s"} old. ${st.plot.clues.length} clue${st.plot.clues.length === 1 ? "" : "s"} pointed at it.`);
    if (st.dread >= 4) out.push(`Dread was ${st.dread}, so nobody would tell you how he felt.`);
    if (G.away(st, YOU) && !st.flags.sayings?.includes("archytas")) out.push("You were outside the walls that night.");
  } else { const def = (["walls", "ships", "army"] as const).map((k) => [k, st[k]] as const).sort((a, b) => a[1] - b[1])[0]; out.push(`Your weakest arm was the ${def[0]}, at ${def[1]}.`, `${G.foe(st)} landed ${st.cycle ? "" : "in 396 "}and still had ${st.storm} at the end.`); const h = Object.values(st.towns).filter((t) => t.holder === "you" && t.id !== "syracuse").length; if (st.people <= 4) out.unshift(`The people were at ${st.people}. When he lands, allies leave you if they're under 6, and towns you've spared open their gates to him if they're under 5.`); if (st.silver <= 1) out.unshift(`You had ${st.silver ? "1 silver" : "no silver"} left. Seats that aren't paid for do no work.`); if (h < 2) out.push("Hardly a town stood in his way. Every one you hold when he lands makes him weaker."); }
  return out;
}

// ---------- drawing ----------
const last: Record<string, string> = {};
function put(id: string, html: string) { if (last[id] === html) return false; last[id] = html; $(`#${id}`).innerHTML = html; return true; }
const nums: Record<string, number> = {};
function draw() {
  if (s && !$("#board")) { app.innerHTML = `<header id="top"></header><main><div id="map"><div id="sea"><div id="board">${mapSvg(terrain)}<div id="pins"></div></div></div><div id="agenda"></div><div id="seats"></div><button id="sword" data-do="plot" data-tip="plot" aria-label="The plot against you"><i></i><img src="${swordArt}" alt="" draggable="false"></button></div><footer id="table"><canvas id="chains"></canvas><div class="plank lk-wood"></div><div id="men"></div><canvas id="embers"></canvas></footer><aside id="side"><div id="panel"></div><div id="endbar"></div></aside></main>`; $("#sea").scrollLeft = 999; for (const k in last) delete last[k]; embers($("#embers") as HTMLCanvasElement, () => Number(document.body.dataset.peril ?? 0) / 3); }
  if (ui.peek && !canPeek() && !ui.log) ui.peek = false;
  if (s) {
    if (ui.sel?.k === "man" && ui.sel.id !== YOU && s.men[ui.sel.id]?.status !== "table") ui.sel = null;
    put("top", top()); put("pins", pins()); put("seats", seats()); put("agenda", pinned()); if (put("men", tableRow())) requestAnimationFrame(chains); hang(); put("endbar", endBar());
    const key = JSON.stringify(ui.sel), y = $("#panel").scrollTop, same = last.selkey === key; if (put("panel", panel())) $("#panel").scrollTop = same ? y : 0; last.selkey = key;
    paint(app, s); turnSeason($("#board"), s.t);
    document.body.classList.toggle("sheet", !!ui.sel); document.body.classList.toggle("sieged", s.landed); document.body.classList.toggle("feared", s.dread >= 7);
    app.querySelectorAll<HTMLElement>("[data-n]").forEach((el) => { const k = el.dataset.n!, n = Number(el.textContent); if (nums[k] !== undefined && nums[k] !== n) el.classList.add(n > nums[k] ? "rose" : "fell"); nums[k] = n; });
  } else { app.innerHTML = ""; for (const k in last) delete last[k]; }
  const o = overlay(); if (last.over !== o) { last.over = o; over.innerHTML = o; over.querySelector(".screen")?.scrollTo(0, 0); if (s?.scenes[0]?.kind === "fight") mountBattle(over, s, s.scenes[0]); }
  more();
  document.body.classList.toggle("covered", !!o); document.body.classList.toggle("rising", s?.scenes[0]?.kind === "rise"); { const m = app.querySelector<HTMLElement>("main"); if (m) m.inert = !!o; } document.body.classList.toggle("settling", settling()); bar();
  ambience(!s ? "sea" : s.over ? "" : s.landed ? "siege" : "hall");
  if (s?.over) remember(s);
  gloss(document, RULES); words(document, HISTORY); hideTip(); save(); settle();
}

/** The numbers stay on screen above whatever is happening, except on the title page, on the way up and at the end. */
function bar() { const t = $("#top"), on = !!s && !s.over && s.scenes[0]?.kind !== "rise" && !!t; document.body.classList.toggle("barred", on); over.style.top = on ? `${t.offsetHeight}px` : "0"; }
addEventListener("resize", bar);
/** Says so when an answer is hidden below the edge of the screen. */
function more() {
  const w = over.querySelector<HTMLElement>(".scene .words"); if (!w || w.querySelector(".more")) return;
  const m = document.createElement("i"); m.className = "more"; m.textContent = "More below"; w.append(m);
  const see = () => { m.hidden = w.scrollHeight - w.clientHeight - w.scrollTop < 24; }; w.addEventListener("scroll", see, { passive: true }); requestAnimationFrame(see); setTimeout(see, 500);
}

// ---------- doing ----------
const LOOKING = ["peek", "man", "enemy", "chair", "spot", "back", "tab", "way", "log", "sound"];
function act(verb: string, a: string, b: string, c: string) {
  if (verb === "start") { s = G.newGame(Math.floor(Math.random() * 1e9), a as Mode, true, a === "learn"); s.flags.stale = seenBefore(); ui = fresh(); sfx("coin"); return draw(); }
  if (verb === "resume") { const o = stored(); if (o) { s = o.s; ui = { ...fresh(), ...o.ui }; } return draw(); }
  if (verb === "sound") { toggleSound(); return draw(); }
  if (verb === "words") { ui.words = !ui.words; sfx("tap"); return draw(); }
  if (!s) return;
  const st = s;
  if (ui.peek && !LOOKING.includes(verb)) return;
  if (settling() && !["seen", "log", "sound"].includes(verb)) return;
  if (verb !== "sure" && verb !== "order") ui.sure = "";
  if (verb !== "other") ui.other = false;
  if (verb !== "plot") ui.feast = false;
  switch (verb) {
    case "peek": ui.peek = !ui.peek; ui.sel = null; sfx("tap"); break;
    case "man": if (ui.sel?.id === a) ui.sel = null; else ui.sel = { k: "man", id: a }; sfx("tap"); break;
    case "enemy": ui.sel = ui.sel?.k === "enemy" ? null : { k: "enemy", id: "" }; sfx("tap"); break;
    case "chair": ui.sel = ui.sel?.k === "chair" ? null : { k: "chair", id: "" }; break;
    case "plot": ui.sel = null; if (G.feastReady(st)) ui.feast = !ui.feast; break;
    case "flip": document.querySelector(`.coin`)?.classList.toggle("over"); sfx("coin"); return;
    case "lend": G.lend(st, a as "walls", +b); sfx("tap"); break;
    case "hire": G.hire(st); sfx("coin"); break;
    case "work": { const n0 = st.silver; if (a === "start") GW.start(st); else GW.pay(st); if (st.silver < n0) sfx("coin"); break; }
    case "feast": ui.feast = false; G.holdFeast(st); sfx("blade"); break;
    case "back": ui.sel = null; break;
    case "goto": ui.sel = null; draw(); $("#panel").querySelector(a)?.scrollIntoView({ behavior: "smooth", block: "start" }); return; // style.css leaves room for the bar on a phone
    case "spot": {
      if (ui.sel?.k === "man" && st.phase === "plan" && !ui.peek) { const el = document.querySelector<HTMLElement>(`[data-do="spot|${a}"]`), sp = el?.dataset.spot || a; if (G.preview(st, ui.sel.id, sp).ok) { if (sp.startsWith("post:") || (sp.startsWith("matter:") && G.preview(st, ui.sel.id, sp).result !== "fail") || G.occupant(st, sp) === ui.sel.id) { send(ui.sel.id, sp); break; } const by = ui.sel.id; if (sp.startsWith("talk:")) ui.way = "talk"; else if (sp.startsWith("war:")) ui.way = "war"; ui.sel = { k: "spot", id: a, by }; sfx("tap"); break; } }
      const [k, t] = a.split(":"); if (k === "war" && G.occupant(st, `talk:${t}`)) ui.way = "talk"; ui.sel = ui.sel?.id === a ? null : { k: "spot", id: a }; sfx("tap"); break; }
    case "send": if (G.occupant(st, b) === a) { G.place(st, a, null); sfx("tap"); } else send(a, b, true); break;
    case "free": G.place(st, a, null); break;
    case "watch": G.setWatch(st, st.watch === a || !a ? null : a); break;
    case "back$": G.setBacking(st, a, +b); sfx("coin"); break;
    case "way": ui.way = a as "war"; break;
    case "tab": ui.tab = a as "bind"; break;
    case "other": ui.other = !ui.other; break;
    case "sure": ui.sure = `${a}|${b}`; break;
    case "order": case "odds": { const d: Decree = verb === "odds" ? { kind: "odds", who: a, other: b } : { kind: a as "kill", who: b }; const step = G.decree(st, d); if (!step) break; ui.sure = ""; if (d.kind !== "try") ui.moment = step; if (d.kind === "raise") ui.sel = { k: "man", id: b }; sfx({ honour: "coin", bind: "link", oath: "link", hostage: "link", raise: "coin", try: "crowd", odds: "tap", strip: "snap", kill: "blade", example: "fire" }[d.kind]); break; }
    case "call": ui.moment = G.callIn(st, a, b as Call); sfx("link"); break;
    case "buydebt": ui.moment = T_.buyDebt(st, a); sfx("coin"); break;
    case "accuse": R.accuse(st, a); ui.sel = null; sfx("seal"); break;
    case "moment": ui.moment = ui.queue?.shift() ?? null; if (ui.moment) sfx(ui.moment.good ? "seal" : "snap"); break;
    case "jcall": G.callVote(st, a); sfx("link"); break;
    case "jbuy": G.buyVote(st, a); sfx("coin"); break;
    case "drop": G.dropTrial(st); break;
    case "judge": { const who = st.trial!.who, v = G.judge(st); if (v) ui.verdict = { ...v, who } as Ui["verdict"]; ui.sel = null; sfx("crowd"); break; }
    case "verdict": ui.verdict = null; sfx("seal"); break;
    case "choose": { const was = st.scenes[0]?.kind; G.choose(st, +a); ui.lead = undefined; if (was === "rise" && st.scenes[0]?.result !== undefined) { ui.lead = { text: st.scenes[0].result, fx: st.scenes[0].resultFx?.filter((x) => !/^You are $/.test(x)) }; G.next(st); } if (was !== "fight") sfx(was === "landing" ? "drum" : "seal"); break; }
    case "next": G.next(st); if (waiting()) big(); break;
    case "skip": while (st.scenes[0]?.kind === "rise") { if (st.scenes[0].result === undefined) G.choose(st, Math.floor(Math.random() * st.scenes[0].options.length)); G.next(st); } ui.lead = undefined; break;
    case "seen": { ui.seen = st.steps.length; big(); break; }
    case "end": ui.sel = null; ui.seen = 0; ui.shown = 0; ui.told = 0; ui.prev = null; ui.prev = structuredClone(st); G.endSeason(st); sfx(st.over ? (st.over.how === "sword" ? "blade" : st.over.won ? "win" : "death") : st.steps.some((x) => x.kind === "snap") ? "snap" : "season"); if (waiting()) big(); break;
    case "log": ui.log = !ui.log; break;
    case "etab": ui.endTab = a as "hearts"; break;
    case "undo": if (ui.prev) { s = ui.prev; ui = fresh(); } break;
    case "ruleon": G.ruleOn(st); ui = fresh(); break;
    case "again": case "quit": if (s) remember(s); s = null; ui = fresh(); try { localStorage.removeItem(KEY); } catch { /* fine */ } break;
    case "copy": { const txt = JSON.stringify({ seed: st.seed, mode: st.mode, t: st.t, over: st.over?.how, inputs: st.inputs }); navigator.clipboard?.writeText(txt).then(() => { const el = document.querySelector('[data-do="copy"]'); if (el) el.textContent = "Copied"; }, () => {}); return; }
  }
  void c; draw();
}
function send(id: string, sp: string, stay = false) { const e = G.place(s!, id, sp); if (!e) { sfx("place"); ui.sel = stay ? ui.sel : null; } }

const run = (el: HTMLElement) => { const [v, a = "", b = "", c = ""] = el.dataset.do!.split("|"); act(v, a, b, c); };
document.addEventListener("click", (e) => { if (dragged) { dragged = false; return; } const el = (e.target as HTMLElement).closest<HTMLElement>("[data-do]"); if (el && !(el as HTMLButtonElement).disabled) run(el); else if ((e.target as HTMLElement).closest("#board") && ui.sel) { ui.sel = null; draw(); } });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { if (ui.words) act("words", "", "", ""); else if (ui.log) act("log", "", "", ""); else if (ui.sel) act("back", "", "", ""); else if (canPeek()) act("peek", "", "", ""); }
  if ((e.key === "Enter" || e.key === " ") && (document.activeElement === document.body || !document.activeElement)) { const n = over.querySelector<HTMLElement>(".next, [data-do=verdict]"); if (n) { e.preventDefault(); run(n); } }
  if (/^[1-5]$/.test(e.key) && over.querySelector(".opts")) over.querySelectorAll<HTMLButtonElement>(".opt")[+e.key - 1]?.click();
});

// ---------- dragging a man onto the map ----------
let drag: { id: string; x: number; y: number; ghost: HTMLElement | null } | null = null, dragged = false;
document.addEventListener("pointerdown", (e) => { dragged = false; const m = (e.target as HTMLElement).closest<HTMLElement>("[data-man]"); if (m && s?.phase === "plan" && !ui.peek && e.pointerType === "mouse" && e.button === 0) drag = { id: m.dataset.man!, x: e.clientX, y: e.clientY, ghost: null }; });
document.addEventListener("pointermove", (e) => {
  if (!drag) return;
  if (!drag.ghost) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; const id = drag.id; ui.sel = { k: "man", id }; draw(); drag = { id, x: e.clientX, y: e.clientY, ghost: document.body.appendChild(Object.assign(document.createElement("div"), { className: "ghost", innerHTML: face(id) })) }; document.body.classList.add("dragging"); }
  drag.ghost!.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
  document.querySelectorAll(".over").forEach((x) => x.classList.remove("over")); document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-spot]")?.classList.add("over");
});
document.addEventListener("pointerup", (e) => {
  if (!drag) return; const d = drag; drag = null; if (!d.ghost) return;
  d.ghost.remove(); document.body.classList.remove("dragging"); dragged = true; setTimeout(() => { dragged = false; }, 60);
  const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-spot]"); if (el?.dataset.spot && s && G.preview(s, d.id, el.dataset.spot).ok) send(d.id, el.dataset.spot); draw();
});

// ---------- tooltips ----------
const OTHERS: Record<string, string> = { damocles: "Damocles, who admires you", himilcon: "Himilcon of Carthage", magon: "Magon of Carthage", hanno: "Hanno of Carthage" };
/** Point at any face and learn whose it is. If it sits on something with a note of its own, the name goes on top of that. */
function whoTip(id: string, under: string) { const st = s, en = st ? E.enemy(st) : null, inner = under && !under.startsWith("man|") ? tipHtml(under) : ""; if (st && st.men[id]?.status === "table" && !inner) return manTip(id); const n = isYou(id) ? "You" : OTHERS[id] ?? (en?.face === id ? E.enemyFull(en) : MEN[id]?.name); return n && !inner.startsWith(`<h4>${esc(n)}`) ? `<h4>${esc(n)}</h4>${inner || (MEN[id] && !isYou(id) ? `<p>${esc(MEN[id].who)}.${st?.men[id]?.status === "dead" ? " Dead." : st?.men[id]?.status === "exile" ? " In exile." : ""}</p>` : "")}` : inner; }
function manTip(id: string) { const st = s!, m = st.men[id], r = G.reading(st, id), k = C.risk(st, id).k, j = G.jobOf(st, id); return `<h4>${esc(MEN[id].name)}</h4><p>${esc(MEN[id].who)}. ${j ? `This season: ${say(spotName(j))}.` : "He has nothing to do."}</p><p><b class="risk ${k}">${holdName(id)}</b>. ${k === "says" ? "" : `${seems(r)}. `}Might ${m.might}. ${m.traits.map((t) => TRAITS[t].name).join(", ")}.</p>${st.barks[id] ? `<p><i>${esc(st.barks[id])}</i></p>` : ""}`; }
const tipHtml = (key: string) => { const x: string = key.startsWith("who|") ? whoTip(key.split("|")[1], key.split("|").slice(2).join("|")) : key.startsWith("man|") ? manTip(key.slice(4)) : tip(s, key); return s ? x.replace(/Himilcon/g, G.foe(s)) : x; };
const TIPS = tips(tipEl, tipHtml, () => !!drag?.ghost), hideTip = () => TIPS.hide();
/** Where rule words get their dotted lines. Never in the stories. */
/** Where the words of the time get their underline: the story itself, not the rules under it. */
const HISTORY = ".scene .words > p:not(.kick):not(.src), .scene .after p, .lead p, .story li span, .moment p, .steps li p";
const RULES = ".hint, .need, .note, .lede, .opt small, .arms li, .year p, .works p, .job + small";

// ---------- start, keeping a game across a new version of the page ----------
const hot = (window as any).claude?.hot;
hot?.snapshot?.(() => ({ s, ui }));
const boot = (d: any) => { if (d?.s?.men) { s = d.s; ui = { ...fresh(), ...d.ui }; } draw(); };
hot?.ready ? Promise.resolve(hot.ready).then(boot, () => boot(null)) : boot((hot?.data) ?? null);
(window as any).__reign = { get s() { return s; }, get ui() { return ui; }, G, draw, set(x: State) { s = x; ui = fresh(); draw(); } };
