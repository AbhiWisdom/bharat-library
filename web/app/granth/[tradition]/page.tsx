import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Library from '@/components/granth/Library';
import { libraryCards, libraryStructure } from '@/lib/cards';
import { TRADITIONS, tradition } from '@/lib/shelves';
import '../../home.css';

export const dynamicParams = false;
export function generateStaticParams() {
  return TRADITIONS.map((t) => ({ tradition: t.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ tradition: string }> }): Promise<Metadata> {
  const t = tradition((await params).tradition);
  return { title: `${t?.title || 'Granth'} — Bharat Library`, description: t?.blurb };
}

// One tradition's hall: its shelves, filled or being prepared.
export default async function TraditionPage({ params }: { params: Promise<{ tradition: string }> }) {
  const t = tradition((await params).tradition);
  if (!t) notFound();
  const cards = libraryCards().filter((c) => c.tradition === t.id);
  const view = libraryStructure(cards).filter((x) => x.id === t.id);
  const verses = cards.reduce((s, c) => s + c.verses, 0);
  return (
    <>
      <nav className="crumbs"><Link prefetch={false} href="/granth/">Granth</Link></nav>
      <section className="wing-head">
        <p className="home-kicker tradition-native">{t.native}</p>
        <h1>{t.title}</h1>
        <p className="lead">{t.blurb}</p>
        <p className="source">{cards.length ? `${cards.length} texts · ${verses.toLocaleString('en-IN')} verses` : 'This hall is being prepared.'}
          {' · '}{t.shelves.length} shelves</p>
      </section>
      <Library packs={cards} traditions={view} only={t.id} />
    </>
  );
}
