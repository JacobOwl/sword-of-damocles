import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BOTS, play } from "../reign/core/bots.ts";

const L = JSON.parse(readFileSync("reign/data/lines.json", "utf8"));
const STORY = ["tieWed", "tieDebt", "tieDebtHidden", "plotBegan", "plotEnded", "held", "breach", "wed", "seated", "outgrownStory", "townLost", "townTalked", "yearAsks"];

test("story lines that go round: four or more wordings each, and only names the code fills in", () => {
  for (const k of STORY) {
    assert.ok(L[k]?.length >= 4, `${k}: at least four wordings`);
    for (const x of L[k] as string[]) { for (const m of x.matchAll(/\{(\w+)\}/g)) assert.ok(["A", "B", "T", "W", "Wc", "F"].includes(m[1]), `${k}: {${m[1]}}`); assert.doesNotMatch(x, /  |—|–/, `${k}: ${x}`); }
  }
});

test("story lines that go round: whole reigns show no unfilled names, and the plot is still found by kind", () => {
  let plots = 0;
  for (const b of BOTS) for (let seed = 1; seed <= 12; seed++) for (const mode of ["tyrant", "learn"]) {
    const s = play(seed, b, mode);
    for (const x of s.story) assert.doesNotMatch(x.text, /\{\w+\}|undefined/, `${b.id} ${seed}: ${x.text}`);
    plots += s.story.filter((x) => x.k === "plotBegan").length;
    const firsts = s.story.filter((x) => x.k === "plotBegan").map((x) => x.text);
    assert.ok(firsts.every((x) => [...L.plotBegan, "A plot began at your own table, and it was not for hatred."].includes(x)), `${b.id} ${seed}`);
  }
  assert.ok(plots > 20, `plots were found by kind (${plots})`);
});
