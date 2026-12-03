'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { fileUrl, savePosition, type Book } from '@/lib/books';
import { useReadAloud } from './useReadAloud';

/* eslint-disable @typescript-eslint/no-explicit-any */
// The reader's own EPUB, opened with epub.js in a sandboxed frame (book scripts never run). Remembers the page.
export default function EpubReader({ book }: { book: Book }) {
  const host = useRef<HTMLDivElement>(null);
  const rend = useRef<any>(null);
  const epub = useRef<any>(null);
  const [status, setStatus] = useState('Opening your book…');
  const [where, setWhere] = useState('');
  const [font, setFont] = useState(100);

  useEffect(() => {
    let gone = false;
    (async () => {
      const [{ default: ePub }, res] = await Promise.all([import('epubjs'), fetch(fileUrl(book.id), { credentials: 'same-origin' })]);
      if (!res.ok) { setStatus('Could not open this book.'); return; }
      const b = ePub(await res.arrayBuffer());
      if (gone || !host.current) return;
      const r = b.renderTo(host.current, { width: '100%', height: '100%', flow: 'paginated', spread: 'auto' });
      r.themes.default({ body: { color: '#1d1d1f', 'line-height': '1.6', 'font-family': 'Georgia, serif' } });
      epub.current = b; rend.current = r;
      let t: ReturnType<typeof setTimeout>;
      r.on('relocated', (loc: any) => {
        const item = b.navigation?.get?.(loc.start.href);
        setWhere(item?.label?.trim() || '');
        clearTimeout(t);
        t = setTimeout(() => savePosition(book.id, loc.start.cfi), 1500);
      });
      await r.display(book.position || undefined).catch(() => r.display());
      setStatus('');
    })().catch(() => setStatus('Could not open this book.'));
    return () => { gone = true; rend.current?.destroy(); epub.current?.destroy(); };
  }, [book]);

  const prev = () => rend.current?.prev();
  const next = () => rend.current?.next();
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft') prev(); if (e.key === 'ArrowRight') next(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  const zoom = (d: number) => { const f = Math.min(160, Math.max(80, font + d)); setFont(f); rend.current?.themes.fontSize(`${f}%`); };

  const chapterText = useCallback(() => rend.current?.getContents?.()[0]?.document?.body?.innerText || '', []);
  const nextChapter = useCallback(async () => {
    const r = rend.current, b = epub.current;
    const cur = r?.location?.start?.index;
    const s = cur === undefined ? null : b?.spine?.get(cur + 1);
    if (!s) return false;
    await r.display(s.href);
    return true;
  }, []);
  const voice = useReadAloud(chapterText, nextChapter);

  return (
    <div className="er">
      <div className="er-bar">
        <a href="/me/" className="er-back">← My books</a>
        <b className="er-title">{book.title}{where && <span> · {where}</span>}</b>
        <button onClick={() => zoom(-10)} aria-label="Smaller text">A−</button>
        <button onClick={() => zoom(10)} aria-label="Bigger text">A+</button>
        {voice.supported && <button onClick={voice.toggle} className={voice.on ? 'on' : ''}>{voice.on ? '■ Stop' : '🔊 Read aloud'}</button>}
      </div>
      {status && <p className="er-status">{status}</p>}
      <div className="er-page">
        <button className="er-nav" onClick={prev} aria-label="Previous page">‹</button>
        <div ref={host} className="er-host" />
        <button className="er-nav" onClick={next} aria-label="Next page">›</button>
      </div>
    </div>
  );
}
