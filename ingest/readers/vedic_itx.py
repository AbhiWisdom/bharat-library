"""Vedic texts from public e-text doc_veda (.itx, accented ITRANS).

Taittiriya Samhita / Brahmana / Aranyaka: an anuvaka ends with '|| k| p| a||' (sometimes only '|| a||').
Samaveda Kauthuma: lines 'arcika prapathaka ardha dasati+verse##pada##  text', a mantra ends '|| N' (N runs 1..1875).
Accents (\\` \\' \\" and {\\m+}) are dropped for the Devanagari/IAST shown on the site.
"""
import re
from pathlib import Path

from translit import to_pair

FULL = re.compile(r'\|\|\s*(\d+)\|\s*(\d+)\|\s*(\d+)(?:\|\s*(\d+))?\s*\|\|')  # k|p|a or k|p|a|kandika
SHORT = re.compile(r'\|\|\s*(\d+)\s*\|\|')


def body_of(path: Path) -> str:
    t = path.read_text(errors='ignore')
    t = t.split('\\begin{document}', 1)[-1].split('\\end{document}', 1)[0]
    return '\n'.join(l for l in t.splitlines() if not l.lstrip().startswith(('%', '\\')))


def unaccent(s: str) -> str:
    s = re.sub(r'\{\\m\+\}', 'M', s)
    s = s.replace('\\"', '').replace("\\'", '').replace('\\`', '').replace('##', ' ')
    s = re.sub(r'(?m)^\s*\d+\s+', '', s)          # kandika numbers at line starts
    return re.sub(r'[ \t]+', ' ', s).strip()


def taittiriya(path: Path) -> list[dict]:
    """One unit per marker: '|| k| p| a||' (Samhita: anuvaka) or '|| k| p| a| n||' (Brahmana: kandika).
    A short '|| a||' ends an anuvaka only where the next full marker is anuvaka a+1 of the same prapathaka
    (one anuvaka whose full marker is missing); other short numbers are kandika counts inside the text."""
    t = body_of(path)
    fulls = [(m.start(), m.end(), tuple(g for g in m.groups() if g)) for m in FULL.finditer(t)]
    marks = list(fulls)
    for m in SHORT.finditer(t):
        nxt = next((f for f in fulls if f[0] > m.start()), None)
        prv = next((f for f in reversed(fulls) if f[1] <= m.start()), None)
        n = int(m.group(1))
        if nxt and prv and len(nxt[2]) == 3 and nxt[2][:2] == prv[2][:2] and int(prv[2][2]) + 1 == n \
                and int(nxt[2][2]) == n + 1:
            marks.append((m.start(), m.end(), (*prv[2][:2], str(n))))
    out, last = [], 0
    for start, end, ids in sorted(marks):
        text = unaccent(t[last:start])
        last = end
        if not text:
            continue
        ref = '.'.join(str(int(x)) for x in ids)
        dev, iast = to_pair(text, 'itrans')
        if out and out[-1]['ref'] == ref:  # the same anuvaka marked at every kandika: one unit, all its text
            out[-1]['dev'] += '\n' + dev
            out[-1]['iast'] += '\n' + iast
        else:
            out.append({'ref': ref, 'dev': dev, 'iast': iast})
    return out


SV = re.compile(r'^\s*(?:[a-z]{1,3}\s+)?(\d) (\d) (\d) (\d{2}) ?(\d{2})\s*(.*?)\s*$')  # '01 01' spacing; stray 'rm' typo


def samaveda(path: Path) -> list[dict]:
    """Mantras are counted in order (the source's running numbers have typos: '1181' for 1179, '121chlsdir')."""
    out, buf = [], []
    for line in body_of(path).splitlines():
        m = SV.match(line)
        if not m:
            continue
        arc, pra, ardha, das, _vs, rest = m.groups()
        rest = unaccent(re.sub(r'^##[a-f]##', '', rest))
        end = re.search(r'\|\|\s*\d+\S*\s*$', rest)
        buf.append(re.sub(r'\s*\|\|?\s*\d*\S*\s*$', '', rest).strip(' |'))
        if end:
            n = len(out) + 1
            text = ' |\n'.join(b for b in buf if b) + ' ||'
            dev, iast = to_pair(text, 'itrans')
            out.append({'ref': f'{arc}.{pra}.{ardha}.{int(das)}.{n}', 'dev': dev, 'iast': iast, 'n': n})
            buf = []
    return out
