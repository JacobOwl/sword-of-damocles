// Words of the time: the real places, peoples and things in a scene get a quiet underline, and a tip with one line
// from an ancient writer. The words and their sources are in reign/data/words.json.
import wordsJ from "../data/words.json" with { type: "json" };

export interface Word { id: string; kind: "history"; name: string; match: string[]; text: string; quote: string; source: string; file: string; echo?: { quote: string; source: string; file: string } }
export const WORDS = wordsJ.words as Word[];
const esc = (x: unknown) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const BY = new Map(WORDS.map((w) => [w.id, w]));
/** Every spelling, longest first, so that "the Hundred and Four" wins over anything shorter inside it. */
const FORMS = WORDS.flatMap((w) => w.match.map((m) => ({ m, id: w.id }))).sort((a, b) => b.m.length - a.m.length);
const RE = new RegExp(`(?<![\\w-])(?:${FORMS.map((f) => f.m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\w-])`, "g");
const idOf = new Map(FORMS.map((f) => [f.m, f.id]));

/** The words a piece of text would get a tip for, in order, each once. For tests and the words page. */
export function found(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(RE)) { const id = idOf.get(m[0])!; if (!out.includes(id)) out.push(id); }
  return out;
}

/** Underlines each word the first time it comes on the screen, so a page isn't striped with them. Words inside a rule tip are left alone. */
export function words(root: ParentNode, where: string) {
  const used = new Set<string>();
  for (const box of root.querySelectorAll<HTMLElement>(where)) {
    if (box.dataset.w) continue; box.dataset.w = "1";
    const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), texts: Text[] = [];
    while (walk.nextNode()) texts.push(walk.currentNode as Text);
    for (let t of texts) {
      if (t.parentElement!.closest("u.term,button,em,i,h4,.fx,[data-tip]")) continue;
      for (;;) {
        RE.lastIndex = 0; let hit: RegExpExecArray | null = null, m: RegExpExecArray | null;
        while ((m = RE.exec(t.data))) if (!used.has(idOf.get(m[0])!)) { hit = m; break; }
        if (!hit) break;
        const id = idOf.get(hit[0])!; used.add(id);
        const mid = t.splitText(hit.index), rest = mid.splitText(hit[0].length), u = document.createElement("u");
        u.className = "term word"; u.dataset.tip = `word|${id}`; mid.replaceWith(u); u.append(mid); t = rest;
      }
    }
  }
}

const said = (q: string, src: string) => `<blockquote>“${esc(q)}”<cite>${esc(src)}</cite></blockquote>`;
/** The tip: what it was, then the ancient writer's own words. */
export function wordTip(id: string): string {
  const w = BY.get(id); if (!w) return "";
  return `<h4>${esc(w.name)}</h4><p>${esc(w.text)}</p>${said(w.quote, w.source)}${w.echo ? said(w.echo.quote, w.echo.source) : ""}`;
}

/** The page that lists them all. */
export function wordsPage(): string {
  return `<div class="screen steps words-page"><div class="scroll"><button class="x" data-do="words" aria-label="Close">×</button><h2>Words of the time</h2><p class="lede">The places, peoples and things in your reign, each with what an ancient writer said of it. Point at an underlined word in a scene to see the same note there.</p><dl class="words">${WORDS.map((w) => `<div><dt>${esc(w.name)}</dt><dd><p>${esc(w.text)}</p>${said(w.quote, w.source)}${w.echo ? said(w.echo.quote, w.echo.source) : ""}</dd></div>`).join("")}</dl><div class="foot"><button data-do="words">Back</button></div></div></div>`;
}
