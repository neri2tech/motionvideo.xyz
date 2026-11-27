#!/usr/bin/env bash
# Cleans and enhances raw voiceover takes for BuildozifyPremium:
#   scripts/buildozify-voice-polish.sh RAW_DIR public/buildozify/vo-premium
# Each NN.wav is trimmed, rumble and hiss cut, warmed (+low shelf), given
# presence (+3 kHz), de-essed, gently compressed, given a short room, then
# normalised to -16 LUFS / -1.5 dBTP at 48 kHz.
set -euo pipefail
raw=$1; out=$2
mkdir -p "$out"
chain="silenceremove=start_periods=1:start_threshold=-50dB:detection=peak,areverse,silenceremove=start_periods=1:start_threshold=-50dB:detection=peak,areverse,\
aresample=48000:resampler=soxr,highpass=f=75,lowpass=f=11500,\
equalizer=f=140:t=q:w=1:g=2,equalizer=f=320:t=q:w=1.2:g=-2.5,equalizer=f=3200:t=q:w=1.4:g=2.5,highshelf=f=9000:g=1.5,\
deesser=i=0.35:m=0.5:f=0.5,\
acompressor=threshold=-21dB:ratio=3:attack=6:release=90:makeup=2:knee=4,\
aecho=0.9:0.85:23|41:0.07|0.04,\
loudnorm=I=-16:TP=-1.5:LRA=7,alimiter=limit=0.84,\
apad=pad_dur=0.12,aresample=48000"
for f in "$raw"/*.wav; do
  ffmpeg -loglevel error -y -i "$f" -af "$chain" -ac 1 -ar 48000 "$out/$(basename "$f")"
  printf '%s %s\n' "$(basename "$f")" "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$out/$(basename "$f")")"
done
