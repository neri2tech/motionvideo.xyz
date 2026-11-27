# BuilDozify films

Product videos for [BuilDozify](https://buildozify.com), built in this Remotion
project with their own entry point (`src/buldozify/index.ts`), so they render
without the MotionVideo brand font.

| Composition | Size | Length |
| --- | --- | --- |
| `BuldozifyHype` | 1920x1080 | 24 s |
| `BuldozifyHypeVertical` | 1080x1920 | 24 s |

## Build

```sh
pnpm buldozify:capture   # Playwright: composer typing stills + 9 starter apps, desktop and phone
pnpm buldozify:music     # writes public/buldozify/music.wav (synthesised, no samples)
pnpm buldozify:studio    # preview
pnpm buldozify:render    # out/buldozify-hype-16x9.mp4 and out/buldozify-hype-9x16.mp4
```

Set `BULDOZIFY_URL` to capture a local copy instead of buildozify.com.

## Assets

- `public/buldozify/brand`: the BuilDozify mark and its four pieces (for the end card).
- `public/buldozify/stills`: publish, domain and business email panels, cropped from app screenshots.
- `public/buldozify/fonts`: Geist (SIL OFL 1.1, see `Geist-OFL.txt`).
- `public/buldozify/sfx`: copies of the CC0 effects in `audio/forged` (see CREDITS.md).
- Music: `scripts/buldozify-music.py`, synthesised from scratch, so it carries no licence.

The cut lives in `timeline.ts` (30 fps, 120 BPM, a beat is 15 frames); change a
scene's start there and the music script's `DROP`/`END` with it.
