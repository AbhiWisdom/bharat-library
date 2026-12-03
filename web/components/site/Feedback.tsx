'use client';
import { useState } from 'react';

const KINDS = [['bug', 'Something broken'], ['idea', 'Idea'], ['text', 'Error in a text'], ['other', 'Other']];

// Floating "Feedback": signed-in readers write to the owner. Guests are asked to sign in.
export default function Feedback() {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState('bug');
  const [msg, setMsg] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'guest' | 'error'>('idle');
  const [err, setErr] = useState('');
  const send = async () => {
    setState('sending');
    const r = await fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, message: msg, page: location.pathname + location.hash }) }).catch(() => null);
    if (r?.ok) { setState('sent'); setMsg(''); return; }
    if (r?.status === 401) return setState('guest');
    setErr((await r?.json().catch(() => null))?.detail || 'Could not send — please try again.');
    setState('error');
  };
  return (
    <div className="fb">
      {open && (
        <div className="fb-pop">
          {state === 'sent' ? <p><b>Thank you.</b> It reached the person who builds this library.</p>
            : state === 'guest' ? <p>Please <b>Sign in</b> (top right) to send feedback — it lets us reply and fix it.</p>
              : (
                <>
                  <b>Send feedback</b>
                  <div className="fb-kinds">{KINDS.map(([k, label]) => (
                    <button key={k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>{label}</button>
                  ))}</div>
                  <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={4} maxLength={4000}
                    placeholder="What happened, or what would make this better? The page you are on is sent with it." />
                  {state === 'error' && <span className="fb-err">{err}</span>}
                  <button className="fb-send" disabled={msg.trim().length < 3 || state === 'sending'} onClick={send}>
                    {state === 'sending' ? 'Sending…' : 'Send'}</button>
                </>
              )}
        </div>
      )}
      <button className="fb-btn" onClick={() => { setOpen(!open); if (state !== 'sending') setState('idle'); }}>
        {open ? 'Close' : 'Feedback'}</button>
    </div>
  );
}
