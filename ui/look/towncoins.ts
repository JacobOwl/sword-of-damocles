// Each town on the map is marked by its own coin. Take the town and it is struck with yours. Pictures and words only, no rules.
const ART = (window as unknown as { __ART?: { coins: Record<string, string> } }).__ART;
/** What the town struck, and where that is recorded. Photographs of real coins; full credits in ui/look/art/coin-credits.json. */
const SAYS: Record<string, string> = {
  leontini: "Leontini's coin: a lion's head among grains of barley. Struck 466 to 422 BC. Photo: The Cleveland Museum of Art.",
  catana: "Catana's coin: Apollo, signed by the engraver Herakleidas. Struck about 413 to 403 BC. Photo: ArchaiOptix, in Munich.",
  messana: "Messana's coin: a leaping hare. Struck between 476 and 396 BC. Photo: The Art Institute of Chicago.",
  gela: "Gela's coin: its river as a bull with a man's face. Struck 420 to 415 BC. Photo: ArchaiOptix, in Munich.",
  acragas: "Acragas's coin: a crab. Struck about 415 to 406 BC, just before Carthage took the city. Photo: ArchaiOptix, in Munich.",
  motya: "Motya copied its coins from Acragas. We found no photo we could use of Motya's own, so this is the Acragas eagle it copied, struck between 472 and 413 BC. Photo: The Art Institute of Chicago.",
  panormus: "Panormus's coin: a hound, with the town's name in Greek around it. Struck about 415 to 410 BC. Photo: ArchaiOptix, in Berlin.",
  aetna: "The horsemen at Aetna have no coin that we could find, so this one is blank.",
  syracuse: "Your coin: Arethusa among her dolphins, signed by the engraver Euainetos. Struck in Dionysius's reign, 400 to 390 BC. Photo: The Metropolitan Museum of Art.",
};
const mine = (id: string, holder: string) => id === "syracuse" || holder === "you";
const pic = (id: string, holder: string) => ART?.coins[mine(id, holder) ? "dolphins" : `town-${id === "aetna" ? "blank" : id}`] ?? "";
/** The marker on the map. The rim's colour says who holds the town. */
export const townCoin = (id: string, holder: string): string => `<img class="tc" src="${pic(id, holder)}" alt="" draggable="false">`;
/** The same coin, large, for the head of the town's panel. */
export const bigCoin = (id: string, holder: string): string => { const was = SAYS[id]; if (!was) return ""; return `<span class="bigcoin h-${holder}" tabindex="0" data-tip="text|${mine(id, holder) && id !== "syracuse" ? `They used to strike their own. Now it's yours: Arethusa among her dolphins. ${was}` : was}"><img src="${pic(id, holder)}" alt=""></span>`; };
