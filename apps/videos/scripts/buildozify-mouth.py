"""Lip sync for BuildozifyEveryone: how open each speaker's mouth is, per frame.

    python3 scripts/buildozify-mouth.py [VO_FOLDER OUT_NAME]
    python3 scripts/buildozify-mouth.py vo-crew crew-mouth

Reads public/buildozify/vo-everyone/NN.wav and writes
src/buildozify/everyone-mouth.ts: one list per line, 30 values a second,
0 (closed) to 1 (wide open).
"""
import json
import sys
import os
import wave

import numpy as np

FPS = 30
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
folder, name = (sys.argv[1], sys.argv[2]) if len(sys.argv) > 2 else ("vo-everyone", "everyone-mouth")
src = os.path.join(root, "public", "buildozify", folder)
lines = json.load(open(os.path.join(src, "lines.json")))
out = []
for i in range(len(lines)):
    with wave.open(os.path.join(src, f"{i:02d}.wav")) as w:
        sr = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(float) / 32768
    hop = sr // FPS
    rms = np.array([np.sqrt(np.mean(x[j : j + hop] ** 2)) for j in range(0, len(x), hop)])
    v = np.clip((20 * np.log10(rms + 1e-6) + 36) / 24, 0, 1) ** 1.5  # -36 dB closed, -12 dB wide
    v = np.convolve(v, [0.25, 0.5, 0.25], mode="same")
    out.append([round(float(a), 2) for a in v])
with open(os.path.join(root, "src", "buildozify", f"{name}.ts"), "w") as f:
    f.write(f"// Written by scripts/buildozify-mouth.py from public/buildozify/{folder}. Do not edit.\n")
    f.write(f"export const MOUTH: number[][] = {json.dumps(out)};\n")
print([len(o) for o in out])
