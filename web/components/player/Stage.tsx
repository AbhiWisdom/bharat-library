'use client';
import type { Verse } from '@/lib/packs';
import type { Phase } from './usePlayback';

// Which Devanagari line is being spoken, from how far the clip has played (by share of characters).
function activeLine(lines: string[], progress: number): number {
  const total = lines.reduce((s, l) => s + l.length, 0) || 1;
  let acc = 0;
  for (let k = 0; k < lines.length; k++) {
    acc += lines[k].length;
    if (progress <= acc / total) return k;
  }
  return lines.length - 1;
}

export default function Stage({ verse, phase, progress, label }: {
  verse: Verse; phase: Phase; progress: number; label: string;
}) {
  const lines = verse.dev.split('\n');
  const iast = verse.iast.split('\n');
  const live = phase === 'sa' ? activeLine(lines, progress) : lines.length;
  return (
    <div className="stage" key={verse.ref}>
      <div className="stage-ref">{label}</div>
      {verse.speaker && <div className="stage-speaker">{verse.speaker}</div>}
      <div className="stage-dev">
        {lines.map((l, k) => (
          <p key={k} className={`line ${k < live ? 'said' : k === live ? 'live' : ''}`}
             style={{ animationDelay: `${k * 0.18}s` }}>{l}</p>
        ))}
      </div>
      <div className="stage-iast">
        {iast.map((l, k) => <p key={k} style={{ animationDelay: `${0.35 + k * 0.18}s` }}>{l}</p>)}
      </div>
      {verse.en && (
        <p className={`stage-en ${phase === 'en' ? 'show' : ''}`}>{verse.en}</p>
      )}
    </div>
  );
}
