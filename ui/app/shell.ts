// The app shell: the start screen, the page frame (masthead, ledger, views), the character-sheet dialog, and the clicks.
// It only reads the simulation's state and sends it your choices; all rules live in src/core.
import { DATA, PLAYER, storesForecast, defense, endSeason, government, officesOf, playerInfluence, replay, seasonName, startGame, backingFaction, PACKAGES, DEFAULT_TUNING, packageName, switchById, presetById, presetOpts, switchOn, CARTHAGE, pendingScene, pendingChoice } from "../../src/core/index.ts";
import type { Flow, GameState } from "../../src/core/index.ts";
import { howToPlay, tipAttr } from "../views/help.ts";
import { court, sheet } from "../views/people.ts";
import { islandView, islandHandlers } from "../views/island.ts";
import { setupArmyDrag } from "../components/drag-army.ts";
import { familiesView, paintCensusFaces } from "../views/families.ts";
import { worksView } from "../views/works.ts";
import { chronicleBook } from "../views/story.ts";
import { esc, ui } from "../lib/text.ts";
import { seasonCount, showSeasonCard, swordOverhead } from "../components/ambient.ts";
import { showScenes } from "../components/scene.ts";
import { motion, resetMotion } from "../components/motion.ts";
import { icon } from "../components/icons.ts";
import { startScreen } from "../views/start.ts";
import * as sound from "../lib/sound.ts";
import { save, load, clearSave, gameText } from "./save.ts";
import { verdictDue, verdictView, verdictHandlers, verdictNote } from "../views/verdict.ts";

declare const __BUILD__: string;
const BUILD = typeof __BUILD__ === "string" ? __BUILD__ : "dev";
import { play } from "../views/play.ts";
import { listen, type Ctx, type Handlers } from "./clicks.ts";
import { seasonHandlers } from "../views/season.ts";
import { helpHandlers } from "../views/help.ts";
import { ending } from "../views/ending.ts";
import { extrasFor, extraHandlers } from "./extras.ts";
import { exileLedger, inExile } from "../views/exile.ts";

const app = document.getElementById("app")!;
// Where each of Carthage's voting blocs wants war (data/carthage.json warAnger), marked on the anger track.
const WAR_AT = Object.values(CARTHAGE.numbers?.warAnger ?? {}) as number[];

// ---------- Start screen ----------
export function splash() {
  const saved = load();
  const seed = Math.floor(Math.random() * 1_000_000);
  closeSheet();
  resetMotion();
  app.innerHTML = startScreen(saved, seed);
  document.getElementById("new")!.onclick = () => {
    const v = Number((document.getElementById("seed") as HTMLInputElement).value) || seed;
    const setup = document.querySelector<HTMLInputElement>('input[name="setup"]:checked')?.value ?? "custom";
    let tuning: string, opts: Parameters<typeof startGame>[2];
    if (presetById(setup)) {
      const p = presetOpts(setup);
      const extra = [...document.querySelectorAll<HTMLInputElement>("input.extra")].filter((x) => x.checked).map((x) => x.value);
      tuning = p.tuning; opts = { scenario: p.scenario, switches: [...(p.switches ?? []), ...extra], preset: p.preset };
    } else {
      const scenario = (document.getElementById("scenario") as HTMLSelectElement).value === "citadel" ? "citadel" : "island";
      const switches = [...document.querySelectorAll<HTMLInputElement>("input.switch")].filter((x) => x.checked).map((x) => x.value);
      tuning = (document.getElementById("tuning") as HTMLSelectElement).value; opts = { scenario, switches };
    }
    endedSound = false; ui.verdict = null; ui.checkIns = []; ui.verdictDraft = {}; ui.copyOpen = false;
    ui.s = startGame(v, tuning, opts); ui.lastSeen = 0; ui.view = "play"; ui.tab = "season"; save(); render(); showSeasonCard(ui.s);
  };
  const sel = document.getElementById("tuning") as HTMLSelectElement;
  sel.onchange = () => { document.getElementById("tuning-note")!.textContent = PACKAGES.find((p) => p.id === sel.value)?.summary ?? ""; };
  const r = document.getElementById("resume");
  if (r && saved) r.onclick = () => {
    ui.s = replay(saved.seed, saved.inputs, PACKAGES.some((p) => p.id === saved.tuning) ? saved.tuning : DEFAULT_TUNING, { scenario: saved.scenario === "island" ? "island" : "citadel", switches: (saved.switches ?? []).filter((x) => switchById(x)), ...(presetById(saved.preset) ? { preset: saved.preset } : {}) });
    ui.designer = !!saved.designer; ui.verdict = saved.verdict ?? null; ui.checkIns = saved.checkIns ?? []; ui.verdictDraft = {}; ui.copyOpen = false; render();
  };
}

