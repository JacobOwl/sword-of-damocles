import menJ from "../data/men.json" with { type: "json" };
import men2J from "../data/men-2.json" with { type: "json" };
import barks2J from "../data/barks-2.json" with { type: "json" };
import vowsJ from "../data/vows.json" with { type: "json" };
import courtJ from "../data/damocles.json" with { type: "json" };
import boardJ from "../data/board.json" with { type: "json" };
import mattersJ from "../data/matters.json" with { type: "json" };
import matters2J from "../data/matters-2.json" with { type: "json" };
import audJ from "../data/audiences.json" with { type: "json" };
import aud2J from "../data/audiences-2.json" with { type: "json" };
import aud3J from "../data/audiences-3.json" with { type: "json" };
import offJ from "../data/offers.json" with { type: "json" };
import traitJ from "../data/traits.json" with { type: "json" };
import arcJ from "../data/arcs.json" with { type: "json" };
import enemyJ from "../data/enemy.json" with { type: "json" };
import moodJ from "../data/moods.json" with { type: "json" };
import type { ManDef, Fx, Skill, Want } from "./types.ts";

export const MEN = Object.fromEntries(([...menJ.men, ...men2J.men] as any[]).map((m) => [m.id, m])) as Record<string, ManDef>;
export const WANTS = menJ.wants as Record<Want, { name: string; good: string; bad: string }>;
export const SCARS = menJ.scars as string[];
export interface PostDef { id: string; name: string; seat: string; skill: Skill | "might"; icon: string; does: string }
export const POSTS = boardJ.posts as PostDef[];
export interface TownDef { id: string; name: string; x: number; y: number; holder: string; near?: string[]; need?: number; talk?: number; silver?: number; blocks?: number; note?: string }
export const TOWNS = Object.fromEntries((boardJ.towns as any[]).map((t) => [t.id, t])) as Record<string, TownDef>;
export interface MatterDef { id: string; kind: string; title: string; at: [number, number]; skill: Skill; need: number; text: string; done?: string; missed?: string; left?: string; win: Fx[]; lose: Fx[]; star?: boolean; once?: boolean; source?: string; when?: any; sent?: { if: { faction?: string; trait?: string; id?: string; you?: boolean; minMight?: number }; fx: Fx[]; say: string }[] }
export const MATTERS = [...mattersJ.matters, ...matters2J.matters] as unknown as MatterDef[];
export const SIEGE = [...mattersJ.siege, ...matters2J.siege] as unknown as MatterDef[];
export const matterDef = (id: string) => (MATTERS.find((m) => m.id === id) ?? SIEGE.find((m) => m.id === id) ?? (enemyJ.moves as unknown as MatterDef[]).find((m) => m.id === id))!;
/** How a man breaks when his heart is gone: Darkest Dungeon's afflictions, and now and then a virtue. */
export interface MoodDef { name: string; does: string; title: string; text: string; art: string; fit?: string[]; good?: boolean }
export const MOODS = moodJ.moods as Record<string, MoodDef>;
export interface AudDef { id: string; kind: string; art: string; title: string; text: string; source?: string; options: { label: string; fx: Fx[]; cost?: number; after: string }[]; [k: string]: any }
export const AUDIENCES = [...audJ.audiences, ...aud2J.audiences, ...aud3J.audiences, ...offJ.audiences] as unknown as AudDef[];
/** The flatterer: what he says to you, by how things stand, and how a man behaves under the sword. */
export const DAMOCLES = courtJ as { flattery: { if: any; say: string[] }[]; seat: Record<string, string> };
export const YOU = "you";
export const YOUR_SKILLS: Record<Skill, number> = { war: 3, silver: 2, tongue: 4, secrets: 2 };
export const SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
export const TOTAL = 16;
/** Another reign may count its years differently. Empty in the live game. */
export const CALENDAR: { it: ((t: number) => string) | null } = { it: null };
export const dateOf = (t: number) => {
  if (CALENDAR.it) return CALENDAR.it(t);
  const y = 399 - Math.floor(t / 4);
  return t % 4 === 3 ? `Winter ${y}/${y - 1} BC` : `${SEASONS[t % 4]} ${y} BC`;
};

export interface TraitDef { name: string; does: string; fit?: string[] }
/** The traits a man can start with, and the ones he can only earn in his story. */
export const BORN = traitJ.traits as Record<string, TraitDef>;
export const TRAITS = { ...BORN, ...arcJ.traits } as Record<string, TraitDef>;
export const YOURS = traitJ.yours as Record<string, TraitDef>;
/** Lines a man can be held to later, the strongest first. */
export const VOWS: string[] = vowsJ.lines;
export const BARKS = [...barks2J.barks, ...traitJ.barks] as { if: any; p?: number; say: string[] }[];
export interface PrologueDef { id: string; history?: boolean; art: string; year: string; title: string; source: string; text: string; options: { label: string; trait?: string; who?: string; fx: Fx[]; after: string }[] }
export const PROLOGUE = traitJ.prologue as unknown as PrologueDef[];
