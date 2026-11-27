/**
 * The cut of BuildozifyEveryone, in frames at 30 fps. Each character's scene
 * starts a beat before their line (public/buildozify/vo-everyone/NN.wav) and
 * holds a beat after it; the camera pans along one street between scenes.
 */
export const FPS = 30;

/** Seconds of each polished line, in lines.json order. */
export const VO_SECONDS = [1.77, 6.13, 5.42, 5.35, 6.04, 6.03, 6.87, 5.77, 1.99, 2.12];

export const E = {
  intro: 0,
  amaka: 75,
  tunde: 291,
  zara: 486,
  kwame: 679,
  ife: 893,
  mensah: 1106,
  group: 1344,
  end: 1610,
  done: 1770,
} as const;

/** Where each line starts. */
export const VO_AT = [12, 87, 303, 498, 691, 905, 1118, 1356, 1542, 1626];

export const DURATION = E.done;
