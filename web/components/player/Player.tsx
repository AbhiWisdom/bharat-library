'use client';
import Link from 'next/link';
import { useEffect } from 'react';
import type { Verse } from '@/lib/packs';
import Stage from './Stage';
import { useBed } from './useBed';
import { usePlayback } from './usePlayback';
import { useSignedIn } from '@/lib/session';
import './player.css';

type Props = {
  verses: Verse[]; packId: string; packTitle: string; packDev?: string;
  chapterLabel: string; group?: string; onClose: () => void; nextHref?: string; nextLabel?: string;
};

export default function Player(p: Props) {
  const signedIn = useSignedIn();
  const pb = usePlayback(p.verses, !!signedIn);
  const bed = useBed(p.group, p.packId);
  const voiced = p.verses.some((v) => v.audio?.sa);
  // Start, pause and resume the bed inside the same tap as the voice (iPhone rule).
  const start = () => { bed.play(); pb.start(); };
  const toggle = () => { pb.playing ? bed.pause() : bed.play(); pb.toggle(); };
  useEffect(() => { if (pb.done) bed.pause(); }, [pb.done]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') { e.preventDefault(); pb.started ? toggle() : start(); }
      if (e.code === 'ArrowRight') pb.next();
      if (e.code === 'ArrowLeft') pb.prev();
      if (e.code === 'Escape') p.onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const overall = (pb.i + (pb.phase === 'en' ? 0.5 : 0) + pb.progress * (pb.verse?.en ? 0.5 : 1)) / p.verses.length;

  return (
    <div className="player">
      <div className="player-glow" aria-hidden />
      <button onClick={p.onClose} className="player-close" aria-label="Close">✕</button>

      {!pb.started && (
        <button className="intro" onClick={start}>
          <div className="intro-dev">{p.packDev}</div>
          <div className="intro-title">{p.packTitle}</div>
          <div className="intro-chapter">{p.chapterLabel} · {p.verses.length} verses</div>
          <span className="intro-play">▶ Play{!voiced ? ' (no voice yet — reading pace)' : signedIn === false ? ' — reading pace · 🔒 login to listen' : ''}</span>
        </button>
      )}

      {pb.started && !pb.done && pb.verse && (
        <Stage verse={pb.verse} phase={pb.phase} progress={pb.progress}
               label={`${p.packId}:${pb.verse.ref} · ${pb.i + 1} / ${p.verses.length}`} />
      )}

      {pb.done && (
        <div className="outro">
          <div className="intro-chapter">{p.chapterLabel} complete</div>
          <div className="outro-actions">
            <button onClick={() => { bed.play(); pb.restart(); }}>↺ Again</button>
            {p.nextHref && <Link prefetch={false} href={p.nextHref}>{p.nextLabel} →</Link>}
          </div>
        </div>
      )}

      {pb.started && (
        <div className="controls">
          <button onClick={pb.prev} aria-label="Previous verse">‹</button>
          <button onClick={toggle} className="main" aria-label="Play or pause">{pb.playing ? '❚❚' : '▶'}</button>
          <button onClick={pb.next} aria-label="Next verse">›</button>
          <button onClick={() => bed.toggle(pb.playing)} className={bed.on ? 'bed on' : 'bed'}
                  aria-label="Background sound" title="Background sound">♪</button>
        </div>
      )}
      <div className="bar"><div style={{ width: `${Math.min(100, overall * 100)}%` }} /></div>
    </div>
  );
}
