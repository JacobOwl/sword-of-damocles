// Small synthesized sounds: no files. Off until the first click, as browsers ask.
let on = (() => { try { return localStorage.getItem("adamant-sound") !== "off"; } catch { return true; } })(), ctx: AudioContext | null = null;
export const soundOn = () => on;
export function toggleSound() { on = !on; try { localStorage.setItem("adamant-sound", on ? "on" : "off"); } catch { /* fine */ } if (on) sfx("coin"); }
function noise(c: AudioContext, len: number) { const b = c.createBuffer(1, c.sampleRate * len, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const n = c.createBufferSource(); n.buffer = b; return n; }
function hit(c: AudioContext, o: { f?: number; to?: number; type?: OscillatorType; len: number; vol: number; at?: number; band?: number; q?: number }) {
  const t = c.currentTime + (o.at ?? 0), g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + o.len); g.connect(c.destination);
  if (o.f) { const s = c.createOscillator(); s.type = o.type ?? "sine"; s.frequency.setValueAtTime(o.f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + o.len); s.connect(g); s.start(t); s.stop(t + o.len); }
  else { const n = noise(c, o.len), b = c.createBiquadFilter(); b.type = "bandpass"; b.frequency.value = o.band ?? 1000; b.Q.value = o.q ?? 1; n.connect(b).connect(g); n.start(t); }
}
export function sfx(name: string) {
  if (!on) return;
  try {
    ctx ??= new AudioContext(); const c = ctx; if (c.state === "suspended") void c.resume();
    const ring = (f: number, v: number, at = 0) => [1, 2.76, 5.4].forEach((m, i) => hit(c, { f: f * m, len: 0.5 / (i + 1), vol: v / (i + 1.5), at }));
    switch (name) {
      case "tap": hit(c, { band: 1800, q: 3, len: 0.05, vol: 0.12 }); break;
      case "place": hit(c, { f: 170, to: 90, len: 0.12, vol: 0.22 }); hit(c, { band: 900, len: 0.05, vol: 0.12 }); break;
      case "coin": ring(1900, 0.06); ring(2300, 0.05, 0.07); break;
      case "link": ring(520, 0.09); ring(610, 0.08, 0.11); ring(480, 0.06, 0.2); break;
      case "snap": ring(330, 0.12); hit(c, { band: 2600, q: 0.7, len: 0.16, vol: 0.3 }); break;
      case "seal": hit(c, { f: 120, to: 60, len: 0.18, vol: 0.28 }); hit(c, { band: 500, len: 0.1, vol: 0.1 }); break;
      case "blade": hit(c, { band: 5200, q: 6, len: 0.5, vol: 0.2 }); ring(1400, 0.05, 0.02); break;
      case "crowd": for (let i = 0; i < 5; i++) hit(c, { band: 420 + i * 130, q: 2, len: 0.9, vol: 0.05, at: i * 0.05 }); break;
      case "fire": for (let i = 0; i < 9; i++) hit(c, { band: 700 + (i * 377) % 1500, len: 0.12, vol: 0.12, at: i * 0.09 }); hit(c, { f: 60, to: 40, len: 1.2, vol: 0.25 }); break;
      case "drum": for (let i = 0; i < 4; i++) hit(c, { f: 82, to: 42, len: 0.5, vol: 0.4, at: i * 0.46 }); break;
      case "season": hit(c, { f: 146.8, type: "triangle", len: 1.1, vol: 0.09 }); hit(c, { f: 220, type: "triangle", len: 1, vol: 0.07, at: 0.12 }); hit(c, { f: 293.7, type: "triangle", len: 1.2, vol: 0.06, at: 0.24 }); break;
    }
  } catch { /* no sound here */ }
}
