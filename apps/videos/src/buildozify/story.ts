/**
 * The cut of BuildozifyStory, in frames at 30 fps. Each scene starts a beat
 * before its voiceover line (public/buildozify/vo/NN.wav, made by
 * scripts/buildozify-voice.py from vo/lines.json) and ends after it, so a new
 * take only needs these numbers moved.
 */
export const FPS = 30;

/** Voiceover line durations in seconds, as the voice script printed them. */
export const VO_SECONDS = [3.05, 4.2, 5.16, 6.31, 7.96, 3.54, 5.46, 1.77, 2.86];

export const S = {
  intro: 0,
  wipe: 114,
  prompt: 132,
  apps: 282,
  security: 465,
  seo: 678,
  domain: 942,
  pay: 1074,
  live: 1266,
  logo: 1338,
  end: 1482,
} as const;

/** Where each voiceover line starts. */
export const VO_AT = [9, 138, 288, 474, 687, 951, 1083, 1272, 1347];

/** The three app types in the apps scene. */
export const APP_BEATS = [282, 342, 402] as const;

export const DURATION = S.end;
