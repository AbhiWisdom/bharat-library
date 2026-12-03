'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { DailyVerse } from '@/lib/home';
import ListenButton, { useVerseAudio } from '../VerseAudio';

// Picks one verse per calendar day (same verse for everyone that day).
export default function VerseOfDay({ verses }: { verses: DailyVerse[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const day = Math.floor(Date.now() / 86400000);
    setI(day % Math.max(1, verses.length));
  }, [verses.length]);
  const v = verses[i];
  const listen = useVerseAudio(v?.group, v?.packId);
  if (!v) return null;
  return (
    <figure className="daily">
      <figcaption className="daily-label">Verse of the day</figcaption>
      <p className="daily-dev">{v.dev}</p>
      <p className="daily-iast">{v.iast}</p>
      {v.en && <p className="daily-en">{v.en}</p>}
      <div className="daily-foot">
        <Link prefetch={false} href={`/${v.packId}/${v.chapter}/#${v.ref}`}>{v.packTitle} · {v.ref}</Link>
        <ListenButton v={v} now={listen.now} onPlay={listen.play} />
      </div>
    </figure>
  );
}
