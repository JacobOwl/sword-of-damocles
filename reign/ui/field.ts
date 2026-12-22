// The field: two armies as dark figures against the painted sky, and the place where they meet. Pictures only; the line comes from core/battle.ts.
export interface FieldState { mode: "land" | "sea" | "walls"; punic: boolean; line: number; won: boolean | null; dead: number; assault?: boolean }
type P = (c: CanvasRenderingContext2D) => void;
const DARK = "#0b0705", TAU = Math.PI * 2;
const still = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

/** One figure drawn once and kept: 60 by 84 units, feet at the bottom. */
function sprite(px: number, draw: P): HTMLCanvasElement { const cv = document.createElement("canvas"); cv.width = Math.ceil(60 * px); cv.height = Math.ceil(84 * px); const c = cv.getContext("2d")!; c.scale(px, px); draw(c); return cv; }
function soldier(kind: "greek" | "town" | "punic", leg: number, spear: number, shade: number): P {
  return (c) => {
    const rim = kind === "greek" ? "#e8a552" : kind === "town" ? "#b0603a" : "#b88aa0", body = shade > 0.5 ? "#170e0a" : DARK, s = Math.sin(leg * TAU) * 7; c.lineCap = "round"; c.lineJoin = "round";
    c.strokeStyle = "#2b1c12"; c.lineWidth = 1.7; c.beginPath(); // the spear
    if (spear) { c.moveTo(4, 34); c.lineTo(58, 27); } else { c.moveTo(22, 80); c.lineTo(31, 1); } c.stroke(); c.fillStyle = "#c98f52"; c.beginPath(); if (spear) { c.moveTo(60, 26.7); c.lineTo(53, 25.6); c.lineTo(53.4, 29.6); } else { c.moveTo(31.4, -1); c.lineTo(29, 6); c.lineTo(33, 6); } c.fill();
    c.strokeStyle = body; c.lineWidth = 6.4; c.beginPath(); c.moveTo(25, 54); c.lineTo(25 - s, 68); c.lineTo(22 - s * 1.5, 82); c.moveTo(27, 54); c.lineTo(29 + s, 67); c.lineTo(28 + s * 1.4, 82); c.stroke();
    c.fillStyle = body; c.beginPath(); c.moveTo(18, 27); c.quadraticCurveTo(26, 21, 34, 27); c.lineTo(34, 58); c.lineTo(17, 60); c.closePath(); c.fill(); // tunic
    c.beginPath(); c.ellipse(28, 16.5, 6.2, 7.6, 0.1, 0, TAU); c.fill(); // head
    if (kind === "greek") { c.beginPath(); c.moveTo(35, 7); c.quadraticCurveTo(26, -1, 16, 9); c.quadraticCurveTo(12, 17, 14, 26); c.lineTo(18, 24); c.quadraticCurveTo(17, 14, 25, 9); c.closePath(); c.fillStyle = "#4a130d"; c.fill(); }
    if (kind === "punic") { c.beginPath(); c.moveTo(21, 15); c.quadraticCurveTo(24, 6, 29, 1); c.quadraticCurveTo(33, 7, 35, 15); c.closePath(); c.fillStyle = body; c.fill(); }
    c.strokeStyle = rim; c.globalAlpha = 0.75; c.lineWidth = 1.1; c.beginPath(); c.arc(28, 16.5, 7, -2.3, -0.2); c.stroke(); c.globalAlpha = 1;
    // the shield, which is most of what you see of a man in a line
    c.beginPath(); if (kind === "punic") c.ellipse(34, 42, 9.5, 17, 0.06, 0, TAU); else c.arc(35, 41, 14.5, 0, TAU);
    const g = c.createLinearGradient(20, 26, 50, 58); g.addColorStop(0, kind === "greek" ? "#8a5a2a" : kind === "town" ? "#5b2c1b" : "#6a5563"); g.addColorStop(0.55, "#2a190f"); g.addColorStop(1, "#0d0806"); c.fillStyle = g; c.fill(); c.lineWidth = 1.7; c.strokeStyle = rim; c.stroke();
    c.lineWidth = 1.5; c.globalAlpha = 0.8; c.beginPath(); if (kind === "greek") { for (let i = 0; i < 3; i++) { const a = -1.57 + (i * TAU) / 3; c.moveTo(35, 41); c.quadraticCurveTo(35 + Math.cos(a + 0.6) * 6, 41 + Math.sin(a + 0.6) * 6, 35 + Math.cos(a) * 9.5, 41 + Math.sin(a) * 9.5); } } else if (kind === "punic") { c.moveTo(34, 38); c.lineTo(38.4, 49); c.lineTo(29.6, 49); c.closePath(); c.moveTo(29, 37); c.lineTo(39, 37); c.moveTo(36.2, 33.6); c.arc(34, 33.6, 2.2, 0, TAU); } else { c.arc(35, 41, 6.5, 0, TAU); } c.stroke(); c.globalAlpha = 1;
  };
}
/** A warship seen from the side, bow to the right: 150 by 60 units. */
function ship(c: CanvasRenderingContext2D, punic: boolean, t: number, oar: number, sail: boolean) {
  const rim = punic ? "#b88aa0" : "#e8a552"; c.lineCap = "round";
  if (sail) { c.strokeStyle = "#1a100a"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(70, 36); c.lineTo(70, -26); c.stroke(); c.fillStyle = punic ? "#3f2a3a" : "#5b2016"; c.beginPath(); c.moveTo(44, -20); c.quadraticCurveTo(70, -26, 96, -20); c.quadraticCurveTo(103, 0, 94, 15); c.quadraticCurveTo(70, 23, 46, 15); c.quadraticCurveTo(39, 0, 44, -20); c.fill(); c.strokeStyle = rim; c.globalAlpha = 0.55; c.lineWidth = 1.2; c.stroke(); c.globalAlpha = 1; }
  c.fillStyle = DARK; for (let i = 0; i < 11; i++) { c.fillRect(28 + i * 8.6, 24 + Math.sin(t * 3 + i) * 0.6, 3.4, 11); c.beginPath(); c.arc(29.7 + i * 8.6, 22.6 + Math.sin(t * 3 + i) * 0.6, 2.3, 0, TAU); c.fill(); }
  c.beginPath(); c.moveTo(6, 6); c.quadraticCurveTo(1, 24, 13, 34); c.lineTo(126, 34); c.lineTo(132, 20); c.lineTo(137, 21); c.lineTo(136, 40); c.lineTo(156, 46); c.lineTo(133, 50); c.lineTo(22, 51); c.quadraticCurveTo(2, 42, 2, 18); c.closePath(); c.fill();
  c.strokeStyle = rim; c.lineWidth = 1.4; c.globalAlpha = 0.85; c.beginPath(); c.moveTo(13, 34); c.lineTo(126, 34); c.lineTo(132, 20); c.moveTo(137, 40); c.lineTo(156, 46); c.moveTo(6, 6); c.quadraticCurveTo(1, 24, 13, 34); c.stroke(); c.globalAlpha = 1;
  c.fillStyle = "#e9d6ae"; c.beginPath(); c.ellipse(125, 40, 3.3, 2.1, 0, 0, TAU); c.fill(); c.fillStyle = "#000"; c.beginPath(); c.arc(125.6, 40, 1.2, 0, TAU); c.fill();
  c.strokeStyle = "#20140c"; c.lineWidth = 1.7; for (let i = 0; i < 15; i++) { const a = Math.sin(oar) * 6; c.beginPath(); c.moveTo(24 + i * 6.7, 45); c.lineTo(18 + i * 6.7 + a, 60 + Math.cos(oar) * 2); c.stroke(); }
}
function flag(c: CanvasRenderingContext2D, x: number, y: number, h: number, punic: boolean, dir: number, t: number) {
  c.strokeStyle = "#1a100a"; c.lineWidth = h * 0.022; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke(); const w = h * 0.26, f = (k: number) => Math.sin(t * 3 + k * 4) * h * 0.018 * k;
  c.fillStyle = punic ? "#4b2a4c" : "#8c1f16"; c.beginPath(); c.moveTo(x, y - h * 0.98); for (let i = 1; i <= 6; i++) c.lineTo(x - (dir * w * i) / 6, y - h * 0.96 + f(i / 6)); for (let i = 6; i >= 0; i--) c.lineTo(x - (dir * w * i) / 6, y - h * 0.62 + f(i / 6)); c.fill(); c.fillStyle = "#e6c07c";
  if (punic) { c.beginPath(); c.arc(x - dir * w * 0.5, y - h * 0.81, h * 0.05, 0, TAU); c.fill(); c.fillStyle = "#4b2a4c"; c.beginPath(); c.arc(x - dir * w * 0.5, y - h * 0.83, h * 0.045, 0, TAU); c.fill(); } else { c.font = `700 ${h * 0.21}px serif`; c.textAlign = "center"; c.fillText("Σ", x - dir * w * 0.52, y - h * 0.735 + f(0.5)); }
}

