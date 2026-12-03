"""Check every pack before it is merged: whole, licensed, well-formed.

  python3 tools/check_packs.py [packs_dir]
"""
import json
import sys
from pathlib import Path

OPEN = ('public domain', 'cc0', 'cc by', 'unlicense', 'mit')


def check(d: Path) -> list[str]:
    errs = []
    try:
        m = json.loads((d / 'manifest.json').read_text())
    except Exception as e:  # noqa: BLE001
        return [f'manifest.json unreadable: {e}']
    for k in ('id', 'title'):
        if not m.get(k):
            errs.append(f'manifest missing {k}')
    if m.get('id') != d.name:
        errs.append(f'id {m.get("id")!r} must equal the folder name')
    lic = (m.get('source') or {}).get('licence', '')
    if not any(o in lic.lower() for o in OPEN):
        errs.append(f'licence not open or missing: {lic!r}')
    if m.get('complete') is not True:
        errs.append('complete must be true — only whole texts are published')
    refs, n = set(), 0
    for i, line in enumerate((d / 'verses.jsonl').read_text().splitlines(), 1):
        if not line.strip():
            continue
        n += 1
        try:
            v = json.loads(line)
        except json.JSONDecodeError:
            errs.append(f'verses.jsonl line {i}: not JSON')
            continue
        if not v.get('ref') or not v.get('dev'):
            errs.append(f'verses.jsonl line {i}: needs ref and dev')
        elif v['ref'] in refs:
            errs.append(f'verses.jsonl line {i}: duplicate ref {v["ref"]}')
        refs.add(v.get('ref'))
    if n != m.get('verse_count'):
        errs.append(f'verse_count {m.get("verse_count")} but {n} verses')
    if sum(c.get('count', 0) for c in m.get('chapters', [])) != n:
        errs.append('chapter counts do not add up to the verses')
    return errs


def main() -> None:
    root = Path(sys.argv[1] if len(sys.argv) > 1 else 'packs')
    bad = 0
    packs = sorted(p for p in root.iterdir() if p.is_dir())
    for d in packs:
        for e in check(d):
            print(f'{d.name}: {e}')
            bad += 1
    print(f'{len(packs)} packs, {bad} problems')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
