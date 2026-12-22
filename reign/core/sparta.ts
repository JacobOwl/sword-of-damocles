// Sparta, as one man who comes back. He does you a favour that you may not want, he sends the bill, and when Carthage lands
// it matters whether you paid it. The words are in ../data/sparta.json.
import * as G from "./engine.ts";
import D from "../data/sparta.json" with { type: "json" };
import type { Fx, Scene, State } from "./types.ts";

type Beat = "first" | "names" | "price" | "paid" | "unpaid";
interface Friend { met: number; owes: boolean; cold: boolean; paid: boolean; trap?: number; billed?: boolean; came?: boolean }
const friend = (s: State): Friend | undefined => s.flags.sparta;
export const met = (s: State) => !!friend(s);

/** What the ledger with Sparta says, for the panel. */
export function standing(s: State): string | null {
  const f = friend(s); if (!f || f.came) return null;
  return f.cold ? "You sent Aristus home. Nobody will come from Sparta." : f.paid ? "You've paid what you owed. When Carthage lands, thirty ships will come." : f.billed ? "You put Aristus off. If his ships come, he'll want an answer first." : "You owe Sparta a favour. Aristus will be back to ask for it.";
}
function scene(s: State, k: Beat): Scene {
  const d = D[k], low = G.table(s).sort((a, b) => s.men[a].love - s.men[b].love), A = low[0], B = low[1] ?? low[0];
  return { kind: "guest", id: `sparta:${k}`, guest: D.man, A, B, art: d.art, title: d.title, text: d.text, source: d.source, history: true, options: d.options.map((o) => {
    const need = -((o.fx as Fx[]).find((x) => x[0] === "ships")?.[1] as number ?? 0);
    return { label: o.label, fx: o.fx as Fx[], hint: "hint" in o ? o.hint : undefined, cost: "cost" in o ? o.cost : undefined, blocked: need > 0 && s.ships < need ? `Needs ${need} ships` : undefined, after: k === "names" ? o.after.replace("{A}", G.short(A)).replace("{B}", G.short(B)) : o.after, tag: undefined };
  }) } as Scene;
}
/** He comes in the first year, for the bill a year or so later, and once more with the ships. */
export function open(s: State): Scene | null {
  const f = friend(s);
  if (!f) return !s.landed && s.t >= 2 && s.t <= 5 && (s.t === 5 || G.rnd({ rng: s.seed * 17 + s.t * 911 }) < 0.4) && G.table(s).length > 2 ? scene(s, "first") : null;
  if (f.cold || f.came) return null;
  if (f.trap === s.t - 1 && !s.landed && G.table(s).length > 1) return scene(s, "names");
  if (!s.landed && !f.billed && s.t >= f.met + 4) return scene(s, "price");
  if (s.landed && s.t > s.landing) return scene(s, f.paid || !f.billed ? "paid" : "unpaid");
  return null;
}
export function answer(s: State, sc: Scene, i: number) {
  const k = sc.id!.split(":")[1] as Beat, key = D[k].options[i].key;
  if (k === "first") { s.flags.sparta = { met: s.t, owes: key !== "cold", cold: key === "cold", paid: false, trap: key === "trap" ? s.t : undefined } satisfies Friend; G.story(s, key === "cold" ? "You sent Aristus back to Sparta, and told the city what he'd come for." : key === "open" ? "Sparta took your hand in public." : "A Spartan promised the citizens their liberty. He'd come to you first.", true); return; }
  const f = friend(s)!;
  if (k === "names") {
    if (key === "read") { for (const x of [sc.A!, sc.B!]) G.see(s, x); sc.resultFx = [...(sc.resultFx ?? []), `You know what ${G.short(sc.A!)} and ${G.short(sc.B!)} feel`]; }
    if (key === "tell") f.cold = true;
    G.story(s, key === "read" ? "Aristus killed Nicoteles, and gave you the names of the men who had trusted him." : key === "burn" ? "You burned a list of names without reading it." : "You told the assembly what Aristus had done.", true); return;
  }
  if (k === "price") { f.billed = true; f.paid = key !== "late"; G.story(s, f.paid ? "You paid Sparta for her friendship." : "You put Sparta off."); return; }
  f.came = true; G.story(s, key === "home" ? "Thirty Spartan ships came, and you sent them away." : "Thirty ships came from Sparta.", true);
}
