import type { Metadata } from 'next';
import ContinueCard from '@/components/me/ContinueCard';
import Featured from '@/components/home/Featured';
import TraditionDoors from '@/components/granth/TraditionDoors';
import Library from '@/components/granth/Library';
import { featured } from '@/lib/home';
import { libraryCards, libraryStructure } from '@/lib/cards';
import '../home.css';

export const metadata: Metadata = { title: 'Granth — Bharat Library' };

export default function GranthWing() {
  const cards = libraryCards();
  const traditions = libraryStructure(cards);
  const total = cards.reduce((s, c) => s + c.verses, 0);
  return (
    <>
      <section className="wing-head">
        <p className="home-kicker">Granth wing</p>
        <h1>The great texts of India, in the original.</h1>
        <p className="lead">{traditions.length} traditions · {cards.length} texts · {total.toLocaleString('en-IN')} verses,
          with transliteration and meaning where a free translation exists. Only whole texts; each names its source.</p>
        <TraditionDoors cards={cards} traditions={traditions} />
      </section>
      <Featured items={featured()} />
      <ContinueCard />
      <Library packs={cards} traditions={traditions} />
    </>
  );
}
