// The reign game's shapes. The engine is headless: nothing here or in engine.ts touches the page.
export type Skill = "war" | "silver" | "tongue" | "secrets";
export type Faction = "family" | "rich" | "citizens" | "guard";
export type Want = "glory" | "silver" | "respect" | "safety" | "people" | "power";
export type Fx = [string, ...(string | number)[]];

export interface ManDef {
  id: string; kind: "history" | "invention"; name: string; who: string; faction: Faction; face?: string;
  skills: Record<Skill, number>; might: number; love: number; start?: boolean; source?: string; line: string; fit?: string[]; lean?: Want; turns?: string;
}
export interface Man {
  id: string; might: number; love: number; want: Want; wantKnown: boolean; seen: number; // last season his heart was read
  liar: boolean; // the best liar at the table: shows Loyal whatever he feels
  status: "table" | "dead" | "exile" | "gone"; bound: boolean; traits: string[]; tenure: number;
  titles: string[]; scars: string[]; saved?: boolean; owes: number; oath: boolean; falseOath?: boolean; /** he swore the great oath and broke it */ forsworn?: boolean; hostage: boolean; promise: number | null; since: number; hurt: number;
  log: { t: number; love: number; why: string }[]; hist: number[]; // true feeling, season by season (shown only at the end)
  trueDeath?: "guilty" | "innocent"; tried?: boolean;
  caught?: number; // the last season you learned for certain that he'd plotted against you
  found?: { t: number; label: string }; fined?: number; // what you last knew for certain that he felt, and how often you've fined him
  mood?: string; broke?: number; // how he broke, and when
}
export interface Matter { uid: string; id: string; need: number; siege?: boolean }
export interface Intent { who: string; kind: "seat" | "feast" | "quarrel"; post?: string; other?: string }
export interface Clue { t: number; text: string; test: string; lie?: boolean }
export interface Plot { free?: string; drew?: Record<string, { by: string; kind: string }>; members: string[]; silver: number; born: number; clues: Clue[]; reported: number; known: string[]; /** men who left it and told you so, and when */ out?: Record<string, number>; /** what it was made of when you last heard, and why it has grown since */ was?: { all: number; n: number; silver: number; kin: number }; grew?: string }
export interface Town { id: string; holder: "you" | "ally" | "free" | "tribute" | "carthage" | "exiles"; fate?: "spared" | "sacked" | "settled" | "moved" }
export interface Attack { on: "walls" | "ships" | "army"; force: number }
export interface Goal { id: string; name: string; text: string; reward: string; by: number; done?: boolean; base?: number; arg?: string }
export interface Step { kind: string; who?: string; other?: string; title: string; text: string; good?: boolean; delta?: string[]; art?: string }
export interface Scene {
  kind: "audience" | "battle" | "fate" | "goal" | "plague" | "landing" | "loyal" | "rise" | "sentence" | "feast" | "enemy" | "break" | "saying" | "fight" | "rival" | "guest" | "ask" | "sign";
  guest?: { id: string; name: string }; // someone from abroad, who has no chair
  fight?: any; // a battle in progress, see battle.ts
  id?: string; A?: string; B?: string; X?: string; K?: string; N?: string; W?: string; town?: string; who?: string;
  tag?: string;
  options: { label: string; fx: Fx[]; cost?: number; blocked?: string; after?: string; hint?: string; cost2?: string; tag?: string; n?: number; arc?: number; /** what the man it hurt remembers of it */ deed?: string }[];
  title: string; text: string; art?: string; source?: string; history?: boolean; result?: string; resultFx?: string[];
}
export interface Ending { won: boolean; how: "sword" | "breach" | "held" | "broke" | "master"; title: string; text: string; epithet: string; killers?: string[] }
export interface State {
  seed: number; rng: number; t: number; mode: Mode; phase: "scene" | "plan" | "over";
  traits: string[]; cycle: number; barks: Record<string, string>; // your own traits; which invasion this is; what each man says now
  silver: number; people: number; dread: number; walls: number; ships: number; army: number; guard: number; // guard: your own standing, before the door and dread
  storm: number; landing: number; plagued: boolean; landed: boolean; breaches: number; kin: number;
  men: Record<string, Man>; order: string[]; pool: string[];
  towns: Record<string, Town>; matters: Matter[]; intents: Intent[]; attacks: Attack[];
  plot: Plot | null; plan: Record<string, string>; backing: Record<string, number>; watch: string | null; decree: Decree | null; decreeUsed: boolean;
  posts: Record<string, string | null>; rivals: [string, string][]; friends: [string, string][];
  used: string[]; flags: Record<string, any>; goals: Goal[]; hurt: number; // season until which you can't act
  trial: Trial | null; scenes: Scene[]; steps: Step[]; over: Ending | null; story: { t: number; text: string; big?: boolean; at?: string; /** what kind of line it is, where the wording changes from reign to reign */ k?: string }[]; inputs: any[];
}
export type Mode = "learn" | "tyrant" | "damocles";
export interface Decree { kind: "honour" | "bind" | "oath" | "hostage" | "strip" | "try" | "example" | "kill" | "odds" | "raise"; who: string; other?: string }
/** A man on trial before the table: whose debts you've called in and whose votes you've bought. */
export interface Trial { who: string; called: string[]; bought: string[] }
export interface Vote { id: string; guilty: boolean; shown: "guilty" | "leaning" | "unknown" | "against"; why: string[]; fixed?: "called" | "bought" }
export type Call = "truth" | "walk" | "small";
/** One link of the chain that holds a man to you. */
export interface Link { kind: "debt" | "marriage" | "oath" | "hostage" | "seat" | "fear"; n: number; name: string; why: string }
