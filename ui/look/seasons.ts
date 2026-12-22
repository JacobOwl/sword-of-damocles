// The turning year: the map in four seasons with snow in winter, and the picture that heads each report and panel. Pictures only, no rules.
import spring from "./art/map-spring.webp";
import summer from "./art/map.webp";
import autumn from "./art/map-autumn.webp";
import winter from "./art/map-winter.webp";

const MAPS = [spring, summer, autumn, winter];
const table = () => (window as unknown as { __ART?: { paint: Record<string, string>; battle: Record<string, string> } }).__ART;
const src = (k: string) => table()?.paint[k] ?? table()?.battle[k] ?? "";
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

/** Show the map for season t (0 is spring). The old season fades out over the new one. Call it on every draw; it only acts when the season has changed. */
export function turnSeason(board: HTMLElement, t: number): void {
  const q = ((t % 4) + 4) % 4, im = board.querySelector<HTMLImageElement>("img.terrain:not(.was)"); if (!im || board.dataset.season === String(q)) return;
  const first = board.dataset.season === undefined; board.dataset.season = String(q); document.body.dataset.season = String(q);
  if (!first && !calm()) { const was = im.cloneNode() as HTMLImageElement; was.classList.add("was"); im.after(was); was.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1600, easing: "ease-in-out" }).finished.finally(() => was.remove()); }
  im.src = MAPS[q]; if (q === 3 && !calm()) snow(board);
}
/** Snow falling over the island until the season turns. */
function snow(board: HTMLElement): void {
  if (board.querySelector(".snow")) return; const cv = document.createElement("canvas"); cv.className = "snow"; board.append(cv); const c = cv.getContext("2d")!;
  const fl = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random(), r: 0.7 + Math.random() ** 3 * 2.3, v: 0.018 + Math.random() * 0.035, p: Math.random() * 6.3 })); let last = performance.now(), W = 0, H = 0;
  const step = (now: number) => {
    if (!cv.isConnected || board.dataset.season !== "3") return cv.remove(); const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (cv.clientWidth !== W || cv.clientHeight !== H) { W = cv.width = cv.clientWidth; H = cv.height = cv.clientHeight; }
    c.clearRect(0, 0, W, H); c.fillStyle = "#eef3fb";
    for (const f of fl) { f.y += f.v * dt * (1 + f.r * 0.5); f.x += Math.sin(now / 2300 + f.p) * dt * 0.006 + dt * 0.006; if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); } if (f.x > 1.02) f.x = -0.02; c.globalAlpha = 0.4 + f.r * 0.22; c.beginPath(); c.arc(f.x * W, f.y * H, f.r, 0, 6.3); c.fill(); }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const SEASON_ART = ["hilltown", "harvest", "amphora", "hearth"];
/** The picture beside the season's report. */
export const seasonArt = (t: number): string => `<div class="sp"><img src="${src(SEASON_ART[((t % 4) + 4) % 4])}" alt=""></div>`;

const BANDS: [string, number][] = [["hilltown", 22], ["harvest", 45], ["amphora", 40], ["hearth", 50], ["temple", 45], ["grainship", 45], ["storm", 50], ["walls-2", 40]];
/** The head of one season in the story of your reign: a strip of picture with the date on it. Two years pass before a picture comes round again. */
export const seasonBand = (t: number, date: string): string => { const [id, y] = BANDS[((t % 8) + 8) % 8]; return `<h3 class="sband"><img src="${src(id)}" style="object-position:50% ${y}%" alt=""><span>${date}</span></h3>`; };

// what stands at the head of a panel: picture, and how far down it to look (percent)
const HEADS: Record<string, [string, number]> = {
  leontini: ["battle-town", 46], catana: ["battle-sea", 62], aetna: ["battle-hill", 52], messana: ["walls", 40], gela: ["harvest", 40], acragas: ["temple", 45], panormus: ["warship", 48], motya: ["battle-motya", 62], syracuse: ["battle-walls", 60],
  door: ["gate", 70], spies: ["mask", 40], treasury: ["coins-2", 42], bread: ["harvest", 55], army: ["arms", 38], ships: ["warship", 36], walls: ["walls-2", 40], camp: ["battle-camp", 70], chair: ["hall", 58],
  war: ["arms", 38], tongue: ["assembly-2", 48], silver: ["coins", 45], secrets: ["letter", 40],
  grainfleet: ["grainship", 45], sardiniagrain: ["grainship", 45], s_water: ["grainship", 45], naval: ["warship", 46], phoeniciaships: ["warship", 36], s2_withoutyou: ["warship", 46], s2_ferries: ["grainship", 45], wreck: ["storm", 50], quarry: ["hilltown", 45], sikels: ["hilltown", 45], agyrium: ["hilltown", 45], ennatyrant: ["hilltown", 45],
  aetnapines: ["battle-hill", 45], aetnaraid: ["fire", 50], taurosnow: ["battle-hill", 45], barleyharvest: ["harvest", 55], strike: ["walls-2", 40], selinusstone: ["temple", 45], zeusroof: ["temple", 45], herarobe: ["temple", 45], s_temple: ["temple", 45], festival: ["temple", 45], asclepius: ["temple", 45], pyrgi: ["battle-camp", 60],
  plaguetown: ["sickness", 40], libyaplague: ["sickness", 40], s2_wind: ["sickness", 40], murder: ["dagger", 40], liberator: ["dagger", 40], solusgate: ["gate", 70], s_deserters: ["battle-walls", 60], s2_noises: ["battle-walls", 60], s_sortie: ["battle-camp", 70], s2_cyane: ["battle-camp", 70], mercs: ["battle-camp", 70], tenthousand: ["battle-camp", 70], paychests: ["coins-2", 42], olympia: ["lyre", 40], goldbowl: ["warship", 46], brandedmen: ["horse", 45], horsemengraves: ["horse", 45],
};
/** A strip of picture for the head of a panel. Give the most telling key first; the first one known is used. */
export function panelHead(...keys: (string | undefined)[]): string {
  const k = keys.find((x) => x && HEADS[x] && src(HEADS[x][0])); if (!k) return ""; const [id, y] = HEADS[k]; return `<div class="ph"><img src="${src(id)}" style="object-position:50% ${y}%" alt=""></div>`;
}
