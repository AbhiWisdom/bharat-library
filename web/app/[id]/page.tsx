import Link from 'next/link';
import { notFound } from 'next/navigation';
import ContinueCard from '@/components/me/ContinueCard';
import SaveButton from '@/components/me/SaveButton';
import TextFrame from '@/components/site/TextFrame';
import { LANGS, langOf } from '@/lib/shelves';
import { getPack, groupChapters, listPacks, voicedChapters } from '@/lib/packs';

export const dynamicParams = false;
export function generateStaticParams() {
  return listPacks().map((p) => ({ id: p.id }));
}

export default async function PackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pack = getPack(id);
  if (!pack) notFound();
  const groups = groupChapters(pack);
  const voiced = voicedChapters(pack.id);
  return (
    <TextFrame pack={pack}>
      <section className="hero small">
        <div className="hero-dev">{pack.title_dev}</div>
        <h1>{pack.title}</h1>
        <div className="head-actions">
          <SaveButton item={{ key: `t:${pack.id}`, kind: 'text', href: `/${pack.id}/`, title: pack.title }} />
          <ContinueCard pack={pack.id} />
        </div>
        <p className="lead">
          {LANGS[langOf(pack)]} · {pack.verse_count.toLocaleString('en-IN')} verses · {pack.chapters.length} chapters
          {pack.has_english > 0 && ` · English for ${pack.has_english.toLocaleString('en-IN')}`}
        </p>
        {pack.note && <p className="source">{pack.note}</p>}
        {voiced.size > 0 && <p className="source">🔊 Voice for {voiced.size} chapter{voiced.size > 1 ? 's' : ''} so far — the rest play as slides.</p>}
        {pack.source?.licence && <p className="source">Source: {pack.source.title || pack.source.url || ''} — {pack.source.licence}</p>}
      </section>
      {groups.map((g) => (
        <section key={g.title || 'all'} className="ch-group">
          {g.title && <h2 className="ch-group-title">{g.title}<span>{g.items.reduce((s, x) => s + x.ch.count, 0)} verses</span></h2>}
          <div className={g.title ? 'chips' : 'chapters'}>
            {g.items.map(({ ch, short }) => (
              <Link prefetch={false} key={ch.key} href={`/${pack.id}/${ch.key}/`} className={g.title ? 'chip' : 'chapter'}>
                <span>{short}{voiced.has(ch.key) && <span className="voiced" title="Has voice"> 🔊</span>}</span>
                {!g.title && <span className="count">{ch.count}</span>}
              </Link>
            ))}
          </div>
        </section>
      ))}
    </TextFrame>
  );
}
