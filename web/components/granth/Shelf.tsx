'use client';
import { useState } from 'react';
import type { PackCard, ShelfView } from '@/lib/cards';
import { REPO } from '@/components/site/Footer';
import Card from './Card';

const SHOW = 6; // cards before "Show all"

// One shelf: its texts, or — while empty — the texts being prepared for it.
export default function Shelf({ shelf, list, searching }: { shelf: ShelfView; list: PackCard[]; searching: boolean }) {
  const [open, setOpen] = useState(false);
  if (!list.length && searching) return null;
  const all = searching || open || list.length <= SHOW + 1;
  return (
    <section className="shelf" id={shelf.id}>
      <h3 className="shelf-title">{shelf.title}<span className="shelf-n">{list.length || 'coming'}</span></h3>
      {list.length > 0 && <div className="grid">{(all ? list : list.slice(0, SHOW)).map((p) => <Card key={p.id} p={p} />)}</div>}
      {!all && <button className="shelf-more" onClick={() => setOpen(true)}>Show all {list.length} →</button>}
      {!searching && shelf.planned.length > 0 && (
        <p className={list.length ? 'shelf-next' : 'shelf-empty'}>
          {list.length ? 'Coming next: ' : 'Being prepared: '}{shelf.planned.join(' · ')}
          {!list.length && <> · <a href={`${REPO}/blob/main/CONTRIBUTING.md`} target="_blank" rel="noopener">Help add it →</a></>}
        </p>
      )}
    </section>
  );
}
