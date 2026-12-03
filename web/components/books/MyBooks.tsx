'use client';
import { useEffect, useState } from 'react';
import { listBooks, removeBook, size, type Shelf } from '@/lib/books';
import { openSignIn, useSignedIn } from '@/lib/session';
import UploadBook from './UploadBook';
import './books.css';

// "My books" on the My library page: the reader's own EPUBs and audiobooks, seen by no one else.
export default function MyBooks() {
  const signedIn = useSignedIn();
  const [shelf, setShelf] = useState<Shelf | null>(null);
  const load = () => listBooks().then(setShelf);
  useEffect(() => { if (signedIn) load(); }, [signedIn]);

  const drop = async (id: string, title: string) => {
    if (!confirm(`Remove “${title}” from your books?`)) return;
    await removeBook(id);
    load();
  };

  return (
    <section className="me-section mb">
      <h2 className="group-title">My books {shelf && <span>{shelf.books.length}</span>}</h2>
      <p className="lead mb-note">
        Add your own EPUB books and audiobooks. They stay private — only you can open them, nobody else can see or
        find them.
      </p>
      {signedIn === false && (
        <button className="mb-btn" onClick={openSignIn}>Sign in to add your books</button>
      )}
      {signedIn && (
        <>
          <UploadBook onDone={load} />
          {shelf && shelf.books.length > 0 && (
            <div className="mb-grid">{shelf.books.map((b) => (
              <div key={b.id} className="mb-card">
                <a href={`/me/book/?id=${b.id}`} className="mb-open">
                  <span className="mb-icon">{b.kind === 'epub' ? '📖' : '🎧'}</span>
                  <b>{b.title}</b>
                  {b.author && <span className="mb-author">{b.author}</span>}
                  <span className="mb-meta">{b.kind === 'epub' ? 'EPUB' : b.ext.toUpperCase()} · {size(b.size)}
                    {b.position ? ' · continue →' : ''}</span>
                </a>
                <button className="mb-x" title="Remove" onClick={() => drop(b.id, b.title)}>×</button>
              </div>
            ))}</div>
          )}
          {shelf && <p className="mb-space">{size(shelf.used)} of {size(shelf.quota)} used</p>}
        </>
      )}
    </section>
  );
}
