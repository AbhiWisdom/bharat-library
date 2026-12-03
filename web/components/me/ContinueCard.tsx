'use client';
import { useEffect, useState } from 'react';
import { onChange, recent, type Place } from '@/lib/userdata';

// "Continue reading": the last place you were, on this device (and across devices when signed in).
export default function ContinueCard({ pack }: { pack?: string }) {
  const [place, setPlace] = useState<Place | null>(null);
  useEffect(() => {
    const f = () => setPlace(recent(50).find((p) => !pack || p.pack === pack) || null);
    f();
    return onChange(f);
  }, [pack]);
  if (!place) return null;
  return (
    <a href={place.href} className="continue">
      <span className="continue-label">Continue reading</span>
      <span className="continue-title">{place.title}{place.ref ? ` · ${place.ref}` : ''}</span>
      <span className="continue-go">→</span>
    </a>
  );
}
