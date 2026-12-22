// The act on its own page: pick a reign that has just won the siege, and go on from there. The live game will hand over its own save instead.
import * as G from "../../core/engine.ts";
import type { State } from "../../core/types.ts";
import { begin, canBegin, emp, age, bc } from "../core.ts";
import { faceStyle } from "../../../ui/look/faces.ts";
import wide from "../art/wide.webp";
import { BOTS, run } from "../bots.ts";
import { mountEmpire, peek } from "./main.ts";

const STARTS = (window as any).__STARTS as State[], ART = (window as any).__ART as { faces: Record<string, string> }, KEY = "damocles-empire-1", scenes = document.querySelector<HTMLElement>("#scenes")!;
const load = (): State | null => { try { const x = JSON.parse(localStorage.getItem(KEY) ?? "null"); return x?.flags?.empire ? x : null; } catch { return null; } };
let off: (() => void) | null = null;
function play(s: State) { scenes.innerHTML = ""; off = mountEmpire(s, { save: (x) => { try { localStorage.setItem(KEY, JSON.stringify(x)); } catch { /* private window */ } }, leave: () => { off?.(); off = null; try { localStorage.removeItem(KEY); } catch { /* fine */ } title(); } }); }
const face = (id: string) => `<span class="face"${faceStyle(id)}><img src="${ART.faces[id] ?? ""}" alt="${G.short(id)}" title="${G.short(id)}"></span>`;
function title() {
  const old = load(); document.querySelector("#app")!.innerHTML = "";
  const says = (s: State) => `${s.dread >= 5 ? "Feared" : s.people >= 6 ? "Liked" : "Tolerated"}. People ${s.people}, dread ${s.dread}, army ${s.army}, silver ${s.silver}`;
  scenes.innerHTML = `<div class="screen title etitle"><div class="titleart"></div><div class="titletext"><h1>After the siege</h1><p class="epi">The city was fastened to him, he used to say, with bonds of adamant.<small>Plutarch, Dion 7</small></p><p>Carthage has gone home. Take the Greek towns in Sicily and Italy, and put your own men in them. You have about thirty years. Die in your own bed, and leave enough of it standing without you.</p>
<div class="starts">${old && !emp(old).over ? `<button class="go" data-go="on"><b>Go back to your reign</b><span>${bc(emp(old))} BC. You're ${age(emp(old))}</span></button>` : ""}${STARTS.map((s, i) => `<button data-go="${i}"><b>${["The careful one", "The hard one", "The generous one", "The lucky one"][i] ?? "Another"}</b><span>${["The easiest start: every man is tied to him. ", "The one to be if you'd rather be feared. ", "Harder: they love him, and not much else holds them. ", "The hardest: hardly anything holds these men. "][i] ?? ""}${says(s)}</span><span class="row7">${G.table(s).map(face).join("")}</span></button>`).join("")}</div><details><summary>I have a game of my own</summary><p class="small">Paste a saved reign that has won the siege.</p><textarea rows="3" aria-label="Saved reign"></textarea><button class="mini" data-go="paste">Load it</button><p class="small err"></p></details><p class="small">Each of these is a first act that was really played out and won. About an hour.</p></div></div>`;
}
scenes.addEventListener("click", (ev) => { const b = (ev.target as HTMLElement).closest<HTMLElement>("[data-go]"); if (!b || off) return; ev.stopPropagation(); const k = b.dataset.go!;
  if (k === "on") return play(load()!);
  if (k === "paste") { try { const s = JSON.parse(scenes.querySelector("textarea")!.value) as State; if (s.flags?.empire) return play(s); if (!canBegin(s)) throw 0; begin(s); return play(s); } catch { scenes.querySelector(".err")!.textContent = "That isn't a reign that has won the siege."; return; } }
  const s = structuredClone(STARTS[+k]); begin(s); play(s); });
(window as any).__empire = { peek, play, STARTS, begin, BOTS, run };
document.documentElement.style.setProperty("--sea", `url(${wide})`);
const o = load(); o && !emp(o).over ? play(o) : title();
