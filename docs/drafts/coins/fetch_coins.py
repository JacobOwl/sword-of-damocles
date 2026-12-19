#!/usr/bin/env python3
"""Download the coin photos listed in credits.json and build the contact sheet.

Research and pictures only: nothing here goes into the game.

    python3 docs/drafts/coins/fetch_coins.py            # download what is missing, then build the sheet
    python3 docs/drafts/coins/fetch_coins.py --offline  # only rebuild contact-sheet.jpg from files already here
    python3 docs/drafts/coins/fetch_coins.py --scout    # search Commons for the cities with no photo yet; writes scout.md

--scout downloads nothing and changes nothing else: it lists Commons files whose licence
is allowed, for a person to look at and add to credits.json by hand.

Needs Python 3 with Pillow (pip install pillow) and, for downloads, a network that
reaches commons.wikimedia.org and upload.wikimedia.org (and clevelandart.org for the
one Cleveland photo). Run it from the repo root or from this folder.

Safe to rerun:
- A file that is already here is never downloaded again, and its record is not touched.
- Before each Commons download the script reads the file's licence on Commons. It keeps
  only public domain, CC0, CC BY and CC BY-SA (any version); anything else, or a licence
  it can't read, is skipped and reported, and the record stays "downloaded": false.
- Images are saved at most 800 px on the long side, as JPEG quality 85.
- The contact sheet is drawn in the order of credits.json, so the same files give the
  same sheet.
"""

import html
import io
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from datetime import date
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
CREDITS = HERE / "credits.json"
SHEET = HERE / "contact-sheet.jpg"
MAX_SIDE = 800
UA = "SwordOfDamoclesCoinFetch/1.0 (private hobby project; one request at a time)"
API = "https://commons.wikimedia.org/w/api.php"

ALLOWED = re.compile(r"^(public domain|pd\b|pd-|cc0|cc[ -]by(?:[ -]sa)?[ -]?\d(\.\d)?)", re.I)
REFUSED = re.compile(r"\b(nc|nd)\b|non-?commercial|no ?deriv", re.I)


def get(url, tries=3):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    for n in range(tries):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except Exception as e:  # network trouble: wait and retry a couple of times
            if n == tries - 1:
                raise
            print(f"  retry after error: {e}")
            time.sleep(3 * (n + 1))


