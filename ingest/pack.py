"""Write a pack: packs/<id>/manifest.json + verses.jsonl (one verse per line).

Verse record: {"ref": "2.47", "chapter"?: "2", "dev": "...", "iast": "...", "en"?: "...", "speaker"?: "..."}
The chapter of a verse is its ref without the last part ("2.47" -> "2").
`dev` holds the original in its own script; manifest `lang` (sa default, pi, pra, hi, awa, bra, pa, ta) and
`script` (deva default, guru, taml) say which. Where a text sits on the site: web/content/shelves.json.
"""
import json
from collections import OrderedDict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / 'packs'
PUBLIC_LICENCES = ('public domain', 'unlicense', 'cc by', 'cc-by', 'cc0', 'mit')


def chapter_of(ref: str) -> str:
    return ref.rsplit('.', 1)[0] if '.' in ref else '1'


def is_public(licence: str) -> bool:
    low = (licence or '').lower()
    if 'local use' in low or 'personal' in low or 'reference only' in low:
        return False
    return any(p in low for p in PUBLIC_LICENCES)


def write_pack(meta: dict, verses: list[dict], chapter_names: dict | None = None) -> Path:
    """meta needs: id, title; optional title_dev, group, lang, script, levels, source{title,url,licence}."""
    out = ROOT / meta['id']
    out.mkdir(parents=True, exist_ok=True)
    seen, clean = set(), []
    for v in verses:
        if not v.get('dev') or v['ref'] in seen:
            continue
        seen.add(v['ref'])
        v = dict(v)
        if '\n' not in v['dev'] and v['dev'].count(' । ') == 1:  # one-line verse -> two padas
            v['dev'] = v['dev'].replace(' । ', ' ।\n')
            v['iast'] = v.get('iast', '').replace(' | ', ' |\n', 1)
        clean.append({k: v[k] for k in ('ref', 'chapter', 'dev', 'iast', 'en', 'speaker') if v.get(k)})
    chapters = OrderedDict()
    for v in clean:
        c = v.get('chapter') or chapter_of(v['ref'])
        chapters.setdefault(c, 0)
        chapters[c] += 1
    names = chapter_names or {}
    meta = dict(meta)
    licence = meta.get('source', {}).get('licence', '')
    meta['public'] = meta.get('public', is_public(licence))
    meta['verse_count'] = len(clean)
    meta['has_english'] = sum(1 for v in clean if v.get('en'))
    meta['chapters'] = [{'key': k, 'count': n, **({'name': names[k]} if k in names else {})}
                        for k, n in chapters.items()]
    (out / 'manifest.json').write_text(json.dumps(meta, ensure_ascii=False, indent=1))
    with open(out / 'verses.jsonl', 'w') as f:
        for v in clean:
            f.write(json.dumps(v, ensure_ascii=False) + '\n')
    return out
