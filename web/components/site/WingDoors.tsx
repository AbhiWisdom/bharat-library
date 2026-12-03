import Link from 'next/link';
import { WINGS } from '@/lib/wings';

// The library's doors: one card per wing, open or coming soon, with a live count where there is one.
export default function WingDoors({ counts }: { counts: Record<string, string> }) {
  return (
    <section className="doors" aria-label="Wings of the library">
      {WINGS.map((w) => (
        <Link prefetch={false} key={w.id} href={w.href} className={`door door-${w.id} ${w.status}`}>
          <span className="door-status">{w.status === 'open' ? 'Open' : 'Coming soon'}</span>
          <span className="door-title">{w.title}</span>
          <span className="door-tag">{w.tagline}</span>
          {counts[w.id] && <span className="door-count">{counts[w.id]}</span>}
        </Link>
      ))}
    </section>
  );
}
