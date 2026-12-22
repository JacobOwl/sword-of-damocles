// Firelight for the board: embers drifting up in front of the table. Pictures only, no rules.
/** Start the embers on a canvas. They burn slower and redder as peril rises. Returns a function that stops them. */
export function embers(cv: HTMLCanvasElement, peril: () => number): () => void {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return () => {};
  const N = 34, p = Array.from({ length: N }, (_, i) => ({ x: Math.random(), y: Math.random(), v: 0.03 + Math.random() * 0.06, s: 0.7 + Math.random() * 1.7, w: i * 1.7 }));
  let on = true, last = performance.now();
  const c = cv.getContext("2d")!;
  const step = (now: number) => {
    if (!on || !cv.isConnected) return;
    requestAnimationFrame(step); if (now - last < 32 || document.hidden) return;
    const dt = Math.min(0.1, (now - last) / 1000), w = cv.clientWidth, h = cv.clientHeight, red = peril(); last = now;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } c.clearRect(0, 0, w, h);
    for (const e of p) {
      e.y -= e.v * dt * (1 - red * 0.35); e.x += Math.sin(now / 1400 + e.w) * dt * 0.012; if (e.y < 0) { e.y = 1; e.x = 0.12 + Math.random() * 0.76; }
      const a = Math.sin(Math.PI * Math.min(1, e.y)) * (0.45 + 0.4 * Math.sin(now / 170 + e.w * 5)); if (a <= 0) continue;
      const x = e.x * w, y = e.y * h, r = e.s * 3.2, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,${Math.round(196 - red * 120)},${Math.round(110 - red * 80)},${a})`); g.addColorStop(1, "rgba(200,60,10,0)"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    }
  };
  requestAnimationFrame(step); return () => { on = false; };
}
