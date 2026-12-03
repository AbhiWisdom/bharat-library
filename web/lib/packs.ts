// Reads every pack in ../packs at build time. Nothing here runs in the browser.
import fs from 'node:fs';
import path from 'node:path';

// live: no pre-made file; the server makes it on first play and keeps it (api/audio.py).
export type Clip = { src: string; dur: number; live?: boolean };
export type Verse = {
  ref: string; chapter?: string; dev: string; iast: string; en?: string; speaker?: string;
  audio?: { sa?: Clip; en?: Clip };
};
export type Chapter = { key: string; count: number; name?: string };
export type Manifest = {
  id: string; title: string; title_dev?: string; group?: string; levels?: string[]; public: boolean;
  prefixes?: Record<string, string>;
  heads?: Record<string, string>;
  lang?: string; // original language: sa (default), pi, pra, hi, awa, bra, pa, ta
  script?: string; // script of `dev`: deva (default), guru (Gurmukhi), taml (Tamil)
  note?: string; // shown on the text's page, e.g. what the source itself lacks
  complete?: boolean; // set by importers that admit whole works only (sd_ingest, sc_ingest) // names of numbered top-level books, e.g. {'1': 'Ādi Parva'}
  verse_count: number; has_english: number; chapters: Chapter[];
  source?: { title?: string; url?: string; licence?: string };
};

const ROOT = path.resolve(process.cwd(), '..', 'packs');
// Which shelves are on the site right now (see library.config.json).
const SHELF = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'library.config.json'), 'utf8')) as {
  hide_groups: string[]; show_ids: string[]; bhakti_ids: string[]; complete_only?: boolean; complete_ids?: string[]; hide_ids?: string[];
};
const shelved = (m: Manifest) => {
  if ((SHELF.hide_ids || []).includes(m.id)) return false;
  if (SHELF.bhakti_ids.includes(m.id)) m.group = 'Bhakti & Stotra';
  if (SHELF.complete_only && !m.complete && !(SHELF.complete_ids || []).includes(m.id)) return false; // whole texts only
  return SHELF.show_ids.includes(m.id) || !SHELF.hide_groups.includes(m.group || '');
};
const PUBLIC_ONLY = process.env.GRANTH_PUBLIC_ONLY === '1';
const verseCache = new Map<string, Map<string, Verse[]>>();

export function listPacks(): Manifest[] {
  if (!fs.existsSync(ROOT)) return [];
  return fs.readdirSync(ROOT)
    .filter((d) => fs.existsSync(path.join(ROOT, d, 'manifest.json')))
    .map((d) => JSON.parse(fs.readFileSync(path.join(ROOT, d, 'manifest.json'), 'utf8')) as Manifest)
    .filter((m) => (!PUBLIC_ONLY || m.public) && shelved(m))
    .sort((a, b) => (a.group || '').localeCompare(b.group || '') || a.title.localeCompare(b.title));
}

export function getPack(id: string): Manifest | undefined {
  return listPacks().find((p) => p.id === id);
}

function chapterOf(v: Verse): string {
  return v.chapter || (v.ref.includes('.') ? v.ref.slice(0, v.ref.lastIndexOf('.')) : '1');
}

const mediaCache = new Map<string, Record<string, { sa?: number; en?: number }>>();

function mediaFor(id: string, ref: string, hasEn = false): Verse['audio'] {
  if (!mediaCache.has(id)) {
    const f = path.join(process.cwd(), 'public', 'media', id, 'index.json');
    mediaCache.set(id, fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {});
  }
  const m = mediaCache.get(id)![ref] || {};
  const live = (k: 'sa' | 'en') => ({ src: `/api/audio/${id}/${ref}.${k}.mp3`, dur: 0, live: true });
  const clip = (k: 'sa' | 'en') => (m[k] ? { src: `/media/${id}/${ref}.${k}.mp3`, dur: m[k]! } : live(k));
  return { sa: clip('sa'), en: hasEn ? clip('en') : undefined };
}

// Chapters that have voice (from media/<id>/index.json refs, without reading every verse).
export function voicedChapters(id: string): Set<string> {
  mediaFor(id, '');
  return new Set(Object.keys(mediaCache.get(id) || {}).map((r) => r.slice(0, r.lastIndexOf('.'))));
}

export function hasMedia(id: string, chapter: string): boolean {
  return getVerses(id, chapter).some((v) => v.audio?.sa && !v.audio.sa.live);
}

export function getVerses(id: string, chapter: string): Verse[] {
  if (!verseCache.has(id)) {
    const byChapter = new Map<string, Verse[]>();
    const lines = fs.readFileSync(path.join(ROOT, id, 'verses.jsonl'), 'utf8').split('\n');
    for (const line of lines) {
      if (!line.trim()) continue;
      const v = JSON.parse(line) as Verse;
      const c = chapterOf(v);
      if (!byChapter.has(c)) byChapter.set(c, []);
      byChapter.get(c)!.push(v);
    }
    verseCache.set(id, byChapter);
  }
  return (verseCache.get(id)!.get(chapter) || []).map((v) => ({ ...v, audio: mediaFor(id, v.ref, !!v.en) }));
}

export function chapterLabel(pack: Manifest, ch: Chapter): string {
  if (ch.name) return ch.name;
  const parts = ch.key.split('.');
  if (!/^\d+$/.test(parts[0])) {
    const head = pack.prefixes?.[parts[0]] || parts[0][0].toUpperCase() + parts[0].slice(1);
    return parts.length > 1 ? `${head} ${parts.slice(1).join('.')}` : head;
  }
  const levels = pack.levels || [];
  if (levels.length >= parts.length + 1) return parts.map((p, i) => `${levels[i]} ${p}`).join(' · ');
  return `Chapter ${ch.key}`;
}

export function neighbours(pack: Manifest, key: string): { prev?: Chapter; next?: Chapter } {
  const i = pack.chapters.findIndex((c) => c.key === key);
  return { prev: pack.chapters[i - 1], next: pack.chapters[i + 1] };
}

export type ChapterGroup = { title: string; items: { ch: Chapter; short: string }[] };

// Group chapters under their top level (an Upanishad, a Parva, a Kanda) so long names aren't repeated.
export function groupChapters(pack: Manifest): ChapterGroup[] {
  const groups: ChapterGroup[] = [];
  const deep = pack.chapters.some((c) => c.key.includes('.'));
  for (const ch of pack.chapters) {
    const parts = ch.key.split('.');
    let title = '';
    let short = chapterLabel(pack, ch);
    if (deep && !ch.name) {
      const head = parts[0];
      title = /^\d+$/.test(head)
        ? pack.heads?.[head] || `${pack.levels?.[0] || 'Book'} ${head}`
        : pack.prefixes?.[head] || head[0].toUpperCase() + head.slice(1);
      short = parts.length > 1 ? parts.slice(1).join('.') : 'Opening';
    }
    const last = groups[groups.length - 1];
    if (last && last.title === title) last.items.push({ ch, short });
    else groups.push({ title, items: [{ ch, short }] });
  }
  return groups;
}

// One verse by its ref, whatever chapter it sits in (loads the pack once).
export function findVerse(id: string, ref: string): Verse | undefined {
  const pack = getPack(id);
  if (!pack?.chapters.length) return undefined;
  getVerses(id, pack.chapters[0].key);
  for (const [chapter, list] of verseCache.get(id) || []) {
    const v = list.find((x) => x.ref === ref);
    if (v) return { ...v, chapter, audio: mediaFor(id, v.ref, !!v.en) };
  }
  return undefined;
}
