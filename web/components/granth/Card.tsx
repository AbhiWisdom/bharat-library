import Link from 'next/link';
import type { PackCard } from '@/lib/cards';

export const plural = (n: number, w: string) => `${n.toLocaleString('en-IN')} ${w}${n === 1 ? '' : 's'}`;

export default function Card({ p }: { p: PackCard }) {
  return (
    <Link prefetch={false} href={`/${p.id}/`} className={`card script-${p.script}`}>
      {p.title_dev && <div className="card-dev">{p.title_dev}</div>}
      <div className="card-title">{p.title}</div>
      <div className="card-meta">
        {plural(p.verses, 'verse')} · {plural(p.chapters, 'chapter')}
        {p.english && <span className="tag">English</span>}
        {p.voice && <span className="tag">🔊 Voice</span>}
      </div>
    </Link>
  );
}
