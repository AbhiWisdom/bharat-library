import type { Metadata } from 'next';
import BookOpen from '@/components/books/BookOpen';

export const metadata: Metadata = { title: 'My book — Bharat Library', robots: { index: false, follow: false } };

export default function MyBookPage() {
  return <BookOpen />;
}
