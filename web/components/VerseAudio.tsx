'use client';
import { useRef, useState } from 'react';
import type { Verse } from '@/lib/packs';
import { useBed } from './player/useBed';
import { voiceFailed } from './site/VoiceNote';
import { openSignIn, useSignedIn } from '@/lib/session';

// One "Listen" button per verse: Sanskrit, then the meaning, with the background bed. One verse at a time.
export function useVerseAudio(group?: string, packId?: string) {
  const bed = useBed(group, packId);
  const el = useRef<HTMLAudioElement | null>(null);
  const [now, setNow] = useState<string | null>(null);

  const stop = () => {
    el.current?.pause();
    setNow(null);
    bed.pause();
  };
  const play = (v: Verse) => {
    if (now === v.ref) return stop();
    if (!el.current) el.current = new Audio();
    const a = el.current;
    const clips = [v.audio?.sa?.src, v.audio?.en?.src].filter(Boolean) as string[];
    let k = 0;
    a.onended = () => {
      k += 1;
      if (k < clips.length) { a.src = clips[k]; a.play().catch(stop); } else stop();
    };
    a.onerror = () => { stop(); voiceFailed(); }; // not voiced yet + signed out, or limit: stop and say why
    a.src = clips[0];
    a.play().catch(stop); // inside the tap: iPhone allows it
    bed.play();
    setNow(v.ref);
  };
  return { now, play };
}

export default function ListenButton({ v, now, onPlay }: { v: Verse; now: string | null; onPlay: (v: Verse) => void }) {
  const signedIn = useSignedIn();
  if (!v.audio?.sa || signedIn === undefined) return null;
  if (!signedIn) return <button className="listen" onClick={openSignIn}>🔒 Login to listen</button>;
  const on = now === v.ref;
  return (
    <button className={`listen ${on ? 'on' : ''}`} onClick={() => onPlay(v)}>
      {on ? '❚❚ Pause' : '▶ Listen'}
    </button>
  );
}
