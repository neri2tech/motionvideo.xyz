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
| `BuildozifyPremium` | 1920x1080 | 49 s, with voiceover |
| `BuildozifyPremiumVertical` | 1080x1920 | 49 s, with voiceover |
| `BuildozifyEveryone` | 1920x1080 | 59 s, cartoon story with voices |
| `BuildozifyEveryoneVertical` | 1080x1920 | 59 s, cartoon story with voices |
| `BuildozifyCrew` | 1920x1080 | 43 s, robot-crew story with voices |
| `BuildozifyCrewVertical` | 1080x1920 | 43 s, robot-crew story with voices |
| `BuildozifyAd` | 1920x1080 | 28 s, marketing spot with voiceover |
| `BuildozifyAdVertical` | 1080x1920 | 28 s, marketing spot with voiceover |
| `BuildozifyAfrica` | 1920x1080 | 31 s, editorial print spot for Africa, male voice |
| `BuildozifyAfricaVertical` | 1080x1920 | 31 s, editorial print spot for Africa, male voice |
| `BuildozifyPromo` | 1920x1080 | 63 s, premium bold promo |
| `BuildozifyPromoVertical` | 1080x1920 | 63 s, premium bold promo |
| `BuildozifyDemo` | 1920x1080 | 38 s at 60 fps, light SaaS explainer, music only |
| `BuildozifyDemoVertical` | 1080x1920 | 38 s at 60 fps, light SaaS explainer, music only |
| `BuildozifyDemoVoice` | 1920x1080 | 40.5 s at 60 fps, the explainer with voiceover, logo colours |
| `BuildozifyDemoVoiceVertical` | 1080x1920 | 40.5 s at 60 fps, the explainer with voiceover, logo colours |
| `BuildozifyUi` | 1920x1080 | 38 s at 60 fps, UI animation with voiceover and gradient type |
| `BuildozifyUiVertical` | 1080x1920 | 38 s at 60 fps, UI animation with voiceover and gradient type |
| `BuildozifyExplainer` | 1920x1080 | 55 s, startup explainer with voiceover |
| `BuildozifyExplainerVertical` | 1080x1920 | 55 s, startup explainer with voiceover |
| `BuildozifyWalkthrough` | 1920x1080 | 57 s, product demo cut from screen recordings, with voiceover |
| `BuildozifyWalkthroughVertical` | 1080x1920 | 57 s, product demo cut from screen recordings, with voiceover |
| `BuildozifyStoryFull` | 1920x1080 | 64 s, the Story film with every feature and real screenshots |
| `BuildozifyStoryFullVertical` | 1080x1920 | 64 s, the Story film with every feature and real screenshots |
| `BuildozifyTutorial` | 1920x1080 | 2 min, how-to tutorial in 13 steps, with voiceover |
| `BuildozifyTutorialVertical` | 1080x1920 | 2 min, how-to tutorial in 13 steps, with voiceover |
| `BuildozifyDocs01` … `BuildozifyDocs14` | 1920x1080 | 27 to 36 s each, one lesson per section of buildozify.com/docs |
| `BuildozifyDocs01Vertical` … `BuildozifyDocs14Vertical` | 1080x1920 | the same 14 lessons, vertical |

`BuildozifyHype` is a fast kinetic-type cut (problem, prompt, app montage,
publish, logo). `BuildozifyStory` is a narrated feature film: apps you can
build (SaaS, school management, mobile), high security, full AI SEO and
backlinks, custom domain and business email, and paying for credits with
mobile money, M-Pesa or card. Its cut is in `story.ts`.

`BuildozifyPremium` is a cinematic product film on a dark stage: BuilDozify's
real dark theme floats as a tilted slab in a black void, shot low and close
with a thin focal band, a light pool that follows the action and hard cuts
(see `.claude/skills/cinematic-shot`). The UI acts on its own: Mobile app
selects, a prompt types itself, Mobile Money switches on and a number types
in. It ends on "BuilDozify. Describe it. Build it. Launch it." and a still
logo. The voice (`public/buildozify/vo-premium`) is cleaned with
`scripts/buildozify-voice-polish.sh` (trim, rumble cut, warmth and presence
EQ, de-ess, compression, short room, -16 LUFS) and sits over a quiet ambient
bed that ducks under it. Its cut is in `premium.ts`.

