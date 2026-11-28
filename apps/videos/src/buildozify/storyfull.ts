/**
 * The cut of BuildozifyStoryFull, in frames at 30 fps: the Story film with
 * every feature and real screenshots from the builder. Voice lines are
 * public/buildozify/vo-story3/NN.wav (af_heart, the Story voice).
 */
export const FPS = 30;

export const VO_SECONDS = [3.05, 4.2, 3.41, 3.65, 5.5, 6.31, 7.96, 3.54, 4.65, 5.46, 1.77, 2.86];

export const S = {
  intro: 0,
  wipe: 114,
  prompt: 132,
  style: 282,
  preview: 417,
  apps: 557,
  security: 750,
  seo: 963,
  domain: 1227,
  publish: 1359,
  pay: 1524,
  live: 1716,
  logo: 1788,
  end: 1932,
} as const;

/** Where each voiceover line starts. */
export const VO_AT = [9, 138, 288, 423, 563, 759, 972, 1236, 1365, 1533, 1722, 1797];

/** The four app types in the apps scene. */
export const APP_BEATS = [557, 605, 653, 701] as const;

export const DURATION = S.end;
