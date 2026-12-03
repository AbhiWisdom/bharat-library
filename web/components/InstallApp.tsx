'use client';
import { useEffect, useState } from 'react';

type Prompt = Event & { prompt: () => Promise<void> };

// Registers the service worker and offers "Install app" (Chrome/Edge/Android) or a tip (iPhone/iPad).
export default function InstallApp() {
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [ios, setIos] = useState(false);
  const [tip, setTip] = useState(false);
  const [installed, setInstalled] = useState(true);

  useEffect(() => {
    if ('serviceWorker' in navigator && location.hostname !== 'localhost') navigator.serviceWorker.register('/sw.js');
    const standalone = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone;
    setInstalled(!!standalone);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
    const onPrompt = (e: Event) => { e.preventDefault(); setPrompt(e as Prompt); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', () => setInstalled(true));
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  if (installed || (!prompt && !ios)) return null;
  return (
    <span className="install">
      <button onClick={() => (prompt ? prompt.prompt().then(() => setPrompt(null)) : setTip((t) => !t))}>
        ⤓ Install app
      </button>
      {tip && <span className="install-tip">Tap <b>Share</b> → <b>Add to Home Screen</b></span>}
    </span>
  );
}
