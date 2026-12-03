'use client';
// Who is signed in, asked once per page and shared: Account, the Listen buttons and the player all use it.
import { useEffect, useState } from 'react';

export type User = { name: string; email: string; picture?: string };
let me: Promise<User | null> | null = null;

export function getMe(fresh = false): Promise<User | null> {
  if (!me || fresh) me = fetch('/api/me', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  return me;
}

export function setMe(u: User | null) {
  me = Promise.resolve(u);
  window.dispatchEvent(new Event('bl-session'));
}

// Signed in? undefined while asking.
export function useSignedIn(): boolean | undefined {
  const [on, setOn] = useState<boolean | undefined>(undefined);
  useEffect(() => {
    const read = () => getMe().then((u) => setOn(!!u));
    read();
    window.addEventListener('bl-session', read);
    return () => window.removeEventListener('bl-session', read);
  }, []);
  return on;
}

export const openSignIn = () => window.dispatchEvent(new Event('bl-open-signin'));
