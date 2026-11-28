/**
 * The cut of BuildozifyPromo, in frames at 30 fps, on a 120 BPM grid (one beat
 * is 15 frames). Lines are public/buildozify/vo-promo/NN.wav; swap in other
 * takes with the same names, then move VO_AT and the beats below if a line got
 * longer.
 */
export const FPS = 30;

export const VO_SECONDS = [4.44, 4.11, 1.15, 1.72, 8.28, 5.65, 6.54, 4.3, 4.7, 4.68, 1.83, 4.26];

export const P = {
  open: 0,
  waiting: 142,
  not: 278,
  intro: 330,
  describe: 400,
  apps: 680,
  trust: 880,
  live: 1110,
  pay: 1270,
  who: 1440,
  stop: 1610,
  end: 1690,
  done: 1890,
} as const;

export const VO_AT = [8, 150, 285, 335, 410, 690, 895, 1120, 1285, 1455, 1625, 1700];

/** Line 0: "Every big idea starts the same way." then Small, Unfinished, Waiting. */
export const OPEN_AT = [8, 76, 95, 123];
/** Line 1: developers, budget, time. */
export const WAIT_AT = [152, 200, 238];
/** Line 4: plan it, design it, build it, "A real app, not a mockup." */
export const BUILD_AT = [525, 548, 572, 600];
/** Line 5: websites, mobile apps, online stores, school systems, SaaS. */
export const APP_AT = [690, 716, 744, 776, 812];
/** Line 6: security, then "AI SEO and backlinks", then Google. */
export const TRUST_AT = [895, 983, 1012, 1068];
/** Line 7: domain, email, live. */
export const LIVE_AT = [1120, 1167, 1211];
/** Line 8: mobile money, M-Pesa, card. */
export const PAY_AT = [1354, 1382, 1405];
/** Line 9: yourself, your clients, your whole company. */
export const WHO_AT = [1455, 1500, 1547];
/** Line 10: "Stop waiting." "Start building." */
export const STOP_AT = [1625, 1654];

export const DURATION = P.done;
