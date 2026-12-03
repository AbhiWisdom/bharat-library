'use client';
import { useRef, useState } from 'react';
import { uploadBook } from '@/lib/books';

// Pick an EPUB or audiobook and send it to the reader's private shelf, with progress.
export default function UploadBook({ onDone }: { onDone: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [msg, setMsg] = useState('');

  const send = async (files: FileList | null) => {
    if (!files?.length) return;
    setMsg('');
    for (const f of Array.from(files)) {
      setProgress(0);
      try {
        await uploadBook(f, setProgress);
        setMsg(`Added “${f.name}”`);
      } catch (e) {
        setMsg(`${f.name}: ${(e as Error).message}`);
      }
    }
    setProgress(null);
    if (input.current) input.current.value = '';
    onDone();
  };

  return (
    <div className="mb-upload">
      <input ref={input} type="file" multiple hidden accept=".epub,.mp3,.m4a,.m4b,application/epub+zip,audio/*"
        onChange={(e) => send(e.target.files)} />
      <button className="mb-btn" disabled={progress !== null} onClick={() => input.current?.click()}>
        {progress === null ? '+ Add a book' : `Uploading ${Math.round(progress * 100)}%`}
      </button>
      <span className="mb-hint">EPUB up to 50 MB · MP3 / M4A / M4B audiobook up to 400 MB</span>
      {progress !== null && <div className="mb-bar"><i style={{ width: `${progress * 100}%` }} /></div>}
      {msg && <p className="mb-msg">{msg}</p>}
    </div>
  );
}
