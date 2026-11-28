#!/usr/bin/env bash
# Docs lessons: one short film per section of buildozify.com/docs.
#   bash scripts/buildozify-docs.sh music    # writes public/buildozify/music-docs-NN.wav
#   bash scripts/buildozify-docs.sh render   # writes out/buildozify-docs-NN-<slug>-{16x9,9x16}.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
LESSONS=$(python3 -I -c "import json;[print('%02d %s %s %s'%(l['n'],l['slug'],l['done'],l['scenes'][1]['at'])) for l in json.load(open('src/buildozify/docs.json'))['lessons']]")
case "${1:-}" in
  music)
    echo "$LESSONS" | while read -r N SLUG DONE DROP; do
      END=$(python3 -I -c "print(round($DONE-2,2))")
      python3 -I scripts/buildozify-music.py "$DONE" "$DROP" "$END" "music-docs-$N.wav"
    done ;;
  render)
    echo "$LESSONS" | while read -r N SLUG _ _; do
      remotion render src/buildozify/index.ts "BuildozifyDocs$N" "out/buildozify-docs-$N-$SLUG-16x9.mp4" --crf=18
      remotion render src/buildozify/index.ts "BuildozifyDocs${N}Vertical" "out/buildozify-docs-$N-$SLUG-9x16.mp4" --crf=18
    done ;;
  *) echo "usage: $0 music|render" >&2; exit 1 ;;
esac
