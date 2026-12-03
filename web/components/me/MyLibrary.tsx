'use client';
import { useEffect, useState } from 'react';
import { onChange, recent, saved, type Fav, type Place } from '@/lib/userdata';

const KIND: Record<Fav['kind'], string> = { text: 'Texts', chapter: 'Chapters', verse: 'Verses' };

// Your saved texts, chapters and verses, and where you left off in each text.
export default function MyLibrary() {
  const [favs, setFavs] = useState<Fav[]>([]);
  const [places, setPlaces] = useState<Place[]>([]);
  useEffect(() => { const f = () => { setFavs(saved()); setPlaces(recent(20)); }; f(); return onChange(f); }, []);
  return (
    <>
      <h2 className="group-title">Continue reading</h2>
      {places.length ? (
        <div className="me-list">{places.map((p) => (
          <a key={p.pack} href={p.href} className="me-row"><b>{p.title}</b><span>{p.ref || 'start'} →</span></a>
        ))}</div>
      ) : <p className="lead me-empty">Open any chapter and your place is kept here.</p>}
      {(['text', 'chapter', 'verse'] as Fav['kind'][]).map((k) => {
        const list = favs.filter((f) => f.kind === k);
        return list.length ? (
          <section key={k} className="me-section">
            <h2 className="group-title">Saved {KIND[k].toLowerCase()} <span>{list.length}</span></h2>
            <div className="me-list">{list.map((f) => (
              <a key={f.key} href={f.href} className="me-row"><b>{f.title}</b>{f.sub && <span>{f.sub}</span>}</a>
            ))}</div>
          </section>
        ) : null;
      })}
      {!favs.length && <p className="lead me-empty">Tap ☆ Save on a text, a chapter or a verse to keep it here.</p>}
    </>
  );
}
