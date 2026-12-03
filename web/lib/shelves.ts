// The Granth wing's structure (content/shelves.json): traditions -> shelves -> texts. Build time only.
import fs from 'node:fs';
import path from 'node:path';
import type { Manifest } from './packs';

export type ShelfDef = { id: string; title: string; groups?: string[]; ids?: string[]; planned: string[] };
export type Tradition = { id: string; title: string; native: string; blurb: string; shelves: ShelfDef[] };

export const TRADITIONS: Tradition[] = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'content', 'shelves.json'), 'utf8')).traditions;

export const tradition = (id: string) => TRADITIONS.find((t) => t.id === id);

// Where a pack sits: an explicit id wins, then its manifest group. Unplaced packs go to the last tradition's "Other".
export function placeOf(m: Manifest): { tradition: Tradition; shelf: ShelfDef } {
  for (const t of TRADITIONS) for (const s of t.shelves) if (s.ids?.includes(m.id)) return { tradition: t, shelf: s };
  for (const t of TRADITIONS) for (const s of t.shelves) if (s.groups?.includes(m.group || '')) return { tradition: t, shelf: s };
  const last = TRADITIONS[TRADITIONS.length - 1];
  return { tradition: last, shelf: { id: 'other', title: m.group || 'Other', planned: [] } };
}

// Language and script of a pack's original text (manifest lang/script; Sanskrit in Devanagari when unset).
export const LANGS: Record<string, string> = {
  sa: 'Sanskrit', pi: 'Pali', pra: 'Prakrit', hi: 'Hindi', awa: 'Awadhi', bra: 'Braj', pa: 'Punjabi', ta: 'Tamil',
};
export const langOf = (m: Manifest) => m.lang || 'sa';
export const scriptOf = (m: Manifest) => m.script || 'deva';
