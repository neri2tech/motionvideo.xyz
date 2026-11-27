"""Writes public/buildozify/music.wav, the bed for BuildozifyHype.

Synthesised from scratch (no samples, no recordings), so it carries no licence.
120 BPM, so one beat is 15 frames at 30 fps and every cut in
src/buildozify/timeline.ts can sit on a beat.

    python3 -I scripts/buildozify-music.py
"""

import os
import wave

import numpy as np

SR = 48000
BPM = 120
BEAT = 60 / BPM
import sys

# Seconds, matching src/buildozify/timeline.ts (hype) or story.ts (story):
#   python3 -I scripts/buildozify-music.py [LENGTH DROP END OUT]
LENGTH = float(sys.argv[1]) if len(sys.argv) > 1 else 24.0
DROP = float(sys.argv[2]) if len(sys.argv) > 2 else 10.0  # the beat comes in
END = float(sys.argv[3]) if len(sys.argv) > 3 else 20.0  # beat stops, pad rings out
NAME = sys.argv[4] if len(sys.argv) > 4 else "music.wav"

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(root, "public", "buildozify", NAME)

n = int(SR * LENGTH)
t = np.arange(n) / SR
mix = np.zeros((n, 2))


def note(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def env(length, attack, release):
    s = np.ones(length)
    a = max(1, int(attack * SR))
    r = max(1, int(release * SR))
    s[:a] = np.linspace(0, 1, a)
    s[-r:] *= np.linspace(1, 0, r)
    return s


def add(sig, start, pan=0.0, gain=1.0):
    i = int(start * SR)
    if i >= n:
        return
    sig = sig[: n - i] * gain
    mix[i : i + len(sig), 0] += sig * (1 - pan) / 2 * 2 ** 0.5
    mix[i : i + len(sig), 1] += sig * (1 + pan) / 2 * 2 ** 0.5


rng = np.random.default_rng(7)

# Pad: four chords, two bars each, soft detuned saws through a gentle low-pass.
CHORDS = [
    [57, 60, 64, 67, 71],  # Am9-ish
    [53, 57, 60, 64, 67],  # Fmaj9
    [48, 55, 60, 64, 67],  # C add9
    [55, 59, 62, 66, 69],  # G6/9 (lifted)
]
bar = 4 * BEAT
for k in range(int(LENGTH / (2 * bar)) + 1):
    chord = CHORDS[k % 4]
    start = k * 2 * bar
    dur = 2 * bar + 0.6
    length = int(dur * SR)
    tt = np.arange(length) / SR
    sig = np.zeros(length)
    for m in chord:
        for det in (-0.08, 0.0, 0.08):
            f = note(m + det)
            # band-limited-ish saw: a few harmonics
            for h in range(1, 7):
                sig += np.sin(2 * np.pi * f * h * tt + rng.uniform(0, 6.28)) / h * 0.9 ** h
    sig /= np.max(np.abs(sig)) + 1e-9
    sig *= env(length, 0.5, 0.8)
    # slow swell inside the two bars
    sig *= 0.75 + 0.25 * np.sin(np.pi * np.clip(tt / dur, 0, 1))
    add(sig, start, pan=0.0, gain=0.16)

# Pluck arpeggio before the drop: builds anticipation while the prompt is typed.
ARP = [69, 72, 76, 79]
step = BEAT / 2
s = 2 * BEAT
while s < DROP - 0.01:
    m = ARP[int(round(s / step)) % 4] + (12 if s > 6 else 0)
    length = int(0.35 * SR)
    tt = np.arange(length) / SR
    sig = np.sin(2 * np.pi * note(m) * tt) * np.exp(-tt * 14)
    sig += 0.3 * np.sin(2 * np.pi * note(m) * 2 * tt) * np.exp(-tt * 20)
    add(sig, s, pan=0.35 if int(s / step) % 2 else -0.35, gain=0.12 + 0.06 * (s / DROP))
    s += step

# Riser into the drop.
rlen = int(2.0 * SR)
tt = np.arange(rlen) / SR
noise = rng.standard_normal(rlen)
k = np.exp(-np.linspace(4, 0.2, rlen))
riser = np.convolve(noise, np.ones(8) / 8, mode="same") * (tt / 2.0) ** 2
add(riser, DROP - 2.0, gain=0.10)


def kick():
    length = int(0.45 * SR)
    tt = np.arange(length) / SR
    f = 50 + 110 * np.exp(-tt * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-tt * 7)


def hat():
    length = int(0.06 * SR)
    x = rng.standard_normal(length)
    x = np.diff(x, prepend=0)
    return x * np.exp(-np.arange(length) / SR * 70)


def clap():
    length = int(0.2 * SR)
    x = rng.standard_normal(length)
    x = np.convolve(x, np.ones(4) / 4, mode="same")
    e = np.exp(-np.arange(length) / SR * 22)
    return x * e


# Beat from the drop to the end card.
b = DROP
i = 0
while b < END - 0.01:
    add(kick(), b, gain=0.55)
    add(hat(), b + BEAT / 2, pan=0.2, gain=0.10)
    if i % 2 == 1:
        add(clap(), b, gain=0.16)
    b += BEAT
    i += 1

# Bass under the beat, following the chord roots.
b = DROP
while b < END - 0.01:
    chord = CHORDS[int(b / (2 * bar)) % 4]
    length = int(BEAT * 0.9 * SR)
    tt = np.arange(length) / SR
    f = note(chord[0] - 24)
    sig = np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(4 * np.pi * f * tt)
    sig *= env(length, 0.01, 0.12)
    add(sig, b + BEAT / 2, gain=0.22)
    b += BEAT

# Impact on the drop and a bell on the logo.
add(kick() * 1.3, DROP, gain=0.6)
blen = int(3.5 * SR)
tt = np.arange(blen) / SR
bell = sum(np.sin(2 * np.pi * note(m) * tt) for m in (72, 76, 79, 84)) * np.exp(-tt * 1.4)
add(bell, END, gain=0.07)

# Master: soft-clip, normalise to about -14 LUFS-ish peak headroom, fade out.
mix = np.tanh(mix * 1.4)
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.8
fade = int(1.5 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None]

os.makedirs(os.path.dirname(out), exist_ok=True)
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
print("wrote", out)
