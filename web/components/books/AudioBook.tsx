'use client';
import { useEffect, useRef, useState } from 'react';
import { fileUrl, savePosition, type Book } from '@/lib/books';

const SPEEDS = [0.8, 1, 1.25, 1.5, 1.75, 2];

// The reader's own audiobook: plays from where they stopped, with skip and speed. Place saved every 15 s.
export default function AudioBook({ book }: { book: Book }) {
  const el = useRef<HTMLAudioElement>(null);
  const [speed, setSpeed] = useState(1);
  const last = useRef(0);

  useEffect(() => {
    const a = el.current;
    if (!a) return;
    const start = parseFloat(book.position) || 0;
    const seek = () => { if (start > 0) a.currentTime = start; };
    a.addEventListener('loadedmetadata', seek, { once: true });
    const keep = () => savePosition(book.id, String(Math.floor(a.currentTime)));
    const tick = () => { if (Math.abs(a.currentTime - last.current) > 15) { last.current = a.currentTime; keep(); } };
    a.addEventListener('timeupdate', tick);
    a.addEventListener('pause', keep);
    window.addEventListener('pagehide', keep);
    return () => { a.removeEventListener('timeupdate', tick); a.removeEventListener('pause', keep); window.removeEventListener('pagehide', keep); };
  }, [book]);

  const skip = (s: number) => { if (el.current) el.current.currentTime += s; };
  const rate = (s: number) => { setSpeed(s); if (el.current) el.current.playbackRate = s; };

  return (
    <div className="ab">
      <div className="ab-cover">🎧</div>
      <h1>{book.title}</h1>
      {book.author && <p className="mb-author">{book.author}</p>}
      <audio ref={el} src={fileUrl(book.id)} controls preload="metadata" className="ab-audio" />
      <div className="ab-row">
        <button onClick={() => skip(-30)}>↺ 30s</button>
        <button onClick={() => skip(30)}>30s ↻</button>
        <select value={speed} onChange={(e) => rate(Number(e.target.value))} aria-label="Speed">
          {SPEEDS.map((s) => <option key={s} value={s}>{s}×</option>)}
        </select>
      </div>
      <p className="mb-hint">Your place is kept — come back any time and it continues.</p>
    </div>
  );
}
