"""Writes the BuildozifyStory voiceover, one WAV per line, with Kokoro-82M.

Kokoro (Apache 2.0) runs locally through kokoro-onnx; the model and voice come
from Hugging Face (onnx-community/Kokoro-82M-v1.0-ONNX):

    pip install kokoro-onnx soundfile
    H=https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main
    mkdir -p ~/.cache/kokoro && cd ~/.cache/kokoro
    curl -LO $H/onnx/model.onnx && curl -LO $H/voices/af_heart.bin
    python scripts/buildozify-voice.py ~/.cache/kokoro

Lines come from public/buildozify/vo/lines.json ("Build-Dozify" is spelled so
the voice says the name right). Each line's length is printed: copy them into
VO_SECONDS in src/buildozify/story.ts and move the cut if a line got longer.

BuildozifyPremium's voice lives in vo-premium and is read a little slower,
then cleaned up; the raw takes go to a scratch folder first:

    python scripts/buildozify-voice.py ~/.cache/kokoro vo-premium 0.92 /tmp/vo-raw
    scripts/buildozify-voice-polish.sh /tmp/vo-raw public/buildozify/vo-premium
"""

import json
import os
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

VOICE = "af_heart"
model_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser("~/.cache/kokoro")
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = os.path.join(root, "public", "buildozify", sys.argv[2] if len(sys.argv) > 2 else "vo")
speed = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
out = sys.argv[4] if len(sys.argv) > 4 else src
os.makedirs(out, exist_ok=True)

voices = os.path.join(model_dir, "voices.npz")
style = np.fromfile(os.path.join(model_dir, f"{VOICE}.bin"), dtype=np.float32).reshape(-1, 1, 256)
np.savez(voices, **{VOICE: style})
kokoro = Kokoro(os.path.join(model_dir, "model.onnx"), voices)

with open(os.path.join(src, "lines.json")) as f:
    lines = json.load(f)
for i, text in enumerate(lines):
    samples, rate = kokoro.create(text, voice=VOICE, speed=speed, lang="en-us")
    sf.write(os.path.join(out, f"{i:02d}.wav"), samples, rate)
    print(i, round(len(samples) / rate, 2), text)
