// Godot trial (docs/godot-trial.md): writes sample game states for the Godot project in godot/ to load.
// It drives the engine only through its public calls (src/core/index.ts) and changes nothing there.
//
// Usage, from the repo root:  node godot/tools/export-states.ts
// Writes godot/sample-states/seed-<seed>-season-<n>.json for three seeds of Test 5, after 1, 10 and 20 seasons played,
// plus godot/sample-states/index.json listing them. Safe to rerun: the files depend only on the engine and data/ at
// this commit (no dates, no randomness outside the seeded stream), so a rerun on the same commit writes the same bytes.
//
// Each file has two parts:
//   "state": the game state exactly as the engine keeps it (plain JSON; what a save or a port would hold).
//   "view":  a few facts the screens need that only the rules can work out (an army's name, your defense, the
//            government, which plots you know of ...), asked of the engine's public calls. The Godot screens read the
//            plain parts of "state" and data/*.json themselves, and take only these computed facts from "view".
//            How big this list had to be is one of the trial's findings.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  runBotGame, presetOpts, seasonName, defense, government, playerInfluence, plotStrength, stageName, officesOf, backingFaction,
  NODES, ABROAD_NODES, ROUTES, sideName, armyName, menWords, cityWalls, cityMen, cityGrain, ISLAND,
  SEATS, seatDef, seatHolder, dugWord, attitude, standingOf, standingName, censusPersonName,
  fleetsOn, fleetState, fleetName, carthageFleetName, warCard, PLAYER,
} from "../../src/core/index.ts";
import type { GameState } from "../../src/core/index.ts";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..", "sample-states");
const PRESET = "test5";
const SEEDS = [1, 2, 3];
const AFTER = [1, 10, 20];

const nameOf = (g: GameState, id: string | null | undefined) =>
  !id ? null : id === PLAYER ? "you" : g.people[id]?.name ?? censusPersonName(g, id);

function view(g: GameState, played: number) {
  const isl = g.island!;
  const d = defense(g);
  const bf = backingFaction(g);
  const places = [...NODES, ...ABROAD_NODES.filter((n) => isl.cities[n.id])];
  const fl = fleetsOn(g) ? fleetState(g) : null;
  const wc = warCard(g);
  return {
    seasonsPlayed: played,
    season: seasonName(g.over ? g.over.season : g.season),
    over: g.over ? { reason: g.over.reason, text: g.over.text } : null,
    ledger: {
      silver: g.silver, grain: g.grain, anger: g.clock, land: g.land, guard: g.guard.strength,
      defense: d.total, defenseParts: d.parts, influence: playerInfluence(g), offices: officesOf(g, PLAYER).length,
      backedBy: bf ? g.factions[bf].short : null, government: government(g),
      war: !!isl.war,
    },
    // Names and computed numbers for each place on the map. Positions and kinds come from data/island.json in Godot.
    places: places.map((n) => ({
      id: n.id, sideName: sideName(isl.cities[n.id].side), walls: cityWalls(g, n.id), men: menWords(cityMen(g, n.id)),
      grain: cityGrain(g, n.id), besieged: isl.armies.some((a) => a.siege === n.id),
    })),
    seaRoutes: ROUTES.filter((r) => (r as { sea?: boolean }).sea).map((r) => `${r.from}-${r.to}`),
    armies: isl.armies.map((a) => ({
      id: a.id, name: armyName(g, a), side: a.side, at: a.at, siege: a.siege ?? null,
      thousands: Math.round((a.men * ISLAND.rules.menPerPoint) / 1000), menWords: menWords(a.men),
    })),
    carthageAtHome: !isl.armies.some((a) => a.side === "carthage") && isl.carthage.mercs + isl.carthage.levy > 0
      ? { thousands: Math.round(((isl.carthage.mercs + isl.carthage.levy) * ISLAND.rules.menPerPoint) / 1000), landingDue: wc?.landingDue !== undefined }
      : null,
    fleets: fl ? { yours: { name: fleetName(g), squadrons: fl.sq, damaged: fl.damaged, order: fl.order }, theirs: { name: carthageFleetName(g), squadrons: isl.carthage.ships } } : null,
    seats: g.board ? SEATS.map((id) => {
      const h = seatHolder(g, id);
      const st = g.board!.seats[id];
      const unbuilt = id === "citadel" && !g.citadelBuilt;
      return {
        id, title: seatDef(id).title, holder: unbuilt ? null : h, holderName: unbuilt ? null : nameOf(g, h), unbuilt,
        dug: dugWord(st?.dug ?? 0), attitude: h && h !== PLAYER && g.people[h]?.status === "free" ? attitude(g, h) : null,
      };
    }) : [],
    // Only the plots you have been warned of (stage 1 or more), with what you know of them, as the dangers column shows.
    plots: g.plots.filter((p) => p.stage >= 1).map((p) => ({
      stage: p.stage, stageName: stageName(p.stage), started: seasonName(p.started),
      faction: p.stage >= 2 ? (g.people[p.leader].faction === "ruler" ? "your own household" : g.factions[g.people[p.leader].faction as keyof GameState["factions"]].short) : null,
      known: p.known.map((k) => nameOf(g, k)), strength: p.informer ? plotStrength(g, p).total : null,
    })),
    rising: Object.values(g.people).filter((p) => p.id !== PLAYER && p.status !== "dead" && p.status !== "absent" && g.board && standingOf(g, p.id) >= 2)
      .map((p) => ({ id: p.id, name: p.name, standing: standingName(standingOf(g, p.id)) })),
  };
}

mkdirSync(out, { recursive: true });
const index: { file: string; seed: number; seasonsPlayed: number; season: string; over: boolean }[] = [];
for (const seed of SEEDS) {
  for (const n of AFTER) {
    // The bot plays every season the same way for the same seed, so the first 10 seasons of a 20-season game are the
    // same as a 10-season game: each file is its own short run, which keeps the script to public calls only.
    const g = runBotGame(seed, { ...presetOpts(PRESET), seasons: n });
    const file = `seed-${seed}-season-${String(n).padStart(2, "0")}.json`;
    const v = view(g, n);
    writeFileSync(join(out, file), JSON.stringify({ format: 1, preset: PRESET, seed, seasonsPlayed: n, view: v, state: g }) + "\n");
    index.push({ file, seed, seasonsPlayed: n, season: v.season, over: !!g.over });
    console.log(`${file}: ${v.season}${g.over ? ` (game over: ${g.over.reason})` : ""}, ${g.log.length} log lines`);
  }
}
writeFileSync(join(out, "index.json"), JSON.stringify({ preset: PRESET, note: "Written by godot/tools/export-states.ts. Seasons played by the simple headless bot.", files: index }, null, 1) + "\n");
