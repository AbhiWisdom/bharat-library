import Link from 'next/link';
import type { Manifest } from '@/lib/packs';
import { langOf, placeOf, scriptOf } from '@/lib/shelves';

// Wraps a text's pages: breadcrumbs through the wing structure, and the language/script of the original
// (sets the font for Gurmukhi or Tamil texts and the lang attribute for screen readers and search).
export default function TextFrame({ pack, chapter, children }:
  { pack: Manifest; chapter?: boolean; children: React.ReactNode }) {
  const { tradition, shelf } = placeOf(pack);
  return (
    <div className={`text-frame script-${scriptOf(pack)}`}>
      <nav className="crumbs">
        <Link prefetch={false} href="/granth/">Granth</Link>
        {' / '}<Link prefetch={false} href={`/granth/${tradition.id}/#${shelf.id}`}>{tradition.title}</Link>
        {chapter && <>{' / '}<Link prefetch={false} href={`/${pack.id}/`}>{pack.title}</Link></>}
      </nav>
      <div lang={langOf(pack)} className="text-original-scope">{children}</div>
    </div>
  );
}
