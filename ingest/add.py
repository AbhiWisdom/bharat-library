"""Feed any granth in, get a pack out.

  python3 ingest/add.py <file-or-folder> --id gita --title "Bhagavad Gita" [--title-dev भगवद्गीता]
         [--format auto|visvarupa|bori|gretil|kumbhakonam|marked] [--licence "Public domain"] [--url ...]
         [--group Itihasa] [--source-title ...] [--levels Parva,Adhyaya,Shloka]

Format is auto-detected when not given. Writes packs/<id>/manifest.json + verses.jsonl.
"""
import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pack import write_pack  # noqa: E402
from readers.marked import read_file, read_folder  # noqa: E402
from readers.kumbhakonam import read_kumbhakonam  # noqa: E402
from readers.structured import BORI_LINE, GRETIL_END, read_bori, read_gretil, read_visvarupa  # noqa: E402


def detect_format(src: Path) -> str:
    if src.is_dir() and (src / 'corpus').is_dir():
        return 'visvarupa'
    files = sorted(src.glob('*')) if src.is_dir() else [src]
    head = '\n'.join(f.read_text(errors='ignore')[:20000] for f in files[:3] if f.is_file())
    if sum(1 for l in head.splitlines() if BORI_LINE.match(l.strip())) > 20:
        return 'bori'
    if len(GRETIL_END.findall(head)) > 5:
        return 'gretil'
    return 'marked'


def load(src: Path, fmt: str) -> tuple[list[dict], dict]:
    if fmt == 'visvarupa':
        return read_visvarupa(src), {}
    if fmt == 'bori':
        return read_bori(list(src.glob('*.txt')) if src.is_dir() else [src]), {}
    if fmt == 'gretil':
        return read_gretil(src), {}
    if fmt == 'kumbhakonam':
        return read_kumbhakonam(sorted(src.glob('*.html')) if src.is_dir() else [src])
    return read_folder(src) if src.is_dir() else (read_file(src), {})


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('src', type=Path)
    ap.add_argument('--id', required=True)
    ap.add_argument('--title', required=True)
    ap.add_argument('--title-dev', default='')
    ap.add_argument('--format', default='auto')
    ap.add_argument('--group', default='')
    ap.add_argument('--licence', default='')
    ap.add_argument('--url', default='')
    ap.add_argument('--source-title', default='')
    ap.add_argument('--lang', default='', help='original language: sa (default), pi, pra, hi, awa, bra, pa, ta')
    ap.add_argument('--script', default='', help='script of the original: deva (default), guru, taml')
    ap.add_argument('--levels', default='', help='comma list, e.g. Parva,Adhyaya,Shloka')
    a = ap.parse_args()
    fmt = detect_format(a.src) if a.format == 'auto' else a.format
    verses, names = load(a.src, fmt)
    meta = {'id': a.id, 'title': a.title, 'title_dev': a.title_dev, 'group': a.group, 'format': fmt, 'levels': [x.strip() for x in a.levels.split(',') if x.strip()],
            'source': {'title': a.source_title, 'url': a.url, 'licence': a.licence}}
    meta.update({k: v for k, v in (('lang', a.lang), ('script', a.script)) if v})
    out = write_pack(meta, verses, names)
    print(f'{a.id}: {fmt} -> {len(verses)} verses -> {out}')


if __name__ == '__main__':
    main()
