// The game's sound, made on the spot with WebAudio: no audio files. Physical models, kept short and quiet.
//   sfx("coin")            one sound now
//   ambience("hall")       a bed that loops until the next one: hall, sea, camp, siege, or "" for silence
//   toggleSound()          remembered between visits
// Nothing plays until the first click, as browsers ask.
const KEY = "adamant-sound";
let on = (() => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } })();
let ac: AudioContext | null = null, dry: GainNode, wet: GainNode, bed: GainNode | null = null, bedName = "", wanted = "", timer = 0, white: AudioBuffer;
export const soundOn = () => on;
export function toggleSound() { on = !on; try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* fine */ } if (on) { sfx("coin"); const w = wanted; bedName = ""; ambience(w); } else stopBed(0.2); }

// How loud each comes out, so a click and a drum sit together (peaks measured offline).
const LOUD: Record<string, number> = { tap: 4, place: 2.6, coin: 2.4, crowd: 4, cheer: 3, rout: 2.4, blade: 1.9, fire: 2.2, snap: 1.6, drum: 0.75, ram: 0.75 };
let boost = 1;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
function ready(): AudioContext | null {
  try {
    if (!ac) {
      ac = new AudioContext(); const c = ac, len = c.sampleRate * 2.6, room = c.createBuffer(2, len, c.sampleRate);
      for (let k = 0; k < 2; k++) { const d = room.getChannelData(k); let low = 0; for (let i = 0; i < len; i++) { const t = i / len, a = 0.04 + 0.5 * t; low += ((Math.random() * 2 - 1) - low) * (1 - a); d[i] = low * Math.pow(1 - t, 3.4); } } // a stone hall: highs die first
      const hall = c.createConvolver(), master = c.createDynamicsCompressor(); hall.buffer = room; master.threshold.value = -16; master.ratio.value = 5; master.connect(c.destination);
      dry = c.createGain(); wet = c.createGain(); dry.gain.value = 0.9; wet.gain.value = 0.34; dry.connect(master); wet.connect(hall).connect(master);
      white = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); const w = white.getChannelData(0); for (let i = 0; i < w.length; i++) w[i] = Math.random() * 2 - 1;
    }
    if (ac.state === "suspended") void ac.resume(); return ac;
  } catch { return null; }
}
function out(c: AudioContext, room: number, to?: AudioNode) { const g = c.createGain(); if (to) { g.connect(to); return g; } const l = c.createGain(); l.gain.value = boost; g.connect(l); l.connect(dry); if (room > 0) { const s = c.createGain(); s.gain.value = room; l.connect(s).connect(wet); } return g; }
interface Tone { f: number; to?: number; len: number; vol: number; at?: number; type?: OscillatorType; attack?: number; room?: number; bus?: AudioNode }
function tone(c: AudioContext, o: Tone) {
  const t = c.currentTime + (o.at ?? 0), g = out(c, o.room ?? 0.5, o.bus), s = c.createOscillator(), a = o.attack ?? 0.003; s.type = o.type ?? "sine"; s.frequency.setValueAtTime(o.f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + o.len * 0.7);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + o.len); s.connect(g); s.start(t); s.stop(t + a + o.len + 0.02);
}
interface Hiss { band: number; to?: number; q?: number; len: number; vol: number; at?: number; attack?: number; type?: BiquadFilterType; room?: number; bus?: AudioNode }
function hiss(c: AudioContext, o: Hiss) {
  const t = c.currentTime + (o.at ?? 0), a = o.attack ?? 0.002, n = c.createBufferSource(), b = c.createBiquadFilter(), g = out(c, o.room ?? 0.5, o.bus); n.buffer = white; n.loop = true; b.type = o.type ?? "bandpass"; b.frequency.setValueAtTime(o.band, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + a + o.len); b.Q.value = o.q ?? 1;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + o.len); n.connect(b).connect(g); n.start(t, rnd(0, 2)); n.stop(t + a + o.len + 0.02);
}
/** Struck metal: partials that don't line up, the high ones dying first. */
function metal(c: AudioContext, f: number, vol: number, len: number, at = 0, parts = [1, 2.76, 5.4, 8.93], room = 0.6) { parts.forEach((m, i) => { tone(c, { f: f * m * rnd(0.996, 1.004), len: len / (1 + i * 0.9), vol: vol / (1 + i * 0.8), at, room }); }); hiss(c, { band: Math.min(9000, f * 6), q: 1.4, len: 0.018, vol: vol * 1.5, at, room }); }
/** A gut string: a bright start that dulls as it rings. */
function pluck(c: AudioContext, f: number, vol: number, at = 0, bus?: AudioNode, len = 2.2) {
  [1, 2, 3, 4, 5].forEach((m, i) => tone(c, { f: f * m * (1 + m * m * 0.00012), type: i ? "sine" : "triangle", len: len / (1 + i * 0.75), vol: (vol * [1, 0.5, 0.3, 0.16, 0.08][i]), at, attack: 0.004, room: 0.8, bus })); hiss(c, { band: f * 5, q: 2, len: 0.02, vol: vol * 0.35, at, bus });
}
function drum(c: AudioContext, vol: number, at = 0, f = 74, bus?: AudioNode) { tone(c, { f, to: f * 0.55, len: 0.75, vol, at, room: 0.7, bus }); tone(c, { f: f * 1.6, to: f * 0.8, len: 0.22, vol: vol * 0.4, at, bus }); hiss(c, { band: 240, q: 0.7, len: 0.09, vol: vol * 0.5, at, bus }); }
/** A bronze horn: a buzz that opens as it is blown. */
function horn(c: AudioContext, f: number, len: number, vol: number, at = 0) {
  const t = c.currentTime + at, g = out(c, 1.1), b = c.createBiquadFilter(); b.type = "lowpass"; b.Q.value = 1.6; b.frequency.setValueAtTime(f * 1.5, t); b.frequency.linearRampToValueAtTime(f * 7, t + len * 0.35); b.frequency.linearRampToValueAtTime(f * 2, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.12); g.gain.setValueAtTime(vol, t + len * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + len); b.connect(g);
  for (const d of [-5, 4]) { const s = c.createOscillator(); s.type = "sawtooth"; s.frequency.setValueAtTime(f * 0.94, t); s.frequency.exponentialRampToValueAtTime(f, t + 0.14); s.detune.value = d; s.connect(b); s.start(t); s.stop(t + len + 0.05); }
}
/** Many throats: vowel bands over noise, swelling and falling. */
function voices(c: AudioContext, len: number, vol: number, at = 0, up = 1) { for (const [f, v] of [[320, 1], [560, 0.9], [830, 0.6], [1250, 0.35], [2300, 0.14]] as const) for (let i = 0; i < 2; i++) hiss(c, { band: f * rnd(0.92, 1.08), to: f * up, q: 5, len: len * rnd(0.7, 1), vol: vol * v, at: at + rnd(0, 0.18), attack: len * 0.25, room: 0.9 }); }

