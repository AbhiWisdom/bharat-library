"""Put the chapters of already-built packs in natural order (1, 2, 10 — not 1, 10, 2).

  python3 ingest/fix_order.py [pack-id ...]     # default: every pack whose format is 'visvarupa'
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / 'packs'
key = lambda k: [(0, int(x)) if x.isdigit() else (1, x) for x in re.split(r'[.]', k)]

ids = sys.argv[1:] or [p.name for p in ROOT.iterdir()
                       if (p / 'manifest.json').exists() and json.loads((p / 'manifest.json').read_text()).get('format') == 'visvarupa']
for pid in ids:
    f = ROOT / pid / 'manifest.json'
    m = json.loads(f.read_text())
    before = [c['key'] for c in m['chapters']]
    rank = {k: i for i, k in enumerate(m.get('prefixes') or {})}  # e.g. rv, yv, av for the Vedas
    m['chapters'].sort(key=lambda c: (rank.get(c['key'].split('.')[0], -1), key(c['key'])))
    if before != [c['key'] for c in m['chapters']]:
        f.write_text(json.dumps(m, ensure_ascii=False, indent=1))
        print(f'{pid}: reordered {len(before)} chapters, now {[c["key"] for c in m["chapters"]][:6]}')
