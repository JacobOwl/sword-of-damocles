// The look's helpers: real chains, drawn link by link on a canvas. No rules here, only pictures.
import plainUrl from "./art/links/plain.webp"; import edgeUrl from "./art/links/edge.webp"; import snappedUrl from "./art/links/snapped.webp";
import debt from "./art/links/debt.webp"; import marriage from "./art/links/marriage.webp"; import oath from "./art/links/oath.webp";
import hostage from "./art/links/hostage.webp"; import seat from "./art/links/seat.webp"; import fear from "./art/links/fear.webp"; import goodwill from "./art/links/goodwill.webp";

export type Bond = "debt" | "marriage" | "oath" | "hostage" | "seat" | "fear" | "goodwill" | "father";
export const LINK_ART: Record<Bond | "plain" | "edge" | "snapped", string> = { debt, marriage, oath, hostage, seat, fear, goodwill, father: goodwill, plain: plainUrl, edge: edgeUrl, snapped: snappedUrl };
const pics: Record<string, HTMLImageElement> = {};
/** Load every link picture once. Await it before the first draw. */
export const linksReady: Promise<unknown> = typeof Image === "undefined" ? Promise.resolve() : Promise.all(Object.entries(LINK_ART).map(([k, src]) => { const i = (pics[k] = new Image()); i.src = src; return i.decode().catch(() => 0); }));

export interface Pt { x: number; y: number }
export interface Chain {
  from: Pt; to: Pt; size?: number; /** how far it hangs, px */ sag?: number;
  /** what this bond is made of: these links sit nearest the man */ kinds?: Bond[];
  /** 0 slack to 1 about to go: it straightens, shivers and reddens */ strain?: number;
  snapped?: boolean; /** 0 to 1: how much of it is forged yet */ grown?: number; dim?: number;
}
function hangs(a: Pt, b: Pt, sag: number, n = 60): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + sag * 4 * t * (1 - t) }; });
}
function along(p: Pt[], step: number): { x: number; y: number; a: number }[] {
  const out: { x: number; y: number; a: number }[] = []; let need = step / 2;
  for (let i = 1; i < p.length; i++) {
    const dx = p[i].x - p[i - 1].x, dy = p[i].y - p[i - 1].y, d = Math.hypot(dx, dy); let at = need;
    while (at <= d) { out.push({ x: p[i - 1].x + (dx * at) / d, y: p[i - 1].y + (dy * at) / d, a: Math.atan2(dy, dx) }); at += step; }
    need = at - d;
  }
  return out;
}
/** Draw one chain from you to a man. Call again with a new `time` (ms) to make a strained one shiver. */
export function drawChain(c: CanvasRenderingContext2D, k: Chain, time = 0) {
  const size = k.size ?? 26, strain = k.strain ?? 0, len = Math.hypot(k.to.x - k.from.x, k.to.y - k.from.y), kinds = k.kinds ?? [];
  const sag = (k.sag ?? len * 0.16) * (1 - strain * 0.75);
  const pts = along(hangs(k.from, k.to, sag), size * 0.6), n = pts.length, upto = Math.floor(n * (k.grown ?? 1)), gap = k.snapped ? Math.floor(n * 0.55) : -1;
  c.save(); c.globalAlpha = k.dim ?? 1; c.shadowColor = "rgba(0,0,0,.75)"; c.shadowBlur = size * 0.3; c.shadowOffsetY = size * 0.22;
  const draw = (i: number, edge: boolean) => {
    const p = pts[i], j = strain > 0.6 ? Math.sin(time / 28 + i * 1.9) * (strain - 0.6) * size * 0.12 : 0; let y = p.y + j, a = p.a;
    if (gap >= 0) { if (i === gap) return; const d = Math.abs(i - gap); if (d < 9) { y += (9 - d) ** 1.6 * size * 0.05; a += (i < gap ? 1 : -1) * (9 - d) * 0.09; } }
    const typed = !edge && kinds.length ? kinds[Math.floor((n - 1 - i) / 2)] : undefined, s = typed ? size * 1.34 : size;
    c.save(); c.translate(p.x, y); c.rotate(typed ? a * 0.5 : a); c.drawImage(pics[edge ? "edge" : i === gap - 1 || i === gap + 1 ? "snapped" : typed ?? "plain"], -s / 2, -s / 2, s, s); c.restore();
  };
  const isEdge = (i: number) => (n - 1 - i) % 2 === 1;
  for (let i = 0; i < upto; i++) if (isEdge(i)) draw(i, true);
  for (let i = 0; i < upto; i++) if (!isEdge(i)) draw(i, false);
  if (strain > 0.35 && !k.snapped) { c.shadowColor = "transparent"; c.globalCompositeOperation = "source-atop"; c.globalAlpha = (strain - 0.35) * 0.6; c.strokeStyle = "#ff3a1c"; c.lineWidth = size; c.beginPath(); pts.slice(0, upto).forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.stroke(); }
  c.restore();
}
/** Size a canvas to its box at the screen's sharpness and hand back a cleared pen. */
export function pen(cv: HTMLCanvasElement): CanvasRenderingContext2D {
  const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const c = cv.getContext("2d")!; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, r.width, r.height); return c;
}