def strip_html(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()


def commons_info(title):
    q = {
        "action": "query", "format": "json", "prop": "imageinfo",
        "titles": "File:" + title, "iiprop": "url|extmetadata",
        "iiurlwidth": str(MAX_SIDE),
    }
    data = json.loads(get(API + "?" + urllib.parse.urlencode(q)))
    page = next(iter(data["query"]["pages"].values()))
    if "imageinfo" not in page:
        return None
    ii = page["imageinfo"][0]
    meta = ii.get("extmetadata", {})
    return {
        "thumb": ii.get("thumburl") or ii.get("url"),
        "licence": strip_html(meta.get("LicenseShortName", {}).get("value", "")),
        "artist": strip_html(meta.get("Artist", {}).get("value", "")),
    }


def licence_ok(lic):
    return bool(lic) and bool(ALLOWED.search(lic)) and not REFUSED.search(lic)


def save_image(raw, path):
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    im.thumbnail((MAX_SIDE, MAX_SIDE))
    im.save(path, "JPEG", quality=85)


def download(items):
    changed = False
    for it in items:
        path = HERE / it["file"]
        if path.exists():
            if not it.get("downloaded"):
                it["downloaded"] = True
                changed = True
            continue
        print(f"- {it['file']}")
        try:
            if it.get("commons_title"):
                info = commons_info(it["commons_title"])
                if not info:
                    print("  skipped: Commons has no such file (check the title)")
                    continue
                if not licence_ok(info["licence"]):
                    print(f"  skipped: licence on Commons is '{info['licence'] or 'unreadable'}'")
                    continue
                save_image(get(info["thumb"]), path)
                it["licence"] = info["licence"]
                if info["artist"]:
                    it["credit"] = f"{info['artist']}, {info['licence']}, via Wikimedia Commons"
                it["licence_checked"] = f"Read on Commons by fetch_coins.py on {date.today().isoformat()}"
            elif it.get("image_url"):
                # Museum open-access image; its licence was read on the museum page (see the record).
                save_image(get(it["image_url"]), path)
            else:
                print("  skipped: no Commons title or image address")
                continue
            it["downloaded"] = True
            changed = True
            print("  saved")
            time.sleep(1)  # be polite to the servers
        except Exception as e:
            print(f"  failed: {e}")
    return changed


def font(size):
    for name in ("DejaVuSans.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
                 "Arial.ttf", "C:/Windows/Fonts/arial.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default()


def wrap(draw, text, fnt, width):
    words, lines, line = text.split(), [], ""
    for w in words:
        test = (line + " " + w).strip()
        if draw.textlength(test, font=fnt) <= width:
            line = test
        else:
            if line:
                lines.append(line)
            line = w
    if line:
        lines.append(line)
    return lines


def contact_sheet(items):
    cols, tile, pad, cap = 4, 300, 16, 92
    rows = (len(items) + cols - 1) // cols
    W = cols * (tile + pad) + pad
    H = 70 + rows * (tile + cap + pad) + pad
    sheet = Image.new("RGB", (W, H), (244, 236, 216))  # parchment
    d = ImageDraw.Draw(sheet)
    d.text((pad, 18), "Coins of the island, about 410 to 380 BC: photos for later (not in the game)",
           fill=(60, 40, 25), font=font(22))
    small, tiny = font(14), font(12)
    for i, it in enumerate(items):
        x = pad + (i % cols) * (tile + pad)
        y = 70 + (i // cols) * (tile + cap + pad)
        path = HERE / it["file"]
        if path.exists():
            im = Image.open(path).convert("RGB")
            im.thumbnail((tile, tile))
            sheet.paste(im, (x + (tile - im.width) // 2, y + (tile - im.height) // 2))
        else:
            d.rectangle([x, y, x + tile, y + tile], outline=(160, 140, 110), width=2)
            msg = "Not downloaded yet: run fetch_coins.py where Wikimedia Commons can be reached"
            for j, ln in enumerate(wrap(d, msg, small, tile - 30)):
                d.text((x + 15, y + tile // 2 - 30 + j * 18), ln, fill=(120, 100, 80), font=small)
        label = f"{it['city']}: {it['coin'].split(':')[0]}"
        lines = [(ln, small) for ln in wrap(d, label, small, tile)[:2]]
        lines += [(ln, small) for ln in wrap(d, it["date_range"].split(";")[0], small, tile)[:1]]
        lines += [(ln, tiny) for ln in wrap(d, it["credit"], tiny, tile)[:2]]
        for j, (ln, fnt) in enumerate(lines):
            d.text((x, y + tile + 4 + j * 17), ln, fill=(40, 30, 20), font=fnt)
    sheet.save(SHEET, "JPEG", quality=85)
    print(f"contact sheet: {SHEET.name} ({len(items)} coins, {sum((HERE / i['file']).exists() for i in items)} photos)")


SCOUT = HERE / "scout.md"
# Cities with no usable photo inside 410-380 BC when the card was written (2026-12-19).
SCOUT_SEARCHES = {
    "Messana": ["Messana tetradrachm", "Messana hare coin", "Messene Sicily coin"],
    "Gela": ["Gela tetradrachm", "Gela man-headed bull coin", "Gela gold litra"],
    "Himera": ["Himera tetradrachm", "Himera coin nymph", "Thermai Himeraiai coin"],
    "Motya": ["Motya coin", "Motya tetradrachm crab", "Mozia moneta"],
    "Panormus": ["Panormos tetradrachm", "Ziz tetradrachm Siculo-Punic", "Panormus coin"],
    "Leontini": ["Leontinoi coin lion", "Leontini litra"],
    "Naxos": ["Naxos Sicily coin Dionysos", "Naxos litra grapes"],
    "Selinus": ["Selinous coin", "Selinus hemilitron"],
}


def scout():
    lines = ["# Commons search for coin photos (from fetch_coins.py --scout)", "",
             f"Run on {date.today().isoformat()}. Only files whose Commons licence is public domain, CC0, CC BY or CC BY-SA are listed. "
             "Check each picture and its date before adding it to credits.json; a search hit is not a checked attribution.", ""]
    for city, terms in SCOUT_SEARCHES.items():
        seen, rows = set(), []
        for term in terms:
            q = {"action": "query", "format": "json", "list": "search", "srnamespace": "6",
                 "srsearch": term, "srlimit": "20"}
            try:
                hits = json.loads(get(API + "?" + urllib.parse.urlencode(q)))["query"]["search"]
            except Exception as e:
                print(f"  search failed for '{term}': {e}")
                continue
            for h in hits:
                title = h["title"].removeprefix("File:")
                if title in seen:
                    continue
                seen.add(title)
                try:
                    info = commons_info(title)
                except Exception:
                    info = None
                time.sleep(0.5)
                if info and licence_ok(info["licence"]):
                    link = "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(title.replace(" ", "_"))
                    rows.append(f"- [{title}]({link}) · {info['licence']} · {info['artist'] or 'author not given'}")
        lines += [f"## {city}", ""] + (rows or ["- Nothing with an allowed licence."]) + [""]
        print(f"{city}: {len(rows)} files")
    SCOUT.write_text("\n".join(lines), encoding="utf-8")
    print(f"wrote {SCOUT.name}")


def main():
    if "--scout" in sys.argv:
        scout()
        return
    data = json.loads(CREDITS.read_text(encoding="utf-8"))
    items = data["items"]
    if "--offline" not in sys.argv and download(items):
        CREDITS.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    contact_sheet(items)


if __name__ == "__main__":
    main()
