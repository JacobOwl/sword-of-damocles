// Draws a plan of Syracuse around 405 to 385 BC from real coastline and height data, in the parchment
// museum look, and writes three new files in docs/drafts/syracuse-plan/:
//   plan.svg          the city with every place numbered and keyed, each marked history or invention
//   plan-405-385.svg  the same ground twice: the city in 405 beside the city in 385
//   plan-key.json     the key as data (place, kind, how sure the position is, sources, coordinates)
// A research picture for later phases (job 19): nothing here goes into the game.
//
//   node scripts/draw-syracuse-plan.mjs ../phoenician-punic-world
//
// Inputs, all saved in the Phoenician-Punic World repo (read-only here):
//   sources/osm/syracuse-coast.json, syracuse-cliffs.json, syracuse-waterways.json, syracuse-ancient-sites.json
//     (c) OpenStreetMap contributors, ODbL 1.0. Today's coast, a drawing only.
//   sources/osm/dem-terrarium-z13/*.png  elevation (AWS Terrain Tiles; SRTM public domain, EU-DEM Copernicus).
//   sources/sicily-places/*.json         Pleiades places (CC BY 3.0).
// The research card that goes with the plan is docs/research/syracuse-city.md.
//
// Safe to rerun: no dates, no randomness; the output depends only on the input files and this script.
// The script needs only Node (zlib for the PNG tiles); it adds no package.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { inflateSync, deflateSync, crc32 } from "node:zlib";

const root = process.argv[2];
const OSM = root && join(root, "sources/osm");
const PLE = root && join(root, "sources/sicily-places");
if (!OSM || !existsSync(join(OSM, "syracuse-coast.json"))) {
  console.log("Give the path to the phoenician-punic-world repo: node scripts/draw-syracuse-plan.mjs ../phoenician-punic-world");
  process.exit(1);
}
const OUT = "docs/drafts/syracuse-plan";
mkdirSync(OUT, { recursive: true });
const readJSON = (p) => JSON.parse(readFileSync(p, "utf8"));
const r1 = (v) => Math.round(v * 10) / 10;
const r5 = (v) => Math.round(v * 1e5) / 1e5;

