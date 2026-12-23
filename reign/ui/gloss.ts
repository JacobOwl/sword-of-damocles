// The rule words, wherever they turn up: each gets a dotted line and its own tip, and a tip's own words have tips too.

/** First match wins. Capitals matter: "Silver +2" and "silver" are rules, "the silver cup" in a story is never looked at. */
const WORDS: [RegExp, string][] = [
  [/\bowe Sparta a favour\b|\bSparta (?:won't|will) come\b/, "term|sparta"], [/\bstarts closer to you\b/, "term|closer"], [/^(?:You are now: )?(?:Silver-tongued|Soldier|Keeper of ledgers|Actor|Plain dealer|Paymaster|Ruthless|Patient|Merciful|Relentless|Forgiving|Haunted)\b/, "term|own"],
  [/\bgreat oath\b/i, "link|oath"], [/\bmarriage\b|\b[Mm]arry him\b/, "link|marriage"], [/\bhis son\b/i, "link|hostage"], [/\b(?:debts?|owes you)\b/i, "link|debt"],
  [/\b(?:links?|chains?)\b/i, "term|links"], [/\bdread\b/i, "dread"], [/\b(?:fear)\b/i, "link|fear"], [/\b[Mm]ight(?=:? [+−\d])|\bMight\b|\b(?:his|by|your|and|of|more|with) might\b/, "might"], [/\bhearts?\b/i, "term|heart"],
  [/\b[Yy]our guard\b|\bGuard\b/, "guard"], [/\bplots?\b/i, "plot"], [/\bclues?\b/i, "term|clue"], [/\bbreach(?:es)?\b/i, "breach"], [/\byour (?:one )?order\b/i, "term|order"],
  [/\bWar\b/, "skill|war"], [/\bTongue\b/, "skill|tongue"], [/\bSecrets\b/, "skill|secrets"], [/\bMoney\b/, "skill|silver"],
  [/\b[Ss]ilver\b/, "silver"], [/\b(?:the people|People|people)(?= |$|\.|,)/, "people"], [/\b[Ww]alls\b/, "walls"], [/\b[Ss]hips\b/, "ships"], [/\b[Aa]rmy\b/, "army"],
  [/\b(?:Himilcon|Magon|Hanno)\b/, "storm"], [/\bkin\b/, "term|kin"], [/\bvotes?\b/, "term|vote"],
];
const LINE = /^(?:Line|If not|Needs)/;
/** The tip for a chip such as "Dread +2" or "Leptines: heart −1". */
export function chipTip(x: string): string {
  if (LINE.test(x)) return "";
  if (/^Silver/.test(x)) return "silver";
  for (const [re, k] of WORDS) if (re.test(x)) return k;
  return "";
}
/** Underlines rule words inside an element. Each word once per block, so the text stays easy to read. */
export function gloss(root: ParentNode, where: string, skip = "") {
  for (const box of root.querySelectorAll<HTMLElement>(where)) {
    if (box.dataset.g) continue; box.dataset.g = "1";
    const used = new Set<string>([skip]), own = box.closest<HTMLElement>("[data-tip]")?.dataset.tip; if (own) used.add(own);
    const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), texts: Text[] = []; while (walk.nextNode()) texts.push(walk.currentNode as Text);
    for (let t of texts) {
      if (t.parentElement!.closest("u.term,button.mini,em,i,h4,.fx")) continue;
      for (;;) {
        let hit: { i: number; n: number; k: string } | null = null;
        for (const [re, k] of WORDS) { if (used.has(k)) continue; const m = re.exec(t.data); if (m && (!hit || m.index < hit.i)) hit = { i: m.index, n: m[0].trimEnd().length, k }; }
        if (!hit) break; used.add(hit.k);
        const mid = t.splitText(hit.i), rest = mid.splitText(hit.n), u = document.createElement("u"); u.className = "term"; u.dataset.tip = hit.k; mid.replaceWith(u); u.append(mid); t = rest;
      }
    }
  }
}

// ---------- tips that open tips ----------
/** Hold still for a moment and the tip stays put: then you can move into it and point at the words inside. */
/** A face says whose it is, above the note of whatever it sits on. */
const pointed = (at: HTMLElement): HTMLElement | null => { const f = at.closest<HTMLElement>("[data-who]"), el = at.closest<HTMLElement>("[data-tip]"); if (!f || f.closest("figure")?.querySelector("figcaption") || (el && f.contains(el) && el !== f)) return el; if (el?.dataset.tip?.startsWith("man|")) return el; f.dataset.tip = `who|${f.dataset.who}|${f.parentElement?.closest<HTMLElement>("[data-tip]")?.dataset.tip ?? ""}`; return f; };
export function tips(first: HTMLElement, html: (key: string) => string, busy: () => boolean) {
  const layers: { el: HTMLElement; src: HTMLElement | null; locked: boolean; timer: number }[] = [{ el: first, src: null, locked: false, timer: 0 }];
  let open = 0, close = 0;
  const layer = (n: number) => { while (layers.length <= n) { const el = document.createElement("div"); el.className = first.className || "tip"; el.classList.add("tip"); el.hidden = true; el.setAttribute("role", "tooltip"); document.body.append(el); layers.push({ el, src: null, locked: false, timer: 0 }); } return layers[n]; };
  const hide = (from = 0) => { clearTimeout(open); if (!from) clearTimeout(close); for (const l of layers.slice(from)) { clearTimeout(l.timer); l.el.hidden = true; l.src = null; l.locked = false; l.el.classList.remove("locked"); } };
  const depth = (n: Node | null) => layers.findIndex((l) => !l.el.hidden && l.el.contains(n));
  const show = (src: HTMLElement, n: number, touch = false) => {
    const x = html(src.dataset.tip!); if (!x) return; hide(n); const l = layer(n), key = src.dataset.tip!; l.src = src; l.el.innerHTML = x; l.el.hidden = false; gloss(l.el, "p, li", key);
    const r = src.getBoundingClientRect(), w = l.el.offsetWidth, h = l.el.offsetHeight, left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)), top = r.top - h - 9 > 8 ? r.top - h - 9 : Math.max(8, Math.min(innerHeight - h - 8, r.bottom + 9));
    l.el.style.transform = `translate(${Math.round(left)}px,${Math.round(top)}px)`; l.el.style.zIndex = String(50 + n);
    const lock = () => { l.locked = true; l.el.classList.add("locked"); };
    if (l.el.querySelector(".term")) { if (touch) lock(); else l.timer = window.setTimeout(lock, 750); }
  };
  // After a click the page changes under a mouse that hasn't moved. Nothing opens until it has.
  let still: { x: number; y: number } | null = null;
  let tapped = 0; // when a finger last opened a tip: the click that follows the same tap mustn't close it
  document.addEventListener("click", (e) => { still = { x: e.clientX, y: e.clientY }; if (Date.now() - tapped > 700) hide(); }, true);
  const moved = (e: PointerEvent) => !still || Math.hypot(e.clientX - still.x, e.clientY - still.y) > 6;
  document.addEventListener("pointermove", (e) => { if (still && e.pointerType === "mouse" && moved(e)) { still = null; const el = pointed(e.target as HTMLElement); if (el && depth(e.target as Node) < 0 && !busy()) open = window.setTimeout(() => show(el, 0), 220); } });
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse" || busy() || !moved(e)) return; still = null; const at = e.target as HTMLElement, d = depth(at), el = pointed(at);
    clearTimeout(close); clearTimeout(open);
    if (d >= 0) { if (el && layers[d].el.contains(el)) { if (layers[d + 1]?.src !== el) open = window.setTimeout(() => show(el, d + 1), 200); } else close = window.setTimeout(() => hide(d + 1), 260); return; }
    if (el && el === layers[0].src) return;
    if (layers[0].locked) { close = window.setTimeout(() => { hide(); if (el) show(el, 0); }, 280); return; }
    hide(); if (el) open = window.setTimeout(() => show(el, 0), 220);
  });
  document.addEventListener("focusin", (e) => { const el = (e.target as HTMLElement).closest<HTMLElement>("[data-tip]"); if (el?.matches(":focus-visible")) show(el, 0); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !layers[0].el.hidden) hide(); });
  document.addEventListener("scroll", () => hide(), true);
  // On a phone: a tap on anything that isn't a button shows its tip, a long press works on everything, and words inside a tip can be tapped.
  let press = 0, held = false;
  document.addEventListener("touchstart", (e) => { const at = e.target as HTMLElement, el = pointed(at); held = false; if (depth(at) >= 0) return; hide(); if (el) press = window.setTimeout(() => { show(el, 0, true); held = true; tapped = Date.now() + 3000; }, 420); }, { passive: true });
  document.addEventListener("touchend", (e) => { clearTimeout(press); if (held) { tapped = Date.now(); return; } const at = e.target as HTMLElement, d = depth(at), el = pointed(at); if (d >= 0) { tapped = Date.now(); if (el && layers[d].el.contains(el)) show(el, d + 1, true); else if (d) hide(d + 1); return; } if (el && !at.closest("[data-do]")?.contains(el)) { tapped = Date.now(); show(el, 0, true); } else if (d < 0) tapped = 0; }, { passive: true });
  document.addEventListener("touchmove", () => clearTimeout(press), { passive: true });
  document.addEventListener("click", (e) => { if (held) { held = false; e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener("contextmenu", (e) => { if ((e.target as HTMLElement).closest("[data-tip]") && matchMedia("(pointer:coarse)").matches) e.preventDefault(); });
  return { hide };
}
