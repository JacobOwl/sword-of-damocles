// The empire act's shapes. Everything lives in state.flags.empire, so one save holds the whole reign.
import type { Fx, Skill, Step } from "../core/types.ts";
export type Holder = "you" | "ally" | "free" | "carthage" | "rebel" | "empty";
export type Tone = "honest" | "stiff" | "sweet" | "excuse" | "luck" | "greed" | "arrived";
export interface PlaceDef { id: string; name: string; ring: number; x: number; y: number; tag: [number, number]; need?: number; talk?: number; found?: number; silver: number; text: string; gift: string; league?: boolean; carthage?: boolean; shield?: boolean; start?: string; source?: string }
export interface Place { id: string; holder: Holder; since: number; drift: number; bare: number; weak: number; king?: string; calm?: number; /** The man at your table whom a free town listens to. YOU if it was you; "none" once he is gone. */ patron?: string }
export interface Letter { place: string; who: string; text: string; tone: Tone; sent: number; owed: number; why: "" | "luck" | "greed" | "drift"; sure?: string }
export interface JobDef { id: string; kind: string; title: string; /** Other words for the second time it comes round. */ again?: Partial<Pick<JobDef, "title" | "text" | "done" | "fail" | "left">>; at: [number, number]; skill: Skill; need: number; text: string; done: string; fail: string; left: string; skip: Fx[]; win: Fx[]; lose: Fx[]; from?: number; to?: number; once?: boolean; star?: boolean; source?: string; place?: string; kin?: boolean; /** Asked by a free town: these can ask it. */ asks?: string[] }
export interface Opt { label: string; fx: Fx[]; cost?: number; after?: string; hint?: string; blocked?: string; go?: string }
export interface EScene { kind: "court" | "games" | "fate" | "crown" | "carthage" | "deathbed" | "oracle" | "tragedy" | "foiled" | "begin" | "prisoner" | "accuse" | "hint"; id?: string; title: string; text: string; art: string; source?: string; history?: boolean; roles: Record<string, string>; who?: string[]; place?: string; options: Opt[]; result?: string; resultFx?: string[] }
export interface Row { id: string; name: string; holds: boolean; score: number; worth: number; who?: string; friend?: string; why: string; parts: { label: string; n: number }[]; year: number }
export interface EEnd { won: boolean; how: "sword" | "carthage" | "legacy" | "walked"; title: string; text: string; epithet: string; rows: Row[]; score: number; of: number; heir?: string; killers?: string[] }
/** A man who means to be a king. He works at it every two years, and each piece of work leaves a trace. */
export interface Crown { who: string; born: number; men: string[]; spears: number; known: boolean; clear: string[]; traces: { t: number; text: string }[]; moves: string[]; last?: string; ear?: boolean }
export interface Empire {
  t0: number; turn: number; name: number; places: Record<string, Place>; split: number; carth: { next: number; force: number; wars: number; here: boolean; weights: Record<string, number>; owned?: boolean; lost: number };
  boy: { able: number; heart: number }; orders: number; hires: number; scenes: EScene[]; jobs: { uid: string; id: string; need: number; q?: string; more?: boolean }[]; letters: Letter[]; ears: string[]; steps: Step[];
  works: string[]; building?: string; poems: number; golds?: number; stable: number; used: Record<string, number>; oracle?: boolean; over: EEnd | null; pending: "" | "rest" | "open";
  crown: Crown | null; crownQuiet: number; past: { who: string; end: string; turn: number }[];
}