// ---------- colours and type (docs/art-direction.md and the game's palette) ----------
const C = {
  page: "#efe4c8", panel: "#e6d7b0", ink: "#2b1d12", muted: "#5a4733", rule: "#c9b78a",
  sea: "#dfe5d8", land: "#e2d1a4", coast: "#8a7550", contour: "#a8916a", cliff: "#7a6040",
  river: "#6f8a8f", ruler: "#7a2e24", punic: "#5b2a63", later: "#8a7d68", accent: "#7a5424",
};
const FONT = {
  sc: "'IM Fell English SC', 'IM FELL English SC', Georgia, serif",
  body: "'IM Fell DW Pica', 'IM FELL DW Pica', Georgia, serif",
  num: "'Cormorant Garamond', Georgia, serif",
  greek: "'GFS Didot', Georgia, serif",
};
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ---------- PNG: read the Terrarium tiles, write the hill-shading ----------
function readPNG(path) {
  const b = readFileSync(path);
  let pos = 8, w = 0, h = 0, depth = 8, ctype = 2, plte = null;
  const idat = [];
  while (pos < b.length) {
    const len = b.readUInt32BE(pos), type = b.toString("ascii", pos + 4, pos + 8), data = b.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); depth = data[8]; ctype = data[9]; }
    else if (type === "PLTE") plte = data;
    else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    pos += 12 + len;
  }
  if (depth !== 8) throw new Error(`${path}: only 8-bit PNGs are read`);
  const bpp = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[ctype];
  const raw = inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)), row = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[row + x - bpp] : 0, up = y ? px[row - stride + x] : 0, c = y && x >= bpp ? px[row - stride + x - bpp] : 0;
      let v = src[x];
      if (f === 1) v += a; else if (f === 2) v += up; else if (f === 3) v += (a + up) >> 1;
      else if (f === 4) { const p = a + up - c, pa = Math.abs(p - a), pb = Math.abs(p - up), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? up : c; }
      px[row + x] = v & 255;
    }
  }
  const rgb = (i) => {
    if (ctype === 2 || ctype === 6) return [px[i * bpp], px[i * bpp + 1], px[i * bpp + 2]];
    if (ctype === 3) { const k = px[i] * 3; return [plte[k], plte[k + 1], plte[k + 2]]; }
    return [px[i * bpp], px[i * bpp], px[i * bpp]];
  };
  return { w, h, rgb };
}
function writePNG(w, h, rgba) {
  const chunk = (type, data) => {
    const t = Buffer.from(type, "ascii"), len = Buffer.alloc(4), crc = Buffer.alloc(4);
    len.writeUInt32BE(data.length); crc.writeUInt32BE(crc32(Buffer.concat([t, data])) >>> 0);
    return Buffer.concat([len, t, data, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc(h * (w * 4 + 1));
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

// ---------- heights: Terrarium tiles, zoom 13, web-mercator ----------
const Z = 13, tiles = new Map();
for (let x = 4441; x <= 4444; x++) for (let y = 3185; y <= 3189; y++) {
  const p = join(OSM, "dem-terrarium-z13", `${Z}-${x}-${y}.png`);
  if (existsSync(p)) tiles.set(`${x}-${y}`, readPNG(p));
}
const toTile = (lon, lat) => {
  const n = 2 ** Z, s = Math.sin((lat * Math.PI) / 180);
  return [((lon + 180) / 360) * n, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n];
};
function rawHeight(tx, ty) {
  const ix = Math.floor(tx), iy = Math.floor(ty), t = tiles.get(`${ix}-${iy}`);
  if (!t) return null;
  const px = Math.min(255, Math.floor((tx - ix) * 256)), py = Math.min(255, Math.floor((ty - iy) * 256));
  const [r, g, b] = t.rgb(py * t.w + px);
  return r * 256 + g + b / 256 - 32768;
}
function height(lon, lat) { // bilinear between pixel centres
  const [tx, ty] = toTile(lon, lat), fx = tx * 256 - 0.5, fy = ty * 256 - 0.5, x0 = Math.floor(fx), y0 = Math.floor(fy), ax = fx - x0, ay = fy - y0;
  const g = (x, y) => rawHeight(x / 256 + 0.5 / 256, y / 256 + 0.5 / 256);
  const a = g(x0, y0), b = g(x0 + 1, y0), c = g(x0, y0 + 1), d = g(x0 + 1, y0 + 1);
  if ([a, b, c, d].some((v) => v === null)) return null;
  return a * (1 - ax) * (1 - ay) + b * ax * (1 - ay) + c * (1 - ax) * ay + d * ax * ay;
}

// ---------- OpenStreetMap and Pleiades ----------
const coast = readJSON(join(OSM, "syracuse-coast.json"));
const cliffs = readJSON(join(OSM, "syracuse-cliffs.json")).elements.filter((e) => e.geometry).map((e) => e.geometry.filter(Boolean).map((g) => [g.lon, g.lat]));
const water = readJSON(join(OSM, "syracuse-waterways.json")).elements;
const sites = readJSON(join(OSM, "syracuse-ancient-sites.json")).elements;
const geomOf = (e) => e.geometry ? [e.geometry.filter(Boolean).map((g) => [g.lon, g.lat])]
  : e.members ? e.members.filter((m) => m.geometry).map((m) => m.geometry.filter(Boolean).map((g) => [g.lon, g.lat]))
  : e.lat !== undefined ? [[[e.lon, e.lat]]] : [];
function osm(name, from = sites) {
  const e = from.find((x) => x.tags && x.tags.name === name);
  if (!e) throw new Error(`OSM feature not found: ${name}`);
  return geomOf(e);
}
const rivers = ["Fiume Anapo", "Fiume Ciane"].map((n) => ({ name: n, lines: osm(n, water) }));
const saltmarsh = water.filter((e) => e.tags && e.tags.natural === "wetland").map(geomOf).flat();
function pleiades(file) {
  const s = readFileSync(join(PLE, file), "utf8"), d = JSON.parse(s.slice(s.indexOf("{")));
  if (!d.reprPoint) throw new Error(`Pleiades place has no point: ${file}`);
  return d.reprPoint;
}
const centre = (rings) => { const pts = rings.flat(); return [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length]; };

// ---------- lines drawn from the height data ----------
// The Epipolae walls follow the plateau's edge. Diodorus says the north side "is precipitous in its entirety"
// (14.18.4). No survey of the wall is saved, so the line is found in the heights: at each step east from the
// Euryalus, the latitude where the slope is steepest inside a band. kind: invention (the line), history (the wall).
const EURYALUS = centre(osm("Castello Eurialo"));
function scarp(lonFrom, lonTo, latLo, latHi, dir) {
  const out = [];
  for (let lon = lonFrom; lon <= lonTo + 1e-9; lon += 0.002) {
    let best = null, bestDrop = 0;
    for (let lat = latLo; lat <= latHi; lat += 0.0002) {
      const a = height(lon, lat - 0.0006), b = height(lon, lat + 0.0006);
      if (a === null || b === null) continue;
      const drop = dir === "north" ? a - b : b - a; // north edge: higher to the south; south edge: higher to the north
      if (drop > bestDrop) { bestDrop = drop; best = lat; }
    }
    if (best !== null) out.push([lon, best]);
  }
  return out.map((p, i, a) => { // smooth over three steps
    const w = a.slice(Math.max(0, i - 1), i + 2);
    return [r5(p[0]), r5(w.reduce((s, q) => s + q[1], 0) / w.length)];
  });
}
const northRim = scarp(15.228, 15.270, 37.094, 37.1065, "north");
const southRim = scarp(15.228, 15.268, 37.0765, 37.0895, "south");
const LINES = {
  // Euryalus to the sea at the north-east, along the northern edge (about 402/401; Diodorus 14.18).
  northWall: [EURYALUS, ...northRim, [15.2725, 37.1052], [15.2748, 37.1075], [15.2766, 37.1093]],
  // Euryalus to the outer city along the southern edge (the circuit completed about 385, Diodorus 15.13.5; some date it by 396).
  southWall: [EURYALUS, ...southRim, [15.2705, 37.0786], [15.2722, 37.0786]],
  // The outer city's land wall, with the wall of 415 that took in Temenites (Thucydides 6.3.2, 6.75.1). Guessed.
  // Its north side is drawn along the foot of the plateau's southern edge, found in the heights like the walls above.
  outerWall: [[15.2762, 37.0637], [15.2736, 37.0670], [15.2716, 37.0712], [15.2714, 37.0745], ...scarp(15.274, 15.294, 37.0765, 37.0835, "south"), [15.2968, 37.0790]],
  // Dionysius' wall across the Island, with towers (Diodorus 14.7.2). Guessed at the island's neck.
  islandWall: [[15.2906, 37.0651], [15.2934, 37.0652], [15.2961, 37.0649]],
  // The acropolis and the dockyards it enclosed on the Small Harbour (Diodorus 14.7.3). Line guessed.
  acropolis: [[15.2878, 37.0700], [15.2906, 37.0703], [15.2924, 37.0690], [15.2931, 37.0671], [15.2962, 37.0651], [15.2957, 37.0631], [15.2916, 37.0629], [15.2898, 37.0644], [15.2875, 37.0663], [15.2878, 37.0700]],
  // Ship-sheds "about the Great Harbour" (Diodorus 14.42.5): 150 old ones and 160 new. Places guessed.
  oldSheds: [[15.2768, 37.0641], [15.2805, 37.0651], [15.2843, 37.0646], [15.2879, 37.0638]],
  newSheds: [[15.2762, 37.0632], [15.2738, 37.0605], [15.2718, 37.0577]],
};
// The sea wall runs along today's cliffs from the north wall's end to the outer city: the coast, moved inland a little.
LINES.seaWall = coast.lines[0].filter(([x, y]) => x > 15.278 && y >= 37.0790 && y <= 37.1100).map(([x, y]) => [r5(x - 0.00035), r5(y)]).reverse();
LINES.outerSea = coast.lines[0].filter(([x, y]) => x > 15.2935 && y >= 37.0705 && y <= 37.0790).map(([x, y]) => [r5(x - 0.0003), r5(y)]).reverse();

// ---------- the key ----------
// what: is the thing itself history (a source says it) or invention (our guess)?
// where: "known" (remains on the ground or a gazetteer point) or "guessed" (placed by us).
// era: which picture it belongs in: "both", "405", "385" (new since 405), "396" (Carthage's siege), "later".
const P = {
  ortygia: pleiades("Ortygia-island-462402.json"), arethusa: pleiades("Arethusae-Fons-462101.json"),
  epipolae: pleiades("Epipolai-462198.json"), plemmyrium: pleiades("Plemmyrium-promontory-462452.json"),
  plemPlace: pleiades("Plemmyrion-462451.json"), cyane: pleiades("Cyanes-Fons-462177.json"), hexapyla: pleiades("Hexapyla-462241.json"),
};
const KEY = [
  // The Island
  { id: "ortygia", shortName: "The Island", name: "The Island (Ortygia; Nasos)", what: "history", where: "known", era: "both", at: [15.2922, 37.0588], label: [0, 0], style: "district",
    src: "Diodorus 14.7.2; Livy 25.24.8 ('which they themselves call Nasos'); Cicero, Verr. 2.4.118; Pleiades 462402", short: "Diod. 14.7.2; Livy 25.24.8" },
  { id: "islandWall", shortName: "Wall across the Island (404/403)", name: "Wall across the Island, high towers (404/403)", what: "history", where: "guessed", era: "385", line: "islandWall", at: [15.2961, 37.0649], label: [14, -2],
    src: "Diodorus 14.7.2: 'divided it from the rest of the city by an expensive wall, and in this he set high towers at close intervals'", short: "Diod. 14.7.2" },
  { id: "acropolis", shortName: "Acropolis, docks for 60 triremes", name: "Acropolis and dockyards for sixty triremes", what: "history", where: "guessed", era: "385", line: "acropolis", at: [15.2931, 37.0675], label: [14, 4],
    src: "Diodorus 14.7.3 (60 triremes, an entrance one ship wide); 14.10.4 (a second wall about the acropolis); position after Mignosa 2020, pp. 283-285 (isthmus, Small Harbour)", short: "Diod. 14.7.3, 14.10.4" },
  { id: "stoas", name: "Shops and stoas before the Island wall", what: "history", where: "guessed", era: "385", at: [15.2872, 37.0652], label: [-8, 14], anchor: "end",
    src: "Diodorus 14.7.2: 'before it he built places of business and stoas capable of accommodating a multitude'", short: "Diod. 14.7.2" },
  { id: "islandHouses", shortName: "Houses of friends and guard", name: "Houses of his friends and the guard", what: "history", where: "guessed", era: "385", at: [15.2950, 37.0612], label: [12, 4],
    src: "Diodorus 14.7.5: the dwellings 'on the island, which he gave to his friends and the mercenaries'", short: "Diod. 14.7.5" },
  { id: "apollo", name: "Temple of Apollo", what: "history", where: "known", era: "both", shape: osm("Tempio di Apollo"), at: centre(osm("Tempio di Apollo")), label: [-10, -6], anchor: "end",
    src: "Remains (OpenStreetMap); built about 575 BC by Epicles, after the inscription on its step (Livius.org, second-hand)", short: "remains; Livius.org" },
  { id: "athena", name: "Temple of Athena (the cathedral)", what: "history", where: "known", era: "both", shape: osm("Cattedrale di Siracusa"), at: centre(osm("Cattedrale di Siracusa")), label: [-10, 3], anchor: "end",
    src: "Cicero, Verr. 2.4.118 (temple of Minerva on the Island); remains inside the cathedral (Livius.org, second-hand: perhaps built after Himera, 480)", short: "Cicero, Verr. 2.4.118" },
  { id: "arethusa", name: "Spring of Arethusa", what: "history", where: "known", era: "both", at: P.arethusa, label: [-10, 10], anchor: "end",
    src: "Cicero, Verr. 2.4.118; Strabo 6.2.4; Diodorus 16.18.3 (Nypsius 'anchored off Arethusa', 356); Pleiades 462101", short: "Cicero 2.4.118; Strabo 6.2.4" },
  { id: "portaUrbica", shortName: "Gate remains (Porta Urbica)", name: "Ancient gate remains (Porta Urbica)", what: "history", where: "known", era: "both", shape: osm("Porta Urbica"), at: centre(osm("Porta Urbica")), label: [-10, 10], anchor: "end",
    src: "Remains named in OpenStreetMap; date not checked. Govan 2016 (after Karlsson) describes two towers, 1a and 1b, flanking an old gate on Ortygia: whether these are the same is not checked", short: "remains (OSM); date unchecked" },
  { id: "granaries", shortName: "Public granaries (214 BC)", name: "Public granaries (Livy, for 214 BC)", what: "history", where: "guessed", era: "later", at: [15.2938, 37.0565], label: [10, 12],
    src: "Livy 24.21.11-12: on the Island 'the public granaries', 'walled about with squared stone and made strong like a citadel' (214 BC)", short: "Livy 24.21.11-12" },
  { id: "sundial", shortName: "Sun-dial and Five Gates", name: "Sun-dial below the acropolis and the Five Gates", what: "history", where: "guessed", era: "both", at: [15.2886, 37.0670], label: [-10, -8], anchor: "end",
    src: "Plutarch, Dion 29: 'there stood below the acropolis and the Pentapyla a tall and conspicuous sun-dial, which Dionysius had set up' (357; which Dionysius is not said)", short: "Plutarch, Dion 29" },
  // The harbours
  { id: "smallHarbour", name: "Small Harbour (Laccius)", what: "history", where: "known", era: "both", at: [15.2958, 37.0694], label: [0, 0], style: "water",
    src: "Diodorus 14.7.3 ('the small harbour that is known as Laccium'); Thucydides 7.22.1 (the lesser harbour, 'where they had their arsenal'); the ancient basin reached further west into marsh (Mignosa 2020, p. 284)", short: "Diod. 14.7.3; Thuc. 7.22.1" },
  { id: "arsenal", shortName: "Ship-sheds excavated here", name: "Greek ship-sheds found here (late 5th to early 4th c.)", what: "history", where: "known", era: "both", shape: osm("Arsenale greco"), at: centre(osm("Arsenale greco")), label: [-10, -10], anchor: "end",
    src: "Excavated ship-sheds (OpenStreetMap 'Arsenale greco'); Mignosa 2020, fig. 37, after Basile 2012: sheds of the end of the 5th to start of the 4th century in viale Armando Diaz", short: "remains; Mignosa fig. 37" },
  { id: "navalStation", shortName: "Dionysius' house, 405", name: "Dionysius' house in the naval station (405)", what: "history", where: "guessed", era: "405", at: [15.2903, 37.0688], label: [12, -4],
    src: "Diodorus 13.96.2 ('he took up his quarters in the naval station'); 13.112.4 (the cavalry plundered it)", short: "Diod. 13.96.2, 13.112.4" },
  { id: "greatHarbour", name: "Great Harbour", what: "history", where: "known", era: "both", at: [15.2835, 37.0455], label: [0, 0], style: "water",
    src: "Diodorus 14.42.5, 14.62.2; Strabo 6.2.4 ('eighty stadia in circuit'); Thucydides 7.59.3 (its mouth 'nearly a mile wide')", short: "Diod. 14.42.5; Strabo 6.2.4" },
  { id: "oldSheds", shortName: "Ship-sheds: 150 old", name: "Ship-sheds round the Great Harbour: 150 old", what: "history", where: "guessed", era: "both", line: "oldSheds", at: [15.2805, 37.0651], label: [0, 16], anchor: "middle",
    src: "Diodorus 14.42.5 ('repaired the one hundred and fifty which were already there'); Thucydides 7.25.5 (stakes 'in front of the old docks', 413)", short: "Diod. 14.42.5; Thuc. 7.25.5" },
  { id: "newSheds", name: "Ship-sheds: 160 new (about 399)", what: "history", where: "guessed", era: "385", line: "newSheds", at: [15.2738, 37.0605], label: [10, 4],
    src: "Diodorus 14.42.5: 'one hundred and sixty costly ship-sheds' about the Great Harbour", short: "Diod. 14.42.5" },
  { id: "mouth", name: "Harbour mouth, 'nearly a mile wide'", what: "history", where: "known", era: "both", at: [15.3035, 37.0445], label: [0, 0], style: "note",
    src: "Thucydides 7.59.3", short: "Thuc. 7.59.3" },
  { id: "plemmyrium", name: "Plemmyrium", what: "history", where: "known", era: "both", at: P.plemmyrium, label: [-8, 14], anchor: "end",
    src: "Thucydides 7.4.4; Diodorus 14.63.3; Pleiades 462452 (usually the Maddalena peninsula; Pleiades notes scholars differ)", short: "Thuc. 7.4.4; Diod. 14.63.3" },
  // The city on the mainland
  { id: "achradina", name: "Achradina", what: "history", where: "guessed", era: "both", at: [15.2826, 37.0758], label: [0, 0], style: "district",
    src: "Diodorus 11.67.8, 13.113.1-2, 14.63.1; Cicero, Verr. 2.4.119; its bounds are not known, and it lay further north and west than modern Acradina because of floods (Mignosa 2020, p. 49)", short: "Diod. 13.113; Cicero 2.4.119" },
  { id: "agora", name: "Agora (market-place)", what: "history", where: "guessed", era: "both", at: centre(osm("Foro Siracusano")), label: [-10, 4], anchor: "end",
    src: "Diodorus 13.113.2, 16.10.4; Cicero, Verr. 2.4.119 ('a very large forum'); placed at the Roman forum, where Mignosa 2020, p. 194 thinks the classical agora 'plausible'", short: "Diod. 13.113.2; Mignosa p. 194" },
  { id: "achradinaGate", shortName: "Gate of Achradina (burnt 405)", name: "Gate of Achradina (burnt by Dionysius, 405)", what: "history", where: "guessed", era: "405", at: [15.2716, 37.0700], label: [-10, 2], anchor: "end",
    src: "Diodorus 13.113.1 ('the gates of Achradinê'); 13.75.7 ('the gate on Achradinê', Hermocrates, 408/407)", short: "Diod. 13.113.1, 13.75.7" },
  { id: "demeterKore", shortName: "Sanctuary of Demeter and Kore", name: "Sanctuary of Demeter and Kore (Piazza della Vittoria)", what: "history", where: "known", era: "both", shape: osm("Santuario di Demetra e Kore"), at: centre(osm("Santuario di Demetra e Kore")), label: [10, -8],
    src: "Excavated sanctuary (OpenStreetMap); out of use in the early 4th century, offerings found neatly stacked (Govan 2016, after Frederiksen). Whether it is the temple Himilcon plundered (Diodorus 14.63.1) is disputed", short: "remains; Govan 2016" },
  { id: "demeterPolacco", name: "Or here? Gelon's temples of Demeter and Kore", what: "invention", where: "guessed", era: "both", at: [15.2492, 37.0560], label: [-10, 12], anchor: "end",
    src: "Diodorus 11.26.7 (Gelon's temples), 14.63.1 ('the suburb of Achradinê'); Polacco's view, reported by Mignosa 2020, p. 56: outside the walls on the Anapus plain toward the Cyane", short: "Mignosa p. 56 (Polacco)" },
  { id: "tyche", name: "Tyche", what: "history", where: "guessed", era: "both", at: [15.2878, 37.0842], label: [0, 0], style: "district",
    src: "Diodorus 11.68.1 (466 BC); Cicero, Verr. 2.4.119 ('an ancient temple of Fortune', 'a spacious gymnasium', 'the most populous'); Livy 24.21.7, 25.25.5", short: "Diod. 11.68.1; Cicero 2.4.119" },
  { id: "temenites", name: "Temenites (later Neapolis)", what: "history", where: "guessed", era: "both", at: [15.2742, 37.0728], label: [0, 0], style: "district",
    src: "Thucydides 6.75.1, 6.100.2, 7.3.3 (Apollo Temenites); Plutarch, Dion 29 (the Temenitid gate); Cicero, Verr. 2.4.119 and Livy 25.25.5 name Neapolis, both much later; when the name began is not settled", short: "Thuc. 6.75.1; Cicero 2.4.119" },
  { id: "theatre", name: "Theatre", what: "history", where: "known", era: "both", shape: osm("Teatro Greco"), at: centre(osm("Teatro Greco")), label: [-12, 10], anchor: "end",
    src: "Remains (OpenStreetMap). Built under Hiero I, architect Democopus, enlarged later (Livius.org, second-hand); an earlier theatre is possible (Mignosa 2020, p. 194)", short: "remains; Livius.org" },
  { id: "quarries", name: "Stone quarries (latomiai): the prison", what: "history", where: "known", era: "both",
    shape: ["Latomia del Paradiso", "Latomia dell'Intagliatella", "Latomia Santa Venera", "Latomia del Casale", "Latomia Broggi", "Latomia dei Cappuccini"].flatMap((n) => osm(n)),
    at: centre(osm("Latomia Santa Venera")), label: [6, -16],
    src: "Thucydides 7.86.2-7.87.2 and Diodorus 13.33.1 (the Athenian prisoners, 413); Diodorus 15.6.2 (Philoxenus led off 'εἰς τὰς λατομίας'); Cicero, Verr. 2.5.143 ('that prison which was built at Syracuse, by that most cruel tyrant Dionysius, which is called the stone-quarries'). Which quarry is meant is not known", short: "Thuc. 7.87; Cicero 2.5.143" },
  { id: "ear", name: "'Ear of Dionysius' (named in 1608)", what: "history", where: "known", era: "both", at: osm("Orecchio di Dionisio")[0][0], label: [-8, 14], anchor: "end",
    src: "A cave cut in the Temenites hill, probably an old quarry; the name is Caravaggio's (1608) and the tyrant's eavesdropping is a legend (Wikipedia, second-hand)", short: "Wikipedia (second-hand)" },
  { id: "aqueduct", shortName: "Nymphaeum (aqueduct outlet)", name: "Nymphaeum: an aqueduct comes out here", what: "history", where: "known", era: "both", at: osm("Grotta del Ninfeo")[0][0], label: [-8, -6], anchor: "end",
    src: "Outlet of the Galermi aqueduct, said to be Gelon's (Wikipedia, second-hand, not checked); Thucydides 6.100.1: in 414 the Athenians 'destroyed their pipes of drinking-water carried underground into the city'", short: "Thuc. 6.100.1; Wikipedia" },
  { id: "fusco", shortName: "Fusco cemetery (western edge)", name: "Fusco cemetery: the city's western edge", what: "history", where: "known", era: "both", at: osm("Necropoli del Fusco")[0][0], label: [-8, 12], anchor: "end",
    src: "Mignosa 2020, p. 194 (after Orsi): the Fusco burial ground 'marked the city's boundary to the west' in the 6th and 5th centuries", short: "Mignosa p. 194" },
  { id: "richHouses", name: "the best houses? near the agora", what: "invention", where: "guessed", era: "both", at: [15.2812, 37.0722], label: [0, 0], style: "guess",
    src: "No source places the rich. Diodorus 16.20.3 has 'the houses by the market-place' looted in 356; 14.41.6 arms made 'in the most distinguished homes'; Mignosa 2020, p. 310 suggests the better quarters were in Achradina near the Island (for Gelon's time). A reading, not a fact", short: "Diod. 16.20.3; Mignosa p. 310" },
  { id: "workshops", name: "arms made in porticoes, temples, gymnasia (399)", what: "history", where: "guessed", era: "385", at: [15.2808, 37.0697], label: [0, 0], style: "guess",
    src: "Diodorus 14.41.6: 'the porticoes and back rooms of the temples as well as the gymnasia and colonnades of the market place, crowded with workers'", short: "Diod. 14.41.6" },
  { id: "outerWall", name: "Walls of the outer city, with the wall of 415", what: "history", where: "guessed", era: "both", line: "outerWall", at: [15.2714, 37.0755], label: [-10, 0], anchor: "end",
    src: "Thucydides 6.3.2 ('the outer town also was taken within the walls'); 6.75.1 (in 415 a wall 'so as to take in the statue of Apollo Temenites, all along the side looking towards Epipolae'); Diodorus 11.73.1 (Achradina and the Island 'having their own well-built fortifications', 461)", short: "Thuc. 6.3.2, 6.75.1" },
  // Epipolae
  { id: "epipolae", name: "Epipolae ('Overtown')", what: "history", where: "known", era: "both", at: [15.2590, 37.0930], label: [0, 0], style: "district",
    src: "Thucydides 6.96.1-2 ('the place is called by the Syracusans Epipolae or Overtown'); Diodorus 14.18.2; Pleiades 462198", short: "Thuc. 6.96.2; Diod. 14.18.2" },
  { id: "northWall", name: "Epipolae wall, north side: '30 stades in 20 days' (about 402/401)", what: "history", where: "guessed", era: "385", line: "northWall", at: [15.2470, 37.1022], label: [0, -12], anchor: "middle",
    src: "Diodorus 14.18.3-8 ('thirty stades in length', 'completion in twenty days', 'lofty towers at frequent intervals'). The line follows the plateau's edge in the height data, not a survey", short: "Diod. 14.18.3-8" },
  { id: "hexapylon", name: "The Wall with Six Gates (Hexapylon)", what: "history", where: "guessed", era: "385", at: [15.2700, 37.1036], label: [10, -8],
    src: "Diodorus 14.18.3 ('where there stands now the Wall with the Six Gates'); Livy 24.21.7, 25.24.3, 25.24.7. Pleiades 462241 puts 'Hexapyla' at a point marked 'check' in our saved notes; the place here is a guess", short: "Diod. 14.18.3; Livy 25.24.7" },
  { id: "southWall", name: "Epipolae wall, south side: 'the greatest circuit' (about 385? or by 396)", what: "history", where: "guessed", era: "385", line: "southWall", at: [15.2440, 37.0822], label: [0, 18], anchor: "middle",
    src: "Diodorus 15.13.5 (about 385): 'threw about the city a wall of such size that its circuit was the greatest possessed by any Greek city'. Govan 2016 argues the south side was built by 396. The line follows the plateau's edge", short: "Diod. 15.13.5; Govan 2016" },
  { id: "seaWall", name: "Sea wall along the cliffs", what: "history", where: "guessed", era: "385", line: "seaWall", at: [15.2966, 37.0960], label: [-8, 0], anchor: "end",
    src: "Livy 24.34.4 ('the wall of Achradina, which ... is washed by the sea', 214 BC); for the stretch along Epipolae the line simply follows today's coast", short: "Livy 24.34.4" },
  { id: "euryalus", name: "Euryalus fort (date disputed)", what: "history", where: "known", era: "385", shape: osm("Castello Eurialo"), at: EURYALUS, label: [-6, 26], anchor: "start",
    src: "Thucydides 6.97.2 and 7.43.3 (a Syracusan fort at Euryelus in 413); Livy 25.25.2. First phase 402-397 under Dionysius (Livius.org; Govan 2016), or mostly Agathocles (Winter, Karlsson), or Archimedes (Lawrence), as reported by Govan 2016", short: "Thuc. 7.43.3; Govan 2016" },
  { id: "euryalus413", shortName: "Syracusan fort at Euryelus (413)", name: "A Syracusan fort at Euryelus (413)", what: "history", where: "guessed", era: "405", at: [15.2232, 37.0905], label: [14, -12], anchor: "start",
    src: "Thucydides 7.43.3: the Athenians 'went up to the fort which the Syracusans had there, and took it' (413). Its place on the Euryalus hill is not known", short: "Thuc. 7.43.3" },
  { id: "scea", name: "Gate remains in the north wall ('Porta Scea')", what: "history", where: "known", era: "385", at: osm("Porta Scea")[0][0], label: [0, 14], anchor: "middle",
    src: "Remains named in OpenStreetMap ('Porta Scea', a modern name); not checked against a saved source", short: "remains (OSM)" },
  // Outside the walls and Carthage's siege of 396
  { id: "anapus", name: "River Anapus", what: "history", where: "known", era: "both", at: [15.2380, 37.0645], label: [0, 0], style: "water",
    src: "Thucydides 6.66.2, 6.96.3; Plutarch, Dion 27 ('ten furlongs distant from the city'); Diodorus 15.13.5; OpenStreetMap", short: "Thuc. 6.96.3; Plutarch, Dion 27" },
  { id: "gymnasia", name: "Gymnasia along the Anapus (about 385)", what: "history", where: "guessed", era: "385", at: [15.2640, 37.0602], label: [-8, -6], anchor: "end",
    src: "Diodorus 15.13.5: 'he also constructed large gymnasia along the Anapus River'", short: "Diod. 15.13.5" },
  { id: "marsh", name: "The marsh by the Great Harbour", what: "history", where: "guessed", era: "both", at: [15.2700, 37.0478], label: [0, 0], style: "guess",
    src: "Diodorus 14.70.5 ('the terrain was marshy and in a hollow'); Thucydides 6.101.1. Today's saltmarsh is drawn; the ancient marsh was larger (Polacco and Mirisola, via Mignosa 2020, pp. 47-54)", short: "Diod. 14.70.5; Thuc. 6.101.1" },
  { id: "olympieion", name: "Temple of Olympian Zeus", what: "history", where: "known", era: "both", shape: osm("Tempio di Zeus Olimpio"), at: centre(osm("Tempio di Zeus Olimpio")), label: [10, 4],
    src: "Diodorus 14.62.3 (Himilcon 'took up his quarters in the temple of Zeus'), 14.63.3, 14.74.5; Thucydides 6.75.1, 7.4.6; remains (OpenStreetMap)", short: "Diod. 14.62.3; Thuc. 7.4.6" },
  { id: "polichna", name: "Polichna, 'the little town'", what: "history", where: "guessed", era: "both", at: [15.2600, 37.0538], label: [10, -4],
    src: "Diodorus 14.72.3 ('the fort known as Polichna'); Thucydides 7.4.6 ('the little town of Olympieum'); Pleiades 465980 has no place for it", short: "Diod. 14.72.3; Thuc. 7.4.6" },
  { id: "cyane", name: "Spring and temple of Cyane", what: "history", where: "known", era: "both", at: P.cyane, label: [-8, 12], anchor: "end",
    src: "Diodorus 14.72.1 ('passing by the temple of Cyanê'); Pleiades 462177 (the spring; the temple's place is not known)", short: "Diod. 14.72.1" },
  { id: "dascon", name: "Dascon", what: "history", where: "guessed", era: "both", at: [15.2748, 37.0405], label: [10, 2],
    src: "Diodorus 14.72.3, 14.73.2; Thucydides 6.66.2; the south-west shore of the Great Harbour (Mignosa 2020, p. 54, after Giangiulio)", short: "Diod. 14.73.2; Thuc. 6.66.2" },
  { id: "punicCamp", name: "Carthage's camp, 396: 'twelve stades from the city'", what: "history", where: "guessed", era: "396", at: [15.2560, 37.0572], label: [0, -22], anchor: "middle",
    src: "Diodorus 14.62.3 ('encamped in the neighbourhood twelve stades from the city'), 14.63.3 (the camp wall; Gelon's tomb destroyed), 14.70.5 (the marsh)", short: "Diod. 14.62.3, 14.63.3" },
  { id: "punicForts", name: "Carthage's three forts, 396", what: "history", where: "guessed", era: "396", at: [15.2738, 37.0470], label: [10, 4],
    src: "Diodorus 14.63.3: 'one at Plemmyrium, one at the middle of the harbour, and one by the temple of Zeus'. The middle one's place is a guess", short: "Diod. 14.63.3" },
  // Later landmarks, for finding your way today
  { id: "altar", name: "Altar of Hiero II (3rd c.)", what: "history", where: "known", era: "later", shape: osm("Ara di Ierone"), at: centre(osm("Ara di Ierone")), label: [10, 10],
    src: "Remains (OpenStreetMap); Hiero II, 3rd century (Livius.org, second-hand)", short: "remains; Livius.org" },
  { id: "maniace", name: "Castello Maniace (13th c.)", what: "history", where: "known", era: "later", shape: osm("Castello Maniace", readJSON(join(OSM, "syracuse-walls.json")).elements), at: [15.2925, 37.0534], label: [12, 4],
    src: "OpenStreetMap; a medieval castle, for finding your way", short: "OSM" },
];
KEY.forEach((k, i) => { k.n = i + 1; });

// ---------- drawing ----------
const kx = Math.cos((37.07 * Math.PI) / 180);
function makeProj(frame, S, x0, y0) {
  const p = ([lon, lat]) => [r1(x0 + (lon - frame.w) * kx * S), r1(y0 + (frame.n - lat) * S)];
  p.w = (frame.e - frame.w) * kx * S; p.h = (frame.n - frame.s) * S; p.S = S; p.x0 = x0; p.y0 = y0; p.frame = frame;
  p.m = S / 111320; // pixels per metre (north-south)
  return p;
}
const near = (f, [x, y], pad = 0.01) => x >= f.w - pad && x <= f.e + pad && y >= f.s - pad && y <= f.n + pad;
const pathOf = (proj, pts, close = false) => pts.length ? "M" + pts.map((p) => proj(p).join(" ")).join("L") + (close ? "Z" : "") : "";

// Land: today's coast closed round the west side of the saved box (land is on the left of the line), clipped to the frame.
function clipRing(ring, B) {
  const edges = [
    [(p) => p[0] >= B.w, (a, b) => [B.w, a[1] + ((b[1] - a[1]) * (B.w - a[0])) / (b[0] - a[0])]],
    [(p) => p[0] <= B.e, (a, b) => [B.e, a[1] + ((b[1] - a[1]) * (B.e - a[0])) / (b[0] - a[0])]],
    [(p) => p[1] >= B.s, (a, b) => [a[0] + ((b[0] - a[0]) * (B.s - a[1])) / (b[1] - a[1]), B.s]],
    [(p) => p[1] <= B.n, (a, b) => [a[0] + ((b[0] - a[0]) * (B.n - a[1])) / (b[1] - a[1]), B.n]],
  ];
  let out = ring;
  for (const [inside, cross] of edges) {
    const pts = out; out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if (inside(b)) { if (!inside(a)) out.push(cross(a, b)); out.push(b); } else if (inside(a)) out.push(cross(a, b));
    }
    if (!out.length) break;
  }
  return out;
}
function landPath(proj) {
  const box = coast.box, line = coast.lines[0], B = proj.frame;
  const main = [...line, [box.w, line[line.length - 1][1]], [box.w, line[0][1]]];
  const rings = [main, ...coast.rings].map((r) => clipRing(r, { w: B.w - 0.002, e: B.e + 0.002, s: B.s - 0.002, n: B.n + 0.002 })).filter((r) => r.length > 2);
  return rings.map((r) => pathOf(proj, r, true)).join("");
}

// Heights on a grid: contours by marching squares, and a soft hill-shading picture.
function heightGrid(frame, stepM) {
  const dlat = stepM / 111320, dlon = dlat / kx;
  const nx = Math.ceil((frame.e - frame.w) / dlon) + 1, ny = Math.ceil((frame.n - frame.s) / dlat) + 1, g = new Float64Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[j * nx + i] = height(frame.w + i * dlon, frame.n - j * dlat) ?? 0;
  return { nx, ny, g, dlon, dlat, stepM };
}
function contours(G, frame, level) {
  const { nx, ny, g, dlon, dlat } = G, segs = [];
  const P2 = (i, j) => [frame.w + i * dlon, frame.n - j * dlat];
  const lerp = (a, b, va, vb) => { const t = (level - va) / (vb - va); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = [g[j * nx + i], g[j * nx + i + 1], g[(j + 1) * nx + i + 1], g[(j + 1) * nx + i]];
    const c = [P2(i, j), P2(i + 1, j), P2(i + 1, j + 1), P2(i, j + 1)];
    const pts = [];
    for (let k = 0; k < 4; k++) { const a = v[k], b = v[(k + 1) % 4]; if ((a < level) !== (b < level)) pts.push(lerp(c[k], c[(k + 1) % 4], a, b)); }
    if (pts.length === 2) segs.push(pts); else if (pts.length === 4) { segs.push([pts[0], pts[1]]); segs.push([pts[2], pts[3]]); }
  }
  // join segments into lines
  const key = (p) => `${p[0].toFixed(7)},${p[1].toFixed(7)}`, ends = new Map(), used = new Uint8Array(segs.length), lines = [];
  segs.forEach((s, i) => { for (const p of s) { const k = key(p); if (!ends.has(k)) ends.set(k, []); ends.get(k).push(i); } });
  for (let i = 0; i < segs.length; i++) {
    if (used[i]) continue;
    used[i] = 1; const line = [...segs[i]];
    for (const dir of [1, -1]) {
      for (;;) {
        const end = dir === 1 ? line[line.length - 1] : line[0], next = (ends.get(key(end)) || []).find((k) => !used[k]);
        if (next === undefined) break;
        used[next] = 1; const s = segs[next], o = key(s[0]) === key(end) ? s[1] : s[0];
        if (dir === 1) line.push(o); else line.unshift(o);
      }
    }
    if (line.length > 3) lines.push(line.filter((_, n) => n % 2 === 0 || n === line.length - 1));
  }
  return lines;
}
function shadePNG(G) {
  const { nx, ny, g, stepM } = G, rgba = Buffer.alloc(nx * ny * 4), ex = 2.2;
  const az = (315 * Math.PI) / 180, alt = (40 * Math.PI) / 180;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const at = (a, b) => g[Math.min(ny - 1, Math.max(0, b)) * nx + Math.min(nx - 1, Math.max(0, a))];
    const dzdx = ((at(i + 1, j) - at(i - 1, j)) * ex) / (2 * stepM), dzdy = ((at(i, j + 1) - at(i, j - 1)) * ex) / (2 * stepM);
    const slope = Math.atan(Math.hypot(dzdx, dzdy)), aspect = Math.atan2(dzdy, -dzdx);
    const lit = Math.cos(alt) * Math.cos(slope) + Math.sin(alt) * Math.sin(slope) * Math.cos(az - aspect); // 0..1
    const o = (j * nx + i) * 4, dark = Math.max(0, Math.cos(alt) - lit), light = Math.max(0, lit - Math.cos(alt));
    if (dark >= light) { rgba[o] = 92; rgba[o + 1] = 66; rgba[o + 2] = 38; rgba[o + 3] = Math.min(150, Math.round(dark * 420)); }
    else { rgba[o] = 250; rgba[o + 1] = 244; rgba[o + 2] = 226; rgba[o + 3] = Math.min(110, Math.round(light * 300)); }
  }
  return "data:image/png;base64," + writePNG(nx, ny, rgba).toString("base64");
}

// Tower marks along a wall, every `everyM` metres.
function towers(proj, pts, everyM, size, colour) {
  const out = []; let carry = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = proj(pts[i]), b = proj(pts[i + 1]), len = Math.hypot(b[0] - a[0], b[1] - a[1]), step = everyM * proj.m;
    for (let d = step - carry; d < len; d += step) {
      const t = d / len, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
      out.push(`<rect x="${r1(x - size / 2)}" y="${r1(y - size / 2)}" width="${size}" height="${size}" fill="${colour}"/>`);
    }
    carry = (carry + len) % step;
  }
  return out.join("");
}
// Ticks for ship-sheds: short strokes at right angles to the line, on the water side (to the right of the line's direction).
function shedTicks(proj, pts, colour, n) {
  const out = []; const P = pts.map(proj);
  const total = P.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
  for (let k = 0; k < n; k++) {
    let d = ((k + 0.5) / n) * total;
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i], b = P[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d > len) { d -= len; continue; }
      const t = d / len, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, nxv = -(b[1] - a[1]) / len, nyv = (b[0] - a[0]) / len;
      out.push(`M${r1(x)} ${r1(y)}l${r1(-nxv * 6)} ${r1(-nyv * 6)}`); break;
    }
  }
  return `<path d="${out.join("")}" stroke="${colour}" stroke-width="1.6" fill="none"/>`;
}
const lengthM = (pts) => pts.slice(1).reduce((s, p, i) => {
  const a = pts[i], dx = (p[0] - a[0]) * kx * 111320, dy = (p[1] - a[1]) * 111320; return s + Math.hypot(dx, dy);
}, 0);

