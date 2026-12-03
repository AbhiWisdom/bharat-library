<div align="center">

<img src=".github/social-preview.png" alt="Bharat Library" width="720">

# 📚 Bharat Library

### सर्वं ज्ञानं सर्वेभ्यः
*All knowledge, for everyone.*

**An open library of India — every great text, whole, free, and in its own voice.**

[**study.abhibots.com**](https://study.abhibots.com) · [Contribute](CONTRIBUTING.md) · [Licence](#licence)

`268 whole texts` · `4,37,889 verses` · `9 traditions` · `Sanskrit · Pali · more scripts coming`

</div>

---

## Why

India's great texts are public domain, yet hard to read well online: scattered files, broken scans, half-finished
uploads. Bharat Library puts each one in a single clean reader, **in its original script**, with transliteration,
meaning where a free translation exists, and a voice that reads it aloud.

One rule keeps it trustworthy: **only whole texts.** A work goes on a shelf when every chapter and every verse is
there, never in part.

## What we are building

A library for all of India, in one place, free for everyone:

- **Granth** — the great texts of every tradition, whole and in the original — *open now*
- **Exams** — every NCERT chapter for NEET and other exams, with practice questions and mock tests
- **Study** — class 1–12 books chapter by chapter, with open textbooks for science and maths
- **World** — a 3D library you can walk through, where every book on a shelf opens to read or play

What we believe:

1. **Whole or not at all.** No half texts, no OCR guesswork.
2. **The original first.** Translations help; the source text is the truth.
3. **Free to read, free to hear, free to build on.**
4. **No friction.** No sign-up to read; sign-in only to save your own things.

## What you get

| | |
|---|---|
| 📖 **Reader** | Devanagari (Gurmukhi and Tamil ready), IAST transliteration, English where free |
| 🔊 **Listen** | Every verse can be heard, with a soft background sound suited to the text |
| ▶️ **Play mode** | A chapter plays like a calm film, verse after verse |
| 🔎 **Search** | Find a text by its English, IAST or original-script name |
| ⭐ **Your library** | Save texts and chapters and continue where you stopped (optional Google sign-in syncs devices) |
| 📚 **My Books** | Add your own EPUB or audiobook — private to you, with read-aloud and resume |
| 📱 **Installable** | Works as an app on phone, tablet and laptop |

## The shelves

| Tradition | On the shelves now | Being prepared |
|---|---|---|
| **Veda & Sanatana** | Rigveda, Samaveda, Atharvaveda (Paippalada), Taittiriya Samhita, Valmiki Ramayana, Mahabharata, Puranas | Shukla Yajurveda, Brahmanas |
| **Darshana & Vedanta** | Shankaracharya's works, Gitas, Yoga Sutras, Samkhya Karika, Nyaya Sutra | Brahma Sutra Bhashya |
| **Bhakti, Shaiva & Tantra** | Stotras and hymns, Gita Govinda, Shaiva and Tantra texts | Shiva Sutras |
| **Bauddha** | Pali Canon: Digha, Majjhima, Samyutta, Anguttara Nikaya, Dhammapada, Sutta Nipata… | Vinaya, Jataka |
| **Shastra & Kavya** | Arthashastra, Kalidasa, Bhartrhari, Ayurveda and Rasashastra | Natyashastra, Charaka |
| **Sant & Bhakti poetry** | — | Ramcharitmanas, Kabir, Sursagar, Mira |
| **Sikh** | — | Sri Guru Granth Sahib |
| **Jaina** | — | Tattvartha Sutra, Agamas |
| **Tamil** | — | Thirukkural, Sangam poetry |

The empty shelves are where help is needed most.

## How it works

```
source text  ──▶  ingest/  ──▶  packs/<id>/  ──▶  web/  ──▶  static site
 (.txt .itx       readers +       manifest.json      Next.js
  .xml .conllu)   transliteration verses.jsonl       export
```

Every text is a **pack** — two plain files anyone can read and fix:

```jsonc
// packs/bhagavad-gita/manifest.json
{ "id": "bhagavad-gita", "title": "Bhagavad Gita", "title_dev": "भगवद्गीता", "group": "Itihasa",
  "lang": "sa", "script": "deva", "complete": true,
  "source": { "title": "…", "licence": "Public domain" } }

// packs/bhagavad-gita/verses.jsonl — one verse per line
{ "ref": "2.47", "dev": "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।…", "iast": "karmaṇy evādhikāras te mā phaleṣu kadācana |…", "en": "…" }
```

- `dev` — the original, in its own script (`script`: `deva` · `guru` Gurmukhi · `taml` Tamil)
- `lang` — `sa` Sanskrit · `pi` Pali · `pra` Prakrit · `hi` · `awa` · `bra` · `pa` · `ta`
- Where a pack sits on the site comes from [`web/content/shelves.json`](web/content/shelves.json)

## Roadmap

**Done**
- [x] 268 whole texts · 4,37,889 verses · 9 traditions, each on its shelf
- [x] Reader, Play mode, background sound, every verse can be heard
- [x] Installable app, search, save & continue reading, optional sign-in, feedback
- [x] My Books — read your own EPUBs and listen to your own audiobooks, privately

**Next — fill the shelves**
- [ ] Sri Guru Granth Sahib (Gurmukhi) · Ramcharitmanas · Thirukkural (Tamil)
- [ ] Shukla Yajurveda, Shaunaka Atharvaveda — all four Vedas whole
- [ ] Puranas, Brahmanas, Jaina Agamas, Sangam poetry, Kabir, Sursagar
- [ ] More free English translations alongside the originals

**Study tools**
- [ ] Highlights and margin notes on verses
- [ ] A notebook, with Apple Pencil ink

**Exams wing**
- [ ] NEET first: every NCERT chapter, notes, audio summaries, 30 practice questions each
- [ ] Chapter tests → full mock tests with a weak-topic report
- [ ] Shared topic banks so many exams (SSC, Banking, Railway, CUET, JEE) reuse them

**Study & World**
- [ ] Class 1–12 chapters, open textbooks for science and maths
- [ ] The 3D walk-through library

## Run it locally

```bash
git clone https://github.com/abhibotsx/bharat-library && cd bharat-library

# check every pack
python3 tools/check_packs.py

# the site
cd web && npm install && npm run dev            # → http://localhost:3000
```

Add a text:

```bash
python3 -m venv .venv && .venv/bin/pip install indic_transliteration requests
.venv/bin/python ingest/add.py my-text.txt --id my-text --title "My Text" \
  --group Upanishad --licence "Public domain" --format marked
```

## Repository

| Folder | What |
|---|---|
| [`packs/`](packs) | The texts — one folder per work |
| [`ingest/`](ingest) | Importers: `add.py`, readers for marked text, ITRANS, TEI/XML, CoNLL-U, SuttaCentral; transliteration |
| [`web/`](web) | The site — Next.js static export: library, reader, player |
| [`tools/check_packs.py`](tools/check_packs.py) | The check every pull request must pass |

## Contribute

The most useful help:

1. **A whole text for an empty shelf** — Guru Granth Sahib, Ramcharitmanas, Thirukkural, Jaina Agamas…
2. **Corrections** — a wrong reading in a verse, with its source
3. **Translations** that are free to share

Read [CONTRIBUTING.md](CONTRIBUTING.md) first. Clean digital text only, no OCR of scanned PDFs. No partial texts.

## Sources & thanks

The texts come from the scholars and projects who typed and freed them: the **Digital Corpus of Sanskrit**
(Oliver Hellwig), **SuttaCentral** (Mahāsaṅgīti Pali, translations by Bhikkhu Sujato), **GRETIL**, **Wikisource**,
and public-domain e-texts of traditional works. Each pack names its own source and licence.

## Licence

- **Code** — [AGPL-3.0](LICENSE): use it, change it, run your own library — and keep your changes open.
- **Texts** — each keeps the licence in its `manifest.json`: public domain, CC0, CC BY 4.0, CC BY-SA 4.0, Unlicense.

<div align="center">

Made with care in India · [study.abhibots.com](https://study.abhibots.com)

</div>
