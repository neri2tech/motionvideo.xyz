"""Robot-crew sounds for BuildozifyCrew, synthesised from scratch (numpy), so
they carry no licence: three chirps (the bots talking), a bright order ding,
and a rocket swoosh.

    python3 -I scripts/buildozify-crew-sfx.py
"""
import os
import wave

import numpy as np

SR = 48000
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(root, "public", "buildozify", "sfx")


def write(name, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.7
    with wave.open(os.path.join(out, name), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


def chirp(notes, dur=0.07):
    parts = []
    for f0, f1 in notes:
        t = np.arange(int(SR * dur)) / SR
        f = np.linspace(f0, f1, t.size)
        ph = 2 * np.pi * np.cumsum(f) / SR
        env = np.sin(np.pi * t / dur) ** 0.6
        parts.append((np.sign(np.sin(ph)) * 0.25 + np.sin(ph)) * env)
        parts.append(np.zeros(int(SR * 0.015)))
    return np.concatenate(parts)


write("chirp_1.wav", chirp([(900, 1400), (1400, 1100), (1200, 1800)]))
write("chirp_2.wav", chirp([(1500, 900), (1000, 1600)], 0.09))
write("chirp_3.wav", chirp([(700, 1000), (1100, 1500), (1500, 2100), (2000, 1700)], 0.055))

t = np.arange(int(SR * 0.9)) / SR
ding = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) * a for f, d, a in [(1760, 5, 1), (2637, 7, 0.5), (3520, 9, 0.25)])
write("ding.wav", ding * np.minimum(1, t * 400))

t = np.arange(int(SR * 1.6)) / SR
noise = np.random.default_rng(3).standard_normal(t.size)
sweep = np.zeros_like(noise)
y = 0.0
for i in range(t.size):
    k = 0.02 + 0.25 * (i / t.size)
    y += k * (noise[i] - y)
    sweep[i] = y
env = np.minimum(1, t / 0.35) * np.exp(-np.maximum(0, t - 0.6) * 3)
write("rocket.wav", sweep * env + 0.15 * np.sin(2 * np.pi * (80 + 200 * t) * t) * env)
print("ok")
