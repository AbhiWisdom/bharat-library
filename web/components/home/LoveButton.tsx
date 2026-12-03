'use client';
import { useEffect, useState } from 'react';

type Heart = { id: number; x: number };

// "Show some love": every tap is logged by the server (GET /love) and counted every 5 minutes into
// /stats.json (deploy/visits.py, max 50 per visitor per day). The number moves at once on your screen.
export default function LoveButton() {
  const [total, setTotal] = useState<number | null>(null);
  const [mine, setMine] = useState(0);
  const [hearts, setHearts] = useState<Heart[]>([]);
  useEffect(() => {
    fetch('/stats.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null))
      .then((d) => setTotal(typeof d?.loves === 'number' ? d.loves : 0)).catch(() => setTotal(0));
  }, []);
  const tap = () => {
    setMine((m) => m + 1);
    const id = Date.now() + Math.random();
    setHearts((h) => [...h.slice(-12), { id, x: Math.random() * 60 - 30 }]);
    setTimeout(() => setHearts((h) => h.filter((x) => x.id !== id)), 1200);
    fetch(`/love?t=${Date.now()}`, { cache: 'no-store', keepalive: true }).catch(() => {});
  };
  return (
    <section className="love">
      <button className="love-btn" onClick={tap} aria-label="Send love to the library">
        <span className="love-heart">❤</span>
        {hearts.map((h) => <span key={h.id} className="love-float" style={{ left: `calc(50% + ${h.x}px)` }}>❤</span>)}
      </button>
      <div className="love-text">
        <b>{total === null ? '…' : (total + mine).toLocaleString('en-IN')}</b> taps of love
        <span>Love this library? Tap the heart as much as you like — it tells us people want it to grow.</span>
      </div>
    </section>
  );
}