/** Runs until its canvas leaves the page. `get` is read every frame, so the picture follows the battle without being told. */
export function field(cv: HTMLCanvasElement, get: () => FieldState, from: number, keep: (x: number) => void) {
  const c = cv.getContext("2d")!, st0 = get(), foe = st0.punic ? "punic" : "town", dpr = Math.min(2, devicePixelRatio || 1);
  let W = 0, H = 0, front = from, last = performance.now(), sp: Record<string, HTMLCanvasElement[]> = {}, unit = 1, flee = 0;
  const N = 96, men = Array.from({ length: N * 2 }, (_, i) => ({ side: i < N ? -1 : 1, rank: Math.floor((i % N) / 4), row: i % 4, j: Math.random(), k: Math.random() })), arrows: { x: number; y: number; vx: number; vy: number }[] = [], dust = Array.from({ length: 26 }, () => ({ a: Math.random(), x: Math.random() - 0.5, s: 0.5 + Math.random() }));
  const size = () => { const r = cv.getBoundingClientRect(); if (!r.width || (Math.abs(r.width - W) < 1 && Math.abs(r.height - H) < 1)) return; W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; unit = Math.max(0.62, Math.min(1.75, H / 330)); const px = unit * dpr * 1.12; sp = {}; for (const k of ["greek", foe] as const) sp[k] = [0, 0.25, 0.5, 0.75].flatMap((l) => [0, 1].map((s) => sprite(px, soldier(k, l, s, 0)))); };
  const man = (kind: string, x: number, y: number, leg: number, spear: number, dir: number, k = 1, rot = 0) => { const im = sp[kind][(Math.floor(leg * 4) % 4) * 2 + spear], w = 60 * unit * k, h = 84 * unit * k; c.save(); c.translate(x, y); if (dir < 0) c.scale(-1, 1); if (rot) c.rotate(rot); c.drawImage(im, -w * 0.45, -h, w, h); c.restore(); };
  const land = (s: FieldState, t: number, mv: number) => {
    const fx = W * (0.5 + front * 0.052), base = H * 0.985, gap = 25 * unit, lose = s.won === null ? 0 : s.won ? 1 : -1;
    for (let i = 0; i < Math.min(16, s.dead * 5); i++) { const x = W * 0.5 + (((i * 73) % 100) / 100 - 0.5) * W * 0.3, y = base - ((i * 37) % 10) * unit * 2.4; man(i % 2 ? foe : "greek", x, y, 0.2, 0, i % 3 ? 1 : -1, 0.86, i % 2 ? 1.5 : -1.5); }
    const at = (side: number) => flag(c, fx + side * (gap * 5.2) + (lose === -side ? 0 : 0) + side * flee * (lose === side ? W * 0.5 : 0), base - 40 * unit, 150 * unit, side > 0 && s.punic, -side, t); at(-1); if (s.punic) at(1);
    for (let row = 0; row < 4; row++) for (const m of men) { if (m.row !== row) continue;
      const run = lose === m.side, push = m.rank < 2 && lose === 0 ? Math.sin(t * 2.3 + m.j * 6 + (m.side > 0 ? 1.4 : 0)) * 5 * unit : 0, x = fx + m.side * (15 * unit + m.rank * gap + m.j * 9 * unit + (row % 2) * 11 * unit) + push + (run ? m.side * flee * W * (0.45 + m.k * 0.6) : 0) - (lose === -m.side ? m.side * flee * 50 * unit : 0), y = base - (3 - row) * 10.5 * unit - (m.k * 3) * unit;
      if (x < -60 || x > W + 60) continue; const moving = Math.abs(mv) > 0.004 || run || lose !== 0;
      c.globalAlpha = 1; man(m.side < 0 ? "greek" : foe, x, y - Math.abs(Math.sin(t * 7 + m.j * 9)) * (moving ? 2.4 : 0.5) * unit, moving ? (t * 1.9 + m.j) % 1 : 0.12, m.rank < 3 && !run ? 1 : 0, run ? m.side : -m.side, 0.93 + row * 0.05);
    }
    for (const d of dust) { const a = (d.a + t * 0.16 * d.s) % 1, r = (16 + a * 62) * unit * d.s, x = fx + d.x * 150 * unit, y = base - a * 74 * unit; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(196,128,72,${0.17 * (1 - a)})`); g.addColorStop(1, "rgba(196,128,72,0)"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  };
  const sea = (s: FieldState, t: number) => {
    const fx = W * (0.5 + front * 0.05), lose = s.won === null ? 0 : s.won ? 1 : -1, k = unit * 1.32;
    for (let row = 0; row < 3; row++) for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
      const run = lose === side, x = fx + side * ((i * 172 + 14 + row * 46) * k * (0.62 + row * 0.13)) + Math.sin(t * 0.9 + i + row) * 5 * k + (run ? side * flee * W * 0.7 : 0), sc = k * (0.62 + row * 0.16), y = H * (0.73 + row * 0.105) + Math.sin(t * 1.3 + i * 1.7 + row) * 3 * k, dir = run ? side : -side;
      c.save(); c.translate(x, y); c.scale(dir * sc, sc); c.rotate(Math.sin(t * 1.1 + i * 2 + row) * 0.018); c.translate(-150, -40); ship(c, side > 0 && s.punic, t, t * 2.6 + i, i > 0 || run); c.restore();
      const wy = y + 17 * sc, g = c.createLinearGradient(0, wy - 5 * sc, 0, wy + 13 * sc); g.addColorStop(0, "rgba(34,20,14,0)"); g.addColorStop(0.5, "rgba(38,24,17,.92)"); g.addColorStop(1, "rgba(24,14,10,0)"); c.fillStyle = g; c.fillRect(x - side * (side > 0 ? 6 : 150) * sc - (side > 0 ? 0 : 150 * sc) * 0 - (side < 0 ? 0 : 0) - 160 * sc, wy - 5 * sc, 320 * sc, 18 * sc);
      c.strokeStyle = "rgba(240,190,130,.28)"; c.lineWidth = 1.2; c.beginPath(); for (let q = 0; q < 5; q++) { const qx = x - 120 * sc + q * 52 * sc + Math.sin(t + q) * 6; c.moveTo(qx, wy + 3 * sc); c.lineTo(qx + 24 * sc, wy + 3 * sc); } c.stroke();
    }
    for (let i = 0; i < s.dead * 4; i++) { const x = W * 0.5 + (((i * 61) % 100) / 100 - 0.5) * W * 0.42, y = H * (0.9 + ((i * 13) % 9) / 110) + Math.sin(t + i) * 2; c.strokeStyle = "#140b07"; c.lineWidth = 3.4 * unit; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26 * unit, y - 3 * unit); c.stroke(); }
  };
  const walls = (s0: FieldState, t: number) => { // your men hold the wall, or, in an assault, climb it: he climbs; the lower the line, the more ladders stand and the higher they are
    const s = s0.assault ? { ...s0, won: s0.won === null ? null : !s0.won } : s0, on = s0.assault ? foe : "greek", up = s0.assault ? "greek" : foe, ln = s0.assault ? -front : front;
    const sc = Math.max(W / 1600, H / 640), top = H - (640 - 366) * sc, ox = (W - 1600 * sc) / 2, base = H * 1.0, threat = Math.max(0, Math.min(1, (4 - ln) / 9)), lads = [330, 420, 720, 800, 880, 1160, 1250], n = Math.round(1 + threat * 6), over = s.won === false ? flee : 0;
    lads.slice().sort((a, b) => ((a * 7) % 11) - ((b * 7) % 11)).slice(0, n).forEach((lx, i) => {
      const x = ox + lx * sc, fall = s.won ? flee : 0, reach = (top + 4 * sc) - base, lean = 34 * sc; c.save(); c.translate(x, base); c.rotate(fall * (i % 2 ? 1.2 : -1.2)); c.strokeStyle = "#1a0f09"; c.lineWidth = 3.6 * sc; c.beginPath(); c.moveTo(-lean - 8 * sc, 0); c.lineTo(-7 * sc, reach); c.moveTo(-lean + 8 * sc, 0); c.lineTo(7 * sc, reach); c.stroke(); c.lineWidth = 2.2 * sc; c.beginPath(); for (let r = 0.04; r < 1; r += 0.055) { const px = -lean * (1 - r); c.moveTo(px - 7.5 * sc, reach * r); c.lineTo(px + 7.5 * sc, reach * r); } c.stroke();
      const m = 3; for (let q = 0; q < m; q++) { const p = ((t * 0.055 + q / m + i * 0.13) % 1) * (0.42 + threat * 0.62), px = -lean * (1 - p); man(up, px, reach * p + 26 * unit, (t * 1.2 + q * 0.3) % 1, 0, i % 2 ? 1 : -1, 0.72 * sc / unit); } c.restore();
    });
    for (let i = 0; i < 11; i++) { const x = ox + (225 + i * 104 + ((i * 31) % 40)) * sc; if (((i * 104 + 225) % 445) > 300) continue; man(on, x + Math.sin(t * 1.4 + i) * 3, top + 13 * sc, 0.1, Math.sin(t * 1.8 + i * 2) > 0.1 ? 1 : 0, i % 2 ? 1 : -1, 0.6 * sc / unit); if (over && i < 7) man(up, x + 26 * sc, top + 13 * sc, (t + i) % 1, 1, i % 2 ? -1 : 1, 0.6 * sc / unit); }
    for (let row = 0; row < 3; row++) for (let i = 0; i < 26; i++) { const x = (i + 0.5 + (row % 2) * 0.5) * (W / 25), run = s.won ? flee * (H * 0.5) : 0; man(up, x + Math.sin(t * 1.2 + i * 1.3) * 3, base + (22 + row * 15) * unit + run - threat * 10 * unit - Math.abs(Math.sin(t * 3 + i * 2.1)) * 2, (t + i * 0.3) % 1, 0, i % 2 ? 1 : -1, 1); }
  };
  const step = (now: number) => {
    if (!cv.isConnected) return; const s = get(), dt = Math.min(0.05, (now - last) / 1000), t = still() ? 1 : now / 1000; last = now; size(); if (!W) { requestAnimationFrame(step); return; }
    const b0 = front; front += (s.line - front) * (still() ? 1 : 1 - Math.exp(-dt * 1.9)); keep(front); if (s.won !== null) flee = Math.min(1, flee + dt * (still() ? 99 : 0.34)); else flee = 0;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.globalAlpha = 1; (s.mode === "sea" ? sea : s.mode === "walls" ? walls : land)(s, t, front - b0);
    if (!still()) { if (s.won === null && Math.random() < dt * (s.mode === "walls" ? 5 : 3)) { const d = Math.random() < 0.5 ? 1 : -1; arrows.push(s.mode === "walls" ? { x: Math.random() * W, y: H * 0.95, vx: (Math.random() - 0.5) * W * 0.14, vy: -H * 0.95 } : { x: W * (0.5 - d * 0.42), y: H * 0.76, vx: d * W * (0.32 + Math.random() * 0.2), vy: -H * (0.5 + Math.random() * 0.3) }); }
      c.strokeStyle = "#e8b06a"; c.lineWidth = 1.5; for (const a of arrows) { a.x += a.vx * dt; a.y += a.vy * dt; a.vy += H * 0.72 * dt; const L = 0.045; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(a.x - a.vx * L, a.y - a.vy * L); c.stroke(); } for (let i = arrows.length - 1; i >= 0; i--) if (arrows[i].y > H * 0.96 && arrows[i].vy > 0) arrows.splice(i, 1); }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
