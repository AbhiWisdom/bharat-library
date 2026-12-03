'use client';
import { useEffect, useState } from 'react';
import type { Verse } from '@/lib/packs';
import ListenButton, { useVerseAudio } from './VerseAudio';
import SaveButton from './me/SaveButton';

type View = { iast: boolean; en: boolean };

export default function VerseList({ verses, packId, group, where = '' }: { verses: Verse[]; packId: string; group?: string; where?: string }) {
  const listen = useVerseAudio(group, packId);
  const [view, setView] = useState<View>({ iast: true, en: true });
  useEffect(() => {
    const saved = localStorage.getItem('granth-view');
    if (saved) setView(JSON.parse(saved));
  }, []);
  const toggle = (k: keyof View) => {
    const next = { ...view, [k]: !view[k] };
    setView(next);
    localStorage.setItem('granth-view', JSON.stringify(next));
  };
  const hasEn = verses.some((v) => v.en);
  return (
    <>
      <div className="toggles">
        <button className={view.iast ? 'on' : ''} onClick={() => toggle('iast')}>Transliteration</button>
        {hasEn && <button className={view.en ? 'on' : ''} onClick={() => toggle('en')}>English</button>}
      </div>
      <ol className="verses">
        {verses.map((v) => (
          <li key={v.ref} id={v.ref} className="verse">
            <a href={`#${v.ref}`} className="ref">{packId}:{v.ref}</a>
            {v.speaker && <div className="speaker">{v.speaker}</div>}
            <p className="dev">{v.dev}</p>
            {view.iast && <p className="iast">{v.iast}</p>}
            {view.en && v.en && <p className="en">{v.en}</p>}
            <div className="verse-actions">
              <ListenButton v={v} now={listen.now} onPlay={listen.play} />
              <SaveButton small item={{ key: `v:${packId}/${v.ref}`, kind: 'verse', title: `${where} · ${v.ref}`,
                href: `/${packId}/${v.chapter || v.ref.slice(0, v.ref.lastIndexOf('.'))}/#${v.ref}`, sub: v.dev.split('\n')[0].slice(0, 80) }} />
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