`BuildozifyEveryone` is a cartoon story, "BuilDozify is for everyone". The
camera walks down one sunny street and stops at six people drawn in SVG
(`Character.tsx`): Amaka the market vendor, Tunde the student, Zara the
developer, Kwame the SEO expert, Ife the freelance agency and Dr. Mensah the
school principal. Each speaks their own line in their own voice, lip-synced
from the audio (`scripts/buildozify-mouth.py` writes `everyone-mouth.ts`), next
to what they built. Then they gather, the narrator names them, and it ends on
"BuilDozify is for everyone" and the logo. Lines and voices are in
`public/buildozify/vo-everyone/lines.json`; the cut is in `everyone.ts`.

`BuildozifyCrew` ("Kemi's Bakery") is a story: Kemi bakes the best bread in
Lagos but has no website. One night she describes her app to BuilDozify, and
out of the laptop rolls the crew, five bulldozer robots in hard hats (Plan,
Design, Code, Test, Grow). They build the app on a construction site (wireframe,
colour, content, security scan, Google), one jumps on Publish, the app rockets
into the dawn on kemisbakery.com, and by morning orders pour in, paid with
MoMo, M-Pesa and card. Ends on "What will you build?" and the logo. Voices are
in `public/buildozify/vo-crew` (lip sync: `buildozify-mouth.py vo-crew
crew-mouth`); the robots' chirps, the order ding and the rocket are synthesised
by `scripts/buildozify-crew-sfx.py`. The cut is in `crew.ts`.

`BuildozifyAd` is a 28 s marketing spot cut to a 120 BPM beat: "Stop waiting
for developers. Start building." Giant masked type on a black stage with a
slow brand aurora, colour wipes on the cuts, the composer and apps as floating
3D cards, a bento grid of features (security, AI SEO, backlinks, domain,
business email), the payment sheets fanned out, "Idea → Live. Today.", and a
call to action. Voice in `public/buildozify/vo-ad`; the cut is in `ad.ts`.

`BuildozifyAfrica` is a 31 s editorial spot on warm paper: Fraunces serif type
(OFL, in `public/buildozify/fonts`), clay, ochre, forest and indigo, original
geometric tiles that wipe across every cut, and apps framed in arches. Lagos,
Nairobi, Accra and Johannesburg light up in a wall of city names, then
"Africa is building.", describe, build anything, trust stamps (security, Google,
domain), local currencies and mobile money, M-Pesa and card, and the end card.
The voice in `public/buildozify/vo-africa` is a placeholder (Kokoro `am_onyx`);
drop in other takes as `00.wav` to `05.wav` and move the beats in `africa.ts`.

`BuildozifyPromo` is a 63 s premium promo. Black, white and the brand orange
and blue as full-frame fields, giant condensed capitals (Anton, OFL, in
`public/buildozify/fonts`) slamming onto a 120 BPM grid, a print-style HUD
that inverts over the picture, film grain, slat wipes and shaken hard cuts.
Every idea waits; not anymore; describe it; build anything; secure and found
on Google; your domain, email, live; get paid the way Africa pays; for
yourself, your clients, your company; stop waiting, start building. Voice in
`public/buildozify/vo-promo` (Kokoro `am_michael`); the impact, riser, tick and
stamp hits come from `scripts/buildozify-promo-sfx.py`; the cut is in
`promo.ts`.

`BuildozifyDemo` is a 38 s SaaS explainer at 60 fps with no voice: an
off-white canvas with an orange glow, short lines that type themselves behind
a soft orange trail, blur dissolves, and the product up close. What if; a
prompt typed on a laptop; the calls and the code you no longer need; the
logo; the composer; the app it builds (Kemi's Bakery sales dashboard, drawn
in code); then a live edit where a card is selected, "Glass card with an
orange glow" is typed, and it restyles; Publish; the mark. The cut is in
`demo.ts` (seconds).

`BuildozifyDemoVoice` is the same film with a voiceover (Kokoro `am_michael`,
`public/buildozify/vo-demo`) and the logo's palette: blue panels and accents,
orange highlights, peach in the glows. Its shots are stretched to the lines
(`DV`, `EV` and `VO_DEMO` in `demo.ts`); line 5 is split into `05a.wav` and
`05b.wav` so "Click any part of your app" lands on the click.

