import Link from 'next/link';
import type { Wing } from '@/lib/wings';

// A wing that is being prepared: what it will hold, said plainly (no placeholder data).
export default function WingSoon({ w }: { w: Wing }) {
  return (
    <section className="wing-soon">
      <p className="home-kicker">Coming soon</p>
      <h1>{w.title}</h1>
      <p className="lead">{w.tagline}</p>
      <h2 className="group-title">What this wing will hold</h2>
      <ul className="plans">{w.plans.map((p) => <li key={p}>{p}</li>)}</ul>
      <p className="soon-note">Meanwhile, the <Link prefetch={false} href="/granth/">Granth</Link> wing is open, and the
        app can be installed from the top of the page so new wings appear on your phone the day they open.</p>
    </section>
  );
}
