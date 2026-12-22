// Each town on the map is marked by its own coin. Take the town and it is struck with yours. Pictures and words only, no rules.
const ART = (window as unknown as { __ART?: { coins: Record<string, string> } }).__ART;
/** What the town struck, and where that is recorded. The coin types are real; the carving is ours. */
const SAYS: Record<string, string> = {
  leontini: "Leontini's coin: a lion's head with grains of barley. Real type, before 415 BC (Royal Library of Belgium, SILVER).",
  catana: "Catana's coin: the face of Apollo. Real type, late 5th century BC; the best ones are signed by the engraver Herakleidas.",
  messana: "Messana's coin: a hare leaping over a dolphin. Real type, 425 to 396 BC (Royal Library of Belgium, SILVER).",
  gela: "Gela's coin: its river as a bull with a man's face. Real type, until 405 BC (Royal Library of Belgium, SILVER).",
  acragas: "Acragas's coin: a crab. Real type, until 406 BC (Royal Library of Belgium, SILVER).",
  motya: "Motya's coin: an eagle, borrowed from Acragas. Real type, 405 to 397 BC (Royal Library of Belgium, SILVER).",
  panormus: "Panormus's coin: a hound. Real type, 415 to 405 BC. The coins say Ziz, which is probably Panormus.",
  aetna: "The horsemen at Aetna have no coin that we could find, so this one is blank.",
  syracuse: "Your coin: Arethusa among her dolphins, after the silver of Syracuse.",
};
const mine = (id: string, holder: string) => id === "syracuse" || holder === "you";
const pic = (id: string, holder: string) => ART?.coins[mine(id, holder) ? "dolphins" : `town-${id === "aetna" ? "blank" : id}`] ?? "";
/** The marker on the map. The rim's colour says who holds the town. */
export const townCoin = (id: string, holder: string): string => `<img class="tc" src="${pic(id, holder)}" alt="" draggable="false">`;
/** The same coin, large, for the head of the town's panel. */
export const bigCoin = (id: string, holder: string): string => { const was = SAYS[id]; if (!was) return ""; return `<span class="bigcoin h-${holder}" tabindex="0" data-tip="text|${mine(id, holder) && id !== "syracuse" ? `They used to strike their own. Now it's yours: Arethusa among her dolphins. ${was}` : was}"><img src="${pic(id, holder)}" alt=""></span>`; };
