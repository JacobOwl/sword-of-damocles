// Builds the switch "townCasts" content from Duet's town-cast and portrait drafts. Safe to rerun: same input, same output.
//
// In:  docs/drafts/town-casts.json (the cast, census house shape), docs/drafts/portraits-2/looks-new.json and
//      docs/drafts/portraits-2/<id>.webp (the faces, invention).
// Out: data/town-casts.json (the houses each map town starts with, and their heads) and ui/art/town-faces/<id>.webp.
//
// Only the eight towns on the island map. Each house keeps the years it is on stage (from, to, in years BC); the game
// seats the houses on stage in the year it starts (405, or 400 for Test 6). Houses whose head is in the starting cast
// (the exiles' leader at Aetna, Biton at Motya) are left to the starting cast.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, rmSync, existsSync } from "node:fs";

const CARD = "docs/research/town-casts.md";
const draft = JSON.parse(readFileSync("docs/drafts/town-casts.json", "utf8"));
const looks = JSON.parse(readFileSync("docs/drafts/portraits-2/looks-new.json", "utf8")).people;
const census = JSON.parse(readFileSync("data/census.json", "utf8"));
const mapTowns = census.bodies.filter((b) => b.tie.kind === "city").map((b) => b.id);
const people = new Map(draft.people.map((p) => [p.id, p]));
const lookOf = new Map(looks.map((l) => [l.id, l]));

// A real person's birth year is not in the texts: take it from the face's age band (invention, said so in the note).
const AGE = { young: 26, grown: 42, old: 62 };
// Genes for the census, read off the face, so that the census draws no dice for these people.
function genes(id, sex) {
  const L = lookOf.get(id);
  if (!L) throw new Error(`no face for ${id}`);
  const age = AGE[L.age];
  const hair = L.hairCol === "brown" ? "brown" : "black";
  const greys = L.hairCol === "white" ? age - 14 : L.hairCol === "grey" ? age - 2 : Math.max(age + 6, 48);
  return { skin: L.skin, hair, style: L.hair, beard: sex === "f" ? "none" : L.beard, head: L.head, nose: L.nose, jaw: L.jaw, greys, faceSeed: L.faceSeed ?? 0 };
}
// "(14.15.1)" and "(13.93.1)" in the draft's quote line give the passages.
const passages = (t) => [...t.matchAll(/\((\d+\.\d+\.\d+(?: to \d+\.\d+\.\d+)?)\)/g)].map((m) => m[1]);

const towns = {};
const faces = [];
for (const town of mapTowns) {
  const sheet = draft.towns.find((t) => t.id === town);
  const houses = draft.houses
    .filter((h) => h.place === town && people.has(h.head))
    .map((h) => {
      const p = people.get(h.head);
      const L = lookOf.get(p.id);
      const head = {
        id: p.id, kind: p.kind, given: p.given, fatherName: p.fatherName ?? null, sex: p.sex,
        born: p.born ?? h.from + AGE[L.age], group: p.group, role: p.role ?? h.role, traits: p.traits, ambition: p.ambition,
        genes: genes(p.id, p.sex),
      };
      if (p.kind === "history") {
        head.name = p.given;
        head.source = `Diodorus ${passages(p.did.text).join(", ")}`;
        head.card = CARD;
        head.did = p.did.text;
        if (!p.born) head.note = "A real person: the birth year is not in the texts; the one here is read off the face (invention).";
      }
      if (!faces.includes(p.id)) faces.push(p.id);
      return { id: h.id, kind: "invention", from: h.from, to: h.to ?? h.from, standing: h.standing, lean: h.lean, role: h.role, head };
    });
  // The draft's board in 405; in another year the game takes the three highest houses on stage.
  const board = (sheet?.boardAtStart ?? []).filter((id) => houses.some((h) => h.id === id));
  towns[town] = { board405: board, houses };
}

const out = {
  kind: "invention",
  note: "Switch townCasts: the fixed leading houses of the eight map towns, each with the years it is on stage (from, to, BC), from Duet's draft docs/drafts/town-casts.json, built by scripts/build-town-casts.mjs. Real people are kind history (Diodorus, see the card); every invented house, every stance and lean, and every face (ui/art/town-faces/) is invention.",
  card: CARD,
  towns,
};
writeFileSync("data/town-casts.json", JSON.stringify(out, null, 1) + "\n");

const dir = "ui/art/town-faces";
mkdirSync(dir, { recursive: true });
for (const f of readdirSync(dir)) if (f.endsWith(".webp") && !faces.includes(f.replace(/\.webp$/, ""))) rmSync(`${dir}/${f}`);
for (const id of faces) {
  const src = `docs/drafts/portraits-2/${id}.webp`;
  if (!existsSync(src)) throw new Error(`no picture ${src}`);
  copyFileSync(src, `${dir}/${id}.webp`);
}
console.log(`${Object.keys(towns).length} towns, ${faces.length} heads with faces`);
