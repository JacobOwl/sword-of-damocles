// Checks a finished game for impossible values. Used by the headless runner and the tests.
import { others, power, FACTIONS, OFFICES } from "../src/core/index.ts";
import type { GameState } from "../src/core/index.ts";
import { censusProblems } from "../src/core/census.ts";

export function brokenState(s: GameState): string[] {
  const bad: string[] = [];
  const num = (v: number, lo: number, hi: number, what: string) => { if (!Number.isFinite(v) || v < lo || v > hi) bad.push(`${what} = ${v}`); };
  num(s.silver, 0, 999, "silver"); num(s.grain, 0, 999, "grain"); num(s.clock, 0, 10, "clock"); num(s.land, 0, 99, "land");
  for (const f of FACTIONS) { num(power(s, f), 0, 10, `${f} power`); num(s.factions[f].mood, 0, 4, `${f} mood`); }
  for (const p of others(s)) num(p.opinion, -3, 3, `${p.id} opinion`);
  for (const o of OFFICES) { const h = s.offices[o]; if (h && (!s.people[h] || s.people[h].status === "dead")) bad.push(`${o} held by the dead or missing ${h}`); }
  for (const pl of s.plots) for (const m of pl.members) if (!s.people[m] || ["dead", "held"].includes(s.people[m].status)) bad.push(`plot member ${m} is ${s.people[m]?.status}`);
  if (s.politics) { // the city politics switches
    const m = s.politics.circle.members;
    if (m.length > 7) bad.push(`circle of ${m.length}`);
    if (new Set(m).size !== m.length) bad.push("someone sits twice in the circle");
    for (const id of m) if (!s.people[id]) bad.push(`circle member ${id} is missing`);
    for (const h of s.politics.houses) { num(h.strength, 1, 3, `${h.id} strength`); if (h.head && h.head !== "dionysius" && !s.people[h.head]) bad.push(`${h.id} led by the missing ${h.head}`); }
    for (const t of s.politics.ties) if (!s.people[t.a]) bad.push(`a tie to the missing ${t.a}`);
  }
  const nem = others(s).filter((p) => p.rival && p.rival.rank >= 4 && p.status !== "dead").length;
  if (nem > 1) bad.push(`${nem} Nemeses at once`);
  if (s.ruler) { // switches "twoBonds", "strain", "scars"
    num(s.ruler.adamant, 0, 10, "adamant"); num(s.ruler.goodwill, 0, 10, "goodwill");
    for (const [c, v] of Object.entries(s.ruler.strain)) num(v, 0, 99, `strain in ${c}`);
    if (new Set(s.ruler.scars).size !== s.ruler.scars.length) bad.push("a scar twice");
    if (s.ruler.turned !== undefined && s.ruler.turned > s.season) bad.push("renounced the harsh road in the future");
  }
  if (s.slide) { num(s.slide.life, 0, 4, "the city's word"); if (new Set(s.slide.signed.map((x) => x.id)).size !== s.slide.signed.length) bad.push("a measure signed twice"); }
  if (s.house) for (const [id, v] of Object.entries(s.house.fear)) { num(v, 0, 2, `${id} fear of you`); if (!s.people[id]) bad.push(`house fear for unknown ${id}`); }
  if (s.island) {
    for (const c of Object.values(s.island.cities)) { num(c.grain, 0, 10, `${c.id} grain`); num(c.men, 0, 10, `${c.id} men`); num(c.lean, -3, 3, `${c.id} lean`); num(c.fear, 0, 3, `${c.id} fear`); }
    const sides = new Set(["syracuse", "ally", "free", "tributary", "carthage", "exiles"]);
    for (const c of Object.values(s.island.cities)) if (!sides.has(c.side)) bad.push(`${c.id} has side ${c.side}`);
    for (const a of s.island.armies) {
      if (!s.island.cities[a.at]) bad.push(`army ${a.id} is nowhere (${a.at})`);
      num(a.men, 1, 99, `army ${a.id} men`); num(a.food, 0, 3, `army ${a.id} food`); num(a.guard, 0, a.men, `army ${a.id} guard`);
    }
    if (s.island.armies.filter((a) => a.side === "syracuse").length > 1) bad.push("two armies of yours");
    if (s.island.armies.filter((a) => a.side === "carthage").length > 1) bad.push("two Carthaginian armies");
    const c = s.island.carthage;
    num(c.silver, 0, 999, "Carthage silver"); num(c.mercs, 0, 99, "Carthage mercs"); num(c.levy, 0, 99, "Carthage levy");
    for (const b of Object.values(c.blocs)) { num(b.power, 0, 10, `${b.id} power`); num(b.mood, 0, 4, `${b.id} mood`); }
    if (s.census) bad.push(...censusProblems(s.census, s.over?.season ?? s.season).map((x) => `census: ${x}`));
    if (s.island.cities.syracuse.side !== "syracuse" && s.over?.reason !== "fallen" && !s.exile?.active && !(s.over && s.exile?.end && s.exile.end !== "returned")) bad.push // a game that ended in exile ends with the city in other hands("Syracuse changed hands but the game went on");
  }
  // Switch "council": each seat holds one living man, no man holds two seats.
  if (s.council) {
    const held = Object.values(s.council.seats).filter((x): x is string => !!x);
    if (new Set(held).size !== held.length) bad.push("one man in two council seats");
    if (!s.over) for (const id of held) if (s.people[id] ? s.people[id].status === "dead" : !s.census?.people[id]?.alive) bad.push(`council seat held by the dead or missing ${id}`);
  }
  // Switch "secrets": every secret is about someone who exists, held only by people who exist, with sane rests.
  if (s.secrets) for (const x of s.secrets.list) {
    if (!(x.census ? s.census?.people[x.about] : s.people[x.about])) bad.push(`secret about missing ${x.about}`);
    for (const k of x.known) if (!s.people[k]) bad.push(`secret held by missing ${k}`);
    if (x.tpl !== "none" && !x.text) bad.push(`secret ${x.id} has no words`);
  }
  if (s.requests.some((r) => r.blackmail && !s.secrets?.list.some((x) => x.id === r.blackmail))) bad.push("blackmail with no secret");
  // Switch "exile": your purse and men in range, followers outside with you, a ruler in the city, no office of yours.
  const x = s.exile;
  if (x) {
    num(x.silver, 0, 999, "exile purse"); num(x.men, 0, 6, "exile men"); num(x.notice, 0, 6, "exile notice");
    for (const id of Object.keys(x.moods)) num((x.moods as any)[id], 0, 4, `${id} mood toward the ruler`);
    if (x.active) {
      if (s.over) bad.push(`the game ended (${s.over.reason}) with the exile still open`);
      for (const id of x.followers) if (s.people[id]?.status !== "outside" || s.people[id].where !== "exile") bad.push(`follower ${id} is not with you`);
      if (Object.values(s.offices).includes("dionysius")) bad.push("you hold an office in exile");
      if (x.ruler.kind === "person" && s.people[x.ruler.id!]?.status !== "free" && x.ruler.since === s.season) bad.push("the new ruler is not in the city");
      if (x.hunt) num(x.hunt.stage, 1, 3, "hunt stage");
    }
  }
  return bad;
}

