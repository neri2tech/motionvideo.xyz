"""Ambient bed for BuildozifyPremium: slow, warm chords with no beat, so the
voice sits on top. Synthesised from scratch (numpy), so it carries no licence.

    python3 scripts/buildozify-pad.py [LENGTH SWELL FADE OUT]

LENGTH seconds long; it opens up a little at SWELL (the "live" payoff) and fades
to silence by FADE (the logo plays over silence).
"""
import sys
import wave

import numpy as np

SR = 48000
LENGTH, SWELL, FADE = (float(a) for a in (sys.argv[1:4] or (49.0, 37.0, 44.5)))
OUT = sys.argv[4] if len(sys.argv) > 4 else "public/buildozify/music-premium.wav"

n = int(LENGTH * SR)
t = np.arange(n) / SR
rng = np.random.default_rng(7)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# Dmaj9, Bm11, Gmaj9 (6add9), Aadd9: voiced low and open.
CHORDS = [[50, 57, 61, 64, 66], [47, 54, 57, 62, 64], [43, 50, 54, 59, 62], [45, 52, 57, 59, 64]]
BAR = 6.0
left = np.zeros(n)
right = np.zeros(n)
for i, start in enumerate(np.arange(-1.0, LENGTH, BAR)):
    chord = CHORDS[i % len(CHORDS)]
    a, b = max(0, int(start * SR)), min(n, int((start + BAR + 3.0) * SR))
    if b <= a:
        continue
    tt = t[a:b] - start
    env = np.clip(tt / 2.2, 0, 1) ** 2 * np.clip((BAR + 3.0 - tt) / 3.0, 0, 1)
    for j, m in enumerate(chord):
        f = hz(m)
        for side, det in ((left, -0.0012), (right, 0.0012)):
            ph = 2 * np.pi * f * (1 + det * (j + 1)) * tt
            # sine + a touch of 2nd and 3rd partials: soft, a little glassy
            v = np.sin(ph) + 0.18 * np.sin(2 * ph + 0.3) + 0.06 * np.sin(3 * ph + 1.1)
            side[a:b] += v * env * (0.11 if j == 0 else 0.07)

# slow breathing tremolo and a quiet high shimmer an octave above the top note
lfo = 0.85 + 0.15 * np.sin(2 * np.pi * 0.11 * t)
air = np.convolve(rng.standard_normal(n), np.ones(40) / 40, mode="same") * 0.004
left, right = left * lfo + air, right * lfo + np.roll(air, 900)

# one-pole lowpass, opening slightly at the payoff
cut = 1800 + 1400 * np.clip((t - SWELL + 2) / 3, 0, 1) * np.clip((FADE - 1 - t) / 3, 0, 1)
k = 1 - np.exp(-2 * np.pi * cut / SR)
for ch in (left, right):
    y = 0.0
    for idx in range(n):
        y += k[idx] * (ch[idx] - y)
        ch[idx] = y

level = np.clip(t / 2.5, 0, 1) * np.clip((FADE - t) / 4.0, 0, 1) * (1 + 0.25 * np.clip((t - SWELL + 1) / 2, 0, 1))
mix = np.stack([left, right], 1) * level[:, None]
mix *= 0.30 / np.max(np.abs(mix))
with wave.open(OUT, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
print(OUT, LENGTH, "s")
