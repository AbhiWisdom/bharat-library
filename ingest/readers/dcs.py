"""Digital Corpus of Sanskrit (Oliver Hellwig, CC BY 4.0): dcs/data/conllu/files/<Text>/*.conllu.

Each .conllu file is one chapter ('## chapter: MBh, 1, 1'). '# text = ...' is the IAST line,
'# sent_counter' the verse number and '# sent_subcounter' the line within it. '.conllu_parsed'
files are machine-parsed copies of the same chapters and are skipped.
"""
import re
from pathlib import Path

from translit import to_pair

CHAPTER = re.compile(r'^## chapter:\s*(.+)$')
TEXT = re.compile(r'^# text = (.*)$')
COUNTER = re.compile(r'^# sent_counter = (\S+)')


def chapter_key(name: str) -> str:
    """'MBh, 1, 1' -> '1.1'; 'Ca, Sū., 3' -> 'Sū.3'; a bare 'GherS, 1' -> '1'."""
    parts = [p.strip().strip('.').replace(' ', '-') for p in name.split(',')]
    parts = [p for p in parts[1:] if p] or [parts[0] or '1']
    return '.'.join(str(int(p)) if p.isdigit() else p for p in parts)


def read_dcs(text_dir: Path) -> tuple[list[dict], dict]:
    files = sorted(text_dir.glob('*.conllu'), key=lambda f: int(re.search(r'-(\d{4})-', f.name).group(1)))
    verses, used = [], set()
    for f in files:
        key, order, groups = None, [], {}
        cur_text = None
        for line in f.read_text(errors='ignore').splitlines():
            m = CHAPTER.match(line)
            if m:
                key = chapter_key(m.group(1))
                continue
            m = TEXT.match(line)
            if m:
                cur_text = m.group(1).strip()
                continue
            m = COUNTER.match(line)
            if m and cur_text is not None:
                n = m.group(1)
                if n not in groups:
                    groups[n] = []
                    order.append(n)
                groups[n].append(cur_text)
                cur_text = None
        if key is None:
            continue
        base = key
        k = 2
        while key in used:  # a chapter name DCS repeats (rare): keep both, second as '-2'
            key = f'{base}-{k}'
            k += 1
        used.add(key)
        for n in order:
            lines = groups[n]
            iast = ' |\n'.join(lines) + ' ||'
            dev, _ = to_pair(' ।\n'.join(lines) + ' ॥', 'iast')
            verses.append({'ref': f'{key}.{n}', 'chapter': key, 'dev': dev, 'iast': iast})
    return verses, {}
