'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

// One search box on the lobby; it opens the Granth wing filtered (other wings join as they open).
export default function HomeSearch() {
  const [q, setQ] = useState('');
  const router = useRouter();
  return (
    <form className="home-search" onSubmit={(e) => { e.preventDefault(); router.push(`/granth/?q=${encodeURIComponent(q)}`); }}>
      <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the library"
        placeholder="Search the library — Gita, Rigveda, Dhammapada, Shankara…" />
      <button type="submit">Search</button>
    </form>
  );
}