// One map: base, relief, lines and labelled places for an era ("all", "405" or "385").
function drawMap(proj, era, opt) {
  const f = proj.frame, out = [], show = (k) => era === "all" ? true : k.era === "both" || k.era === era || (era === "385" && k.era === "396" && false);
  const keep = (k) => era === "all" || show(k);
  const clipId = `clip-${opt.id}`;
  out.push(`<defs><clipPath id="${clipId}"><rect x="${proj.x0}" y="${proj.y0}" width="${r1(proj.w)}" height="${r1(proj.h)}"/></clipPath>`);
  out.push(`<pattern id="hatch-${opt.id}" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V4" stroke="${C.cliff}" stroke-width="1.1"/></pattern>`);
  out.push(`<pattern id="marsh-${opt.id}" width="9" height="7" patternUnits="userSpaceOnUse"><path d="M1 5h4M5 2h3" stroke="${C.river}" stroke-width="0.8"/></pattern></defs>`);
  out.push(`<g clip-path="url(#${clipId})">`);
  out.push(`<rect x="${proj.x0}" y="${proj.y0}" width="${r1(proj.w)}" height="${r1(proj.h)}" fill="${C.sea}"/>`);
  out.push(`<path d="${landPath(proj)}" fill="${C.land}" stroke="none" fill-rule="nonzero"/>`);
  const G = heightGrid(f, opt.gridM);
  out.push(`<image href="${shadePNG(G)}" x="${proj.x0}" y="${proj.y0}" width="${r1(proj.w)}" height="${r1(proj.h)}" preserveAspectRatio="none" opacity="0.9"/>`);
  for (const lv of opt.levels) {
    const ls = contours(G, f, lv).map((l) => pathOf(proj, l)).join("");
    out.push(`<path d="${ls}" fill="none" stroke="${C.contour}" stroke-width="${lv % 50 === 0 ? 0.9 : 0.45}" opacity="0.8"/>`);
  }
  // re-draw the sea over the shading so the water stays flat
  out.push(`<path d="M${proj.x0} ${proj.y0}h${r1(proj.w)}v${r1(proj.h)}h${r1(-proj.w)}Z${landPath(proj)}" fill="${C.sea}" fill-rule="evenodd"/>`);
  out.push(`<path d="${saltmarsh.map((r) => pathOf(proj, r, true)).join("")}" fill="url(#marsh-${opt.id})" stroke="${C.river}" stroke-width="0.5" opacity="0.9"/>`);
  out.push(`<path d="${cliffs.filter((l) => l.some((p) => near(f, p))).map((l) => pathOf(proj, l)).join("")}" fill="none" stroke="${C.cliff}" stroke-width="1.3" stroke-dasharray="1.2 1.4"/>`);
  out.push(`<path d="${rivers.flatMap((r) => r.lines).map((l) => pathOf(proj, l.filter((p) => near(f, p, 0.03)))).join("")}" fill="none" stroke="${C.river}" stroke-width="1.4"/>`);
  out.push(`<path d="${landPath(proj)}" fill="none" stroke="${C.coast}" stroke-width="1.1"/>`);
  // places with a shape on the ground
  for (const k of KEY.filter((k) => k.shape && keep(k))) {
    const later = k.era === "later", isQ = k.id === "quarries";
    const d = k.shape.map((r) => r.length > 1 ? pathOf(proj, r, true) : "").join("");
    const pts = k.shape.flat().map(proj), wpx = Math.max(...pts.map((q) => q[0])) - Math.min(...pts.map((q) => q[0])), hpx = Math.max(...pts.map((q) => q[1])) - Math.min(...pts.map((q) => q[1]));
    const op = isQ ? 1 : wpx * hpx > 500 ? 0.28 : 0.75; // big archaeological areas lightly, small buildings dark
    if (d) out.push(`<path d="${d}" fill="${isQ ? `url(#hatch-${opt.id})` : later ? "none" : C.ink}" fill-opacity="${op}" stroke="${later ? C.later : C.ink}" stroke-width="${later ? 0.8 : 0.6}" ${later ? 'stroke-dasharray="2 1.5"' : ""}/>`);
  }
  // lines
  const wall = (pts, colour, w, every, dash = "") => `<path d="${pathOf(proj, pts)}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linejoin="round" ${dash ? `stroke-dasharray="${dash}"` : ""}/>` + (every ? towers(proj, pts, every, w + 2.2, colour) : "");
  const L = LINES, isNew = era !== "405";
  out.push(wall(L.outerWall, C.ink, 1.8, 0, "5 3") + wall(L.outerSea, C.ink, 1.4, 0, "5 3"));
  out.push(shedTicks(proj, L.oldSheds, C.ink, 9));
  if (era === "405") out.push(`<path d="${pathOf(proj, L.northWall.slice(0, 1))}"/>`);
  if (isNew) {
    out.push(wall(L.northWall, C.ruler, 2.4, 260) + wall(L.southWall, C.ruler, 2.4, 260) + wall(L.seaWall, C.ruler, 1.6, 0, "4 2.5"));
    out.push(wall(L.islandWall, C.ruler, 2.6, 60));
    out.push(`<path d="${pathOf(proj, L.acropolis, true)}" fill="${C.ruler}" fill-opacity="0.07" stroke="${C.ruler}" stroke-width="1.3" stroke-dasharray="3 2"/>`);
    out.push(shedTicks(proj, L.newSheds, C.ruler, 8));
  }
  if (era === "all") { // Carthage's siege of 396, in Punic purple
    const c = proj([15.2560, 37.0572]);
    out.push(`<ellipse cx="${c[0]}" cy="${c[1]}" rx="${r1(1000 * proj.m * 1.05)}" ry="${r1(650 * proj.m)}" fill="${C.punic}" fill-opacity="0.06" stroke="${C.punic}" stroke-width="1.2" stroke-dasharray="4 3"/>`);
    for (const p of [[15.2575, 37.0522], P.plemPlace, [15.2738, 37.0470]]) { const q = proj(p); out.push(`<path d="M${q[0] - 4} ${q[1] + 3}h8l-4 -7Z" fill="${C.punic}"/>`); }
  }
  out.push(`</g>`);
  // labels. opt.dense: places drawn as a number only (they are named in the close-up); opt.only: label just these.
  const labels = [];
  const halo = (t, text, bg = C.page) => `<text ${t} fill="none" stroke="${bg}" stroke-width="3.2" stroke-linejoin="round" opacity="0.9">${text}</text>`;
  for (const k of KEY.filter(keep)) {
    if (era === "405" && k.era === "396") continue;
    if (era !== "all" && (k.era === "later" || k.era === "396")) continue;
    if (opt.only && !opt.only.has(k.id)) continue;
    const p = proj(k.at); if (p[0] < proj.x0 + 2 || p[0] > proj.x0 + proj.w - 2 || p[1] < proj.y0 + 2 || p[1] > proj.y0 + proj.h - 2) continue;
    const hist = k.what === "history", guessed = k.where === "guessed", later = k.era === "later", punic = k.era === "396";
    const colour = later ? C.later : punic ? C.punic : k.era === "385" ? C.ruler : hist ? C.ink : C.muted;
    const big = k.style === "district" || k.style === "water";
    const dense = opt.dense && opt.dense.has(k.id);
    if (!big && !k.line && !k.shape && k.style !== "guess" && k.style !== "note") { // point mark
      labels.push(guessed ? `<circle cx="${p[0]}" cy="${p[1]}" r="3.2" fill="${C.page}" stroke="${colour}" stroke-width="1.3"/>` : `<circle cx="${p[0]}" cy="${p[1]}" r="2.8" fill="${colour}"/>`);
    }
    if (dense) { // just the catalogue number beside the mark
      const t = `font-family="${FONT.num}" font-size="${r1(opt.fs * 0.95)}" font-weight="700" x="${r1(p[0] + (k.numAt ? k.numAt[0] : 5))}" y="${r1(p[1] + (k.numAt ? k.numAt[1] : -4))}"`;
      labels.push(halo(t, k.n) + `<text ${t} fill="${colour}">${k.n}</text>`);
      continue;
    }
    const fam = hist ? FONT.sc : FONT.body, styleIt = hist ? "" : ' font-style="italic"';
    const name = (opt.short && k.shortName ? k.shortName : k.name) + (opt.numbers ? `  ${k.n}` : "");
    const fs = big ? opt.fs * (k.style === "district" ? 1.35 : 1.2) : opt.fs;
    const off = (opt.offsets && opt.offsets[k.id]) || k.label || [0, 0], [dx, dy] = off;
    const anchor = (opt.offsets && opt.offsets[k.id] && opt.offsets[k.id][2]) || (big || k.style === "guess" || k.style === "note" ? "middle" : k.anchor || "start");
    const base = opt.at && opt.at[k.id] ? proj(opt.at[k.id]) : p; // where the label hangs from (a mark stays at its place)
    const tx = r1(base[0] + dx), ty = r1(base[1] + dy + fs * 0.35);
    const fill = k.style === "water" ? C.river : colour, spacing = big ? ' letter-spacing="1.5"' : "";
    const t = `font-family="${fam}" font-size="${r1(fs)}"${styleIt}${spacing} text-anchor="${anchor}" x="${tx}" y="${ty}"`;
    if (Math.hypot(dx, dy) > 22 && !big && base === p) labels.push(`<path d="M${p[0]} ${p[1]}L${r1(p[0] + dx * 0.92)} ${r1(p[1] + dy * 0.92)}" stroke="${colour}" stroke-width="0.6" opacity="0.7"/>`);
    labels.push(halo(t, esc(name), k.style === "water" ? C.sea : C.page) + `<text ${t} fill="${fill}">${esc(name)}</text>`);
    if (process.env.LABEL_BOXES) { // rough boxes, to check overlaps while placing labels
      const wpx = name.length * fs * (hist ? 0.56 : 0.44) * (big ? 1.1 : 1), x1 = anchor === "end" ? tx - wpx : anchor === "middle" ? tx - wpx / 2 : tx;
      (globalThis.BOXES ||= []).push({ map: opt.id, id: k.id, x1, x2: x1 + wpx, y1: ty - fs * 0.8, y2: ty + fs * 0.2, frame: [proj.x0, proj.x0 + proj.w] });
    }
  }
  out.push(labels.join(""));
  out.push(`<rect x="${proj.x0}" y="${proj.y0}" width="${r1(proj.w)}" height="${r1(proj.h)}" fill="none" stroke="${C.ink}" stroke-width="1.2"/>`);
  return out.join("\n");
}

function scaleBar(proj, x, y) {
  const km = 1000 * proj.m, st = 180 * proj.m, o = [];
  o.push(`<g font-family="${FONT.num}" font-size="12" fill="${C.ink}">`);
  for (let i = 0; i < 2; i++) o.push(`<rect x="${r1(x + i * km)}" y="${y}" width="${r1(km)}" height="5" fill="${i % 2 ? C.page : C.ink}" stroke="${C.ink}" stroke-width="0.8"/>`);
  o.push(`<text x="${x}" y="${y - 4}">0</text><text x="${r1(x + km)}" y="${y - 4}" text-anchor="middle">1</text><text x="${r1(x + 2 * km)}" y="${y - 4}" text-anchor="middle">2 km</text>`);
  for (let i = 0; i <= 10; i += 5) o.push(`<path d="M${r1(x + i * st)} ${y + 8}v6" stroke="${C.ink}" stroke-width="0.8"/><text x="${r1(x + i * st)}" y="${y + 25}" text-anchor="middle">${i}</text>`);
  o.push(`<path d="M${x} ${y + 11}h${r1(10 * st)}" stroke="${C.ink}" stroke-width="0.8"/><text x="${r1(x + 10 * st + 8)}" y="${y + 25}">stades (1 stade about 180 m; estimates differ)</text>`);
  o.push(`</g>`);
  return o.join("");
}
function scaleBar500(proj, x, y) {
  const m = 100 * proj.m, o = [`<g font-family="${FONT.num}" font-size="12" fill="${C.ink}">`];
  for (let i = 0; i < 5; i++) o.push(`<rect x="${r1(x + i * m)}" y="${y}" width="${r1(m)}" height="5" fill="${i % 2 ? C.page : C.ink}" stroke="${C.ink}" stroke-width="0.8"/>`);
  o.push(`<text x="${x}" y="${y - 4}">0</text><text x="${r1(x + 5 * m)}" y="${y - 4}" text-anchor="middle">500 m</text></g>`);
  return o.join("");
}
function northArrow(x, y) {
  return `<g fill="${C.ink}"><path d="M${x} ${y - 22}l7 22h-14Z"/><text x="${x}" y="${y + 16}" font-family="${FONT.sc}" font-size="14" text-anchor="middle">N</text></g>`;
}
const wrap = (s, n) => { const w = s.split(" "), out = []; let l = ""; for (const x of w) { if ((l + " " + x).trim().length > n) { out.push(l.trim()); l = x; } else l += " " + x; } if (l.trim()) out.push(l.trim()); return out; };

// ---------- plan.svg: the whole city, a close-up of the Island and Achradina, and the key ----------
const FRAME = { w: 15.205, e: 15.322, s: 37.018, n: 37.116 };
const S = 10900, MX = 40, MY = 128;
const proj = makeProj(FRAME, S, MX, MY);
const INSET = { w: 15.2670, e: 15.3010, s: 37.0525, n: 37.0855 };
const pin = makeProj(INSET, proj.w / ((INSET.e - INSET.w) * kx), MX, MY + proj.h + 70);
const inInset = (k) => k.at[0] > INSET.w && k.at[0] < INSET.e && k.at[1] > INSET.s && k.at[1] < INSET.n;
const dense = new Set(KEY.filter((k) => inInset(k) && k.id !== "ortygia" && k.id !== "greatHarbour").map((k) => k.id));
// label offsets in the close-up, in pixels: [dx, dy, anchor]
const insetOffsets = {
  islandWall: [-12, -16, "end"], acropolis: [0, 0, "middle"], stoas: [-12, 14, "end"], islandHouses: [-120, -34, "end"],
  apollo: [12, -14, "start"], athena: [-96, 2, "end"], arethusa: [-70, 16, "end"], portaUrbica: [-30, 26, "end"],
  granaries: [-80, 34, "end"], sundial: [0, -14, "middle"], smallHarbour: [0, 0, "middle"], arsenal: [-12, -16, "end"],
  navalStation: [14, 8, "start"], oldSheds: [-10, 34, "middle"], newSheds: [12, 6, "start"], achradina: [0, 0, "middle"],
  agora: [-14, 14, "end"], achradinaGate: [10, 30, "start"], demeterKore: [14, 4, "start"], tyche: [0, 0, "middle"],
  temenites: [0, 0, "middle"], theatre: [-10, 24, "end"], quarries: [16, -18, "start"], ear: [10, -2, "start"],
  aqueduct: [8, -22, "start"], fusco: [6, -12, "start"], richHouses: [0, 0, "middle"], workshops: [0, 0, "middle"],
  outerWall: [0, -14, "middle"], altar: [14, 2, "start"], maniace: [-60, 12, "end"],
};
// where some labels hang in the close-up (labels without a mark, or line labels), longitude and latitude
const insetAt = {
  smallHarbour: [15.2958, 37.0671], achradina: [15.2888, 37.0760], temenites: [15.2728, 37.0742], richHouses: [15.2800, 37.0726],
  workshops: [15.2812, 37.0711], outerWall: [15.2772, 37.0800], acropolis: [15.2915, 37.0716], islandWall: [15.2906, 37.0651],
};
const keyX = MX + proj.w + 34, colW = 300;
const keyLines = [];
let ky = MY + 6, col = 0;
const kinds = (k) => `${k.what}${k.where === "guessed" ? ", place guessed" : ", place known"}${k.era === "later" ? ", later" : k.era === "396" ? ", 396" : k.era === "385" ? ", new by 385" : k.era === "405" ? ", 405 only" : ""}`;
const keyTop = MY + 6, keyMax = pin.y0 + pin.h + 300;
for (const k of KEY) {
  const hist = k.what === "history", colour = k.era === "later" ? C.later : k.era === "396" ? C.punic : k.era === "385" ? C.ruler : hist ? C.ink : C.muted;
  const nameLines = wrap(k.name, 40), meta = wrap(`${kinds(k)} · ${k.short}`, 52);
  const need = nameLines.length * 14 + meta.length * 12 + 7;
  if (ky + need > keyMax && col === 0) { col = 1; ky = keyTop; }
  const x = keyX + col * colW;
  keyLines.push(`<text x="${x}" y="${ky + 11}" font-family="${FONT.num}" font-size="13" font-weight="700" fill="${colour}">${k.n}</text>`);
  nameLines.forEach((l, i) => keyLines.push(`<text x="${x + 22}" y="${ky + 11 + i * 14}" font-family="${hist ? FONT.sc : FONT.body}"${hist ? "" : ' font-style="italic"'} font-size="12.5" fill="${colour}">${esc(l)}</text>`));
  meta.forEach((l, i) => keyLines.push(`<text x="${x + 22}" y="${ky + 11 + nameLines.length * 14 + i * 12}" font-family="${FONT.body}" font-size="10" fill="${C.muted}">${esc(l)}</text>`));
  ky += need;
}
const W1 = Math.round(keyX + 2 * colW + 10);
const LX = MX, LW = proj.w; // legend below the close-up
const legendY = pin.y0 + pin.h + 26;
const legendRows = [
  ["head", "How to read the plan"],
  ["text", "Upright small capitals: history (a source says it). Italic: invention (a guess or a reading)."],
  ["text", "Filled mark: place known on the ground. Hollow mark: place guessed."],
  ["text", "Numbers in the big map are named in the close-up below it and in the key."],
  ["gap"],
  ["sw-old", "walls standing in 405 (line guessed)"],
  ["sw-new", "Dionysius' works, 404 to about 385 (wall lines follow the heights, not a survey)"],
  ["sw-sheds", "ship-sheds (places guessed): ink old, red new"],
  ["sw-punic", "Carthage's siege of 396 (places guessed)"],
  ["sw-cliff", "cliffs today; contours every 20 m"],
  ["sw-quarry", "quarries"],
  ["sw-marsh", "today's saltmarsh (the ancient marsh was larger)"],
  ["gap"],
  ["small", "Today's coast and heights. The shore has moved since antiquity: the sea stands about 5 m higher against the land, and Ortygia was perhaps a third larger (Mignosa 2020, p. 41). The harbours' quays are modern."],
  ["gap"],
  ["small", "Coast, cliffs, rivers and sites © OpenStreetMap contributors (ODbL 1.0). Heights: AWS Terrain Tiles (SRTM, public domain; EU-DEM, Copernicus). Places: Pleiades (CC BY 3.0)."],
  ["gap"],
  ["small", "Drawn by scripts/draw-syracuse-plan.mjs. Sources for every label: docs/research/syracuse-city.md and plan-key.json."],
];
const legend = [`<g font-family="${FONT.body}" font-size="12" fill="${C.ink}">`];
let ly = legendY;
for (const [kind, text] of legendRows) {
  if (kind === "gap") { ly += 8; continue; }
  if (kind === "head") { legend.push(`<text x="${LX}" y="${ly + 12}" font-family="${FONT.sc}" font-size="15" letter-spacing="1">${esc(text)}</text>`); ly += 24; continue; }
  if (kind === "text" || kind === "small") {
    const fs = kind === "small" ? 10.5 : 12, lines = wrap(text, Math.floor(LW / (fs * 0.47)));
    lines.forEach((l) => { legend.push(`<text x="${LX}" y="${ly + fs}" font-size="${fs}" fill="${kind === "small" ? C.muted : C.ink}">${esc(l)}</text>`); ly += fs + 4; });
    continue;
  }
  const sx = LX, sy = ly + 7;
  if (kind === "sw-old") legend.push(`<path d="M${sx} ${sy}h30" stroke="${C.ink}" stroke-width="1.8" stroke-dasharray="5 3"/>`);
  if (kind === "sw-new") legend.push(`<path d="M${sx} ${sy}h30" stroke="${C.ruler}" stroke-width="2.4"/><rect x="${sx + 12.7}" y="${sy - 2.3}" width="4.6" height="4.6" fill="${C.ruler}"/>`);
  if (kind === "sw-sheds") legend.push(`<path d="M${sx} ${sy - 4}v6M${sx + 6} ${sy - 4}v6M${sx + 12} ${sy - 4}v6" stroke="${C.ink}" stroke-width="1.6"/><path d="M${sx + 18} ${sy - 4}v6M${sx + 24} ${sy - 4}v6M${sx + 30} ${sy - 4}v6" stroke="${C.ruler}" stroke-width="1.6"/>`);
  if (kind === "sw-punic") legend.push(`<path d="M${sx + 11} ${sy + 4}h8l-4 -8Z" fill="${C.punic}"/>`);
  if (kind === "sw-cliff") legend.push(`<path d="M${sx} ${sy}h30" stroke="${C.cliff}" stroke-width="1.3" stroke-dasharray="1.2 1.4"/>`);
  if (kind === "sw-quarry") legend.push(`<rect x="${sx + 4}" y="${sy - 5}" width="22" height="10" fill="url(#hatch-plan)" stroke="${C.ink}" stroke-width="0.6"/>`);
  if (kind === "sw-marsh") legend.push(`<rect x="${sx + 4}" y="${sy - 5}" width="22" height="10" fill="url(#marsh-plan)" stroke="${C.river}" stroke-width="0.5"/>`);
  const lines = wrap(text, Math.floor((LW - 40) / 5.6));
  lines.forEach((l, i) => legend.push(`<text x="${sx + 40}" y="${ly + 11 + i * 15}">${esc(l)}</text>`));
  ly += Math.max(20, lines.length * 15 + 5);
}
legend.push(`</g>`);
const insetBox = [proj([INSET.w, INSET.n]), proj([INSET.e, INSET.s])];
const H1 = Math.round(Math.max(pin.y0 + pin.h, ly, ky) + 40);
const svg1 = [
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W1}" height="${H1}" viewBox="0 0 ${W1} ${H1}">`,
  `<rect width="${W1}" height="${H1}" fill="${C.page}"/>`,
  `<rect x="10" y="10" width="${W1 - 20}" height="${H1 - 20}" fill="none" stroke="${C.rule}" stroke-width="1"/>`,
  `<text x="${MX}" y="52" font-family="${FONT.sc}" font-size="30" letter-spacing="5" fill="${C.ink}">SYRACUSE <tspan font-family="${FONT.greek}" font-size="22" letter-spacing="3" fill="${C.accent}">ΣΥΡΑΚΟΣΑΙ</tspan></text>`,
  `<text x="${MX}" y="80" font-family="${FONT.body}" font-size="16" font-style="italic" fill="${C.ink}">The city of Dionysius, about 405 to 385 BC: a working plan for later phases of the game, not a picture for it</text>`,
  `<text x="${MX}" y="102" font-family="${FONT.body}" font-size="12" fill="${C.muted}">Numbers match the key. Every label is marked history or invention, and every place known or guessed.</text>`,
  drawMap(proj, "all", { id: "plan", gridM: 30, levels: [20, 40, 60, 80, 100, 120, 140, 160], fs: 11.5, numbers: true, dense }),
  `<rect x="${insetBox[0][0]}" y="${insetBox[0][1]}" width="${r1(insetBox[1][0] - insetBox[0][0])}" height="${r1(insetBox[1][1] - insetBox[0][1])}" fill="none" stroke="${C.accent}" stroke-width="1" stroke-dasharray="3 2"/>`,
  `<text x="${insetBox[0][0] + 3}" y="${insetBox[0][1] - 4}" font-family="${FONT.body}" font-size="10.5" font-style="italic" fill="${C.accent}">close-up below</text>`,
  scaleBar(proj, MX + 24, MY + proj.h - 44),
  northArrow(MX + proj.w - 30, MY + 40),
  `<text x="${pin.x0}" y="${pin.y0 - 12}" font-family="${FONT.sc}" font-size="16" letter-spacing="2" fill="${C.ink}">THE ISLAND AND ACHRADINA, CLOSE UP</text>`,
  drawMap(pin, "all", { id: "inset", gridM: 12, levels: [10, 20, 30, 40, 50, 60, 70], fs: 11.5, numbers: true, offsets: insetOffsets, at: insetAt, short: true }),
  scaleBar500(pin, pin.x0 + 18, pin.y0 + pin.h - 30),
  `<text x="${keyX}" y="${MY - 12}" font-family="${FONT.sc}" font-size="16" letter-spacing="2" fill="${C.ink}">KEY</text>`,
  keyLines.join("\n"),
  legend.join("\n"),
  `</svg>`,
].join("\n");
writeFileSync(join(OUT, "plan.svg"), svg1 + "\n");

// ---------- plan-405-385.svg ----------
const F2 = { w: 15.214, e: 15.306, s: 37.044, n: 37.113 };
const S2 = 10350, gap = 40, M2 = 40, T2 = 150;
const pA = makeProj(F2, S2, M2, T2), pB = makeProj(F2, S2, M2 + pA.w + gap, T2);
const W2 = Math.round(M2 * 2 + pA.w * 2 + gap), H2 = Math.round(T2 + pA.h + 150);
const panelOnly = new Set([...dense, "epipolae", "northWall", "southWall", "hexapylon", "euryalus", "euryalus413", "anapus", "gymnasia", "olympieion", "greatHarbour", "ortygia", "seaWall"]);
const panelTitle = (p, title, sub) => `<text x="${p.x0}" y="${T2 - 30}" font-family="${FONT.sc}" font-size="22" letter-spacing="3" fill="${C.ink}">${title}</text><text x="${p.x0}" y="${T2 - 10}" font-family="${FONT.body}" font-size="12.5" font-style="italic" fill="${C.muted}">${esc(sub)}</text>`;
const notes405 = [
  "Dionysius lives in the naval station by the Small Harbour (13.96.2). The Island is fortified, but not yet his citadel.",
  "Epipolae is open ground: in 404 the rebels camp there and cut him off from the countryside (14.8.1).",
  "150 ship-sheds stand round the Great Harbour (14.42.5). The quarries still hold the memory of 413.",
];
const notes385 = [
  "The Island is walled off as his citadel with towers, a second wall and dockyards for sixty triremes (14.7, 14.10.4).",
  "Walls run round all of Epipolae: north side about 402/401 (14.18), the rest by about 385 (15.13.5; or by 396).",
  "160 new ship-sheds (14.42.5), docks for 200 triremes and gymnasia by the Anapus (15.13.5). Euryalus: date disputed.",
];
const noteBlock = (p, lines) => lines.map((l, i) => `<text x="${p.x0}" y="${T2 + p.h + 26 + i * 16}" font-family="${FONT.body}" font-size="12" fill="${C.ink}">${esc(l)}</text>`).join("");
const svg2 = [
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W2}" height="${H2}" viewBox="0 0 ${W2} ${H2}">`,
  `<rect width="${W2}" height="${H2}" fill="${C.page}"/>`,
  `<rect x="10" y="10" width="${W2 - 20}" height="${H2 - 20}" fill="none" stroke="${C.rule}" stroke-width="1"/>`,
  `<text x="${M2}" y="48" font-family="${FONT.sc}" font-size="26" letter-spacing="4" fill="${C.ink}">SYRACUSE IN 405 AND IN 385</text>`,
  `<text x="${M2}" y="74" font-family="${FONT.body}" font-size="13" fill="${C.muted}">Same ground, twenty years apart. Ink: what stood in 405. Red: what Dionysius built after. Numbers in the city are those of the key in plan.svg. Upright letters history, italic invention; hollow marks are guessed places. Every wall line is a guess along the heights.</text>`,
  panelTitle(pA, "405 BC", "the year he takes power; the peace with Carthage"),
  panelTitle(pB, "about 385 BC", "twenty years of building"),
  drawMap(pA, "405", { id: "p405", gridM: 40, levels: [20, 40, 60, 80, 100, 120, 140], fs: 10.5, numbers: true, dense, only: panelOnly, short: true }),
  drawMap(pB, "385", { id: "p385", gridM: 40, levels: [20, 40, 60, 80, 100, 120, 140], fs: 10.5, numbers: true, dense, only: panelOnly, short: true }),
  scaleBar(pA, pA.x0 + 18, pA.y0 + 30),
  noteBlock(pA, notes405), noteBlock(pB, notes385),
  `<text x="${M2}" y="${H2 - 22}" font-family="${FONT.body}" font-size="10.5" fill="${C.muted}">© OpenStreetMap contributors (ODbL 1.0); heights AWS Terrain Tiles (SRTM, EU-DEM); places Pleiades (CC BY 3.0). Sources for every label: docs/research/syracuse-city.md and plan-key.json.</text>`,
  `</svg>`,
].join("\n");
writeFileSync(join(OUT, "plan-405-385.svg"), svg2 + "\n");