const S: Record<string, (c: AudioContext) => void> = {
  tap: (c) => { tone(c, { f: 900, to: 420, len: 0.03, vol: 0.07, room: 0.2 }); hiss(c, { band: 2400, q: 1.5, len: 0.02, vol: 0.09, room: 0.2 }); },
  place: (c) => { tone(c, { f: 190, to: 92, len: 0.13, vol: 0.3, room: 0.4 }); hiss(c, { band: 780, q: 1, len: 0.05, vol: 0.2, room: 0.4 }); hiss(c, { band: 3200, q: 2, len: 0.02, vol: 0.06, at: 0.012 }); },
  coin: (c) => { const f = rnd(2350, 2650); metal(c, f, 0.045, 0.5, 0, [1, 1.58, 2.41, 3.3]); metal(c, f * 1.12, 0.04, 0.55, 0.075, [1, 1.58, 2.41, 3.3]); metal(c, f * 0.97, 0.022, 0.35, 0.15, [1, 1.58, 2.41]); },
  link: (c) => { [0, 0.09, 0.16, 0.27].forEach((t, i) => metal(c, [470, 560, 510, 390][i] * rnd(0.97, 1.03), [0.07, 0.06, 0.07, 0.13][i], [0.2, 0.18, 0.22, 0.9][i], t, [1, 2.32, 4.25, 6.63])); tone(c, { f: 120, to: 70, len: 0.16, vol: 0.2, at: 0.27 }); },
  snap: (c) => { tone(c, { f: 96, to: 40, len: 0.5, vol: 0.4 }); hiss(c, { band: 2800, to: 700, q: 0.6, len: 0.13, vol: 0.5 }); metal(c, 310, 0.16, 1.5, 0.004, [1, 2.4, 3.9, 6.1]); [0.2, 0.31, 0.38, 0.52, 0.6].forEach((t) => metal(c, rnd(500, 900), 0.035, 0.2, t, [1, 2.32, 4.25])); },
  seal: (c) => { hiss(c, { band: 420, q: 0.8, len: 0.16, vol: 0.2, attack: 0.05, room: 0.3 }); tone(c, { f: 130, to: 58, len: 0.2, vol: 0.4, at: 0.07 }); hiss(c, { band: 260, q: 1, len: 0.09, vol: 0.3, at: 0.07 }); },
  blade: (c) => { hiss(c, { band: 2600, to: 7200, q: 5, len: 0.42, vol: 0.2, attack: 0.08, room: 1 }); metal(c, 1180, 0.05, 2.1, 0.12, [1, 2.76, 5.4]); },
  hair: (c) => { pluck(c, 1480, 0.07, 0, undefined, 0.7); tone(c, { f: 1500, to: 1380, len: 1.3, vol: 0.02, room: 1 }); tone(c, { f: 55, len: 1.5, vol: 0.2, attack: 0.3 }); }, // the hair frays
  crowd: (c) => { voices(c, 1.7, 0.13, 0, 1.04); }, cheer: (c) => { voices(c, 1.9, 0.2, 0, 1.3); for (let i = 0; i < 9; i++) metal(c, rnd(700, 1100), 0.012, 0.12, rnd(0.3, 1.4), [1, 2.3]); },
  rout: (c) => { voices(c, 2, 0.17, 0, 0.72); for (let i = 0; i < 15; i++) hiss(c, { band: rnd(170, 320), q: 1.4, len: 0.06, vol: 0.2, at: i * 0.11 + rnd(0, 0.05) }); },
  fire: (c) => { hiss(c, { band: 180, to: 420, q: 0.5, len: 1.7, vol: 0.3, attack: 0.3 }); for (let i = 0; i < 17; i++) hiss(c, { band: rnd(900, 3800), q: 2.4, len: rnd(0.01, 0.05), vol: rnd(0.05, 0.24), at: rnd(0, 1.6) }); },
  drum: (c) => { [0, 0.62, 0.93, 1.24].forEach((t, i) => drum(c, i === 1 || i === 2 ? 0.34 : 0.62, t)); },
  horns: (c) => { horn(c, 146.8, 1.1, 0.12); horn(c, 220, 1.7, 0.12, 0.75); horn(c, 147.6, 1.7, 0.08, 0.8); },
  clash: (c) => { for (let i = 0; i < 7; i++) { const t = i * 0.1 + rnd(0, 0.06); metal(c, rnd(420, 1250), rnd(0.05, 0.11), rnd(0.15, 0.6), t, [1, 2.2, 3.7, 5.6]); hiss(c, { band: rnd(300, 700), q: 1, len: 0.07, vol: 0.2, at: t }); } voices(c, 1, 0.07, 0.05); },
  ram: (c) => { hiss(c, { band: 300, to: 900, q: 0.6, len: 0.6, vol: 0.2, attack: 0.35 }); tone(c, { f: 88, to: 32, len: 0.8, vol: 0.7, at: 0.42 }); for (let i = 0; i < 8; i++) hiss(c, { band: rnd(400, 1700), q: 3, len: rnd(0.03, 0.16), vol: rnd(0.12, 0.35), at: 0.42 + i * rnd(0.03, 0.08) }); hiss(c, { band: 900, to: 300, q: 0.5, len: 1.4, vol: 0.2, at: 0.62, attack: 0.15 }); },
  season: (c) => { [146.8, 220, 293.7, 349.2].forEach((f, i) => pluck(c, f, 0.1, i * 0.13)); },
  death: (c) => { drum(c, 0.7, 0, 58); drum(c, 0.4, 0.9, 58); [220, 174.6, 146.8].forEach((f, i) => pluck(c, f / 1, 0.08, 0.5 + i * 0.55)); },
  win: (c) => { horn(c, 146.8, 0.6, 0.1); horn(c, 185, 0.6, 0.1, 0.35); horn(c, 220, 2, 0.13, 0.7); S.cheer(c); },
};
export type SoundName = keyof typeof S;
/** Play one sound now. Unknown names are silent. */
export function sfx(name: string) { if (!on || !S[name]) return; const c = ready(); if (c) try { boost = LOUD[name] ?? 1; S[name](c); } catch { /* no sound here */ } }
export const play = sfx;

