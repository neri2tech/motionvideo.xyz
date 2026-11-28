"""Synthesised hits for BuildozifyPromo (no samples, so no licence):
impact.wav (sub drop and a noise crack), riser.wav (a 1.4 s noise sweep up),
tick.wav (a short clock tick) and stamp.wav (a dry thud for type slams).

    python3 -I scripts/buildozify-promo-sfx.py
"""

import os
import wave

import numpy as np

SR = 48000
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(root, "public", "buildozify", "sfx")
rng = np.random.default_rng(7)


def save(name, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.89
    s = (np.stack([x, x], 1) * 32767).astype(np.int16)
    with wave.open(os.path.join(out, name), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(s.tobytes())


def lowpass(x, a):
    y = np.zeros_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc)
        y[i] = acc
    return y


t = np.arange(int(SR * 1.6)) / SR
freq = 30 + 90 * np.exp(-t * 9)
sub = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 2.6)
crack = lowpass(rng.standard_normal(len(t)), 0.35) * np.exp(-t * 30)
save("impact.wav", sub * 1.0 + crack * 0.55)

t = np.arange(int(SR * 1.4)) / SR
noise = rng.standard_normal(len(t))
a = 0.02 + 0.5 * (t / t[-1]) ** 2
y = np.zeros_like(noise)
acc = 0.0
for i, v in enumerate(noise):
    acc += a[i] * (v - acc)
    y[i] = acc
save("riser.wav", y * (t / t[-1]) ** 1.6 * (1 - np.exp(-(t[-1] - t) * 60)))

t = np.arange(int(SR * 0.06)) / SR
save("tick.wav", np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 160) + rng.standard_normal(len(t)) * np.exp(-t * 400) * 0.3)

t = np.arange(int(SR * 0.35)) / SR
thud = np.sin(2 * np.pi * (60 + 120 * np.exp(-t * 40)) * t) * np.exp(-t * 14)
save("stamp.wav", thud + lowpass(rng.standard_normal(len(t)), 0.2) * np.exp(-t * 50) * 0.6)