`BuildozifyUi` is a 38 s UI animation at 60 fps with a voiceover
(`public/buildozify/vo-ui`): quick blur cuts between a blurred blue, violet
and orange field, a glossy blue ribbon and a cool light canvas; bold type in
the logo gradient; and real screenshots in 3D: the live composer, a giant
Generate button, code and build steps, the security, SEO, backlinks, domain
and email screens in a carousel, apps orbiting, Publish, the payment sheets,
and a dark stage with light rays. The cut is in `ui.ts`.

`BuildozifyExplainer` is a 55 s startup explainer with a voiceover
(`public/buildozify/vo-story2`) on an airy light-blue canvas: Amaka in a
circle with worries swarming, logo-colour ribbons closing into the mark,
a prompt typed over flowing lines, AI agent nodes over the real design and
database screens, the real security, SEO, domain and email screens wired
into her app, Publish with confetti, the payment sheets, a WOW marquee,
people orbiting the mark, and an end card with a "Start building free"
button. Headlines are bold, in the logo gradient. The cut is in
`explainer.ts`.

`BuildozifyDocs01` to `BuildozifyDocs14` are short lessons, one per section
of buildozify.com/docs (get started, what you can build, languages, import,
build and preview, data, GitHub, publish, AI models, credits, the practice
course, troubleshooting, pricing and support). Each opens on a title card,
then plays the real screen recordings (cut by `scripts/buildozify-cut-docs.py`
into `public/buildozify/docs`) and the docs page itself scrolling through
that section (filmed by `scripts/buildozify-capture-docs.mjs` into
`public/buildozify/tut/doc-NN.mp4`), with the Story voice
(`public/buildozify/vo-docs`) and an end card pointing to buildozify.com/docs.
Every lesson is data in `docs.json`; `Docs.tsx` plays any one of them.
`pnpm buildozify:docs:music` writes the beds and `pnpm buildozify:docs:render`
writes all 28 files.

## Build

```sh
pnpm buildozify:capture   # Playwright: composer typing stills + 9 starter apps, desktop and phone, and the dark theme at 3x
pnpm buildozify:music     # writes the music beds and the premium ambient bed (synthesised, no samples)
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

`BuildozifyWalkthrough` is a 57 s product demo cut from real screen
recordings of the builder, with a voiceover (`public/buildozify/vo-walk`).
The whole cut is data in `walkthrough.json`: each scene has a kicker, a
bold caption (with the words to warm up in `hi`) and its shots, and each
shot names a recording, the source seconds `from`..`to`, the length on
screen `len`, a camera push for 16:9 (`zoom: [x, y, scale]`, as fractions
of the frame) and a pan for 9:16 (`px`), plus an optional label. To recut
it from new recordings, edit the JSON and run

    python3 -I scripts/buildozify-cut-clips.py src/buildozify/walkthrough.json RECORDINGS_DIR public/buildozify/walk

which retimes each shot into `public/buildozify/walk/SS-HH.mp4`. The look
is a deep brand-blue stage with orange and peach light, the recording in a
white browser window that tilts up into place, heavy white captions with
peach-to-orange key words, and Anton capitals on the opening and end cards.

`BuildozifyStoryFull` is the Story film (same look, same `af_heart` voice,
lines in `public/buildozify/vo-story3`) extended to every feature, with
real screenshots cropped from screen recordings of the builder
(`public/buildozify/shots2`): the prompt, style and design system, live
preview on mobile and web, booking sites, portfolios, fintech and SaaS
made with it, security, AI SEO and backlinks, domain and business email,
publish with GitHub sync and assets, plans and paying with mobile money,
and the mark. The cut is in `storyfull.ts`.

`BuildozifyTutorial` is a two-minute how-to in 13 steps (sign in, start a
project, describe it, style, build, preview, ask for changes, design system,
security, SEO, domain and email, publish and GitHub, credits), plus tips on
code, data and assets and on projects, templates and docs. It runs on the
Walkthrough engine (`Tutorial.tsx`) with `tutorial.json` as the cut, the
Story voice (`af_heart`, `public/buildozify/vo-tutorial`) and a progress bar
along the top. Its clips are in `public/buildozify/tut`: the sign-in screen
is filmed live by `node scripts/buildozify-capture-login.mjs`, and the rest
are cut from the screen recordings with

    python3 -I scripts/buildozify-cut-clips.py src/buildozify/tutorial.json RECORDINGS_DIR public/buildozify/tut
