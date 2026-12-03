"""SuttaCentral (bilara-data, CC0): Pali root (Mahāsaṅgīti) + Bhikkhu Sujato's English, one pack per collection.

  python3 ingest/sc_ingest.py sources/bilara-data

Segments 'mn1:3.2' are grouped by paragraph ('mn1:3') into one unit; headings (':0.x') name the sutta.
Pali is Roman script; Devanagari is transliterated (ṁ is written ṃ first). Every collection here is
whole in both the root and the translation, so packs are marked complete.
"""
import json
import re
import sys
from collections import OrderedDict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pack import write_pack  # noqa: E402
from translit import to_pair  # noqa: E402

COLLECTIONS = [  # (path under sutta/, id, title, title_dev)
    ('dn', 'digha-nikaya', 'Dīgha Nikāya — Long Discourses', 'दीघनिकाय'),
    ('mn', 'majjhima-nikaya', 'Majjhima Nikāya — Middle Discourses', 'मज्झिमनिकाय'),
    ('sn', 'samyutta-nikaya', 'Saṁyutta Nikāya — Linked Discourses', 'संयुत्तनिकाय'),
    ('an', 'anguttara-nikaya', 'Aṅguttara Nikāya — Numbered Discourses', 'अङ्गुत्तरनिकाय'),
    ('kn/dhp', 'dhammapada', 'Dhammapada', 'धम्मपद'),  # verse collection: one unit per gāthā (VERSE_MODE)
    ('kn/snp', 'sutta-nipata', 'Sutta Nipāta', 'सुत्तनिपात'),
    ('kn/ud', 'udana', 'Udāna', 'उदान'),
    ('kn/iti', 'itivuttaka', 'Itivuttaka', 'इतिवुत्तक'),
    ('kn/kp', 'khuddakapatha', 'Khuddakapāṭha', 'खुद्दकपाठ'),
    ('kn/thag', 'theragatha', 'Theragāthā', 'थेरगाथा'),
    ('kn/thig', 'therigatha', 'Therīgāthā', 'थेरीगाथा'),
]
VERSE_MODE = {'kn/dhp'}  # whole gāthā = one unit, file (vagga) = one chapter
SEG = re.compile(r'^([a-z-]+[\d.-]+):(\d+)(?:\.(\d+))*')
natural = lambda p: [int(x) if x.isdigit() else x for x in re.split(r'(\d+)', p.name)]


def units(root: dict, trans: dict, verse_mode: bool = False, file_key: str = '') -> tuple[list[dict], str]:
    """Units of one file: paragraphs (or whole gāthās in verse_mode) -> (verses, chapter title)."""
    groups, title, heads = OrderedDict(), '', []
    for seg, pali in root.items():
        m = SEG.match(seg)
        if not m:
            continue
        uid, para = m.group(1), m.group(2)
        if para == '0':  # headings: collection / vagga / sutta name
            heads.append((trans.get(seg) or pali).strip())
            title = heads[2] if verse_mode and len(heads) > 2 else heads[-1]
            continue
        g = groups.setdefault(uid if verse_mode else f'{uid}.{para}', {'pa': [], 'en': []})
        g['pa'].append(pali.strip())
        if trans.get(seg, '').strip():
            g['en'].append(trans[seg].strip())
    out = []
    for key, g in groups.items():
        iast = '\n'.join(g['pa']).replace('ṁ', 'ṃ').replace('Ṁ', 'Ṃ')
        dev, _ = to_pair(iast, 'iast')
        out.append({'ref': key, 'chapter': file_key if verse_mode else key.split('.')[0], 'dev': dev,
                    'iast': '\n'.join(g['pa']),
                    'en': ' '.join(g['en'])})
    return out, title


def main() -> None:
    base = Path(sys.argv[1])
    for sub, pid, title, title_dev in COLLECTIONS:
        verses, names = [], {}
        for f in sorted((base / 'root/pli/ms/sutta' / sub).rglob('*_root-pli-ms.json'), key=natural):
            rel = f.relative_to(base / 'root/pli/ms/sutta')
            tf = base / 'translation/en/sujato/sutta' / rel.parent / f.name.replace('_root-pli-ms', '_translation-en-sujato')
            root = json.loads(f.read_text())
            trans = json.loads(tf.read_text()) if tf.exists() else {}
            vs, t = units(root, trans, sub in VERSE_MODE, f.name.split('_')[0])
            for v in vs:
                names.setdefault(v['chapter'], t or v['chapter'])
            verses += vs
        meta = {'id': pid, 'title': title, 'title_dev': title_dev, 'group': 'Pali Canon', 'lang': 'pi', 'format': 'suttacentral',
                'complete': True, 'source': {'title': 'SuttaCentral — Mahāsaṅgīti Pali; English by Bhikkhu Sujato',
                                             'url': 'https://suttacentral.net', 'licence': 'CC0 1.0 (public domain)'}}
        write_pack(meta, verses, names)
        print(f'{pid}: {len(names)} suttas, {len(verses)} units, english {sum(1 for v in verses if v.get("en"))}')


if __name__ == '__main__':
    main()
