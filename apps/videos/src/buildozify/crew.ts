/**
 * The cut of BuildozifyCrew, in frames at 30 fps. Lines are
 * public/buildozify/vo-crew/NN.wav (see lines.json); scenes hold a beat after
 * each one.
 */
export const FPS = 30;

export const VO_SECONDS = [5.24, 3.23, 3.88, 1.53, 4.51, 3.28, 4.05, 2.6, 3.16];

export const C = {
  night: 0,
  prompt: 285,
  burst: 440,
  build: 530,
  launch: 760,
  morning: 900,
  end: 1140,
  done: 1290,
} as const;

export const VO_AT = [12, 176, 290, 470, 560, 800, 925, 1058, 1155];

/** When each build step lands, as the narrator names it (line 4). */
export const STEP_AT = [560, 579, 598, 616, 655];

/** The send button is pressed. */
export const SEND = 415;
/** The Publish button is pressed. */
export const PUBLISH = 786;

export const DURATION = C.done;
