# BuilDozify films

Product videos for [BuilDozify](https://buildozify.com), built in this Remotion
project with their own entry point (`src/buildozify/index.ts`), so they render
without the MotionVideo brand font.

| Composition | Size | Length |
| --- | --- | --- |
| `BuildozifyHype` | 1920x1080 | 24 s |
| `BuildozifyHypeVertical` | 1080x1920 | 24 s |
| `BuildozifyStory` | 1920x1080 | 49 s, with voiceover |
| `BuildozifyStoryVertical` | 1080x1920 | 49 s, with voiceover |

`BuildozifyHype` is a fast kinetic-type cut (problem, prompt, app montage,
publish, logo). `BuildozifyStory` is a narrated feature film: apps you can
build (SaaS, school management, mobile), high security, full AI SEO and
backlinks, custom domain and business email, and paying for credits with
mobile money, M-Pesa or card. Its cut is in `story.ts`.

## Build

```sh
pnpm buildozify:capture   # Playwright: composer typing stills + 9 starter apps, desktop and phone
pnpm buildozify:music     # writes the two music beds (synthesised, no samples)
pnpm buildozify:voice     # re-voices public/buildozify/vo from vo/lines.json (Kokoro, see the script)
pnpm buildozify:studio    # preview
pnpm buildozify:render    # out/buildozify-hype-16x9.mp4 and out/buildozify-hype-9x16.mp4
```

Set `BUILDOZIFY_URL` to capture a local copy instead of buildozify.com.

## Assets

- `public/buildozify/brand`: the BuilDozify mark and its four pieces (for the end card).
- `public/buildozify/stills`: publish, domain and business email panels, cropped from app screenshots.
- `public/buildozify/fonts`: Geist (SIL OFL 1.1, see `Geist-OFL.txt`).
- `public/buildozify/sfx`: copies of the CC0 effects in `audio/forged` (see CREDITS.md).
- Music: `scripts/buildozify-music.py`, synthesised from scratch, so it carries no licence.

The cut lives in `timeline.ts` (30 fps, 120 BPM, a beat is 15 frames); change a
scene's start there and the music script's `DROP`/`END` with it.
