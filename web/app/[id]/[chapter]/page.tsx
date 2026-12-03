import Link from 'next/link';
import { notFound } from 'next/navigation';
import ChapterReader from '@/components/ChapterReader';
import ProgressTracker from '@/components/me/ProgressTracker';
import SaveButton from '@/components/me/SaveButton';
import TextFrame from '@/components/site/TextFrame';
import { chapterLabel, getPack, getVerses, listPacks, neighbours } from '@/lib/packs';

export const dynamicParams = false;
export function generateStaticParams() {
  return listPacks().flatMap((p) => p.chapters.map((c) => ({ id: p.id, chapter: c.key })));
}

export default async function ChapterPage({ params }: { params: Promise<{ id: string; chapter: string }> }) {
  const { id, chapter } = await params;
  const pack = getPack(id);
  const ch = pack?.chapters.find((c) => c.key === decodeURIComponent(chapter));
  if (!pack || !ch) notFound();
  const verses = getVerses(pack.id, ch.key);
  const { prev, next } = neighbours(pack, ch.key);
  const pager = (
    <div className="pager">
      {prev ? <Link prefetch={false} href={`/${pack.id}/${prev.key}/`}>← {chapterLabel(pack, prev)}</Link> : <span />}
      {next ? <Link prefetch={false} href={`/${pack.id}/${next.key}/`}>{chapterLabel(pack, next)} →</Link> : <span />}
    </div>
  );
  return (
    <TextFrame pack={pack} chapter>
      <header className="chapter-head">
        <div className="hero-dev">{pack.title_dev}</div>
        <h1>{chapterLabel(pack, ch)}</h1>
        <p className="lead">{ch.count} verses</p>
        <SaveButton item={{ key: `c:${pack.id}/${ch.key}`, kind: 'chapter', href: `/${pack.id}/${ch.key}/`,
          title: `${pack.title} · ${chapterLabel(pack, ch)}` }} />
        <ProgressTracker pack={pack.id} chapter={ch.key} title={`${pack.title} · ${chapterLabel(pack, ch)}`} />
      </header>
      <ChapterReader verses={verses} packId={pack.id} packTitle={pack.title} packDev={pack.title_dev}
        chapterLabel={chapterLabel(pack, ch)} group={pack.group} nextHref={next ? `/${pack.id}/${next.key}/?play` : undefined}
        nextLabel={next ? chapterLabel(pack, next) : undefined} />
      {pager}
    </TextFrame>
  );
}
