// What a second act draws on the first act's page. The live page loads none, so every call below comes to nothing and it looks exactly as it did.
import type { Scene, State } from "../core/types.ts";
/** The page's own pieces, lent to the act so that both look the same. */
export interface Kit { face: (id: string, cls?: string) => string; chips: (xs?: string[]) => string; say: (x: string) => string; esc: (x: string) => string; T: (key: string) => string; when: (t: number) => string; head: (town: string) => string; coin: (town: string, holder: string) => string; close: string; by?: string }
export interface ActUi {
  on: (s: State) => boolean;
  /** Where the page keeps this game, so that it never touches a reign saved by the live one. */
  key: string;
  /** Pictures for scenes whose list the first act keeps short: choices show their costs as chips. */
  kind: Scene["kind"];
  spotName: (s: State, spot: string) => string | null;
  pin: (s: State, town: string) => { who?: string; spot: string; mark?: string; cls?: string } | null;
  town: (s: State, town: string, k: Kit) => string | null;
  season: (s: State, k: Kit) => string;
  lede: (s: State, k: Kit) => string;
  foe: (s: State) => string;
  about: (s: State, id: string) => string;
  tip: (s: State, key: string) => string | null;
  fate: (s: State, id: string) => string | null;
  why: (s: State) => string[] | null;
  pic: (s: State) => string;
  /** A click the first act doesn't know. */
  act: (s: State, verb: string, a: string) => void;
  /** The title page, and the button on the last page of a reign. */
  title: (old: State | null, k: Kit) => string;
  start: (a: string) => State | null;
  goOn: (s: State) => { label: string; text: string } | null;
  begin: (s: State) => void;
  // ---------- only for a reign of its own ----------
  /** The last thing done to every piece of the page before it's shown: the first act's names for things, in this reign's words. */
  words?: (s: State, html: string) => string;
  foeFace?: (s: State) => string;
  /** The top of your own panel. */
  you?: (s: State) => { name: string; what: string; line: string };
}
export const UI: { it: ActUi | null } = { it: null };
export const actUi = (s: State | null): ActUi | null => (s && UI.it?.on(s) ? UI.it : null);
