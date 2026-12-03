import type { Metadata } from 'next';
import MyLibrary from '@/components/me/MyLibrary';
import MyBooks from '@/components/books/MyBooks';
import '../home.css';

export const metadata: Metadata = { title: 'My library — Bharat Library' };

export default function MePage() {
  return (
    <>
      <section className="wing-head">
        <p className="home-kicker">My library</p>
        <h1>Your shelf.</h1>
        <p className="lead">Saved on this device. Sign in (top right) to keep it in sync on your phone, iPad and laptop.</p>
      </section>
      <MyLibrary />
      <MyBooks />
    </>
  );
}
