import Link from 'next/link';
import type { Featured as F } from '@/lib/home';

// "Start here": the texts most people come for, as larger cards.
export default function Featured({ items }: { items: F[] }) {
  if (!items.length) return null;
  return (
    <section className="featured">
      <h2 className="group-title">Start here</h2>
      <div className="featured-grid">
        {items.map((p) => (
          <Link prefetch={false} key={p.id} href={`/${p.id}/`} className="feat">
            <span className="feat-dev">{p.title_dev}</span>
            <span className="feat-title">{p.title}</span>
            <span className="feat-meta">{p.verses.toLocaleString('en-IN')} verses{p.english ? ' · English' : ''}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
