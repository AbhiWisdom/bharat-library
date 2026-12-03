import ContinueCard from '@/components/me/ContinueCard';
import HomeSearch from '@/components/home/HomeSearch';
import LoveButton from '@/components/home/LoveButton';
import VerseOfDay from '@/components/home/VerseOfDay';
import WingDoors from '@/components/site/WingDoors';
import { libraryCards } from '@/lib/cards';
import { dailyVerses } from '@/lib/home';
import { WINGS } from '@/lib/wings';
import './home.css';

// The lobby of the whole library: name, one search, the doors to every wing, then "today" from the open wings.
export default function Lobby() {
  const cards = libraryCards();
  const verses = cards.reduce((s, c) => s + c.verses, 0);
  const open = WINGS.filter((w) => w.status === 'open').length;
  const counts = {
    granth: `${cards.length} texts · ${verses.toLocaleString('en-IN')} verses`,
  };
  return (
    <>
      <section className="lobby-hero">
        <p className="home-kicker">An open library of India</p>
        <h1>Bharat Library</h1>
        <p className="lead">Scripture and classics, school books and exam practice — to read, to listen to, and to keep
          offline on your phone. Free, with every source named.</p>
        <HomeSearch />
        <ContinueCard />
        <p className="lobby-stats">{WINGS.length} wings · {open} open now · {cards.length} texts</p>
      </section>
      <WingDoors counts={counts} />
      <LoveButton />
      <section className="today">
        <h2 className="group-title">Today in the library</h2>
        <div className="today-grid">
          <div>
            <p className="today-from">From the Granth wing</p>
            <VerseOfDay verses={dailyVerses()} />
          </div>
          <div className="today-next">
            <p className="today-from">From the Exams wing</p>
            <div className="today-soon">Question of the day — arrives with the NEET wing.</div>
          </div>
        </div>
      </section>
    </>
  );
}
