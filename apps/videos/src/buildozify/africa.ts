/**
 * The cut of BuildozifyAfrica, in frames at 30 fps. Lines are
 * public/buildozify/vo-africa/NN.wav (swap in other takes with the same
 * names, then move VO_AT and the beats below if a line got longer).
 */
export const FPS = 30;

export const VO_SECONDS = [4.66, 4.56, 4.04, 3.9, 5.0, 4.84];

export const F = {
  cities: 0,
  describe: 165,
  apps: 320,
  trust: 455,
  pay: 580,
  end: 750,
  done: 930,
} as const;

export const VO_AT = [10, 175, 328, 462, 588, 760];

/** When each city is named in line 0. */
export const CITY_AT = [14, 40, 62, 82];
/** "Africa is building." */
export const BUILDING_AT = 112;
/** Websites, mobile apps, school systems, online stores (line 2). */
export const APP_AT = [328, 358, 388, 418];
/** Secure, Google, domain (line 3). */
export const TRUST_AT = [462, 501, 537];
/** Mobile money, M-Pesa, card (line 4). */
export const PAY_AT = [663, 693, 720];

export const DURATION = F.done;
