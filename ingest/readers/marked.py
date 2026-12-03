"""Generic reader: any text whose verses end with a number between double dandas.

Works for Devanagari (॥ १२ ॥), ITRANS (|| 12 || or .. 12 ..) and IAST, in .txt/.md/.itx/.html.
A single file -> chapters split where the verse number restarts.
A folder -> one chapter per file (key from the numbers in its file name, else its position).
"""
import html
import re
from pathlib import Path

from translit import detect, to_pair

END = re.compile(r'(?:\|\||॥|\.\.|##)\s*([0-9०-९]+(?:[.\-][0-9०-९]+)*)\s*(?:\|\||॥|\.\.|##)')
DEVA = re.compile(r'[\u0900-\u097F]')
EN_WORDS = set('the and of to in is was with his her he she it on at for by from this that are as be an or their into who which when they has have had him one all upon'.split())
DEV_DIGITS = str.maketrans('०१२३४५६७८९', '0123456789')
SKIP = re.compile(r'^([०-९0-9]+$|%|#|\\|Source:|Encoding:|\.\. ?[^0-9|]*\.\.$|\|\| ?[^0-9|]*\|\|$)')


def plain_text(path: Path) -> str:
    t = path.read_text(errors='ignore')
    if path.suffix in ('.html', '.htm'):
        t = re.sub(r'(?s)<(script|style).*?</\1>', '', t)
        t = re.sub(r'(?i)<br\s*/?>|</p>|</div>', '\n', t)
        t = html.unescape(re.sub(r'<[^>]+>', '', t))
    t = t.replace('\\.', '.')  # LaTeX-escaped dot in .itx numbers: '|| 1\\.01||'
    t = re.sub(r'##\s*([0-9.]+)\s*##', r'|| \1 ||', t)  # numbered ##1.2## markers -> || 1.2 ||
    t = t.replace('##', '\n')  # a bare '##' only toggles script in .itx files
    lines = [l.strip() for l in t.splitlines()]
    return '\n'.join(l for l in lines if l and not SKIP.match(l) and not is_english(l))


def is_english(line: str) -> bool:
    words = re.findall(r'[A-Za-z]+', line)
    if len(words) < 3 or DEVA.search(line):
        return False
    return sum(w.lower() in EN_WORDS for w in words) / len(words) > 0.2


def split_verses(text: str) -> list[tuple[str, str]]:
    out, last = [], 0
    for m in END.finditer(text):
        body = text[last:m.start()].strip()
        last = m.end()
        num = m.group(1).translate(DEV_DIGITS).strip('.')
        span = re.fullmatch(r'(\d+)-(\d+)', num)
        if span and int(span.group(2)) - int(span.group(1)) in range(1, 6):
            out.append((num, body))  # one verse numbered as two or more ('॥ १२-१३ ॥')
            continue
        num = num.replace('-', '.')
        if body and num.replace('.', '').isdigit():
            out.append((num, body))
    return out


def _verse(ref: str, body: str, script: str) -> dict:
    body = re.sub(r'\s*\n\s*', '\n', body).strip(' |।.\n')
    dev, iast = to_pair(body, script)
    return {'ref': ref, 'dev': dev + ' ॥', 'iast': iast + ' ||'}


COLOPHON = re.compile(r'^(iti |इति )', re.I)


def single_verse(text: str) -> list[tuple[str, str]]:
    """A work with no verse numbers at all (an ekashloki, a short prayer): the body up to the colophon."""
    lines = []
    for line in text.splitlines():
        if COLOPHON.match(line.strip()) or line.strip().startswith(('{', '\\')):
            break
        lines.append(line)
    body = '\n'.join(lines).strip()
    return [('1', body)] if 0 < len(body) < 1500 and re.search(r'(\.\.|\|\||॥)\s*$', body) else []


def read_file(path: Path, chapter: str | None = None) -> list[dict]:
    text = plain_text(path)
    script = detect(text)
    found = split_verses(text) or single_verse(text)
    full = sum('.' in n for n, _ in found) > len(found) * 0.8  # markers carry the whole ref
    first = lambda raw: int(raw.split('.')[-1].split('-')[0])
    out, chap, prev = [], 1, 0
    for raw, body in found:
        if full and chapter is None:
            out.append(_verse('.'.join(str(int(x)) for x in raw.split('.')), body, script))
            continue
        n = first(raw)
        if n <= prev:
            chap += 1
        prev = int(raw.split('-')[-1]) if '-' in raw else n
        out.append((chap, raw.split('.')[-1] if '-' in raw else n, body))
    if out and isinstance(out[0], dict):
        return out
    multi = len({c for c, _, _ in out}) > 1
    def ref(c, n):
        if chapter is None:
            return f'{c}.{n}'
        return f'{chapter}.{c}.{n}' if multi else f'{chapter}.{n}'
    return [_verse(ref(c, n), b, script) for c, n, b in out]


def chapter_key(path: Path, index: int) -> str:
    nums = re.findall(r'\d+', path.stem)
    return '.'.join(str(int(x)) for x in nums) if nums else str(index)


def read_folder(folder: Path, exts=('.txt', '.md', '.itx', '.html', '.htm')) -> tuple[list[dict], dict]:
    files = sorted((f for f in folder.iterdir() if f.suffix in exts and f.stem.upper() not in ('INDEX', 'README')),
                   key=lambda f: [int(x) if x.isdigit() else x for x in re.split(r'(\d+)', f.name)])
    keys = [chapter_key(f, i) for i, f in enumerate(files, 1)]
    by_name = all(re.search(r'\d', f.stem) for f in files) and len(set(keys)) == len(keys)
    verses, names = [], {}
    for i, f in enumerate(files, 1):
        key = keys[i - 1] if by_name else str(i)
        vs = read_file(f, chapter=key)
        for v in vs:
            v['chapter'] = key
        if vs:
            names[key] = f.stem
        verses += vs
    return verses, names
