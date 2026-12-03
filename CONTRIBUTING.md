# Contributing

## Add a text

1. The text must be **whole** — every chapter and verse — and **openly licensed** (public domain, CC0, CC BY, CC BY-SA).
   Clean digital text only: no OCR of scanned PDFs.
2. Make a pack with `ingest/add.py` (or write `manifest.json` + `verses.jsonl` yourself — see README).
   Set `complete: true` only after checking nothing is missing, and fill `source.licence`.
3. Give it a `group` that a shelf in `web/content/shelves.json` lists (or add the shelf there).
4. Run `python3 tools/check_packs.py` and open a pull request saying where the text comes from.

## Fix a verse

Edit the line in `packs/<id>/verses.jsonl` and say in the pull request what the correct reading is and its source.

## Rules

- The original text is the source of truth. Translations are welcome but never replace the original.
- No partial texts, no OCR, no copyrighted translations.
- Keep files small and focused (see the existing code for the style).
