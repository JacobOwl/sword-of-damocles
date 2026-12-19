// Folds the counted lines (count-repeats.ts) into the templates the drafts cover (templates.ts), and lists the
// commonest lines no template covers, so nothing frequent is missed. Report only.
//   node docs/drafts/wordings-variants/group-lines.ts /tmp/second.json /tmp/test5.json > docs/drafts/wordings-variants/counts.json
import { readFileSync } from "node:fs";
import { TEMPLATES } from "./templates.ts";

const [secondFile, test5File] = process.argv.slice(2);
const load = (f: string) => JSON.parse(readFileSync(f, "utf8"));
const runs = { second: load(secondFile), test5: load(test5File) } as Record<string, any>;
const r1 = (x: number) => Math.round(x * 100) / 100;

const out: any = { note: "Lines a player sees, per game, in 600 games of each preset (the careful ruler, the patron and the iron hand, 200 each, seasons 1 to 30). second = the Second island test, test5 = Test 5: the deeper war. Written by group-lines.ts from count-repeats.ts.", games: {}, templates: [], uncovered: {} };
for (const [name, d] of Object.entries(runs)) out.games[name] = { games: d.games, linesPerGame: d.linesPerGame, distinctSentences: d.distinct, seasonsPerGame: d.seasonsPerGame };
for (const t of TEMPLATES) {
  const row: any = { id: t.id, ...(t.part ? { part: t.part } : {}), source: t.source, perGame: {}, gamesWithIt: {}, forms: [] as [string, number, number][] };
  const forms = new Map<string, [number, number]>();
  for (const [name, d] of Object.entries(runs)) {
    let n = 0, games = 0;
    for (const l of d.lines) if (t.re.test(l.key)) { n += l.perGame; games = Math.max(games, l.games); const f = forms.get(l.key) ?? [0, 0]; f[name === "second" ? 0 : 1] += l.perGame; forms.set(l.key, f); }
    row.perGame[name] = r1(n); row.gamesWithIt[name] = games;
  }
  row.average = r1((row.perGame.second + row.perGame.test5) / 2);
  row.forms = [...forms].sort((a, b) => b[1][0] + b[1][1] - a[1][0] - a[1][1]).slice(0, 8).map(([k, [a, b]]) => [k, r1(a), r1(b)]);
  out.templates.push(row);
}
out.templates.sort((a: any, b: any) => b.average - a.average);
for (const [name, d] of Object.entries(runs)) {
  out.uncovered[name] = d.lines.filter((l: any) => !TEMPLATES.some((t) => !t.part && t.re.test(l.key))).slice(0, 60).map((l: any) => [l.key.slice(0, 160), l.perGame, l.kind]);
}
process.stdout.write(JSON.stringify(out, null, 1) + "\n");
