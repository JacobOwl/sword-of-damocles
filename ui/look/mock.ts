// A still picture of the main board in the new look, for judging it as a whole. Not part of the game.
import "./theme.css"; import "./mock.css";
// @ts-nocheck: a mock, not part of the game
import map from "./art/map.webp"; import sword from "./art/sword.webp"; import { LINK_ART, drawChain, linksReady, pen, type Bond } from "./look.ts";
const F = (import.meta as any).glob("./art/men/*.webp", { eager: true, import: "default" }) as Record<string, string>; const face = (i: string) => F[`./art/men/${i}.webp`];
const COL: Record<string, string> = { you: "#b8432c", free: "#c9b283", tribute: "#8a5a96", carthage: "#4f2a72", exiles: "#6f7f58" };
const T: [string, number, number, string][] = [["Syracuse", 734, 365, "you"], ["Leontini", 672, 311, "you"], ["Catana", 693, 252, "free"], ["Aetna", 652, 232, "exiles"], ["Messana", 792, 70, "free"], ["Gela", 518, 366, "tribute"], ["Acragas", 377, 306, "tribute"], ["Panormus", 328, 90, "carthage"], ["Motya", 142, 154, "carthage"]];
const sx = 1290 / 802, at = (x: number, y: number) => `left:${-40 + x * sx}px;top:${22 + y * sx}px`;
const men: [string, string, string, Bond[], number][] = [["philistus", "Philistus", "The spies", ["debt", "debt"], 0.1], ["hipparinus", "Hipparinus", "The treasury", ["debt", "marriage"], 0.5], ["theodorus", "Theodorus", "No work", ["fear"], 0.95], ["leptines", "Leptines", "The ships", ["marriage", "oath", "goodwill"], 0], ["damon", "Damon the smith", "The walls", ["goodwill"], 0.2], ["aristotle", "Aristotle", "The army", ["seat", "debt"], 0.3]];
const xs = [28, 196, 364, 682, 850, 1018];
document.querySelector("#m")!.innerHTML = `<div class="map"><img class="r" src="${map}">${T.map(([n, x, y, h]) => `<div class="pin${n === "Syracuse" ? " big" : ""}" style="${at(x, y)};--c:${COL[h]}"><i></i>${n}</div>`).join("")}
<div class="job" style="${at(590, 405)}"><b>3</b>Grain ships, late</div><div class="job" style="${at(480, 175)}"><b>4</b>A hill town will talk</div></div>
<div class="top lk-stone"><h1>Spring, 398 BC</h1><div class="beads">${Array.from({ length: 16 }, (_, i) => `<img class="${i < 5 ? "past" : i === 5 ? "now" : i > 11 ? "war" : ""}" src="${LINK_ART.plain}">`).join("")}</div>
<div class="stat"><b>7</b>Silver</div><div class="stat"><b>6</b>People</div><div class="stat bad"><b>8</b>Dread</div><div class="stat"><b>5</b>Walls</div><div class="stat"><b>4</b>Ships</div><div class="stat"><b>6</b>Army</div>
<div class="foe"><span class="lk-head cold"><img src="${face("himilcon")}"></span><span><b>Himilcon</b>lands in 7 seasons</span></div></div>
<div class="side lk-stone"><div class="lk-head caught"><img src="${face("theodorus")}"></div><div class="nm"><h2>Theodorus</h2><p>The horsemen's darling. Proud.</p></div>
<div class="sheet lk-vellum"><q>From this chair I have an excellent view of other men working.</q><div class="row"><img src="${LINK_ART.fear}"><span><b>Fear</b> is all that holds him. It holds until it doesn't.</span></div><div class="row"><img src="${LINK_ART.snapped}"><span><b>His seat</b> snapped when you took the army from him.</span></div>
<div class="acts"><button class="lk-btn">Marry him in</button><button class="lk-btn">Ask the great oath</button><button class="lk-btn">Do him a favour</button><button class="lk-btn grave">Put him on trial</button></div></div></div>
<div class="hair" style="height:330px"></div><img class="sword" src="${sword}" style="top:380px">
<div class="table"><canvas></canvas><div class="plank lk-wood"></div>${men.map(([id, n, j], i) => `<div class="man${id === "theodorus" ? " pick" : ""}" style="left:${xs[i]}px"><img src="${face(id)}"><span class="pl lk-edge">${n}<small>${j}</small></span></div>`).join("")}
<div class="man you" style="left:494px"><img src="${face("you")}"><span class="pl lk-edge">You<small>Plot 5, guard 6</small></span></div></div>`;
await document.fonts.ready; await linksReady; const cv = document.querySelector("canvas")!, c = pen(cv);
men.map((m, i) => ({ m, i, d: Math.abs(xs[i] + 75 - 599) })).sort((a, b) => b.d - a.d).forEach(({ m, i }) => { const L = xs[i] < 500, k = L ? 2 - i : i - 3; c.filter="brightness(1.25)"; drawChain(c, { from: { x: L ? 548 : 650, y: 150 - k * 17 }, to: { x: xs[i] + (L ? 98 : 52), y: 128 + k * 6 }, sag: [16, 34, 46][k], kinds: m[3], strain: m[4], size: 32 }); });
document.body.dataset.ready = "1";
