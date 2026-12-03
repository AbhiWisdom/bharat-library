// What the home page features: a "start here" row and a verse that changes every day.
import { findVerse, getPack, type Verse } from './packs';

const FEATURED = ['bhagavad-gita', 'valmiki-ramayana', 'mahabharata-kumbhakonam', 'rigveda', 'yoga-sutras',
  'dhammapada', 'ashtavakra-gita', 'gitas', 'shankaracharya'];

const DAILY: [string, string][] = [
  ['bhagavad-gita', '2.47'], ['bhagavad-gita', '2.20'], ['bhagavad-gita', '6.5'], ['bhagavad-gita', '4.7'],
  ['bhagavad-gita', '18.66'], ['bhagavad-gita', '2.14'], ['bhagavad-gita', '3.21'], ['bhagavad-gita', '9.22'],
  ['bhagavad-gita', '12.13'], ['bhagavad-gita', '2.62'], ['yoga-sutras', '1.2'], ['yoga-sutras', '1.12'],
  ['yoga-sutras', '1.33'], ['yoga-sutras', '2.46'], ['dhammapada', 'dhp1'], ['dhammapada', 'dhp5'],
  ['dhammapada', 'dhp183'], ['dhammapada', 'dhp223'], ['ashtavakra-gita', '1.3'], ['ashtavakra-gita', '1.11'],
  ['ashtavakra-gita', '15.4'], ['rigveda', '1.89.1'], ['rigveda', '10.191.4'], ['rigveda', '1.164.46'],
];

export type DailyVerse = Verse & { packId: string; packTitle: string; group?: string };
export type Featured = { id: string; title: string; title_dev?: string; verses: number; english: boolean; group?: string };

export function featured(): Featured[] {
  return FEATURED.map((id) => getPack(id)).filter((p) => p).slice(0, 6).map((p) => ({
    id: p!.id, title: p!.title, title_dev: p!.title_dev, verses: p!.verse_count, english: p!.has_english > 0, group: p!.group,
  }));
}

export function dailyVerses(): DailyVerse[] {
  return DAILY.flatMap(([id, ref]) => {
    const p = getPack(id);
    const v = p && findVerse(id, ref);
    return v ? [{ ...v, packId: id, packTitle: p!.title, group: p!.group }] : [];
  });
}
