# Coin photos, about 410 to 380 BC (draft, not in the game)

Real coin photographs for later, gathered for `docs/research/coins-405-380.md`. Coin art is out of this phase, so nothing here is used by the game.

- `credits.json`: every photo, with its coin, city, date range, licence, credit, link and whether the file is here yet.
- `contact-sheet.html`: open in a browser to see all the coins now; each picture loads from its source page.
- `contact-sheet.jpg`: the printable sheet. It shows only the photos in this folder.
- `fetch_coins.py`: downloads the missing photos (at most 800 px) after reading each file's licence on Commons, then rebuilds `contact-sheet.jpg`. Safe to rerun. Needs Python 3 with Pillow and a network that reaches Wikimedia Commons:

  ```
  python3 docs/drafts/coins/fetch_coins.py
  ```

- `sources.md`: what each web page said, as read on 2026-12-19.

Allowed licences: public domain, CC0, CC BY, CC BY-SA. The art library itself (`assets/library/README.md`) leaves out CC BY-SA; that difference is a decision for later.
