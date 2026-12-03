import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="hero">
      <h1>This page is not in the library.</h1>
      <p className="lead"><Link prefetch={false} href="/">Back to all texts →</Link></p>
    </section>
  );
}
