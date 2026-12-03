'use client';
import { useEffect, useRef, useState } from 'react';

// Background bed by shelf: tanpura for Veda/Upanishad/Darshana, bell for Itihasa/Purana/Bhakti,
// singing bowl for Bauddha/Jaina, low drone for Shaiva/Tantra. Files come from ingest/beds.py.
const BY_GROUP: Record<string, string> = {
  Itihasa: 'temple', Purana: 'temple', 'Bhakti & Stotra': 'temple',
  'Bauddha & Jaina': 'bowl', Shaiva: 'deep', 'Tantra & Agama': 'deep',
};
const BY_ID: Record<string, string> = { 'bhagavad-gita': 'tanpura', 'ashtavakra-gita': 'tanpura', 'yoga-sutras': 'tanpura' };
const LEVEL = 1; // the bed files are mixed quiet already (ingest/beds.py)

export function useBed(group?: string, packId?: string) {
  const el = useRef<HTMLAudioElement | null>(null);
  const fade = useRef<number | null>(null);
  const [on, setOn] = useState(true);
  useEffect(() => { setOn(localStorage.getItem('granth-bed') !== 'off'); }, []);

  const ramp = (to: number, then?: () => void) => {
    const a = el.current;
    if (!a) return;
    if (fade.current) clearInterval(fade.current);
    fade.current = window.setInterval(() => {
      const next = a.volume + (to > a.volume ? 0.02 : -0.02);
      if (Math.abs(to - a.volume) <= 0.02) {
        a.volume = to;
        clearInterval(fade.current!);
        then?.();
      } else a.volume = Math.min(1, Math.max(0, next));
    }, 60);
  };

  // Must be called from the tap itself (iPhone/iPad only start audio inside a user gesture).
  const play = (want = on) => {
    if (!want) return;
    if (!el.current) {
      el.current = new Audio(`/beds/${BY_ID[packId || ''] || BY_GROUP[group || ''] || 'tanpura'}.mp3`);
      el.current.loop = true;
      el.current.volume = 0;
    }
    el.current.play().catch(() => {});
    ramp(LEVEL);
  };
  const pause = () => ramp(0, () => el.current?.pause());
  const toggle = (playing: boolean) => {
    const next = !on;
    setOn(next);
    localStorage.setItem('granth-bed', next ? 'on' : 'off');
    if (next && playing) play(true);
    if (!next) pause();
  };
  useEffect(() => () => { el.current?.pause(); if (fade.current) clearInterval(fade.current); }, []);
  return { on, play, pause, toggle };
}