function stopBed(fade = 1.6) { clearTimeout(timer); const b = bed; bed = null; if (b && ac) { b.gain.cancelScheduledValues(ac.currentTime); b.gain.setTargetAtTime(0, ac.currentTime, fade / 3); setTimeout(() => b.disconnect(), fade * 1500); } }
/** The Dorian octave from D (as the later theorists name the notes), low on the lyre. */
const DORIAN = [146.8, 164.8, 174.6, 196, 220, 246.9, 261.6, 293.7];
/** Change the bed under the scene. Safe to call every draw: the same name again does nothing. */
export function ambience(name = "") {
  wanted = name; if (!on || name === bedName) { if (!on) bedName = ""; return; } if (!ac && name) return; // waits for the first click, which calls again
  stopBed(); bedName = name; const c = name ? ready() : null; if (!c) return;
  const g = (bed = c.createGain()); g.gain.value = 0; g.gain.setTargetAtTime(1, c.currentTime, 1.2); g.connect(dry); const s = c.createGain(); s.gain.value = 0.7; g.connect(s).connect(wet);
  const wash = (band: number, vol: number, slow: number, q = 0.5) => { const n = c.createBufferSource(), b = c.createBiquadFilter(), v = c.createGain(), l = c.createOscillator(), d = c.createGain(); n.buffer = white; n.loop = true; b.type = "lowpass"; b.frequency.value = band; b.Q.value = q; v.gain.value = vol; l.frequency.value = slow; d.gain.value = vol * 0.7; l.connect(d).connect(v.gain); n.connect(b).connect(v).connect(g); n.start(); l.start(); const kill = () => { if (bed === g) setTimeout(kill, 1500); else { setTimeout(() => { n.stop(); l.stop(); }, 2600); } }; kill(); };
  if (name === "sea") { wash(420, 0.10, 0.11); wash(1300, 0.018, 0.085); }
  if (name === "hall") wash(170, 0.05, 0.07);
  if (name === "camp") { wash(260, 0.06, 0.05); } if (name === "siege") { wash(200, 0.12, 0.13); wash(900, 0.012, 0.3); }
  let at = 4;
  const next = () => {
    if (bed !== g || !on) return; if (!document.hidden) try {
      if (name === "hall" || name === "sea") { // a few notes, then a long rest, so it never becomes a tune you notice
        const n = 2 + Math.floor(Math.random() * 4); let t = 0; for (let i = 0; i < n; i++) { at = Math.max(0, Math.min(7, at + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)])); if (i === n - 1) at = Math.random() < 0.6 ? 4 : 0; pluck(c, DORIAN[at], rnd(0.022, 0.04), t, g, 2.8); if (Math.random() < 0.25) pluck(c, DORIAN[0] / 2, 0.03, t, g, 3.4); t += [0.42, 0.42, 0.84, 1.26][Math.floor(Math.random() * 4)]; }
        timer = window.setTimeout(next, t * 1000 + rnd(3500, 9000)); return;
      }
      if (name === "camp") { for (let i = 0; i < 5; i++) hiss(c, { band: rnd(1200, 3400), q: 2.5, len: rnd(0.01, 0.04), vol: rnd(0.01, 0.05), at: rnd(0, 2.4), bus: g }); }
      if (name === "siege") { drum(c, 0.17, 0, 55, g); drum(c, 0.09, 0.5, 55, g); if (Math.random() < 0.3) metal(c, rnd(500, 900), 0.008, 0.3, rnd(0.5, 1.8)); }
    } catch { /* fine */ }
    timer = window.setTimeout(next, name === "siege" ? 2400 : 2500);
  };
  timer = window.setTimeout(next, 1800);
}
