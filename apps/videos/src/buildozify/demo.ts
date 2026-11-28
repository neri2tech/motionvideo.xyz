/**
 * The cut of BuildozifyDemo, in seconds; the film runs at 60 fps so the type,
 * blur and camera moves stay smooth. Music only, no voice: the words are on
 * screen.
 */
export const FPS = 60;
export const s = (sec: number) => Math.round(sec * FPS);

export const D = {
  whatIf: 0,
  prompt: 1.7,
  before: 4.3,
  meet: 5.8,
  learn: 7.2,
  code: 9.8,
  logo: 12.6,
  band: 14.0,
  real: 16.4,
  change: 18.6,
  edit: 19.7,
  fromIdea: 30.4,
  ready: 32.1,
  publish: 33.4,
  end: 34.9,
  done: 38.5,
} as const;

/** Inside the edit shot, seconds from D.edit. */
export const E = {
  zoom: 1.3,
  click: 2.6,
  editIcon: 3.3,
  pill: 3.5,
  type: 3.8,
  send: 6.3,
  morph: 6.7,
  out: 8.2,
} as const;

export const DURATION = s(D.done);
