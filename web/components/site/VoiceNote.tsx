'use client';
import { useEffect, useState } from 'react';
import { getMe, openSignIn } from '@/lib/session';

// When a verse's voice can't play (not made yet and signed out, or today's allowance used), say why — once.
export const voiceFailed = () => window.dispatchEvent(new Event('bl-voice-fail'));

export default function VoiceNote() {
  const [msg, setMsg] = useState('');
  useEffect(() => {
    let shown = false;
    const on = async () => {
      if (shown) return;
      shown = true;
      const u = await getMe();
      setMsg(!u ? 'login' : 'Voice is resting for today — verses play at reading pace. It comes back tomorrow.');
      window.setTimeout(() => setMsg(''), 9000);
    };
    window.addEventListener('bl-voice-fail', on);
    return () => window.removeEventListener('bl-voice-fail', on);
  }, []);
  if (!msg) return null;
  if (msg === 'login') {
    return (
      <div className="voice-note" role="status">
        🔒 Login to listen audio — reading stays free.{' '}
        <button className="voice-note-btn" onClick={() => { setMsg(''); openSignIn(); }}>Sign in</button>
      </div>
    );
  }
  return <div className="voice-note" role="status" onClick={() => setMsg('')}>🔊 {msg}</div>;
}
