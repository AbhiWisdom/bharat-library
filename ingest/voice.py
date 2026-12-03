"""Voice a pack through the AbhiBots TTS API (ElevenLabs v3 by default).

  python3 ingest/voice.py bhagavad-gita --chapters 2 [--voice bill] [--model eleven_v3] [--no-en]

For each verse writes web/public/media/<pack>/<ref>.sa.mp3 (Sanskrit) and <ref>.en.mp3 (meaning,
when the pack has English), then web/public/media/<pack>/index.json with every clip's duration.
Existing clips are kept, so a stopped run resumes. Key: $ABHIBOTS_API_KEY, from the environment or the repo's
.env file (never committed; see .env.example).
"""
import argparse
import json
import os
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent.parent
API = 'https://app.abhibots.com/api/tts/generate'
VOICES = {'brian': 'nPczCjzI2devNBz1zQrb', 'bill': 'pqHfZKP75CvOlQylNhV4', 'george': 'JBFqnCBsd6RMkjVDRZzb',
          'alice': 'Xb7hH8MSUJpSbSDYk0k2', 'sarah': 'EXAVITQu4vr4xnSDxMaL'}
ENV_FILE = ROOT / '.env'


def api_key() -> str:
    if os.environ.get('ABHIBOTS_API_KEY'):
        return os.environ['ABHIBOTS_API_KEY']
    if ENV_FILE.exists():
        m = re.search(r'^ABHIBOTS_API_KEY=["\']?([^"\'\s]+)', ENV_FILE.read_text(), re.M)
        if m:
            return m.group(1)
    raise SystemExit('set ABHIBOTS_API_KEY in .env (copy .env.example)')


def speakable(dev: str) -> str:
    """Drop verse numbers and line breaks; keep dandas as pauses."""
    t = re.sub(r'[॥|]+\s*[0-9०-९.]*\s*[॥|]*', '।', dev)
    return re.sub(r'\s+', ' ', t.replace('\n', ' ')).strip(' ।') + '।'


def duration(p: Path) -> float:
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)],
                         capture_output=True, text=True).stdout.strip()
    return round(float(out or 0), 2)


def tts(key: str, text: str, voice: str, model: str, out: Path) -> None:
    if out.exists() and out.stat().st_size > 1000:
        return
    payload = {'text': text, 'provider': 'eleven', 'voiceId': VOICES.get(voice, voice), 'model': model,
               'stability': 0.6, 'similarity': 0.75}
    for attempt in range(3):
        r = requests.post(API, json=payload, headers={'X-API-Key': key}, timeout=180)
        if r.status_code == 200 and r.content[:3] in (b'ID3', b'\xff\xfb', b'\xff\xf3') or len(r.content) > 5000:
            out.write_bytes(r.content)
            return
        print(f'  retry {attempt + 1} {out.name}: {r.status_code} {r.text[:120]}')
    raise RuntimeError(f'TTS failed for {out.name}')


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('pack')
    ap.add_argument('--chapters', default='', help='comma list of chapter keys; empty = all')
    ap.add_argument('--voice', default='bill')
    ap.add_argument('--model', default='eleven_v3')
    ap.add_argument('--no-en', action='store_true')
    ap.add_argument('--workers', type=int, default=3)
    a = ap.parse_args()
    key = api_key()
    want = {c.strip() for c in a.chapters.split(',') if c.strip()}
    verses = [json.loads(l) for l in (ROOT / 'packs' / a.pack / 'verses.jsonl').read_text().splitlines() if l.strip()]
    chap = lambda v: v.get('chapter') or v['ref'].rsplit('.', 1)[0]
    todo = [v for v in verses if not want or chap(v) in want]
    out_dir = ROOT / 'web/public/media' / a.pack
    out_dir.mkdir(parents=True, exist_ok=True)
    jobs = []
    for v in todo:
        jobs.append((speakable(v['dev']), out_dir / f"{v['ref']}.sa.mp3"))
        if v.get('en') and not a.no_en:
            jobs.append((v['en'], out_dir / f"{v['ref']}.en.mp3"))
    chars = sum(len(t) for t, _ in jobs)
    print(f'{a.pack}: {len(todo)} verses, {len(jobs)} clips, {chars} characters, {a.voice}/{a.model}')
    with ThreadPoolExecutor(a.workers) as pool:
        list(pool.map(lambda j: tts(key, j[0], a.voice, a.model, j[1]), jobs))
    index_path = out_dir / 'index.json'
    index = json.loads(index_path.read_text()) if index_path.exists() else {}
    for v in todo:
        entry = {}
        for kind in ('sa', 'en'):
            p = out_dir / f"{v['ref']}.{kind}.mp3"
            if p.exists():
                entry[kind] = duration(p)
        if entry:
            index[v['ref']] = entry
    index_path.write_text(json.dumps(index, indent=0))
    print(f'done: {len(index)} verses voiced in {index_path}')


if __name__ == '__main__':
    main()
