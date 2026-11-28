/**
 * The cut of BuildozifyExplainer, in seconds, at 30 fps. Voice lines are
 * public/buildozify/vo-story2/NN.wav; VO_AT says where each starts.
 */
export const FPS = 30;
export const s = (sec: number) => Math.round(sec * FPS);

export const X = {
  amaka: 0,
  chaos: 5.6,
  found: 12.2,
  describe: 14.8,
  agents: 20.3,
  connect: 26.0,
  live: 32.3,
  pay: 35.0,
  wow: 39.6,
  everyone: 42.6,
  end: 49.2,
  done: 55,
} as const;

export const VO_AT = [0.3, 5.8, 12.4, 15.0, 20.5, 26.2, 32.5, 35.2, 39.8, 42.8, 49.4];
export const VO_SECONDS = [4.9, 6.12, 1.94, 4.9, 5.35, 5.9, 1.81, 3.97, 2.24, 5.88, 3.45];

/** Agents, seconds from X.agents: plan, design, code, database. */
export const AGENT_AT = [0.3, 1.7, 2.9, 3.6];
/** Connect, seconds from X.connect: security, SEO, domain, email. */
export const LINK_AT = [0.25, 1.4, 2.3, 3.4];
/** Chaos, seconds from X.chaos: the worry cards. */
export const WORRY_AT = [0.3, 1.0, 1.6, 2.4, 3.3, 4.2];

export const DURATION = s(X.done);
