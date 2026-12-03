// My Books: the signed-in reader's own EPUBs and audiobooks. Private: every call carries the session cookie and
// the server only ever answers for the owner (api/books.py).
export type Book = {
  id: string; kind: 'epub' | 'audio'; ext: string; title: string; author: string;
  size: number; created: number; position: string; opened: number;
};
export type Shelf = { books: Book[]; used: number; quota: number };

const opts: RequestInit = { credentials: 'same-origin' };

export async function listBooks(): Promise<Shelf | null> {
  const r = await fetch('/api/books', opts).catch(() => null);
  return r && r.ok ? r.json() : null;
}

export const fileUrl = (id: string) => `/api/books/${id}/file`;

export function savePosition(id: string, pos: string) {
  return fetch(`/api/books/${id}/position`, {
    ...opts, method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pos }), keepalive: true,
  }).catch(() => null);
}

export function removeBook(id: string) {
  return fetch(`/api/books/${id}`, { ...opts, method: 'DELETE' });
}

// XHR, not fetch, so the page can show upload progress.
export function uploadBook(file: File, onProgress: (p: number) => void): Promise<Book> {
  return new Promise((ok, fail) => {
    const x = new XMLHttpRequest();
    x.open('POST', `/api/books/upload?name=${encodeURIComponent(file.name)}`);
    x.withCredentials = true;
    x.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    x.onload = () => {
      if (x.status === 200) return ok(JSON.parse(x.responseText));
      let why = 'Upload failed';
      try { why = JSON.parse(x.responseText).detail || why; } catch { /* nginx page */ }
      if (x.status === 413) why = 'File too big — EPUB up to 50 MB, audio up to 400 MB, 1 GB in all';
      fail(new Error(why));
    };
    x.onerror = () => fail(new Error('Network error — try again'));
    x.send(file);
  });
}

export const size = (b: number) => b > 1 << 30 ? `${(b / (1 << 30)).toFixed(1)} GB`
  : b > 1 << 20 ? `${(b / (1 << 20)).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;
