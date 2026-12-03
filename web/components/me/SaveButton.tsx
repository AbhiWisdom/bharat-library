'use client';
import { useEffect, useState } from 'react';
import { isFav, onChange, toggleFav, type Fav } from '@/lib/userdata';

// ☆ Save / ★ Saved for a text, a chapter or a verse. Works without an account; syncs when signed in.
export default function SaveButton({ item, small }: { item: Omit<Fav, 'at' | 'removed'>; small?: boolean }) {
  const [on, setOn] = useState(false);
  useEffect(() => { const f = () => setOn(isFav(item.key)); f(); return onChange(f); }, [item.key]);
  return (
    <button className={`save-btn ${on ? 'on' : ''} ${small ? 'small' : ''}`} onClick={() => setOn(toggleFav(item))}
      aria-pressed={on} title={on ? 'Remove from My library' : 'Save to My library'}>
      {on ? '★' : '☆'}{!small && (on ? ' Saved' : ' Save')}
    </button>
  );
}
