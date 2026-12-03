// Library cards for the Granth wing, placed in the wing's structure (content/shelves.json) and ordered by size.
import { listPacks, voicedChapters } from './packs';
import { placeOf, scriptOf, TRADITIONS } from './shelves';

export type PackCard = {
  id: string; title: string; title_dev?: string; tradition: string; shelf: string; script: string;
  verses: number; chapters: number; english: boolean; voice: boolean;
};
export type ShelfView = { id: string; title: string; planned: string[] };
export type TraditionView = { id: string; title: string; native: string; blurb: string; shelves: ShelfView[] };

export function libraryCards(): PackCard[] {
  return listPacks().map((p) => {
    const { tradition, shelf } = placeOf(p);
    return { id: p.id, title: p.title, title_dev: p.title_dev, tradition: tradition.id, shelf: shelf.id,
      script: scriptOf(p), verses: p.verse_count, chapters: p.chapters.length, english: p.has_english > 0,
      voice: voicedChapters(p.id).size > 0 };
  }).sort((a, b) => b.verses - a.verses);
}

// The structure for the browser: every tradition and shelf, plus an "Other" shelf where unplaced texts landed.
export function libraryStructure(cards: PackCard[]): TraditionView[] {
  return TRADITIONS.map((t) => {
    const shelves: ShelfView[] = t.shelves.map((s) => ({ id: s.id, title: s.title, planned: s.planned }));
    if (cards.some((c) => c.tradition === t.id && c.shelf === 'other')) shelves.push({ id: 'other', title: 'Other', planned: [] });
    return { id: t.id, title: t.title, native: t.native, blurb: t.blurb, shelves };
  });
}
