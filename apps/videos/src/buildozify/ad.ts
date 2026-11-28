/**
 * The cut of BuildozifyAd, in frames at 30 fps and 120 BPM (a beat is 15
 * frames). Lines are public/buildozify/vo-ad/NN.wav.
 */
export const FPS = 30;

export const VO_SECONDS = [1.83, 1.17, 4.69, 3.22, 5.05, 2.75, 1.8, 3.46];

export const A = {
  hook: 0,
  start: 60,
  describe: 105,
  apps: 270,
  features: 375,
  pay: 540,
  today: 630,
  cta: 705,
  done: 840,
} as const;

export const VO_AT = [6, 66, 112, 274, 380, 546, 636, 712];

export const DURATION = A.done;
