"""Voices a cast from a lines.json of {who, voice, text} with Kokoro-82M, one
WAV per line (used for BuildozifyEveryone; see buildozify-voice.py for setup).

    python scripts/buildozify-voices.py ~/.cache/kokoro public/buildozify/vo-everyone/lines.json /tmp/vo-raw 0.97
    scripts/buildozify-voice-polish.sh /tmp/vo-raw public/buildozify/vo-everyone
    python3 scripts/buildozify-mouth.py

Each voice's .bin must be in the model folder (af_heart, af_bella, am_puck,
af_sarah, am_fenrir, af_kore, bm_george).
"""
import json, sys, os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
d=sys.argv[1]; lines=json.load(open(sys.argv[2])); out=sys.argv[3]; speed=float(sys.argv[4])
vs=sorted({l['voice'] for l in lines})
np.savez(d+'/voices3.npz',**{v:np.fromfile(f'{d}/{v}.bin',dtype=np.float32).reshape(-1,1,256) for v in vs})
k=Kokoro(d+'/model.onnx',d+'/voices3.npz'); os.makedirs(out,exist_ok=True)
for i,l in enumerate(lines):
    s,sr=k.create(l['text'],voice=l['voice'],speed=speed,lang='en-us'); sf.write(f'{out}/{i:02d}.wav',s,sr); print(i,l['who'],round(len(s)/sr,2))
