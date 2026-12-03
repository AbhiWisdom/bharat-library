'use client';
import { useEffect, useState } from 'react';
import type { PackCard, TraditionView } from '@/lib/cards';
import { plural } from './Card';
import Shelf from './Shelf';
import './granth.css';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// The Granth wing: traditions -> shelves -> texts, with a name filter (Roman, IAST or original script).
// `only` fixes one tradition (its own page); otherwise chips switch between them.
export default function Library({ packs, traditions, only }: { packs: PackCard[]; traditions: TraditionView[]; only?: string }) {
  const [q, setQ] = useState('');
  const [pick, setPick] = useState(only || '');
  useEffect(() => { const s = new URLSearchParams(window.location.search).get('q'); if (s) setQ(s); }, []);
  const match = (p: PackCard) => !q || norm(p.title).includes(norm(q)) || (p.title_dev || '').includes(q.trim());
  const shown = packs.filter(match);
  const count = (t: string) => packs.filter((p) => p.tradition === t).length;
  const searching = !!q;
  const list = traditions.filter((t) => (!pick || t.id === pick) && (!searching || shown.some((p) => p.tradition === t.id)));
  return (
    <section className="library" id="library">
      <div className="lib-tools">
        <input className="lib-search" placeholder="Search a text — Gita, Dhammapada, Rigveda, Shankara…" value={q}
          onChange={(e) => setQ(e.target.value)} aria-label="Search texts" />
        {!only && (
          <div className="lib-groups">
            <button className={!pick ? 'on' : ''} onClick={() => setPick('')}>All <span>{packs.length}</span></button>
            {traditions.map((t) => (
              <button key={t.id} className={pick === t.id ? 'on' : ''} onClick={() => setPick(pick === t.id ? '' : t.id)}>
                {t.title} <span>{count(t.id) || 'soon'}</span>
              </button>
            ))}
          </div>
        )}
        {searching && <p className="lib-count">{plural(shown.length, 'text')}</p>}
      </div>
      {list.map((t) => (
        <section key={t.id} className="tradition" id={`t-${t.id}`}>
          {!only && (
            <header className="tradition-head">
              <h2><a href={`/granth/${t.id}/`}>{t.title}</a> <span className="tradition-native">{t.native}</span></h2>
              <p>{t.blurb}</p>
            </header>
          )}
          {t.shelves.map((s) => (
            <Shelf key={s.id} shelf={s} searching={searching}
              list={shown.filter((p) => p.tradition === t.id && p.shelf === s.id)} />
          ))}
        </section>
      ))}
      {searching && shown.length === 0 && <p className="lead">No text matches “{q}”.</p>}
    </section>
  );
}