// ---------- Main screen ----------
let endedSound = false;
export function render() {
  const g = ui.s;
  if (!g) return splash();
  const views: [typeof ui.view, string][] = [["play", "The season"], ...(g.island ? [["island", "The island"] as [typeof ui.view, string]] : []), ["court", "The court"], ...(g.census ? [["families", "The families"] as [typeof ui.view, string]] : []), ...(switchOn(g, "greatWorks") ? [["works", "The works"] as [typeof ui.view, string]] : []), ["chronicle", "The chronicle"], ...extrasFor(g).map((x) => [x.id, x.label] as [typeof ui.view, string]), ["help", "How to play"]];
  const extra = extrasFor(g).find((x) => x.id === ui.view);
  let body = "";
  const due = verdictDue(g);
  if (ui.view === "play" && due) body = verdictView(g);
  else if (ui.view === "play") body = play(g);
  else if (ui.view === "court") body = court(g);
  else if (ui.view === "island" && g.island) body = islandView(g);
  else if (ui.view === "families" && g.census) body = familiesView(g);
  else if (ui.view === "works" && switchOn(g, "greatWorks")) body = worksView(g);
  else if (ui.view === "chronicle") body = chronicleBook(g);
  else if (extra) body = extra.render(g);
  else body = howToPlay();
  app.innerHTML = `
    ${masthead(g)}
    <nav class="views" aria-label="Views">${views.map(([k, l]) => `<button type="button" data-view="${k}" class="${ui.view === k ? "on" : ""}" ${ui.view === k ? 'aria-current="page"' : ""}>${l}</button>`).join("")}</nav>
    ${inExile(g) ? exileLedger(g) : ledger(g)}
    ${g.over && !(due && ui.view === "play") ? ending(g) + extrasFor(g).map((x) => x.onEnding?.(g) ?? "").join("") : ""}
    ${body}
    <div class="foot small">
      <label><input type="checkbox" id="designer" ${ui.designer ? "checked" : ""}> Designer view: show the moves you can't see in play</label>
      <span class="muted">Seed ${g.seed} · ${presetById(g.preset) ? `${esc(presetById(g.preset)!.name)} · ` : ""}${esc(packageName(g.tuning))} balance${g.switches?.length ? ` · ${esc(g.switches.map((x) => switchById(x)?.name ?? "").join(", "))}` : ""}${verdictNote(g) ? ` · ${esc(verdictNote(g))}` : ""}</span>
      <button type="button" id="copy-game" aria-expanded="${ui.copyOpen}">Copy my game</button>
      <button id="restart">New game</button>
    </div>
    ${ui.copyOpen ? copyBox() : ""}`;
  motion(app); // thread 56: what changed moves (counts, flips, slides); display only
  paintCensusFaces(g); // the invented families' portraits, laid in tiles while the page is idle
  sound.update(g);
  if (g.over && !endedSound) { endedSound = true; sound.ending(g.over.reason); }
  ui.lastSeen = g.log.length;
  if (ui.sheet) openSheet(ui.sheet, false);
  if (g.island && !g.over && (pendingScene(g) || pendingChoice(g)) && !document.querySelector(".scene")) showScenes(() => ui.s, () => { save(); render(); }); // test 5: a battle waits for you
}

