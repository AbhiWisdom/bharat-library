"""Mahabharata, Kumbhakonam edition (Southern recension, 1906-14), public e-text utf-8 HTML.

Verse lines end with 'P-A-V (global no.)'; a trailing 'x' (e.g. '17-1-2x') marks a speaker line
('वैशम्पायन उवाच।'). Each chapter opens with a 'Chapter Topics' summary that is not part of the text:
only lines after 'Chapter Text' are read. The opening invocation ('नारायणं नमस्कृत्य') is numbered 1
again in the source; it is kept as verse 0 of its chapter.
"""
import re
from pathlib import Path

from readers.marked import plain_text
from translit import to_pair

# 'P-A-V' ends a verse; 'x' = speaker line; 'a'/'c' = first half-line (some chapters number halves)
END = re.compile(r'^(.*?)\s*(\d+)-(\d+)-(\d+)([a-fx]?)\s*(?:\(\d+\))?\s*$')
HEAD = re.compile(r'^(\d+)\.(\d+)\. अध्यायः')  # '7.12. अध्यायः 012' — trusted over verse markers


def read_kumbhakonam(files: list[Path]) -> tuple[list[dict], dict]:
    verses, seen = [], set()
    for f in sorted(files):
        reading, buf, speaker, head = False, [], None, None
        for line in plain_text(f).splitlines():
            h = HEAD.match(line)
            if h:
                head = (int(h.group(1)), int(h.group(2)))
                continue
            if 'Chapter Topics' in line:
                reading, buf = False, []
                continue
            if 'Chapter Text' in line:
                reading, buf = True, []
                continue
            m = END.match(line)
            if not reading and m:  # some chapters (e.g. 1.4) have no 'Chapter Text' line
                reading, buf = True, []
            if not reading:
                continue
            if not m:
                buf.append(line.strip())
                continue
            text, p, a, v, mark = m.groups()
            buf.append(text.strip())
            if mark in ('a', 'c', 'e'):
                continue
            is_speaker = mark == 'x'
            body = [b for b in buf if b and not b.endswith('नमः।')]
            buf = []
            if not body:
                continue
            if is_speaker:
                speaker = ' '.join(body).strip('। ')
                continue
            # parvas 7-9 repeat adhyaya 1 in every marker: the heading has the true adhyaya
            p, a = head if head else (int(p), int(a))
            ref = f'{p}.{a}.{int(v)}'
            if int(v) == 1 and body and body[0].startswith('नारायणं नमस्कृत्य'):
                ref = f'{p}.{a}.0'
            k = 2
            base = ref
            while ref in seen:
                ref = f'{base}-{k}'
                k += 1
            seen.add(ref)
            dev = '\n'.join(body).replace('॥', ' ॥').replace('  ', ' ')
            dev = re.sub(r'।(?=\S)', '। ', dev)
            dev_out, iast = to_pair(dev, 'dev')
            verses.append({'ref': ref, 'chapter': f'{p}.{a}', 'dev': dev_out, 'iast': iast,
                           'speaker': speaker})
            speaker = None
    return verses, {}
