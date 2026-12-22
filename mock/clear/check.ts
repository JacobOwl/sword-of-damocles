// Plays the small first year many ways and checks that what the page promises is what happens. node mock/clear/check.ts
import * as Y from "./year.ts";
const { G } = Y; let games = 0, seasons = 0, off = 0; const ends: Record<string, number> = {}, bad: string[] = [], sus: Record<number, number> = {};
for (const how of ["idle", "random", "smart"] as const) for (let seed = 1; seed <= 200; seed++) {
  const s = Y.begin(seed); let r = seed * 7919; const rnd = (n: number) => ((r = (r * 1103515245 + 12345) & 0x7fffffff) >> 8) % n; let end = "lived";
  for (let t = 0; t < 4; t++) {
    const spots = [...s.matters.map((m) => `matter:${m.uid}`), ...Y.posts(s).map((p) => `post:${p}`), ...(Y.marching(s) ? ["war:leontini"] : [])], men = G.table(s);
    if (how !== "idle") for (const sp of spots) { const free = men.filter((x) => !s.plan[x] && !G.jobOf(s, x)); if (G.occupant(s, sp) || !free.length) continue;
      const pick = how === "random" ? free[rnd(free.length)] : [...free].sort((a, b) => { const v = (id: string) => { const p = G.preview(s, id, sp); return p.result === "fail" ? -9 : sp.startsWith("post") ? Y.yieldOf(s, id, sp.slice(5)) : 5 - (p.total ?? 0) / 10; }; return v(b) - v(a); })[0]; G.place(s, pick, sp); }
    if (how !== "idle" && t) { const low = [...men].sort((a, b) => G.hold(s, a) - G.hold(s, b))[0]; const k = s.silver >= 2 && (how === "smart" || rnd(2)) ? "honour" : "oath"; G.decree(s, { kind: k, who: low }); }
    if (t === 3 && s.plot) { const n = Y.suspects(s).length; sus[n] = (sus[n] ?? 0) + 1; }
    const rows = Y.rowsOf(s), purse = rows.find((x) => x.id === "purse")!, says = [...purse.why.matchAll(/([+−])(\d+)/g)].reduce((a, m) => a + (m[1] === "+" ? 1 : -1) * +m[2], 0); if (says !== purse.chips[0][1]) bad.push(`${how} ${seed} t${t}: the purse says ${purse.why} but the season gives ${purse.chips[0][1]}`);
    for (const k of ["army"] as const) { const sum = rows.flatMap((x) => x.chips).filter((c) => c[0] === k).reduce((a, c) => a + c[1], 0), fc = Y.forecast(s); if (s.army + sum !== fc.army) bad.push(`${how} ${seed} t${t}: rows give army ${s.army + sum}, forecast ${fc.army}`); }
    const f = Y.forecast(s), hidden = !!s.plot, safe = t === 3 && s.plot ? Y.suspects(s).every((id) => Y.ifHim(s, id).live) : null, lead = s.plot?.members[0], w = t === 3 && lead ? Y.ifHim(s, lead) : null, d = Y.end(s); seasons++;
    if (!hidden && !s.over && (f.silver !== d.now.silver || f.army !== d.now.army)) { off++; bad.push(`${how} ${seed} t${t}: promised ${JSON.stringify(f)} got ${JSON.stringify(d.now)}`); }
    for (const x of d.rows) if (/undefined|NaN/.test(JSON.stringify(x))) bad.push(JSON.stringify(x));
    const hurt = s.over || d.news.some((n) => /stabbed/.test(n.title)); if (w && w.live === !!hurt) bad.push(`${how} ${seed}: told ${w.live ? "safe" : "danger"} (${w.them} v ${w.you}), ${hurt ? "hurt" : "unhurt"} ${s.over?.how ?? ""}`); if (safe && hurt) bad.push(`${how} ${seed}: safe but hurt`);
    if (d.took) Y.fate(s, seed % 3); if (s.over) { end = "killed"; break; } if (t === 3) end = !hidden ? "no plot" : hurt ? "stabbed" : "safe";
  }
  ends[`${how}: ${end}`] = (ends[`${how}: ${end}`] ?? 0) + 1; games++;
}
console.log(`${games} games, ${seasons} seasons. Promises that didn't hold: ${off}.`, ends, "suspects:", sus); console.log(bad.slice(0, 12).join("\n") || "Nothing wrong."); process.exitCode = bad.length ? 1 : 0;