// "Copy my game": the seed, the setup, every move and your verdict, as one line of text to paste into a thread.
function copyBox() {
  return `<div class="copybox"><p class="small"><b>Your game, ready to paste.</b> <span id="copy-state">It is on your clipboard if your browser allowed it; if not, select the text below and copy it.</span> Paste it into the project chat and a thread can replay exactly what you saw.</p>
    <textarea id="game-text" rows="4" readonly>${esc(gameText(BUILD))}</textarea></div>`;
}

function masthead(g: GameState) {
  const slots = DATA.start.actionsPerSeason;
  return `<header class="mast">
    <h1>${swordOverhead(g)}<span>The Sword <span class="of">of</span> Damocles</span></h1>
    <span class="when">${esc(seasonName(g.over ? g.over.season : g.season))}</span>
    <span class="muted small">${seasonCount(g)}</span>
    <span class="grow"></span>
    <button type="button" id="sound" class="sound-btn" aria-pressed="${sound.soundOn()}" data-tip="${sound.soundOn() ? "Sound is on: a lyre each season, the harbour, a drone while a plot has a name. Click to turn it off." : "Sound is off. Click to hear a lyre each season, the harbour, and a drone while a plot has a name."}">${icon(sound.soundOn() ? "lyre" : "mute")}<span class="sr">${sound.soundOn() ? "Sound on" : "Sound off"}</span></button>
    ${g.over ? "" : `<span class="label" ${tipAttr("actions")}>Actions</span><span class="slots" aria-label="${g.slots} actions left">${Array.from({ length: slots }, (_, i) => `<i class="slot ${i < g.slots ? "full" : ""}" data-m="slot-${i}" data-mv="${i < g.slots ? 1 : 0}"></i>`).join("")}</span>
    ${verdictDue(g) ? "" : `<button class="primary" id="end">End the season</button>`}`}
  </header><div class="meander mast-rule" aria-hidden="true"></div>`;
}

function ledger(g: GameState) {
  const d = defense(g);
  const guardPay = g.guard.arrearsSeasons ? `<span class="warn">owed ${g.guard.owed}, won't defend you</span>` : g.factions.guard.mood <= 1 ? `<span class="warn">paid, but too angry to defend you</span>` : g.guard.refusing ? `<span class="warn">refusing duty</span>` : g.plots.some((p) => p.guardBacking) ? `<span class="warn">sold to a plot</span>` : g.island?.armies.some((a) => a.side === "syracuse" && a.guard > 0 && a.at !== "syracuse") ? `<span class="warn">paid, marching with the army</span>` : `<span class="good">paid, at your door</span>`;
  const bf = backingFaction(g);
  const MARK: Record<string, string> = { silver: "silver", grain: "grain", carthage: "palm", land: "land", guard: "helmet", defense: "defense", influence: "influence", government: "city" };
  const L = (k: string, t: string, extra = "") => `<span class="label tipped" ${tipAttr(k)}${extra ? ` data-tip-text="${esc(extra)}"` : ""}>${icon(MARK[k], k === "carthage" ? "f-carthage" : "")}${t}</span>`;
  const fc = storesForecast(g);
  return `<div class="ledger">
    <div>${L("silver", "Silver", breakdown(g, "Silver", fc.silver))}<span class="v"><span data-m="silver" data-mk="num">${g.silver}</span> <small>talents</small></span>${net(fc.silver)}</div>
    <div>${L("grain", "Grain", breakdown(g, "Grain", fc.grain))}<span class="v ${g.grain < 3 ? "warn" : ""}"><span data-m="grain" data-mk="num">${g.grain}</span> <small>months</small></span>${net(fc.grain)}</div>
    <div>${g.island ? L("anger", "Carthage's anger") : L("carthage", "Carthage")}<span class="clock" data-m="clock" data-mv="${g.clock}">${Array.from({ length: 10 }, (_, i) => `<i class="${i < g.clock ? "on" : ""}${g.island && WAR_AT.includes(i + 1) ? " war" : ""}"></i>`).join("")}</span><span class="small muted">${g.clock} of 10${g.island && !g.island.war ? `; war talk from ${Math.min(...WAR_AT)}` : ""}</span></div>
    <div>${L("land", "Land to give")}<span class="v" data-m="land" data-mk="num">${g.land}</span></div>
    <div>${L("guard", "The guard")}<span class="v"><span data-m="guard" data-mk="num">${g.guard.strength}</span> <small>strong, ${guardPay}</small></span></div>
    <div>${L("defense", "Your defense")}<span class="v" data-m="defense" data-mk="num">${d.total}</span><span class="small muted">${esc(d.parts.map((p) => `${p.value} ${p.label}`).join(" + "))}</span></div>
    <div>${L("influence", "Your influence")}<span class="v" data-m="influence" data-mk="num">${playerInfluence(g)}</span><span class="small muted">${officesOf(g, PLAYER).length} offices${bf ? `, backed by ${esc(g.factions[bf].short)}` : ", no faction backs you"}</span></div>
    <div>${L("government", "Government", governmentTip(g))}<span class="v gov" data-m="gov">${esc(government(g))}</span></div>
  </div><div class="meander ledger-rule" aria-hidden="true"></div>`;
}

