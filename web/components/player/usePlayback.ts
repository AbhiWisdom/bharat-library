'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Clip, Verse } from '@/lib/packs';
import { voiceFailed } from '@/components/site/VoiceNote';

export type Phase = 'sa' | 'en';
const GAP_MS = 700;

// Seconds a verse stays on screen when it has no audio: about a calm reading pace.
const readTime = (text: string) => Math.max(4, text.length * 0.06);

export function usePlayback(verses: Verse[], voice = true) {
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<Phase>('sa');
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const [progress, setProgress] = useState(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const timer = useRef<number | null>(null);
  const broken = useRef(new Set<string>()); // clips that failed (voice limit, offline): read at reading pace
  const [, setBrokenN] = useState(0);

  const verse = verses[i];
  const raw: Clip | undefined = phase === 'sa' ? verse?.audio?.sa : verse?.audio?.en;
  const clip = voice && raw && !broken.current.has(raw.src) ? raw : undefined; // signed out: slides at reading pace

  const clearTimer = () => {
    if (timer.current) cancelAnimationFrame(timer.current);
    timer.current = null;
  };

  const advance = useCallback(() => {
    setProgress(1);
    window.setTimeout(() => {
      setProgress(0);
      if (phase === 'sa' && verse?.en) return setPhase('en');
      if (i + 1 >= verses.length) {
        setPlaying(false);
        return setDone(true);
      }
      setPhase('sa');
      setI(i + 1);
    }, GAP_MS);
  }, [phase, verse, i, verses.length]);

  useEffect(() => {
    if (!audio.current) audio.current = new Audio();
    const a = audio.current;
    clearTimer();
    if (!playing || !verse) {
      a.pause();
      return;
    }
    if (clip) {
      if (!a.src.endsWith(clip.src)) a.src = clip.src;
      a.ontimeupdate = () => setProgress(a.duration ? a.currentTime / a.duration : 0);
      a.onended = advance;
      const fail = () => { broken.current.add(clip.src); setBrokenN((n) => n + 1); voiceFailed(); };
      a.onerror = fail;
      a.play().catch((e) => (e?.name === 'NotAllowedError' ? setPlaying(false) : fail()));
      // Warm the next clip so a live (made-on-first-play) one is ready when this ends.
      const nxt = phase === 'sa' && verse.en ? verse.audio?.en : verses[i + 1]?.audio?.sa;
      if (nxt?.live && !broken.current.has(nxt.src)) fetch(nxt.src).catch(() => {});
      return () => { a.onended = null; a.ontimeupdate = null; a.onerror = null; };
    }
    // No audio for this part: hold it on screen for a reading pace.
    const text = phase === 'sa' ? verse.dev : verse.en || '';
    const total = readTime(text) * 1000;
    const begin = performance.now() - progress * total;
    const tick = (now: number) => {
      const p = Math.min(1, (now - begin) / total);
      setProgress(p);
      if (p >= 1) return advance();
      timer.current = requestAnimationFrame(tick);
    };
    timer.current = requestAnimationFrame(tick);
    return clearTimer;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, i, phase, clip?.src]); // clip changes when a src breaks too

  useEffect(() => () => { audio.current?.pause(); clearTimer(); }, []);

  const jump = (to: number) => {
    if (to < 0 || to >= verses.length) return;
    audio.current?.pause();
    if (audio.current) audio.current.src = '';
    setDone(false);
    setProgress(0);
    setPhase('sa');
    setI(to);
  };

  // iPhone/iPad Safari plays audio only if play() runs inside the tap itself, so the tap
  // starts the current clip right here; the effect then finds it already playing.
  const playNow = (clipSrc?: string) => {
    if (!audio.current) audio.current = new Audio();
    const a = audio.current;
    if (!clipSrc) return;
    if (!a.src.endsWith(clipSrc)) a.src = clipSrc;
    a.play().catch(() => {});
  };

  return {
    i, verse, phase, playing, started, done, progress,
    start: () => { if (voice) playNow(verses[i]?.audio?.sa?.src); setStarted(true); setPlaying(true); },
    toggle: () => {
      if (!playing) playNow(clip?.src);
      setPlaying((p) => !p);
    },
    next: () => jump(i + 1),
    prev: () => jump(i - 1),
    restart: () => { jump(0); if (voice) playNow(verses[0]?.audio?.sa?.src); setPlaying(true); },
  };
}
