// The coin a reign leaves behind. The front says how it ended, the back says what the man did.
import * as W from "./works.ts";
import type { State } from "./types.ts";

export const FRONTS: Record<string, { name: string; says: string }> = {
  sword: { name: "The sword on its hair", says: "your own table killed you" }, gate: { name: "The broken gate", says: "Syracuse fell" },
  dolphins: { name: "Arethusa and her dolphins", says: "you held out until the ships went home" }, helmet: { name: "Athena in her helmet", says: "you broke the army outside the walls" },
  legs: { name: "The three legs of Sicily", says: "the whole island was yours" },
};
export const BACKS: Record<string, { name: string; says: string }> = {
  wall: { name: "The towered wall", says: "you walled off the island" }, ship: { name: "The great ship", says: "you built ships that nobody had built before" }, bolt: { name: "The bolt", says: "the catapult was made in your city" }, porch: { name: "The porch", says: "you gave the city a roof to stand under" },
  gorgon: { name: "The Gorgon", says: "they were afraid of you" }, grain: { name: "The ear of barley", says: "the people ate" }, hands: { name: "The two hands", says: "you put none of your own men to death" }, pen: { name: "The clerk's tablet", says: "you began as a clerk" },
};
export interface Coin { front: string; back: string; year: number; epithet: string; mine: boolean; seed: number }
export function strike(s: State): Coin {
  const how = s.over?.how, w = W.work(s);
  const front = how === "sword" ? "sword" : how === "breach" ? "gate" : how === "broke" ? "helmet" : how === "master" ? "legs" : "dolphins";
  const back = w && w.paid >= W.STAGES ? ({ island: "wall", fives: "ship", catapults: "bolt", stoas: "porch" } as Record<string, string>)[w.id] : s.dread >= 6 ? "gorgon" : s.people >= 7 ? "grain" : !(s.flags.kills ?? 0) && s.t >= 8 ? "hands" : "pen";
  return { front, back, year: s.t, epithet: s.over?.epithet ?? "", mine: w?.done === "yours", seed: s.seed };
}
