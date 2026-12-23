// A second act, if the page has loaded one. The live game loads none, so every call below comes to nothing and a reign plays exactly as it did.
import type { Decree, Link, Scene, State, Step } from "./types.ts";
import type { Preview } from "./engine.ts";

/** A line for the season's list, in the shape reign/ui/agenda.ts draws. */
export interface Need { what: string; why: string; do: string; tone: "bad" | "now" | "may"; done?: boolean; face?: string; art?: string }

export interface Act {
  /** Is this reign in the act? Everything else is only asked when it is. */
  on: (s: State) => boolean;
  /** Errands the first act doesn't know. Null: not one of mine. */
  preview: (s: State, id: string, spot: string) => Preview | null;
  /** Carries those errands out, when the season ends. */
  jobs: (s: State, add: (x: Step) => void) => void;
  /** What an army needs to take a town. */
  need: (s: State, town: string) => number;
  income: (s: State) => { label: string; n: number }[];
  /** The start of a season: its scenes, and what happens instead of a siege. */
  open: (s: State) => void;
  choose: (s: State, sc: Scene, i: number) => void;
  /** After hearts, purse and sword, before the next season opens. */
  season: (s: State, add: (x: Step) => void) => void;
  news: (s: State) => { title: string; text: string }[];
  agenda: (s: State) => Need[];
  // ---------- only for a reign of its own: another ruler, with his own men, start and enemy ----------
  /** True: the first act's exiles, plague and landing stay out of it, and the siege is fought as usual once `land` has brought it. */
  own?: boolean;
  /** Seats the first table, once the opening scenes are answered. */
  seat?: (s: State) => void;
  /** The enemy's name. */
  foe?: (s: State) => string;
  /** What else holds a man. */
  links?: (s: State, id: string) => Link[];
  /** What else an order would do, said before it's given. */
  gives?: (s: State, d: Decree) => string[];
  shut?: (s: State, key: string) => boolean;
  land?: (s: State) => void;
  /** Where a man goes when you exile him. */
  sent?: (s: State, id: string, left?: boolean) => void;
  /** Why an order can't be given to this man in this act, if it can't. */
  bar?: (s: State, d: { kind: string; who: string }) => string | null;
  /** The last page, once the reign is over: its words can be changed here. */
  end?: (s: State) => void;
}
export const ACTS: { it: Act | null } = { it: null };
/** Is this another ruler's reign? */
export const own = (s: State): boolean => !!ACTS.it?.own && ACTS.it.on(s);
export const act = (s: State): Act | null => (ACTS.it?.on(s) ? ACTS.it : null);
