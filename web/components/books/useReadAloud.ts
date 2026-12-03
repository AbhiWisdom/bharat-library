'use client';
// Read aloud with the device's own voice (speechSynthesis): free, offline-capable, and the book's text never leaves
// the reader's device — no TTS service sees it. Reads the current chapter sentence by sentence, then asks for the next.
import { useCallback, useEffect, useRef, useState } from 'react';

export function useReadAloud(getText: () => string, onEnd: () => Promise<boolean>) {
  const [on, setOn] = useState(false);
  const [rate, setRate] = useState(1);
  const alive = useRef(false);
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const speak = useCallback(async () => {
    while (alive.current) {
      const parts = getText().replace(/\s+/g, ' ').match(/[^.!?।]+[.!?।]*\s*/g) || [];
      for (const p of parts) {
        if (!alive.current) return;
        await new Promise<void>((done) => {
          const u = new SpeechSynthesisUtterance(p.trim());
          u.rate = rate;
          u.lang = document.documentElement.lang || 'en';
          u.onend = u.onerror = () => done();
          speechSynthesis.speak(u);
        });
      }
      if (!alive.current || !(await onEnd())) break;
    }
    alive.current = false;
    setOn(false);
  }, [getText, onEnd, rate]);

  const toggle = () => {
    if (alive.current) { alive.current = false; speechSynthesis.cancel(); setOn(false); return; }
    alive.current = true;
    setOn(true);
    speak();
  };

  useEffect(() => () => { alive.current = false; if (supported) speechSynthesis.cancel(); }, [supported]);
  return { on, toggle, rate, setRate, supported };
}
