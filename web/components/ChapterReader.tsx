'use client';
import { useEffect, useState } from 'react';
import type { Verse } from '@/lib/packs';
import VerseList from './VerseList';
import Player from './player/Player';

type Props = {
  verses: Verse[]; packId: string; packTitle: string; packDev?: string;
  chapterLabel: string; group?: string; nextHref?: string; nextLabel?: string;
};

// Reading view + Play overlay on the same page (?play opens it straight away).
export default function ChapterReader(p: Props) {
  const [playing, setPlaying] = useState(false);
  const voiced = p.verses.some((v) => v.audio?.sa);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has('play')) setPlaying(true);
  }, []);
  return (
    <>
      <button className="play-btn" onClick={() => setPlaying(true)}>▶ Play {voiced ? 'with voice' : 'as slides'}</button>
      <VerseList verses={p.verses} packId={p.packId} group={p.group} where={`${p.packTitle} · ${p.chapterLabel}`} />
      {playing && (
        <Player {...p} onClose={() => {
          setPlaying(false);
          if (window.location.search) window.history.replaceState(null, '', window.location.pathname);
        }} />
      )}
    </>
  );
}
