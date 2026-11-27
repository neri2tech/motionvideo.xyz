/**
 * The cut of BuildozifyPremium, in frames at 30 fps. Shots are hard cuts on
 * the action; each voiceover line (public/buildozify/vo-premium/NN.wav, cleaned
 * by scripts/buildozify-voice-polish.sh) starts a beat after its shot cuts in.
 */
export const FPS = 30;

/** Seconds of each polished voiceover line. */
export const VO_SECONDS = [2.26, 1.41, 5.75, 4.94, 4.25, 4.89, 3.1, 3.97, 1.54, 3.24];

export const P = {
  hero: 0,
  tab: 90,
  type: 165,
  saas: 375,
  school: 425,
  mobile: 458,
  security: 540,
  seo: 690,
  search: 780,
  email: 855,
  pay: 960,
  live: 1110,
  copy: 1215,
  logo: 1335,
  end: 1470,
} as const;

/** Where each voiceover line starts. */
export const VO_AT = [15, 100, 180, 383, 548, 698, 862, 968, 1122, 1228];

/** Right edge of the typed text in each dark/type still, in still pixels (3x). */
export const CARET_X = [
  88, 112, 166, 214, 250, 294, 342, 388, 448, 496, 512, 570, 594, 648, 686, 722, 748, 794, 844, 890, 920, 948, 992,
  1014, 1070, 1096, 1156, 1192, 1232, 1254, 1300, 1334, 1358,
];

export const DURATION = P.end;
