'use client';
import { useEffect, useRef, useState } from 'react';
import { getMe, setMe, type User } from '@/lib/session';
import { signedOut, syncWithServer } from '@/lib/userdata';

type GoogleId = { accounts: { id: {
  initialize: (o: { client_id: string; callback: (r: { credential: string }) => void }) => void;
  renderButton: (el: HTMLElement, o: Record<string, string>) => void;
} } };

function loadGoogle(): Promise<GoogleId> {
  const w = window as unknown as { google?: GoogleId };
  if (w.google) return Promise.resolve(w.google);
  return new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.onload = () => ok((window as unknown as { google: GoogleId }).google);
    s.onerror = fail;
    document.head.appendChild(s);
  });
}

// Optional sign-in. Everything on the site works without it; it keeps your place and, later, your private shelf.
export default function Account() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const slot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    getMe().then(setUser);
    const ask = () => { window.scrollTo({ top: 0, behavior: 'smooth' }); setOpen(true); };
    window.addEventListener('bl-open-signin', ask);
    return () => window.removeEventListener('bl-open-signin', ask);
  }, []);
  useEffect(() => { if (user) syncWithServer(); }, [user]);
  useEffect(() => {
    if (!open || user || !slot.current) return;
    Promise.all([fetch('/api/config').then((r) => r.json()), loadGoogle()]).then(([cfg, g]) => {
      g.accounts.id.initialize({ client_id: cfg.google_client_id, callback: async ({ credential }) => {
        const r = await fetch('/api/auth/google', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ credential }) });
        if (r.ok) { const u = await getMe(true); setUser(u); setMe(u); setOpen(false); }
      } });
      if (slot.current) g.accounts.id.renderButton(slot.current, { theme: 'outline', size: 'large', shape: 'pill' });
    }).catch(() => {});
  }, [open, user]);
  const signOut = async () => { await fetch('/api/logout', { method: 'POST' }); signedOut(); setUser(null); setMe(null); setOpen(false); };
  if (user === undefined) return null;
  return (
    <div className="account">
      {user ? (
        <button className="account-me" onClick={() => setOpen(!open)} aria-label="Your account">
          {user.picture ? <img src={user.picture} alt="" width={30} height={30} referrerPolicy="no-referrer" /> : user.name[0]}
        </button>
      ) : (
        <button className="account-in" onClick={() => setOpen(!open)}>Sign in</button>
      )}
      {open && (
        <div className="account-pop">
          {user ? (
            <>
              <b>{user.name}</b><span>{user.email}</span>
              <a href="/me/" className="account-link">My library — saved & continue reading</a>
              <button onClick={signOut}>Sign out</button>
            </>
          ) : (
            <>
              <b>Sign in — free</b>
              <span>Reading is open to all. Sign in to listen to the audio, keep your place across devices — and soon,
                a private shelf for your own EPUBs and audiobooks.</span>
              <div ref={slot} className="account-google" />
            </>
          )}
        </div>
      )}
    </div>
  );
}
