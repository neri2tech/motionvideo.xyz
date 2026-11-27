/**
 * The cut of BuildozifyHype, in frames at 30 fps. 120 BPM, so a beat is 15
 * frames; scripts/buildozify-music.py drops the beat at DROP / 30 s and rings
 * the bell at LOGO / 30 s.
 */
export const FPS = 30;
export const BEAT = 15;

export const T = {
  hook: 0, // "You have an"
  idea: 20, // "idea."
  nowWhat: 45, // "Now what?"
  oldWay: 80, // the to-do list of building it the old way
  strike: 134, // ...crossed out
  describe: 150, // "{ just describe it }"
  composer: 185, // the real composer, typed into
  typeFrom: 195,
  typeTo: 268,
  click: 290, // send
  burst: 294,
  drop: 300, // the beat comes in
  montage: 306,
  ship: 440, // publish, domain, email
  live: 530, // "Your idea, live."
  logo: 600, // end card
  end: 720,
} as const;

export const DURATION = T.end;
/** Frames each app holds in the montage. */
export const SHOT = 26;
