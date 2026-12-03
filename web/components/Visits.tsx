'use client';
import { useEffect, useState } from 'react';

// Visitor count written every 5 minutes by a cron job on the server (deploy/visits.py).
export default function Visits() {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    fetch('/stats.json', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && typeof d.visitors === 'number' && setN(d.visitors))
      .catch(() => {});
  }, []);
  if (n === null) return null;
  return <span className="visits">{n.toLocaleString('en-IN')} people have visited</span>;
}
