'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { WINGS } from '@/lib/wings';
import InstallApp from '../InstallApp';
import Account from './Account';
import './site.css';

// Library header: brand, the wings, install button. The current wing is underlined.
export default function Header() {
  const path = usePathname() || '/';
  const current = (href: string) => path.startsWith(href) ? 'on' : '';
  return (
    <header className="top">
      <Link prefetch={false} href="/" className="brand">
        <img src="/icons/icon-192.png" alt="" width={26} height={26} className="brand-mark" />
        Bharat Library
      </Link>
      <nav className="wings-nav" aria-label="Wings">
        {WINGS.map((w) => (
          <Link prefetch={false} key={w.id} href={w.href} className={current(w.href)}>
            {w.title}{w.status === 'soon' && <span className="soon-dot" title="Coming soon" />}
          </Link>
        ))}
      </nav>
      <Link prefetch={false} href="/me/" className={`me-link ${current('/me/')}`} title="My library">★<span> My library</span></Link>
      <InstallApp />
      <Account />
    </header>
  );
}
