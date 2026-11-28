"""Cut the shots of a screen-recording film out of the raw recordings.

    python3 -I scripts/buildozify-cut-clips.py src/buildozify/walkthrough.json RECORDINGS_DIR OUT_DIR

Every shot in the cut ({rec, from, to, len}) becomes OUT_DIR/SS-HH.mp4
(shots with a "file" are ready-made clips, such as a capture, and are skipped)
(scene and shot index): the source seconds `from`..`to`, retimed to last
exactly `len` seconds at the film's fps, silent, with a keyframe every 10
frames so Remotion can seek it cheaply.
"""
import json, os, subprocess, sys

cut_path, rec_dir, out_dir = sys.argv[1:4]
cut = json.load(open(cut_path))
os.makedirs(out_dir, exist_ok=True)
fps = cut["fps"]
for si, scene in enumerate(cut["scenes"]):
    for hi, shot in enumerate(scene.get("shots", [])):
        if "file" in shot:
            continue
        src = os.path.join(rec_dir, cut["recordings"][shot["rec"]])
        rate = (shot["to"] - shot["from"]) / shot["len"]
        out = os.path.join(out_dir, f"{si:02d}-{hi:02d}.mp4")
        subprocess.run([
            "ffmpeg", "-v", "error", "-y", "-ss", str(shot["from"]), "-t", str(shot["to"] - shot["from"]), "-i", src,
            "-vf", f"setpts=PTS/{rate},fps={fps}", "-t", str(shot["len"]), "-an",
            "-c:v", "libx264", "-crf", "16", "-preset", "slow", "-pix_fmt", "yuv420p", "-g", "10", out,
        ], check=True)
        print(f"{out}  {shot['rec']} {shot['from']}-{shot['to']}s x{rate:.2f}")
