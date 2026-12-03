import type { Metadata } from 'next';
import WingSoon from '@/components/site/WingSoon';
import { wing } from '@/lib/wings';
import '../home.css';

export const metadata: Metadata = { title: `${wing('exams').title} — Bharat Library` };

export default function Page() {
  return <WingSoon w={wing('exams')} />;
}
