// A clearer main screen, as a mock-up you can play. One list says what will happen; the same list then says what did.
import "../../ui/look/theme.css";
import "../../ui/look/faces.css";
import "./style.css";
import terrain from "../../ui/look/art/map.webp";
import swordArt from "../../ui/look/art/sword.webp";
import { emblem } from "../../ui/look/emblems.ts";
import { clothRules, faceStyle } from "../../ui/look/faces.ts";
import { townCoin } from "../../ui/look/towncoins.ts";
import { turnSeason } from "../../ui/look/seasons.ts";
import { mapSvg, paint, W, H } from "../../reign/ui/map.ts";
import * as Y from "./year.ts";
import type { Row, Done } from "./year.ts";
import type { Skill, State } from "../../reign/core/types.ts";
const { G, YOU, MEN } = Y;

const ART = (window as any).__ART as { faces: Record<string, string>; coins: Record<string, string>; paint: Record<string, string> };
const $ = <T extends HTMLElement>(q: string, el: ParentNode = document) => el.querySelector<T>(q)!;
const app = $("#app"), over = $("#over"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
document.head.insertAdjacentHTML("beforeend", `<style>${clothRules()}</style>`);

type Sel = { k: "man" | "spot"; id: string } | null;
let s: State | null = null, sel: Sel = null, done: Done | null = null, shown = 0, view: "title" | "lesson" | "play" | "fate" | "end" | "dead" = "title", notes = false, told: { id: string; text: string; good: boolean } | null = null, winter: State | null = null, timer = 0;

const esc = (x: unknown) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const neg = (n: number) => String(n).replace("-", "−");
const sg = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0"), nm = (id: string) => G.short(id), cap = (x: string) => x.replace(/^./, (c) => c.toUpperCase());
const face = (id: string, cls = "") => `<span class="face ${cls}"${faceStyle(id)} title="${esc(nm(id))}"><img src="${ART.faces[id]}" alt="${esc(nm(id))}" draggable="false"></span>`;
const ICON: Record<string, string> = { silver: "treasury", army: "army", guard: "door" };
const chip = ([k, n]: [string, number]) => `<span class="chip ${n < 0 ? "down" : n ? "up" : "zero"}">${ICON[k] ? emblem(ICON[k]) : ""}<b>${sg(n)}</b> ${esc(k.replace(/^.*'s might$/, "his might"))}</span>`;
const word = (h: number) => (h >= 2 ? "Held" : h >= 0 ? "Could turn" : "Ready to turn"), tone = (h: number) => (h >= 2 ? "good" : h >= 0 ? "warn" : "bad");
const season = () => Y.SEASON[s!.t % 4], playing = () => view === "play" && !done;

// ---------- what a man would do in a place ----------
interface Would { cls: "good" | "warn" | "bad"; short: string }
function would(id: string, spot: string): Would {
  const [k, a] = spot.split(":"), st = s!;
  if (k === "post") { if (a === "door") return { cls: "good", short: `+${id === YOU ? 3 : G.doorMight(st, id)} guard` }; const n = Y.yieldOf(st, id, a), top = Math.max(...G.table(st).map((x) => Y.yieldOf(st, x, a))); return { cls: n >= top ? "good" : "warn", short: `+${n} ${Y.POST[a].gives}` }; }
  if (k === "war") { const m = Y.march(st, id); return { cls: m.win ? (m.close ? "warn" : "good") : "bad", short: m.win ? (m.close ? "Just wins" : "Wins") : "Loses" }; }
  const p = G.preview(st, id, spot); return p.result === "sure" ? { cls: "good", short: "Can do it" } : p.result === "price" ? { cls: "warn", short: "For 2 silver" } : { cls: "bad", short: "Can't" };
}
const spots = () => [...s!.matters.map((m) => `matter:${m.uid}`), ...Y.posts(s!).map((p) => `post:${p}`), ...(Y.marching(s!) && s!.towns.leontini.holder !== "you" ? ["war:leontini"] : [])];
const spotName = (sp: string) => { const [k, a] = sp.split(":"); return k === "post" ? Y.POST[a].name : k === "war" ? "Leontini" : Y.jobOf(a).title; };

// ---------- the top ----------
function top() {
  const st = s!, at = done ? done.before.t : st.t, f = playing() ? Y.forecast(st) : null, now = done ? counted() : { silver: st.silver, army: st.army, guard: G.guardNow(st) };
  const stat = (k: "silver" | "army" | "guard", label: string, to?: number) => `<div class="stat"><span class="ic">${emblem(ICON[k])}</span><div><b data-n="${k}">${now[k]}</b>${to !== undefined && to !== now[k] ? `<em class="${to < now[k] ? "down" : "up"}"><i>→</i>${to}</em>` : ""}<small>${label}</small></div></div>`;
  return `<div class="when"><strong>${G.dateOf(at)}</strong><div class="road" aria-label="Carthage lands in ${12 - at} seasons">${Array.from({ length: 12 }, (_, i) => `<i class="${i < at ? "past" : i === at ? "now" : ""}"></i>`).join("")}<span>Carthage lands in ${12 - at} seasons</span></div></div><div class="stats">${stat("silver", "Silver", f?.silver)}${stat("army", "Army", f?.army)}${st.t >= 3 && !(done && done.before.t < 3) ? stat("guard", "Guard") : ""}</div><button class="link" data-do="notes">What's different</button>`;
}
const settled = (d: Done) => d.rows.filter((r) => r.kind !== "man" && r.kind !== "plot");
/** During the report the numbers climb row by row, so each change is seen with its cause. */
function counted() { const d = done!, n = { ...d.was }; for (const r of settled(d).slice(0, shown)) for (const [k, v] of r.chips) if (k === "silver" || k === "army") n[k] = Math.max(0, n[k] + v); return shown >= settled(d).length ? { ...d.now, guard: d.was.guard } : n; }

// ---------- the map ----------
const pos = (x: number, y: number) => `style="left:${((x / W) * 100).toFixed(2)}%;top:${((y / H) * 100).toFixed(2)}%"`;
const glow = (sp: string) => (sel?.k === "man" && playing() ? ` can ${would(sel.id, sp).cls}` : sel?.k === "spot" && sel.id === sp ? " picked" : "");
const hint = (sp: string) => { if (sel?.k !== "man" || !playing()) return ""; const w = would(sel.id, sp); return `<span class="would ${w.cls}">${w.short}</span>`; };
function pins() {
  const st = done ? done.before : s!, out: string[] = [];
  for (const t of Object.values(Y.TOWNS)) {
    const h = s!.towns[t.id].holder, live = t.id === "leontini" && Y.marching(st) && !done, sp = "war:leontini", who = t.id === "leontini" && Y.marching(st) ? G.occupant(st, sp) : null;
    out.push(live ? `<button class="town ${h}${glow(sp)}${who ? " taken" : ""}" ${pos(t.x, t.y)} data-do="spot|${sp}" data-spot="${sp}"><i>${townCoin(t.id, h)}</i>${who ? face(who, "token") : ""}<span>${t.name}</span>${hint(sp)}</button>` : `<div class="town ${h}${t.id === "syracuse" ? " home" : ""}" ${pos(t.x, t.y)}><i>${townCoin(t.id, h)}</i><span>${t.name}</span></div>`);
  }
  for (const m of st.matters) {
    const j = Y.jobOf(m.id), sp = `matter:${m.uid}`, who = G.occupant(st, sp), ok = who && G.preview(st, who, sp).result !== "fail";
    out.push(`<button class="job ${j.threat ? "threat" : "chance"}${ok ? " ok" : ""}${glow(sp)}" ${pos(...j.at)} data-do="spot|${sp}" data-spot="${sp}" ${done ? "disabled" : ""}>${who ? face(who, "token") : `<i>${emblem(j.skill)}</i>`}<span class="lab"><b>${esc(j.title)}</b>${ok ? `<em class="up">${j.win.length ? j.win.map(([k, n]) => `${sg(n as number)} ${k}`).join(", ") : "Stopped"}</em>` : `<em class="${j.threat ? "down" : "up"}">${(j.threat ? j.lose : j.win).map(([k, n]) => `${sg(n as number)} ${k}`).join(", ")}</em>`}</span>${hint(sp)}</button>`);
  }
  return out.join("");
}
/** Trouble on its way is drawn on the map, and fades when somebody has gone to meet it. */
function arrows() {
  const st = done ? done.before : s!, HOME: [number, number] = [722, 344], line = (a: [number, number], b: [number, number], cls: string) => { const mx = (a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.14, my = (a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.14; return `<path class="${cls}" d="M${a} Q${mx},${my} ${b}" marker-end="url(#h-${cls.split(" ")[0]})"/>`; };
  const head = (id: string, c: string) => `<marker id="h-${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`;
  const out = st.matters.filter((m) => Y.jobOf(m.id).threat).map((m) => { const j = Y.jobOf(m.id), who = G.occupant(st, `matter:${m.uid}`), ok = who && G.preview(st, who, `matter:${m.uid}`).result !== "fail"; return line(j.from, ok ? j.at : HOME, ok ? "met" : "foe"); });
  if (G.occupant(st, "war:leontini")) out.push(line([726, 352], [686, 322], "ours"));
  return `<svg class="arrows" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs>${head("foe", "#ff5a3c")}${head("met", "#8fae5a")}${head("ours", "#f0cf8e")}</defs>${out.join("")}</svg>`;
}

// ---------- the city's places and the men ----------
function places() {
  const st = done ? done.before : s!;
  return `<h3>In the city</h3><div>${Y.posts(st).map((p) => { const sp = `post:${p}`, who = G.occupant(st, sp), d = Y.POST[p]; return `<button class="place${glow(sp)}${who ? " full" : ""}" data-do="spot|${sp}" data-spot="${sp}" ${done ? "disabled" : ""}>${who ? face(who, "token") : `<i>${emblem(p)}</i>`}<span><b>${d.name}</b><em class="${who ? "up" : "none"}">${who ? would(who, sp).short : "Nobody"}</em></span>${hint(sp)}</button>`; }).join("")}</div>`;
}
function man(id: string) {
  const st = done ? done.before : s!, j = st.plan[id] ?? G.jobOf(st, id), me = id === YOU, h = me ? 0 : G.hold(done ? s! : st, id), b = Y.best(id), can = !me || Y.youGo(st), w = sel?.k === "spot" && playing() && can ? would(id, sel.id) : null, gone = !me && s!.men[id].status !== "table";
  const sub = w ? `<span class="would ${w.cls}">${w.short}</span>` : me ? `<span class="skill">${st.t >= 3 ? `Guard <b>${G.guardNow(st)}</b>` : "You rule here"}</span>` : `<span class="skill">${emblem(b)} ${Y.SKILL[b]} <b>${Y.skillOf(id, b)}</b></span>`;
  return `<button class="man${me ? " me" : ""}${sel?.k === "man" && sel.id === id ? " picked" : ""}${!j && !me ? " idle" : ""}${gone ? " gone" : ""}" data-do="man|${id}" data-man="${id}" ${done || (me && !can) ? "disabled" : ""}>${st.t >= 2 && !me ? `<i class="might" title="Might: how powerful he is">${st.men[id].might}</i>` : ""}<span class="head"><img src="${ART.faces[id]}" alt="" draggable="false"></span><span class="plate"><strong>${me ? "You" : esc(nm(id))}</strong><small class="${j || me ? "" : "none"}">${j ? esc(spotName(j)) : me ? "In the citadel" : "No work"}</small>${sub}</span>${st.t >= 1 && !me ? `<span class="hold ${tone(h)}">${word(h)}</span>` : st.t >= 1 ? `<span class="hold none">.</span>` : ""}</button>`;
}
function table() { const st = done ? done.before : s!, t = st.order.filter((id) => st.men[id].status === "table"), half = Math.ceil(t.length / 2); return [...t.slice(0, half), YOU, ...t.slice(half)].map(man).join(""); }

// ---------- one small card, for whatever you've picked ----------
function card() {
  if (!sel || !playing()) return ""; const st = s!, x = `<button class="x" data-do="close" aria-label="Close">×</button>`;
  if (sel.k === "spot") {
    const sp = sel.id, [k, a] = sp.split(":"), who = G.occupant(st, sp), back = who ? `<button class="small" data-do="back|${who}">Call ${who === YOU ? "yourself" : nm(who)} back</button>` : "";
    if (k === "matter") { const j = Y.jobOf(a); return `${x}<h2>${esc(j.title)}</h2><p>${esc(j.text)}</p><p class="need">${emblem(j.skill)} Needs <b>${Y.SKILL[j.skill]} ${st.matters.find((m) => m.uid === a)!.need}</b></p><dl><dt>If he does it</dt><dd>${j.win.length ? j.win.map((f) => chip([f[0] as string, f[1] as number])).join("") : "Nothing is lost."}</dd><dt>If nobody does</dt><dd>${j.lose.length ? j.lose.map((f) => chip([f[0] as string, f[1] as number])).join("") : "You miss the chance."}</dd></dl><p class="do">Now pick a man below.</p>${back}`; }
    if (k === "war") { const need = G.townNeed(st, a), n = Y.atMarch(st); return `${x}<h2>Leontini</h2><p>A free town. Take it and it pays you.</p><p class="need">${emblem("army")} Needs <b>${need}</b>: your army (${n}) and your general's War.</p><dl><dt>If you win</dt><dd><span class="chip up">The town is yours</span>${chip(["army", -1])}<span class="chip warn">The general's might +2</span></dd></dl><p class="do">Now pick a general below. He comes home stronger, so pick one you hold.</p>${back}`; }
    const d = Y.POST[a]; return `${x}<h2>${d.name}</h2>${a === "door" ? `<p>The man at your door guards you at night. All his <b>might</b> is added to your guard.</p><p class="bad">If he's the one who wants you dead, he lets them in.</p>` : a === "treasury" ? `<p>Brings in silver every season. The better he is with <b>Money</b>, the more he brings.</p><table><tr><th>Money</th><td>1 or 2</td><td>3 or 4</td><td>5</td></tr><tr><th>Silver</th><td>+2</td><td>+3</td><td>+4</td></tr></table>` : `<p>Trains soldiers every season. It costs ${G.workCost(st, "army")} silver.</p><table><tr><th>War</th><td>0 to 3</td><td>4 or 5</td></tr><tr><th>Army</th><td>+1</td><td>+2</td></tr></table>`}<p class="do">Now pick a man below.</p>${back}`;
  }
  const id = sel.id; if (id === YOU) return `${x}<div class="who">${face(YOU)}<div><h2>You</h2><p>You can go yourself. Leave the city and your guard drops by 3.</p></div></div>${skills(YOU)}<p class="do">Now click a glowing place.</p>${st.plan[YOU] || G.jobOf(st, YOU) ? `<button class="small" data-do="back|you">Stay at home</button>` : ""}`;
  const m = st.men[id], h = G.hold(st, id), j = G.jobOf(st, id), feels = ["He hates you", "He dislikes you", "He isn't sure of you", "He likes you", "He's devoted to you"][m.love <= -3 ? 0 : m.love < 0 ? 1 : m.love < 2 ? 2 : m.love < 4 ? 3 : 4];
  const why = [[feels, m.love], ...G.links(st, id).map((l) => [l.kind === "seat" ? "You gave him a post" : l.kind === "debt" ? "He owes you" : l.kind === "oath" ? "He swore an oath" : l.name, l.n])] as [string, number][];
  const order = (kind: "honour" | "oath", name: string, price: string, gain: number, note: string) => { const i = G.decreeInfo(st, { kind, who: id }), to = h + gain; return `<button class="order" data-do="order|${kind}|${id}" ${i.ok ? "" : "disabled"}><b>${name}</b><small>${i.ok ? price : esc(i.why === "He's sworn already." ? "He's sworn already" : i.why!)}</small>${i.ok ? `<span class="shift"><i class="${tone(h)}">${neg(h)}</i>→<i class="${tone(to)}">${neg(to)}</i> ${word(to)}</span><em>${note}</em>` : ""}</button>`; };
  const honour = G.decreeInfo(st, { kind: "honour", who: id }), hg = Number(/\+(\d)/.exec(honour.gives[0] ?? "")?.[1] ?? 2) + (m.owes < 3 ? 1 : 0), mind = honour.gives.find((x) => /watching/.test(x));
  return `${x}<div class="who">${face(id)}<div><h2>${esc(nm(id))}</h2><p>${esc(MEN[id].who)}.</p></div></div>${skills(id)}${st.t >= 1 ? `<div class="held"><div class="big ${tone(h)}"><b>${neg(h)}</b><span>${word(h)}</span></div><ul>${why.map(([a, n]) => `<li>${a}<b>${sg(n)}</b></li>`).join("")}</ul></div>` : ""}<p class="do">${j ? `Going to: <b>${esc(spotName(j))}</b>. ` : ""}Click a glowing place to send him.</p>${j ? `<button class="small" data-do="back|${id}">Call him back</button>` : ""}${st.t >= 1 ? `<h3>${st.decreeUsed ? "You've given your order this season" : "Or give your one order"}</h3>${st.decreeUsed ? "" : order("honour", "Do him a favour", "2 silver", hg, `His might grows by 1.${mind ? ` ${mind.split(" ")[0]} minds: 1 less.` : ""}`) + order("oath", "Have him swear an oath", "Free", 1, st.plot && st.t >= 3 ? "A guilty man may refuse. Or he may lie." : "It holds him by 2, but he resents it by 1.")}` : ""}`;
}
const skills = (id: string) => `<ul class="skills">${(["war", "silver", "tongue", "secrets"] as Skill[]).filter((k) => k !== "secrets").map((k) => `<li class="${k === Y.best(id) ? "best" : ""}">${emblem(k)}<span>${Y.SKILL[k]}</span><b>${Y.skillOf(id, k)}</b></li>`).join("")}</ul>`;

// ---------- the one list ----------
const HEAD: Record<Row["tone"], string> = { bad: "This will hurt you", warn: "You could do better", good: "Going well", calm: "Small things" };
function row(r: Row & { off?: boolean }, i: number, live: boolean) {
  const mark = r.who ? face(r.who) : `<i class="ic">${emblem(r.kind === "job" ? Y.jobOf(r.id.slice(7)).skill : r.kind === "march" ? "war" : r.kind === "plot" ? "door" : r.id === "purse" ? "treasury" : r.id.slice(5))}</i>`, dest = r.to ?? (r.kind === "job" || r.kind === "post" || r.kind === "march" ? r.id : r.kind === "man" ? r.id : "");
  const body = `${mark}<span class="t"><b>${esc(r.what)}</b><small>${esc(r.why)}</small></span><span class="chips">${r.chips.map(chip).join("")}</span>`;
  if (!live) return `<li class="row ${r.tone}${i < shown ? " in" : ""}${r.off ? " off" : ""}">${body}<i class="tick">${r.off ? "!" : r.tone === "bad" ? "×" : r.tone === "warn" ? "–" : "✓"}</i></li>`;
  return `<li><button class="row ${r.tone}" data-do="${dest ? `go|${dest}` : ""}" ${dest ? "" : "disabled"}>${body}${r.fix ? `<i class="fix">Fix</i>` : ""}</button></li>`;
}
function plotBox() {
  const st = s!, c = st.flags.y1clues as Y.Fact[], sus = Y.suspects(st);
  return `<div class="plot"><p>A servant heard one of them planning it. They'll come with <b>${st.plot!.reported}</b>. This is what he knows:</p><ol>${c.map((x) => `<li>${esc(x.text)}.</li>`).join("")}</ol><div class="line">${G.table(st).map((id) => `<span class="${sus.includes(id) ? "" : "out"}">${face(id)}<small>${esc(nm(id))}</small></span>`).join("")}</div><ul class="ifs">${sus.map((id) => { const r = Y.ifHim(st, id); return `<li class="${r.live ? "good" : "bad"}"><button data-do="man|${id}">${face(id)}<span><b>If it's ${esc(nm(id))}</b><small>${esc(r.why)}</small></span><em>${G.away(st, id) || /confess/.test(r.why) ? "" : `<small>${r.them} against ${r.you}</small>`}${r.live ? "You live" : "They get you"}</em></button></li>`; }).join("")}</ul></div>`;
}
function list() {
  const st = s!;
  if (done) { const all = shown >= settled(done).length; return `<header><h2>What happened in ${Y.SEASON[done.before.t]}</h2><p>The same list, now that it's over.</p></header>${all && done.news.length ? `<section class="news"><h3>And this happened</h3>${done.news.map((n) => `<div class="${n.good ? "good" : "bad"}">${n.who ? face(n.who) : ""}<p><b>${esc(n.title)}</b>${esc(n.text)}</p></div>`).join("")}</section>` : ""}<ul>${settled(done).map((r, i) => row(r, i, false)).join("")}</ul>`; }
  const rows = Y.rowsOf(st), groups = (["bad", "warn", "good", "calm"] as const).map((t) => ({ t, xs: rows.filter((r) => r.tone === t) })).filter((g) => g.xs.length);
  const plot = rows.find((r) => r.id === "plot" && r.kind === "plot");
  return `<header><h2>If you end ${season()} now</h2></header>${told ? `<p class="told ${told.good ? "good" : "bad"}">${esc(told.text)}</p>` : ""}${plot ? `<section class="g ${plot.tone}"><h3>${esc(plot.what)}</h3>${plotBox()}</section>` : ""}${groups.map((g) => { const xs = g.xs.filter((r) => r !== plot); return xs.length ? `<section class="g ${g.t}"><h3>${HEAD[g.t]}</h3><ul>${xs.map((r, i) => row(r, i, true)).join("")}</ul></section>` : ""; }).join("")}`;
}
function endBar() {
  const st = s!;
  if (done) { const all = shown >= settled(done).length; return all ? `<button class="end" data-do="on">${st.over ? "See why" : done.took ? "Decide what happens to Leontini" : done.before.t === 3 ? "How the year went" : `Go on to ${season()}`}</button>` : `<button class="end quiet" data-do="skip">Show it all</button>`; }
  const rows = Y.rowsOf(st), next = rows.find((r) => r.fix && !(r.kind === "man" && st.decreeUsed) && !(r.tone === "warn" && noOne(r)));
  return next ? `<button class="end next" data-do="go|${next.to ?? next.id}"><small>Next</small>${cap(next.fix!)}</button><button class="link" data-do="end">End ${season()} anyway</button>` : `<button class="end" data-do="end">End ${season()}</button>`;
}
/** Don't nag about an empty post when every man already has work. */
const noOne = (r: Row) => (r.kind === "post" || r.kind === "march" || r.kind === "job") && G.table(s!).every((id) => !!G.jobOf(s!, id));

// ---------- full pages: few, and short ----------
function page(): string {
  if (notes) return NOTES;
  if (view === "title") return `<div class="page title"><div class="art"><img class="sword" src="${swordArt}" alt=""><img class="you" src="${ART.faces.you}" alt=""></div><div class="txt"><p class="kick">A clearer screen. Mock-up, one year long</p><h1>You rule Syracuse</h1><ul class="facts"><li>${emblem("ships")}<span><b>Carthage lands in three years.</b> Be ready.</span></li><li>${emblem("door")}<span><b>Your own men may kill you first.</b> Hold them.</span></li><li>${emblem("army")}<span><b>Each season, send every man somewhere.</b> Then end the season.</span></li></ul><button class="end" data-do="start">Start in spring, 399 BC</button><button class="link" data-do="notes">What's different from this morning's game</button></div></div>`;
  if (view === "lesson") { const l = Y.LESSON[s!.t]; return `<div class="page lesson"><div class="box"><p class="kick">New in ${season()}</p><h1>${l.title}</h1>${s!.t === 1 ? face("aristotle", "xl") : s!.t === 2 ? `<span class="coinrow">${townCoin("leontini", "free")}${face("theodorus", "xl")}</span>` : ""}<p>${l.text}</p><p class="fact">${l.fact}</p><button class="end" data-do="play">Show me</button></div></div>`; }
  if (view === "fate") return `<div class="page fate"><div class="box"><div class="flip"><span>${townCoin("leontini", "free")}</span><span>${townCoin("leontini", "you")}</span></div><h1>Leontini is yours</h1><p>From today it strikes your coin. What do you do with it?</p><div class="picks">${Y.FATES.map((f, i) => `<button data-do="fate|${i}"><b>${f.name}</b><span class="chips">${f.gives.map(([k, n]) => `<span class="chip up">${emblem(/army/.test(k) ? "army" : "treasury")}<b>+${n}</b> ${k}</span>`).join("")}</span><small>${f.text}</small></button>`).join("")}</div></div></div>`;
  if (view === "dead") { const b = done!.before, lead = b.plot!.members[0], r = Y.ifHim(b, lead); return `<div class="page dead"><img class="back" src="${ART.paint.swordfeast}" alt=""><div class="box"><p class="kick">Winter, 399 BC</p><h1>${nm(lead)} killed you</h1><ul class="whyl"><li><b>Why him?</b> Your hold on him was only ${neg(G.hold(b, lead))}. Below 2, a man can turn.</li><li><b>Why did it work?</b> They came with ${r.them}, and your guard was ${r.you}.${b.posts.door === lead ? ` ${nm(lead)} was at your door. His might didn't count for you, and he opened it.` : ""}</li><li><b>What would have saved you?</b> ${Y.saved(b).join(" ")}</li></ul><button class="end" data-do="winter">Play that winter again</button><button class="link" data-do="start">Start over</button></div></div>`; }
  if (view === "end") { const st = s!, stab = done!.news.some((n) => /stabbed/.test(n.title)); return `<div class="page year"><div class="box"><p class="kick">Your first year is over</p><h1>${stab ? "You lived, just" : "You're alive"}</h1><div class="sums"><div>${emblem("treasury")}<b>${st.silver}</b><span>silver, from 5</span></div><div>${emblem("army")}<b>${st.army}</b><span>army, from 4</span></div><div class="${st.towns.leontini.holder === "you" ? "" : "no"}">${townCoin("leontini", st.towns.leontini.holder)}<span>${st.towns.leontini.holder === "you" ? "Leontini is yours" : "Leontini is still free"}</span></div></div><h3>What would come next, one thing a season</h3><ol class="next"><li><b>Spies</b> to find out what a man feels</li><li><b>The people</b>, who can hate you or love you</li><li><b>Marriages</b>, the strongest hold there is</li><li><b>Walls and ships</b>, before Carthage lands</li></ol><button class="end" data-do="start">Play it again</button><button class="link" data-do="notes">What's different from this morning's game</button></div></div>`; }
  return "";
}
const NOTES = `<div class="page notes"><div class="box wide"><button class="x" data-do="notes" aria-label="Close">×</button><h1>What's different from this morning's game</h1><div class="cols"><section><h3>Added</h3><ul><li><b>One list.</b> It says what will happen if you end the season now. Afterwards the same list tells you what did.</li><li><b>A button that leads.</b> It names the next thing to fix and takes you there.</li><li><b>Arrows on the map</b> for trouble that's coming.</li><li><b>One number for each man:</b> your hold on him, with the reasons.</li><li><b>"If it's him":</b> what happens to you for each suspect.</li><li><b>Why you died,</b> what would have saved you, and that winter again.</li></ul></section><section><h3>Hidden until you need it</h3><ul><li>Guard and plots, until winter</li><li>Marching and might, until autumn</li><li>Your order and what holds a man, until summer</li><li>Everything else, until year two: spies, the people, dread, walls, ships, marriages, sons, trials, sayings, schemes, your enemy</li></ul></section><section><h3>Cut</h3><ul><li>The full-screen season report</li><li>"Overheard"</li><li>The tabs in a man's panel</li><li>Titles that don't say what you do, such as "Give your one order"</li><li>The skill called Silver. It's Money now, because silver is also what you spend. Tongue is Speech.</li></ul></section></div><p class="small">The numbers come from the game's real rules. To keep the first year small, the mock-up leaves out the people and dread, settles battles without the battle scene, and starts a plot on purpose.</p></div></div>`;

// ---------- drawing ----------
const last: Record<string, string> = {}, put = (id: string, html: string) => { if (last[id] !== html) { last[id] = html; $(`#${id}`).innerHTML = html; } };
function draw() {
  if (s && !$("#board")) app.innerHTML = `<header id="top"></header><main><div id="map"><div id="board">${mapSvg(terrain)}<div id="arrows"></div><div id="pins"></div></div><div id="places"></div><div id="card"></div></div><div id="men"></div><aside><div id="list"></div><div id="bar"></div></aside></main>`;
  if (s) {
    put("top", top()); put("arrows", arrows()); put("pins", pins()); put("places", places()); put("men", table()); put("card", card()); put("list", list()); put("bar", endBar()); $("#card").hidden = !card(); paint(app, s); turnSeason($("#board"), done ? done.before.t : s.t);
    document.body.classList.toggle("picking", !!sel); document.body.dataset.sel = sel?.k ?? ""; document.body.classList.toggle("report", !!done); document.body.classList.toggle("danger", playing() && s.t === 3 && Y.rowsOf(s, false).some((r) => r.id === "plot" && r.tone === "bad"));
  }
  const p = page(); if (last.over !== p) { last.over = p; over.innerHTML = p; } document.body.classList.toggle("covered", !!p); const m = $("main"); if (m) (m as any).inert = !!p;
}
function tick() { clearTimeout(timer); if (!done) return; const n = settled(done).length; if (shown < n) { shown++; draw(); const el = document.querySelectorAll(".row.in"); el[el.length - 1]?.scrollIntoView({ block: "nearest" }); timer = window.setTimeout(tick, calm ? 0 : 480); } else { $("#list").scrollTop = 0; draw(); } }
function send(id: string, sp: string) { if (id === YOU && !Y.youGo(s!)) return; const e = G.place(s!, id, sp); if (!e) sel = null; }
function act(v: string, a: string, b: string) {
  if (v === "notes") { notes = !notes; return draw(); }
  if (v === "start") { s = Y.begin(1 + Math.floor(Math.random() * 1e6)); for (const k in last) delete last[k]; app.innerHTML = ""; sel = null; done = null; told = null; winter = null; view = "lesson"; return draw(); }
  if (!s) return; const st = s; if (v !== "man" && v !== "close") told = v === "order" ? told : null;
  switch (v) {
    case "play": view = "play"; scrollTo(0, 0); break;
    case "close": sel = null; break;
    case "man": if (!playing() || (a === YOU && !Y.youGo(st))) return; if (sel?.k === "spot") send(a, sel.id); else sel = sel?.id === a ? null : { k: "man", id: a }; break;
    case "spot": if (!playing()) return; if (sel?.k === "man") send(sel.id, a); else sel = sel?.id === a ? null : { k: "spot", id: a }; break;
    case "go": { const [k, x] = a.split(":"); sel = k === "man" ? { k: "man", id: x } : { k: "spot", id: a }; if (innerWidth < 900) scrollTo({ top: 0, behavior: "smooth" }); break; }
    case "back": G.place(st, a, null); sel = null; break;
    case "order": { const from = G.hold(st, b), known = st.plot?.known.length ?? 0, step = G.decree(st, { kind: a as "honour", who: b }); if (!step) break; const n = nm(b), to = G.hold(st, b);
      if (a === "oath" && (st.plot?.known.length ?? 0) > known) { told = { id: b, good: false, text: `${n} wouldn't swear. He's the one who wants you dead.` }; st.flags.y1clues = [{ text: `${n} wouldn't swear the oath`, fits: [b] }]; } else told = { id: b, good: true, text: a === "oath" ? `${n} swore. Your hold on him was ${neg(from)} and now it looks like ${st.men[b].falseOath ? to + 2 : to}.` : `${n} is grateful. Your hold on him was ${neg(from)} and now it's ${neg(to)}.` };
      sel = null; break; }
    case "end": { if (st.t === 3) winter = structuredClone(st); sel = null; done = Y.end(st); shown = 0; $("#list").scrollTop = 0; draw(); timer = window.setTimeout(tick, 250); return; }
    case "skip": clearTimeout(timer); shown = settled(done!).length; break;
    case "on": { const d = done!; if (st.over) { view = "dead"; break; } if (d.took && !st.towns.leontini.fate) { view = "fate"; break; } if (d.before.t === 3) { view = "end"; break; } done = null; view = "lesson"; $("#list").scrollTop = 0; break; }
    case "fate": Y.fate(st, +a); done = null; view = "lesson"; break;
    case "winter": s = structuredClone(winter!); done = null; view = "play"; break;
  }
  draw();
}
let drag: { id: string; x: number; y: number; g: HTMLElement | null } | null = null, dragged = false;
document.addEventListener("click", (e) => { if (dragged) { dragged = false; return; } const el = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-do]"); if (el && !el.disabled && el.dataset.do) { const [v, a = "", b = ""] = el.dataset.do.split("|"); act(v, a, b); } else if (sel && (e.target as HTMLElement).closest("#board")) act("close", "", ""); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { if (notes) act("notes", "", ""); else act("close", "", ""); } });
document.addEventListener("pointerdown", (e) => { dragged = false; const m = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-man]"); if (m && !m.disabled && playing() && e.pointerType === "mouse" && e.button === 0) drag = { id: m.dataset.man!, x: e.clientX, y: e.clientY, g: null }; });
document.addEventListener("pointermove", (e) => { if (!drag) return; if (!drag.g) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; sel = { k: "man", id: drag.id }; draw(); drag.g = document.body.appendChild(Object.assign(document.createElement("div"), { className: "ghost", innerHTML: face(drag.id) })); } drag.g.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; });
document.addEventListener("pointerup", (e) => { if (!drag) return; const d = drag; drag = null; if (!d.g) return; d.g.remove(); dragged = true; setTimeout(() => (dragged = false), 60); const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-spot]"); if (el) send(d.id, el.dataset.spot!); draw(); });
(window as any).__mock = { get s() { return s; }, get done() { return done; }, Y, draw, begin: (n: number) => { s = Y.begin(n); view = "play"; done = null; sel = null; draw(); } };
draw();
