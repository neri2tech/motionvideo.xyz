"""Cut the screen-recording segments the docs lesson films use.

    python3 -I scripts/buildozify-cut-docs.py src/buildozify/docs.json RECORDINGS_DIR

Each shot with a `rec` is played from public/buildozify/<file>, a plain cut of
the recording from `from` to `to` at normal speed; the film speeds it up to
fit the shot (playbackRate = span / len), so one segment serves every lesson
that uses it. Segments that already exist are kept.
"""
import json, os, subprocess, sys

cut_path, rec_dir = sys.argv[1:3]
cut = json.load(open(cut_path))
root = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "buildozify")
done = set()
for lesson in cut["lessons"]:
    for scene in lesson["scenes"]:
        for shot in scene.get("shots", []):
            if "rec" not in shot or shot["file"] in done:
                continue
            done.add(shot["file"])
            out = os.path.join(root, shot["file"])
            os.makedirs(os.path.dirname(out), exist_ok=True)
            if os.path.exists(out):
                continue
            src = os.path.join(rec_dir, cut["recordings"][shot["rec"]])
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(shot["from"]), "-t", str(shot["to"] - shot["from"]), "-i", src,
                            "-vf", "fps=30", "-an", "-c:v", "libx264", "-crf", "18", "-preset", "slow", "-pix_fmt", "yuv420p", "-g", "10", out], check=True)
            print(out)