// The four governments, what each needs and what each changes (Jacob: "can't tell what the different governments
// types are or what they do"). Honest about the two that change nothing yet.
function governmentTip(g: GameState) {
  const pillars = (["citadel", "generalship", "treasury"] as const).filter((o) => g.offices[o] !== PLAYER);
  return [
    `Tyranny: one man holds the citadel, the generalship and the treasury. Yours changes some events and who offers you marriage.${pillars.length ? ` You still need: ${pillars.map((o) => (o === "citadel" && !g.citadelBuilt ? "the citadel (build it first)" : `the ${o}`)).join(", ")}.` : " You hold all three."}`,
    "Democracy: the common citizens hold three or more offices. No effect of its own yet.",
    "Oligarchy: the rich families hold three or more offices. No effect of its own yet.",
    "Unsettled: anything else.",
  ].join("\n");
}

// The ledger's hover breakdown: what the end of this season takes and adds, then what last season did.
const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);
function breakdown(g: GameState, what: "Silver" | "Grain", fc: Flow[]) {
  const next = fc.length ? fc.map((f) => `${signed(f.value)} ${f.label}${f.maybe ? " (maybe)" : ""}`).join("\n") : "nothing";
  const total = fc.filter((f) => !f.maybe).reduce((a, f) => a + f.value, 0);
  const prev = g.season - 1;
  const re = new RegExp(`^${what} ([+-]\\d+)`);
  const last = prev < 0 ? [] : g.log.filter((e) => e.season === prev && e.visible && e.kind === "change" && re.test(e.text)).map((e) => `${re.exec(e.text)![1]} ${e.why ?? ""}`.trim());
  const now = g.log.filter((e) => e.season === g.season && e.visible && e.kind === "change" && re.test(e.text)).map((e) => `${re.exec(e.text)![1]} ${e.why ?? ""}`.trim());
  return `At the end of this season:\n${next}\nNet ${signed(total)}.${now.length ? `\n\nSo far this season:\n${now.join("\n")}` : ""}${last.length ? `\n\nLast season:\n${last.join("\n")}` : ""}`;
}
function net(fc: Flow[]) {
  const total = fc.filter((f) => !f.maybe).reduce((a, f) => a + f.value, 0);
  return total ? `<span class="small ${total < 0 ? "warn" : "good"}" title="at the end of this season">${signed(total)} a season</span>` : "";
}

