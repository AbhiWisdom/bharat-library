"""Synthesise the soft background beds for Play mode (no samples, no copyright): 60 s seamless loops.

  python3 ingest/beds.py web/public/beds
tanpura  Pa-Sa-Sa-Sa drone (Veda, Upanishad, Gita, Vedanta, Yoga, Darshana)
temple   tanpura + a distant temple bell (Itihasa, Purana, Bhakti)
bowl     singing bowl (Bauddha & Jaina)
deep     low drone + bowl (Shaiva, Tantra & Agama)
"""
import subprocess
import sys
from pathlib import Path

import numpy as np

SR = 44100
LEN = 60.0
SA = 138.59  # C#3
N = int(SR * LEN)
t_full = np.arange(N) / SR


def add_wrapped(buf: np.ndarray, start: float, sig: np.ndarray) -> None:
    """Mix sig into buf at start, wrapping the tail to the beginning so the loop is seamless."""
    i = int(start * SR) % N
    idx = (np.arange(len(sig)) + i) % N
    np.add.at(buf, idx, sig)


def pluck(freq: float, dur: float = 7.0) -> np.ndarray:
    t = np.arange(int(SR * dur)) / SR
    out = np.zeros_like(t)
    for h in range(1, 18):
        # jawari: upper harmonics swell a little after the pluck, then fade slower than a plain string
        swell = 1 - np.exp(-t * (2 + h * 0.6))
        amp = (1 / h ** 1.1) * (0.35 + 0.65 * swell) * np.exp(-t * (0.45 + h * 0.05))
        out += amp * np.sin(2 * np.pi * freq * h * t * (1 + 0.0004 * np.sin(2 * np.pi * 0.3 * t)))
    return out * np.minimum(1, t / 0.01)


def tanpura() -> np.ndarray:
    buf = np.zeros(N)
    cycle = [SA * 0.75, SA, SA, SA * 0.5]  # Pa (mandra), Sa, Sa, Sa (mandra)
    step = 1.25
    for k in range(int(LEN / step)):
        add_wrapped(buf, k * step, pluck(cycle[k % 4]) * (0.9 if k % 4 else 1.0))
    return buf


def bell(freq: float = 392.0, dur: float = 9.0) -> np.ndarray:
    t = np.arange(int(SR * dur)) / SR
    parts = [(1.0, 1.0, 0.9), (2.0, 0.5, 1.4), (2.76, 0.35, 1.9), (5.4, 0.18, 3.2), (8.93, 0.08, 4.5)]
    return sum(a * np.exp(-t * d) * np.sin(2 * np.pi * freq * r * t) for r, a, d in parts) * np.minimum(1, t / 0.004)


def bowl(freq: float = 220.0, dur: float = 22.0) -> np.ndarray:
    t = np.arange(int(SR * dur)) / SR
    beat = np.sin(2 * np.pi * freq * t) + np.sin(2 * np.pi * (freq + 1.3) * t)  # slow beating
    upper = 0.35 * np.sin(2 * np.pi * freq * 2.71 * t) * np.exp(-t * 0.35)
    return (0.5 * beat + upper) * np.exp(-t * 0.16) * np.minimum(1, t / 0.02)


def drone() -> np.ndarray:
    lfo = 0.75 + 0.25 * np.sin(2 * np.pi * t_full / LEN * 2)  # 2 swells per loop -> seamless
    return lfo * sum((1 / h ** 1.5) * np.sin(2 * np.pi * SA * 0.5 * h * t_full) for h in range(1, 8))


def make(name: str) -> np.ndarray:
    if name == 'tanpura':
        return tanpura()
    if name == 'temple':
        b = tanpura()
        for at in (6.0, 36.0):
            add_wrapped(b, at, bell() * 0.5)
        return b
    if name == 'bowl':
        b = np.zeros(N)
        for at in (2.0, 22.0, 42.0):
            add_wrapped(b, at, bowl())
        return b
    b = drone()
    for at in (10.0, 40.0):
        add_wrapped(b, at, bowl(165.0) * 0.8)
    return b


def write(sig: np.ndarray, out: Path) -> None:
    # Quiet in the file itself: iPhone ignores audio.volume, so the bed must already sit under the voice.
    sig = sig / (np.sqrt(np.mean(sig ** 2)) + 1e-9) * 0.03  # ~13 dB under the voice
    sig = np.clip(sig, -0.95, 0.95)
    d = int(SR * 0.012)  # tiny stereo offset for width
    stereo = np.stack([sig, np.roll(sig, d)], axis=1)
    pcm = (stereo * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-',
                    '-af', 'lowpass=f=6000', '-b:a', '96k', str(out)], input=pcm, check=True)


if __name__ == '__main__':
    dest = Path(sys.argv[1])
    dest.mkdir(parents=True, exist_ok=True)
    for name in ('tanpura', 'temple', 'bowl', 'deep'):
        write(make(name), dest / f'{name}.mp3')
        print(name, (dest / f'{name}.mp3').stat().st_size // 1024, 'KB')
