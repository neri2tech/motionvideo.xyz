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

/**
 * The voiced cut (BuildozifyDemoVoice): the same shots, stretched to fit the
 * lines in public/buildozify/vo-demo, in the logo's blue, orange and peach.
 * Line 5 is split in two (05a "Need a change?", 05b the rest) so the second
 * half lands on the click.
 */
export const DV = {
  whatIf: 0,
  prompt: 1.7,
  before: 4.3,
  meet: 5.8,
  learn: 9.3,
  code: 11.9,
  logo: 14.3,
  band: 15.7,
  real: 18.1,
  change: 21.3,
  edit: 22.6,
  fromIdea: 30.6,
  ready: 32.2,
  publish: 33.3,
  end: 34.8,
  done: 40.5,
} as const;

export const EV = {
  zoom: 1.0,
  click: 1.6,
  editIcon: 2.1,
  pill: 2.3,
  type: 2.5,
  send: 4.2,
  morph: 4.5,
  out: 5.9,
} as const;

/** Where each voice line starts, in seconds: 00 to 04, 05a, 05b, 06, 07. */
export const VO_DEMO = [
  { file: "00.wav", at: 0.2 },
  { file: "01.wav", at: 4.4 },
  { file: "02.wav", at: 9.45 },
  { file: "03.wav", at: 14.4 },
  { file: "04.wav", at: 18.3 },
  { file: "05a.wav", at: 21.35 },
  { file: "05b.wav", at: 23.9 },
  { file: "06.wav", at: 30.7 },
  { file: "07.wav", at: 35.0 },
];

export const DURATION_VOICE = s(DV.done);
