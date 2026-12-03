'use client';
// Saved items + reading progress. Local-first (localStorage, works offline and without an account);
// when signed in, merged with the server copy (/api/data) and kept in sync across devices.

// removed = a tombstone, so an item un-saved on one device stays un-saved after syncing with another.
export type Fav = { key: string; kind: 'text' | 'chapter' | 'verse'; href: string; title: string; sub?: string; at: number; removed?: boolean };
export type Place = { pack: string; chapter: string; ref?: string; href: string; title: string; at: number };
export type Data = { favourites: Fav[]; progress: Record<string, Place> };

const KEY = 'bl-userdata';
const EVENT = 'bl-userdata';
let signedIn = false;
let pushTimer: number | undefined;

export function load(): Data {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || '');
    return { favourites: d.favourites || [], progress: d.progress || {} };
  } catch {
    return { favourites: [], progress: {} };
  }
}

function save(d: Data, push = true) {
  localStorage.setItem(KEY, JSON.stringify(d));
  window.dispatchEvent(new Event(EVENT));
  if (push && signedIn) {
    clearTimeout(pushTimer);
    pushTimer = window.setTimeout(() => {
      fetch('/api/data', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(load()) })
        .catch(() => {});
    }, 1500);
  }
}

export function onChange(fn: () => void): () => void {
  window.addEventListener(EVENT, fn);
  window.addEventListener('storage', fn);
  return () => { window.removeEventListener(EVENT, fn); window.removeEventListener('storage', fn); };
}

export function isFav(key: string): boolean {
  return load().favourites.some((f) => f.key === key && !f.removed);
}

export function saved(): Fav[] {
  return load().favourites.filter((f) => !f.removed);
}

export function toggleFav(f: Omit<Fav, 'at' | 'removed'>): boolean {
  const d = load();
  const on = !isFav(f.key);
  d.favourites = [{ ...f, at: Date.now(), removed: !on }, ...d.favourites.filter((x) => x.key !== f.key)];
  save(d);
  return on;
}

export function setPlace(p: Omit<Place, 'at'>) {
  const d = load();
  const old = d.progress[p.pack];
  if (old && old.chapter === p.chapter && old.ref === p.ref) return;
  d.progress[p.pack] = { ...p, at: Date.now() };
  save(d);
}

export function recent(n = 10): Place[] {
  return Object.values(load().progress).sort((a, b) => b.at - a.at).slice(0, n);
}

// Signed in: favourites are a union (newest wins per key), progress keeps the latest place per text.
export async function syncWithServer() {
  const r = await fetch('/api/data').catch(() => null);
  if (!r || !r.ok) return;
  signedIn = true;
  const server: Data = await r.json();
  const local = load();
  const favs = new Map<string, Fav>();
  [...(server.favourites || []), ...local.favourites].forEach((f) => {
    const cur = favs.get(f.key);
    if (!cur || f.at > cur.at) favs.set(f.key, f);
  });
  const progress = { ...(server.progress || {}) };
  Object.values(local.progress).forEach((p) => { if (!progress[p.pack] || p.at > progress[p.pack].at) progress[p.pack] = p; });
  const merged = { favourites: [...favs.values()].sort((a, b) => b.at - a.at), progress };
  save(merged, false);
  fetch('/api/data', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(merged) })
    .catch(() => {});
}

export function signedOut() {
  signedIn = false;
}
