/**
 * The cut of BuildozifyUi, in seconds, at 60 fps. Voice lines are
 * public/buildozify/vo-ui/NN.wav; VO_UI says where each starts.
 */
export const FPS = 60;
export const s = (sec: number) => Math.round(sec * FPS);

export const U = {
  ideas: 0,
  apps: 1.25,
  intel: 2.6,
  prompt: 4.2,
  type: 5.6,
  generate: 7.3,
  wall: 8.9,
  code: 11.3,
  steps: 13.0,
  features: 16.3,
  showcase: 22.9,
  publish: 26.3,
  pay: 28.7,
  end: 31.6,
  done: 38,
} as const;

export const VO_UI = [0.3, 4.4, 7.4, 11.5, 16.5, 23.1, 26.5, 31.9];
export const VO_UI_SECONDS = [3.57, 2.19, 3.7, 4.29, 6.08, 2.87, 4.69, 4.71];

/** Features, seconds from U.features: security, SEO, backlinks, domain, email, "All built in". */
export const FEAT_AT = [0.2, 1.4, 2.1, 2.8, 3.8, 5.3];
/** Showcase, seconds from U.showcase: web apps, mobile apps, online stores. */
export const SHOW_AT = [0.2, 1.1, 1.9];
/** Build steps, seconds from U.steps: code, screens, backend ticks, then "ready". */
export const STEP_AT = [0.5, 1.3, 2.3, 2.85];

export const DURATION = s(U.done);
