// Movement that tells you what changed (thread 56, docs/look/2026-12-18-look-better.md, "Motion that tells you what
// changed"). Display only: it reads the page after each draw and never touches the game's state.
//
// Any element can carry data-m="<key>" and, optionally, data-mv="<value>" (else its text is the value) and
// data-mk="num" (count from the old number to the new) or data-mk="move" (value "x,y": slide from the old place).
// After each draw, a key whose value differs from the last time it was on the page gets a class for a short
// animation: m-up or m-down when both values are numbers, otherwise m-changed; m-lost when "you" held it before.
// The memory survives view switches, so an army you last saw at Syracuse slides when you next open the island.
// The first draw of a game only remembers. Reduced motion: nothing moves (the CSS also guards every animation).

const seen = new Map<string, string>();
let primed = false;

/** Forget everything (a new game or a loaded one): the next draw only remembers. */
export function resetMotion() { seen.clear(); primed = false; }

const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function motion(root: HTMLElement) {
  const still = !primed || reduced();
  for (const el of root.querySelectorAll<HTMLElement | SVGElement>("[data-m]")) {
    const key = el.dataset.m!;
    const val = el.dataset.mv ?? el.textContent ?? "";
    const prev = seen.get(key);
    seen.set(key, val);
    if (still || prev === undefined || prev === val) continue;
    const kind = el.dataset.mk;
    if (kind === "move") { slide(el, prev, val); continue; }
    const a = Number(prev), b = Number(val);
    const numeric = prev !== "" && val !== "" && Number.isFinite(a) && Number.isFinite(b);
    el.classList.add(numeric ? (b > a ? "m-up" : "m-down") : "m-changed");
    if (prev === "you" && val !== "you") el.classList.add("m-lost");
    if (kind === "num" && numeric) count(el, a, b);
  }
  primed = true;
}

// Count the shown number from a to b over about half a second.
function count(el: Element, a: number, b: number) {
  const t0 = performance.now(), ms = 550;
  const step = (t: number) => {
    if (!el.isConnected) return;
    const k = Math.min(1, (t - t0) / ms);
    const e = 1 - (1 - k) ** 3;
    el.textContent = String(Math.round(a + (b - a) * e));
    if (k < 1) requestAnimationFrame(step);
  };
  el.textContent = String(a);
  requestAnimationFrame(step);
}

// Slide an SVG mark from its old place to its new one (values are "x,y" in the map's units).
function slide(el: Element, prev: string, val: string) {
  const [x0, y0] = prev.split(",").map(Number), [x1, y1] = val.split(",").map(Number);
  if (![x0, y0, x1, y1].every(Number.isFinite) || typeof (el as HTMLElement).animate !== "function") return;
  (el as HTMLElement).animate(
    [{ transform: `translate(${x0 - x1}px, ${y0 - y1}px)` }, { transform: "translate(0px, 0px)" }],
    { duration: Math.min(1400, 500 + Math.hypot(x1 - x0, y1 - y0) * 2.5), easing: "cubic-bezier(.45,.05,.25,1)" },
  );
}