// ---------- plan-key.json ----------
const keyOut = {
  note: "The key of docs/drafts/syracuse-plan/plan.svg, written by scripts/draw-syracuse-plan.mjs. 'what' says whether the thing is history (a source says it) or invention (a guess or a reading); 'where' says whether its place is known on the ground or guessed. 'era': both (405 and 385), 405 only, 385 (new by then), 396 (Carthage's siege), later. Coordinates are longitude, latitude (WGS84). Research picture only: nothing here is game data.",
  places: KEY.map((k) => ({ n: k.n, id: k.id, name: k.name, what: k.what, where: k.where, era: k.era, at: [r5(k.at[0]), r5(k.at[1])], sources: k.src })),
  lines: Object.fromEntries(Object.entries(LINES).map(([k, v]) => [k, { kind: "invention", lengthKm: Math.round(lengthM(v) / 10) / 100, points: v.map(([x, y]) => [r5(x), r5(y)]) }])),
};
writeFileSync(join(OUT, "plan-key.json"), JSON.stringify(keyOut, null, 1) + "\n");

// ---------- checks, printed ----------
const km = (pts) => (lengthM(pts) / 1000).toFixed(2);
console.log(`Wrote ${OUT}/plan.svg (${W1} x ${H1}), ${OUT}/plan-405-385.svg (${W2} x ${H2}) and ${OUT}/plan-key.json (${KEY.length} places).`);
console.log(`Drawn north wall, Euryalus to the sea: ${km(LINES.northWall)} km (Diodorus 14.18.8: thirty stades, about 5.3 to 5.8 km at 177 to 192 m a stade).`);
console.log(`Drawn circuit (north, sea, outer city, south walls): ${((lengthM(LINES.northWall) + lengthM(LINES.seaWall) + lengthM(LINES.outerSea) + lengthM(LINES.outerWall) + lengthM(LINES.southWall)) / 1000).toFixed(1)} km (Strabo 6.2.4: 180 stades, about 32 to 35 km).`);
console.log("Heights along the drawn north rim (m):", northRim.map((p) => Math.round(height(...p))).join(" "));
console.log("Heights along the drawn south rim (m):", southRim.map((p) => Math.round(height(...p))).join(" "));
if (process.env.LABEL_BOXES) {
  const B = (globalThis.BOXES || []).filter((b) => b.map === process.env.LABEL_BOXES);
  for (const b of B) if (b.x1 < b.frame[0] || b.x2 > b.frame[1]) console.log("outside frame:", b.id);
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
    const a = B[i], b = B[j];
    if (a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2) console.log("overlap:", a.id, b.id);
  }
}
