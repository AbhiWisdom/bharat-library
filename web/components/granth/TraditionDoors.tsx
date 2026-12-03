import Link from 'next/link';
import type { PackCard, TraditionView } from '@/lib/cards';
import './granth.css';

// A door per tradition, with how many texts are open in it (or that it is being prepared).
export default function TraditionDoors({ cards, traditions }: { cards: PackCard[]; traditions: TraditionView[] }) {
  return (
    <nav className="trad-doors" aria-label="Traditions">
      {traditions.map((t) => {
        const n = cards.filter((c) => c.tradition === t.id).length;
        return (
          <Link prefetch={false} key={t.id} href={`/granth/${t.id}/`} className="trad-door">
            <span className="tradition-native">{t.native}</span>
            <b>{t.title}</b>
            <span>{n ? `${n} text${n > 1 ? 's' : ''}` : 'Being prepared'}</span>
          </Link>
        );
      })}
    </nav>
  );
}
