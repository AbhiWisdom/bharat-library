'use client';
import { useEffect, useState } from 'react';
import { listBooks, type Book } from '@/lib/books';
import { openSignIn, useSignedIn } from '@/lib/session';
import AudioBook from './AudioBook';
import EpubReader from './EpubReader';
import './books.css';

// /me/book/?id=… — opens one of the reader's own books. Anyone else gets "not found".
export default function BookOpen() {
  const signedIn = useSignedIn();
  const [book, setBook] = useState<Book | null | undefined>(undefined);
  useEffect(() => {
    if (!signedIn) return;
    const id = new URLSearchParams(location.search).get('id');
    listBooks().then((s) => setBook(s?.books.find((b) => b.id === id) || null));
  }, [signedIn]);

  if (signedIn === false) return (
    <div className="mb-gate"><p className="lead">Your books open only for you.</p>
      <button className="mb-btn" onClick={openSignIn}>Sign in</button></div>
  );
  if (book === null) return <div className="mb-gate"><p className="lead">This book is not on your shelf.</p><a href="/me/">← My library</a></div>;
  if (!book) return <p className="er-status">Opening…</p>;
  return book.kind === 'epub' ? <EpubReader book={book} /> : <AudioBook book={book} />;
}
