'use client';
import { useEffect } from 'react';
import { setPlace } from '@/lib/userdata';

// Remembers where you are in a chapter: the verse nearest the top of the screen, saved as you read.
export default function ProgressTracker({ pack, chapter, title }: { pack: string; chapter: string; title: string }) {
  useEffect(() => {
    const href = `/${pack}/${chapter}/`;
    setPlace({ pack, chapter, href, title });
    let timer: number | undefined;
    const io = new IntersectionObserver((entries) => {
      const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (!top) return;
      clearTimeout(timer);
      timer = window.setTimeout(() => setPlace({ pack, chapter, ref: top.target.id, href: `${href}#${top.target.id}`, title }), 1200);
    }, { rootMargin: '-80px 0px -60% 0px' });
    document.querySelectorAll('.verse[id]').forEach((el) => io.observe(el));
    return () => { io.disconnect(); clearTimeout(timer); };
  }, [pack, chapter, title]);
  return null;
}
