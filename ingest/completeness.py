"""Find gaps in a pack: chapters missing from a numbered run, and verse numbers missing inside chapters.

  python3 ingest/completeness.py [--format dcs] > completeness.tsv
Columns: id, title, group, verses, chapters, missing_chapters, missing_verses, chapters_with_verse_gaps
"""
import argparse
import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / 'packs'


def scan(pid: str) -> tuple[int, int, int, int]:
    by = defaultdict(list)
    for line in (ROOT / pid / 'verses.jsonl').read_text().splitlines():
        v = json.loads(line)
        c = v.get('chapter') or v['ref'].rsplit('.', 1)[0]
        n = v['ref'].rsplit('.', 1)[-1]
        if re.fullmatch(r'\d+-\d+', n):  # a verse numbered as a range covers every number in it
            a, b = map(int, n.split('-'))
            by[c].extend(range(a, b + 1))
        else:
            by[c].append(int(n) if n.isdigit() else None)
    vmiss = vch = 0
    for ns in by.values():
        nums = sorted({n for n in ns if n is not None})
        if nums:
            miss = len(set(range(1, nums[-1] + 1)) - set(nums))
            vmiss += miss
            vch += bool(miss)
    parents = defaultdict(list)
    for c in by:
        p, _, last = c.rpartition('.')
        if last.isdigit():
            parents[p].append(int(last))
    cmiss = sum(len(set(range(1, max(ns) + 1)) - set(ns)) for ns in parents.values())
    return len(by), cmiss, vmiss, vch


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--format', default='')
    a = ap.parse_args()
    for f in sorted(ROOT.glob('*/manifest.json')):
        m = json.loads(f.read_text())
        if a.format and m.get('format') != a.format:
            continue
        chapters, cmiss, vmiss, vch = scan(m['id'])
        print('\t'.join(map(str, [m['id'], m['title'], m.get('group', ''), m['verse_count'], chapters, cmiss, vmiss, vch])))


if __name__ == '__main__':
    main()