// ---------- Character sheet dialog ----------
let dialog: HTMLDialogElement | null = null;
function openSheet(id: string, focus = true) {
  const g = ui.s!;
  if (!g.people[id]) return;
  ui.sheet = id;
  if (!dialog) {
    dialog = document.createElement("dialog");
    dialog.className = "sheet";
    dialog.setAttribute("aria-labelledby", "sheet-title");
    document.body.appendChild(dialog);
    dialog.addEventListener("close", () => { ui.sheet = null; });
    dialog.addEventListener("click", (e) => {
      const t = e.target as HTMLElement;
      if (t === dialog || t.closest("#sheet-close")) { closeSheet(); return; }
      const person = t.closest<HTMLElement>("[data-person]");
      if (person) { openSheet(person.dataset.person!); return; }
      const a = t.closest<HTMLElement>("[data-sheet-act]");
      if (a) {
        closeSheet();
        ui.view = "play"; ui.tab = "season"; ui.openAction = a.dataset.sheetAct!; ui.args = { target: a.dataset.target };
        render();
        document.querySelector(`[data-act="${ui.openAction}"]`)?.scrollIntoView({ block: "center" });
      }
    });
  }
  dialog.innerHTML = sheet(g, id);
  if (!dialog.open) dialog.showModal();
  if (focus) (dialog.querySelector("#sheet-close") as HTMLElement | null)?.focus();
  dialog.scrollTop = 0;
}
function closeSheet() { ui.sheet = null; if (dialog?.open) dialog.close(); }

// A page-turn when the view or the season changes (CSS turns it off for reduced motion).
function turn() { app.classList.remove("turn"); void app.offsetWidth; app.classList.add("turn"); }

// ---------- Clicks ----------
// The frame's own clicks; each screen's are in its file (views/season.ts, views/help.ts).
const endSeasonNow = (c: Ctx) => { endSeason(c.g); ui.openAction = null; ui.args = {}; ui.lastResult = null; c.save(); c.render(); c.turn(); window.scrollTo({ top: 0 }); showScenes(() => ui.s, () => { save(); render(); }, () => showSeasonCard(c.g)); }; // test 5: the season's scenes first, then the season card
const restart = () => { clearSave(); ui.s = null; ui.verdict = null; ui.checkIns = []; ui.verdictDraft = {}; ui.copyOpen = false; splash(); };
const frameHandlers: Handlers = {
  click: {
    "#sound": (_, c) => { sound.toggle(c.g); c.render(); },
    "#end": (_, c) => endSeasonNow(c),
    "#end2": (_, c) => endSeasonNow(c),
    "#restart": restart,
    "#copy-game": (_, c) => {
      ui.copyOpen = !ui.copyOpen; c.render();
      if (!ui.copyOpen) return;
      const box = document.getElementById("game-text") as HTMLTextAreaElement | null;
      box?.focus(); box?.select();
      const note = (t: string) => { const el = document.getElementById("copy-state"); if (el) el.textContent = t; };
      try { navigator.clipboard.writeText(gameText(BUILD)).then(() => note("It is on your clipboard."), () => note("Select the text below and copy it.")); } catch { note("Select the text below and copy it."); }
    },
    "#again": restart,
    "[data-view]": (b, c) => { ui.view = b.dataset.view as typeof ui.view; c.render(); c.turn(); window.scrollTo({ top: 0 }); },
    "[data-tab]": (b, c) => { ui.tab = b.dataset.tab!; c.render(); },
    "[data-city]": (b, c) => { const id = (b as HTMLElement).dataset.city || null; ui.city = ui.city === id ? null : id; c.render(); if (ui.city) document.querySelector(".citysheet")?.scrollIntoView({ block: "nearest" }); },
    "[data-person]": (b, c, e) => { e.preventDefault(); c.openSheet(b.dataset.person!); },
  },
  change: {
    "#designer": (el, c) => { ui.designer = (el as HTMLInputElement).checked; c.save(); c.render(); },
  },
};
// Switch "armySupply": drag your army's shield on the map; letting go on a town opens its sheet with the March orders.
setupArmyDrag(app, () => ui.s, (t) => { if (t) { ui.city = t; render(); document.querySelector(".citysheet")?.scrollIntoView({ block: "nearest" }); } });
listen(app, [frameHandlers, helpHandlers, seasonHandlers, verdictHandlers, islandHandlers, extraHandlers], () => (ui.s ? { g: ui.s, render, save, turn, openSheet } : null));
