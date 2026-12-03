"""Readers for sources that already number every verse: Visvarupa packs, BORI e-text, GRETIL."""
import json
import re
from pathlib import Path

from translit import to_pair


def _num(s: str) -> str:
    parts = [p for p in re.split(r'[._,]', s.rstrip('*')) if p]
    return '.'.join(str(int(p)) if p.isdigit() else p for p in parts)


def read_visvarupa(pack_dir: Path) -> list[dict]:
    """Visvarupa pack: corpus/<c>/<n>.jsonl {locus, dev, sa, en?} + english/*/*.jsonl {locus, en}."""
    rows = []
    natural = lambda f: [int(x) if x.isdigit() else x for x in re.split(r'(\d+)', str(f))]
    for f in sorted((pack_dir / 'corpus').glob('*/*.jsonl'), key=natural):
        rows += [json.loads(l) for l in f.read_text().splitlines() if l.strip()]
    english = {}
    for f in (pack_dir / 'english').glob('*/*.jsonl') if (pack_dir / 'english').exists() else []:
        for l in f.read_text().splitlines():
            if l.strip():
                r = json.loads(l)
                english.setdefault(r['locus'], r.get('en'))
    prefixes = {r['locus'].split(':')[0] for r in rows}
    out = []
    for r in rows:
        pre, ref = r['locus'].split(':', 1)
        if len(prefixes) > 1:
            ref = f'{pre}.{ref}'
        dev, iast = (r['dev'], r['sa']) if r.get('sa') else to_pair(r['dev'], 'dev')
        out.append({'ref': ref, 'dev': dev, 'iast': iast,
                    'en': r.get('en') or english.get(r['locus'])})
    return out


BORI_LINE = re.compile(r'^(\d{2})(\d{3})(\d{3})([a-zA-Z]?)\s+(.*)$')


def read_bori(files: list[Path]) -> list[dict]:
    """BORI CE Unicode: '06001001a text' half-lines; a line with no letter is the speaker."""
    verses, cur, speaker = {}, None, None
    for f in sorted(files):
        for line in f.read_text(errors='ignore').splitlines():
            m = BORI_LINE.match(line.strip())
            if not m:
                continue
            p, a, s, part, text = m.groups()
            ref = f'{int(p)}.{int(a)}.{int(s)}'
            if not part:
                speaker = text.strip()
                continue
            if ref not in verses:
                verses[ref] = {'ref': ref, 'lines': [], 'speaker': speaker}
                speaker = None
            verses[ref]['lines'].append(text.strip())
    out = []
    for v in verses.values():
        body = ' ।\n'.join(v['lines']) + ' ॥'
        dev, iast = to_pair(body, 'dev')
        out.append({'ref': v['ref'], 'dev': dev, 'iast': iast, 'speaker': v['speaker']})
    return out


GRETIL_END = re.compile(r'//\s*[a-z]+_([0-9.,_*]+)\s*//')


def read_gretil(path: Path) -> list[dict]:
    """GRETIL IAST: verse lines end with '// bhp_01.01.008 //'."""
    out, buf = [], []
    for line in path.read_text(errors='ignore').splitlines():
        line = line.strip()
        if not line or line.startswith(('#', '%', '<')):
            continue
        line = re.sub(r'\s*[$&%]\s*', ' / ', line)
        last = 0
        for m in GRETIL_END.finditer(line):
            buf.append(line[last:m.start()].strip(' /'))
            last = m.end()
            body = ' /\n'.join(b for b in buf if b) + ' //'
            dev, iast = to_pair(body, 'iast')
            dev = dev.replace('//', '॥').replace('/', '।')
            out.append({'ref': _num(m.group(1)), 'dev': dev, 'iast': iast})
            buf = []
        rest = line[last:].strip(' /')
        if rest:
            buf.append(rest)
    return out
