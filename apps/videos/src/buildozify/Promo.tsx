import { loadFont } from "@remotion/fonts";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Html5Audio, Img, interpolate, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { asset, BLUE, FONT, MARK, ORANGE, PEACH } from "./brand";
import { Bakery, Composer } from "./Crew";
import { Phone } from "./Everyone";
import { prog, useLayout } from "./kit";
import { APP_AT, BUILD_AT, LIVE_AT, OPEN_AT, P, PAY_AT, STOP_AT, TRUST_AT, VO_AT, VO_SECONDS, WAIT_AT, WHO_AT } from "./promo";
import { SchoolMock } from "./Story";

/**
 * BuilDozify promo, 63 s, premium and bold. Black, white and the brand orange
 * and blue as full-frame fields; giant condensed capitals (Anton, OFL) that
 * slam onto a 120 BPM grid; a thin print-style HUD that inverts over whatever
 * is under it; film grain; slat wipes between chapters and hard cuts with a
 * frame shake on the hits. The story: every idea waits, not anymore, describe
 * it, build anything, secure and found on Google, go live, get paid, for
 * everyone, stop waiting and start building.
 */
const DISPLAY = "Anton";
loadFont({ family: DISPLAY, url: staticFile("buildozify/fonts/Anton-Regular.woff2"), weight: "400", display: "block" });

const BLACK = "#050506";
const WHITE = "#f4f3ef";
const GREEN = "#22c55e";

export const BuildozifyPromo = () => {
  const f = useCurrentFrame();
  const [x, y] = shake(f);
  return (
    <AbsoluteFill style={{ background: BLACK, fontFamily: FONT, color: WHITE, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(1.02)` }}>
        <Scene from={P.open} to={P.waiting}>
          <Open />
        </Scene>
        <Scene from={P.waiting} to={P.not}>
          <Waiting />
        </Scene>
        <Scene from={P.not} to={P.intro}>
          <NotAnymore />
        </Scene>
        <Scene from={P.intro} to={P.describe}>
          <Intro />
        </Scene>
        <Scene from={P.describe} to={P.apps}>
          <Describe />
        </Scene>
        <Scene from={P.apps} to={P.trust}>
          <Apps />
        </Scene>
        <Scene from={P.trust} to={P.live}>
          <Trust />
        </Scene>
        <Scene from={P.live} to={P.pay}>
          <Live />
        </Scene>
        <Scene from={P.pay} to={P.who}>
          <Pay />
        </Scene>
        <Scene from={P.who} to={P.stop}>
          <Who />
        </Scene>
        <Scene from={P.stop} to={P.end}>
          <Stop />
        </Scene>
        <Scene from={P.end} to={P.done}>
          <End />
        </Scene>
      </AbsoluteFill>
      {SLATS.map((s) => (
        <Slats key={s.at} at={s.at} color={s.color} />
      ))}
      {[{ at: VO_AT[2], color: "#fff" }, { at: VO_AT[3], color: "#fff" }, { at: STOP_AT[1], color: "#fff" }].map((s) => (
        <Flash key={s.at} at={s.at} color={s.color} />
      ))}
      <Hud />
      <Grain />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.35) 100%)", pointerEvents: "none" }} />
      <Soundtrack />
    </AbsoluteFill>
  );
};

const Scene = ({ from, to, children }: { from: number; to: number; children: ReactNode }) => (
  <Sequence from={from} durationInFrames={to - from}>
    {children}
  </Sequence>
);

/* ------------------------------------------------------------------ kit */

/** Frames where the picture takes a hit: a short, decaying shake. */
const HITS = [VO_AT[2], VO_AT[3], APP_AT[0], TRUST_AT[3], LIVE_AT[2], WHO_AT[2], STOP_AT[0], STOP_AT[1], VO_AT[11]];
const shake = (f: number) => {
  let x = 0;
  let y = 0;
  for (const h of HITS) {
    const t = f - h;
    if (t < 0 || t > 12) continue;
    const a = (1 - t / 12) ** 2 * 16;
    x += (random(`sx${h}${t}`) - 0.5) * a;
    y += (random(`sy${h}${t}`) - 0.5) * a;
  }
  return [x, y];
};

/** Giant condensed capitals. */
const Big = ({ children, size, color, style }: { children: ReactNode; size: number; color?: string; style?: CSSProperties }) => (
  <div style={{ fontFamily: DISPLAY, fontSize: size, lineHeight: 0.88, textTransform: "uppercase", letterSpacing: "-0.005em", color, ...style }}>{children}</div>
);

/** Capitals that punch in: a quick overshoot from big to size. */
const Slam = ({ at, children, size, color, style, from = 1.35 }: { at: number; children: ReactNode; size: number; color?: string; style?: CSSProperties; from?: number }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0) return null;
  const s = interpolate(t, [0, 4, 8], [from, 0.97, 1], { extrapolateRight: "clamp" });
  return (
    <Big size={size} color={color} style={{ transform: `scale(${s})`, opacity: interpolate(t, [0, 2], [0, 1], { extrapolateRight: "clamp" }), ...style }}>
      {children}
    </Big>
  );
};

/** Capitals that rise out of a mask, word by word. */
const Rise = ({ words, at, size, color, stagger = 3, accent, style }: { words: string[]; at: number; size: number; color?: string; stagger?: number; accent?: number[]; style?: CSSProperties }) => {
  const f = useCurrentFrame();
  return (
    <Big size={size} color={color} style={{ display: "flex", flexWrap: "wrap", columnGap: "0.2em", ...style }}>
      {words.map((w, i) => {
        const p = prog(f, at + i * stagger, 11);
        return (
          <span key={`${w}${i}`} style={{ display: "inline-block", overflow: "hidden", padding: "0.04em 0" }}>
            <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 110}%)`, color: accent?.includes(i) ? ORANGE : undefined }}>{w}</span>
          </span>
        );
      })}
    </Big>
  );
};

const outline = (color: string, w = 3): CSSProperties => ({ color: "transparent", WebkitTextStroke: `${w}px ${color}` });

/** A product card floating in 3D. */
const Float = ({ children, rx = 8, ry = -14, radius = 22, style }: { children: ReactNode; rx?: number; ry?: number; radius?: number; style?: CSSProperties }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ perspective: 2000, ...style }}>
      <div style={{ transform: `rotateX(${rx + Math.sin(f / 40) * 1.5}deg) rotateY(${ry + Math.sin(f / 52) * 2.5}deg)`, borderRadius: radius, overflow: "hidden", position: "relative", boxShadow: "0 60px 120px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.14)" }}>
        {children}
        <AbsoluteFill style={{ background: `linear-gradient(${115 + Math.sin(f / 30) * 10}deg, rgba(255,255,255,0.16) 0%, transparent 35%)`, pointerEvents: "none" }} />
      </div>
    </div>
  );
};

/** Six bars that sweep across on a chapter cut, in the next chapter's colour. */
const SLATS = [
  { at: P.describe, color: ORANGE },
  { at: P.apps, color: WHITE },
  { at: P.trust, color: BLUE },
  { at: P.live, color: ORANGE },
  { at: P.pay, color: BLACK },
  { at: P.who, color: ORANGE },
  { at: P.end, color: ORANGE },
];
const Slats = ({ at, color }: { at: number; color: string }) => {
  const f = useCurrentFrame();
  const { width, height } = useLayout();
  const t = f - at;
  if (t < -10 || t > 12) return null;
  const n = 6;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: n }, (_, i) => {
        const k = t + 10 - i * 1.5;
        const x = interpolate(k, [0, 9, 10, 19], [-1, 0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return <div key={i} style={{ position: "absolute", left: x * width * 1.05, top: (height / n) * i - 1, width: width * 1.05, height: height / n + 2, background: color }} />;
      })}
    </AbsoluteFill>
  );
};

const Flash = ({ at, color }: { at: number; color: string }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t > 5) return null;
  return <AbsoluteFill style={{ background: color, opacity: interpolate(t, [0, 5], [0.85, 0]), pointerEvents: "none" }} />;
};

/** Film grain, a new seed every other frame. */
const Grain = () => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 12;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.07, mixBlendMode: "overlay" }}>
      <svg width="100%" height="100%" aria-hidden="true">
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

const CHAPTERS = [
  { at: P.describe, n: "01", name: "Describe" },
  { at: P.apps, n: "02", name: "Build anything" },
  { at: P.trust, n: "03", name: "Secure + found" },
  { at: P.live, n: "04", name: "Go live" },
  { at: P.pay, n: "05", name: "Get paid" },
  { at: P.who, n: "06", name: "For everyone" },
];

/** Print-style corner marks and labels, inverted over whatever is under them. */
const Hud = () => {
  const f = useCurrentFrame();
  const { width, portrait } = useLayout();
  const on = prog(f, P.describe - 4, 10) * (1 - prog(f, P.stop - 6, 6));
  if (on <= 0) return null;
  const ch = [...CHAPTERS].reverse().find((c) => f >= c.at - 2) ?? CHAPTERS[0];
  const m = portrait ? 44 : 40;
  const s = portrait ? 22 : 18;
  const label: CSSProperties = { position: "absolute", fontSize: s, fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#fff" };
  const corner = (l: boolean, t: boolean) => (
    <div style={{ position: "absolute", left: l ? m - 18 : undefined, right: l ? undefined : m - 18, top: t ? m - 18 : undefined, bottom: t ? undefined : m - 18, width: 26, height: 26, borderLeft: l ? "2px solid #fff" : undefined, borderRight: l ? undefined : "2px solid #fff", borderTop: t ? "2px solid #fff" : undefined, borderBottom: t ? undefined : "2px solid #fff" }} />
  );
  const secs = Math.floor(f / 30);
  return (
    <AbsoluteFill style={{ mixBlendMode: "difference", opacity: on, pointerEvents: "none" }}>
      {corner(true, true)}
      {corner(false, true)}
      {corner(true, false)}
      {corner(false, false)}
      <div style={{ ...label, left: m + 20, top: m }}>BuilDozify</div>
      <div key={ch.n} style={{ ...label, right: m + 20, top: m, opacity: prog(f, ch.at, 8) }}>
        {ch.n} — {ch.name}
      </div>
      <div style={{ ...label, left: m + 20, bottom: m }}>The AI app builder</div>
      <div style={{ ...label, right: m + 20, bottom: m, fontVariantNumeric: "tabular-nums" }}>
        00:{String(secs).padStart(2, "0")}:{String(f % 30).padStart(2, "0")}
      </div>
      <div style={{ position: "absolute", left: width / 2 - 60, bottom: m + s / 2, width: 120, height: 2, background: "rgba(255,255,255,0.4)" }}>
        <div style={{ width: `${((f - P.describe) / (P.stop - P.describe)) * 100}%`, height: 2, background: "#fff" }} />
      </div>
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------- 1. open */

const Open = () => {
  const f = useCurrentFrame();
  const { width, portrait } = useLayout();
  const center: CSSProperties = { alignItems: "center", justifyContent: "center", textAlign: "center" };
  if (f < OPEN_AT[1]) {
    return (
      <AbsoluteFill style={center}>
        <Rise words={["Every", "big", "idea"]} at={OPEN_AT[0]} size={portrait ? 165 : 230} stagger={6} style={{ justifyContent: "center" }} />
        <Rise words={["starts", "the", "same", "way."]} at={OPEN_AT[0] + 34} size={portrait ? 92 : 110} stagger={3} color="#8a8a90" style={{ justifyContent: "center", marginTop: 20 }} />
      </AbsoluteFill>
    );
  }
  if (f < OPEN_AT[2]) {
    return (
      <AbsoluteFill style={center}>
        <Big size={portrait ? 46 : 40} style={{ letterSpacing: "0.12em" }}>
          Small.
        </Big>
      </AbsoluteFill>
    );
  }
  if (f < OPEN_AT[3]) {
    const fill = interpolate(f, [OPEN_AT[2], OPEN_AT[3]], [0.18, 0.55]);
    const size = portrait ? 185 : 330;
    return (
      <AbsoluteFill style={center}>
        <div style={{ position: "relative" }}>
          <Big size={size} style={outline("rgba(244,243,239,0.55)", 3)}>
            Unfinished.
          </Big>
          <Big size={size} style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - fill) * 100}% 0 0)` }}>
            Unfinished.
          </Big>
        </div>
      </AbsoluteFill>
    );
  }
  const dots = Math.floor((f - OPEN_AT[3]) / 6) % 4;
  return (
    <AbsoluteFill style={center}>
      <Big size={portrait ? 230 : 300} color="#6d6d72" style={{ width: width * 0.9 }}>
        Waiting<span style={{ display: "inline-block", width: "1.1em", textAlign: "left" }}>{".".repeat(dots)}</span>
      </Big>
    </AbsoluteFill>
  );
};

const Waiting = () => {
  const f = useCurrentFrame();
  const { width, height, portrait } = useLayout();
  const g = f + P.waiting;
  const words = ["Developers.", "Budget.", "Time."];
  let cur = -1;
  WAIT_AT.forEach((at, i) => {
    if (g >= at) cur = i;
  });
  const day = Math.floor(interpolate(g, [P.waiting, P.not], [1, 214]));
  const load = interpolate(g, [P.waiting, P.not], [11, 13]);
  return (
    <AbsoluteFill style={{ background: "#0d0d0f", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <Big size={portrait ? 70 : 64} color="#6d6d72" style={{ letterSpacing: "0.1em", position: "absolute", top: portrait ? height * 0.3 : height * 0.2, width }}>
        Waiting for
      </Big>
      {cur >= 0 ? (
        <Slam key={cur} at={WAIT_AT[cur] - P.waiting} size={portrait ? 230 : 330} from={1.15}>
          {words[cur]}
        </Slam>
      ) : null}
      <div style={{ position: "absolute", bottom: portrait ? height * 0.24 : height * 0.14, width: portrait ? width * 0.8 : width * 0.5 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: portrait ? 28 : 22, fontWeight: 700, letterSpacing: "0.18em", color: "#8a8a90", fontVariantNumeric: "tabular-nums" }}>
          <span>LOADING… {load.toFixed(0)}%</span>
          <span>DAY {String(day).padStart(3, "0")}</span>
        </div>
        <div style={{ marginTop: 16, height: 6, background: "#222226" }}>
          <div style={{ width: `${load}%`, height: 6, background: "#6d6d72" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const NotAnymore = () => {
  const f = useCurrentFrame();
  const { portrait } = useLayout();
  const t = f - (VO_AT[2] - P.not);
  if (t < 0) return <AbsoluteFill style={{ background: BLACK }} />;
  return (
    <AbsoluteFill style={{ background: ORANGE, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <Slam at={VO_AT[2] - P.not} size={portrait ? 240 : 400} color={BLACK} from={1.6}>
        Not
        {portrait ? <br /> : " "}
        anymore.
      </Slam>
    </AbsoluteFill>
  );
};

const Mark = ({ height, at }: { height: number; at: number }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = height / MARK.height;
  return (
    <div style={{ position: "relative", width: MARK.width * k, height }}>
      {MARK.pieces.map((p, i) => {
        const s = spring({ frame: f - at - i * 2, fps, config: { damping: 13, stiffness: 170, mass: 0.7 } });
        return (
          <Img
            key={p.src}
            src={asset(p.src)}
            style={{
              position: "absolute",
              left: p.x * k + p.from[0] * height * 1.4 * (1 - s),
              top: p.y * k + p.from[1] * height * 1.1 * (1 - s),
              width: p.w * k,
              height: p.h * k,
              transform: `rotate(${(1 - s) * p.from[0] * 50}deg)`,
              opacity: Math.min(1, s * 2.5),
            }}
          />
        );
      })}
    </div>
  );
};

const Intro = () => {
  const f = useCurrentFrame();
  const { portrait } = useLayout();
  const at = VO_AT[3] - P.intro;
  const sweep = interpolate(f, [at + 14, at + 40], [-30, 130], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
      <div style={{ fontSize: portrait ? 30 : 26, fontWeight: 700, letterSpacing: "0.35em", color: "#8a8a90", opacity: prog(f, at - 2, 8) }}>THIS IS</div>
      <div style={{ marginTop: portrait ? 40 : 30, display: "flex", flexDirection: portrait ? "column" : "row", alignItems: "center", gap: portrait ? 30 : 46, transform: `scale(${1.06 - prog(f, at, 70) * 0.06})` }}>
        <Mark height={portrait ? 230 : 210} at={at} />
        <div
          style={{
            fontSize: portrait ? 170 : 210,
            fontWeight: 800,
            letterSpacing: "-0.06em",
            opacity: prog(f, at + 4, 8),
            backgroundImage: `linear-gradient(100deg, ${WHITE} ${sweep - 12}%, #fff ${sweep}%, ${WHITE} ${sweep + 12}%)`,
            WebkitBackgroundClip: "text",
            color: "transparent",
            textShadow: "none",
          }}
        >
          BuilDozify<span style={{ color: ORANGE }}>.</span>
        </div>
      </div>
      <div style={{ marginTop: portrait ? 50 : 34, fontSize: portrait ? 34 : 28, fontWeight: 600, letterSpacing: "0.3em", color: "#8a8a90", opacity: prog(f, at + 24, 10) }}>THE AI APP BUILDER</div>
    </AbsoluteFill>
  );
};

/* ----------------------------------------------------------- 2. describe */

const Describe = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { width, height, portrait } = useLayout();
  const g = f + P.describe;
  if (g >= BUILD_AT[3]) return <RealApp />;
  const w = portrait ? width * 0.9 : width * 0.5;
  const k = w / 1000;
  const listOn = g >= BUILD_AT[0] - 6;
  const steps = ["Plan it.", "Design it.", "Build it."];
  return (
    <AbsoluteFill style={{ background: BLACK }}>
      <div style={{ position: "absolute", left: portrait ? width * 0.07 : width * 0.06, top: portrait ? height * 0.1 : height * 0.2, width: portrait ? width * 0.86 : width * 0.4 }}>
        {listOn ? (
          steps.map((s, i) => {
            const t = g - BUILD_AT[i];
            const on = t >= 0;
            const p = spring({ frame: t, fps, config: { damping: 14, stiffness: 200 } });
            const latest = on && (i === 2 || g < BUILD_AT[i + 1]);
            return (
              <Big key={s} size={portrait ? 150 : 165} style={{ opacity: on ? 1 : 0.12, transform: `translateX(${(1 - p) * -40}px)`, ...(on ? { color: latest ? ORANGE : WHITE } : outline(WHITE, 2)) }}>
                {s}
              </Big>
            );
          })
        ) : (
          <>
            <Rise words={["Describe", "it."]} at={VO_AT[4] - P.describe} size={portrait ? 190 : 150} stagger={5} />
            <Rise words={["In", "plain", "words."]} at={VO_AT[4] - P.describe + 30} size={portrait ? 120 : 120} stagger={4} style={{ marginTop: 10, ...outline(WHITE, 2) }} />
          </>
        )}
      </div>
      <Float style={{ position: "absolute", left: portrait ? (width - w) / 2 : width * 0.46, top: portrait ? height * 0.56 : height * 0.28 }} ry={portrait ? -6 : -16} rx={8}>
        <div style={{ width: w, height: 560 * k, overflow: "hidden" }}>
          <div style={{ zoom: k } as CSSProperties}>
            <Composer />
          </div>
        </div>
      </Float>
      {listOn
        ? steps.map((s, i) => {
            const t = g - BUILD_AT[i];
            if (t < 0 || t > 22) return null;
            return (
              <div
                key={s}
                style={{
                  position: "absolute",
                  left: portrait ? (width - w) / 2 : width * 0.46,
                  top: portrait ? height * 0.56 : height * 0.28,
                  width: w,
                  height: 560 * k,
                  border: `4px solid ${ORANGE}`,
                  borderRadius: 22,
                  opacity: 1 - t / 22,
                  transform: `scale(${1 + (t / 22) * 0.12})`,
                }}
              />
            );
          })
        : null}
    </AbsoluteFill>
  );
};

const RealApp = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { width, height, portrait } = useLayout();
  const g = f + P.describe;
  const t = g - BUILD_AT[3];
  const p = spring({ frame: t, fps, config: { damping: 15, stiffness: 140 } });
  const strike = prog(g, BUILD_AT[3] + 40, 10);
  const phoneH = portrait ? 980 : 860;
  const left = portrait ? width * 0.07 : width * 0.06;
  return (
    <AbsoluteFill style={{ background: BLUE }}>
      <div style={{ position: "absolute", left, top: portrait ? height * 0.07 : height * 0.2 }}>
        <Slam at={BUILD_AT[3] - P.describe} size={portrait ? 190 : 230} from={1.2}>
          A real app.
        </Slam>
        <div style={{ position: "relative", display: "inline-block", marginTop: 16, opacity: prog(g, BUILD_AT[3] + 24, 6) }}>
          <Big size={portrait ? 120 : 140} style={outline(WHITE, 3)}>
            Not a mockup.
          </Big>
          <div style={{ position: "absolute", left: -10, top: "48%", height: portrait ? 14 : 16, width: `calc(${strike * 100}% + 20px)`, background: ORANGE }} />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: portrait ? width / 2 : width * 0.74,
          top: portrait ? height * 0.63 : height * 0.54,
          transform: `translate(-50%, -50%) translateY(${(1 - p) * height * 0.6}px) rotate(${(1 - p) * 10 - 4}deg)`,
        }}
      >
        <Phone height={phoneH}>
          <Bakery t={0} done />
        </Phone>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------- 3. apps */

const WALL = ["afriwi", "nexo-landing", "orbit-card", "flux-store", "nexo-portfolio", "reed-chat", "keen-calc", "neridevs", "cobalt-journal"];
const APP_WORDS = ["Websites", "Mobile apps", "Online stores", "School systems", "SaaS products"];

const Apps = () => {
  const f = useCurrentFrame();
  const { width, height, portrait } = useLayout();
  const g = f + P.apps;
  let cur = 0;
  APP_AT.forEach((at, i) => {
    if (g >= at) cur = i;
  });
  const t = g - APP_AT[cur];
  const cardW = portrait ? 620 : 640;
  const cardH = (cardW * 9) / 16;
  const rows = portrait ? 6 : 4;
  const box = prog(t, 0, 8);
  return (
    <AbsoluteFill style={{ background: WHITE }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 0,
          height: 0,
          transform: `perspective(2400px) rotateX(28deg) rotateZ(-14deg) scale(${1.12 + f * 0.0008})`,
        }}
      >
        {Array.from({ length: rows }, (_, r) => {
          const dir = r % 2 ? 1 : -1;
          const shift = ((f * 3.2 * dir) % (cardW + 30)) - (cardW + 30) * 3;
          return (
            <div key={r} style={{ position: "absolute", left: -width + shift, top: (r - rows / 2) * (cardH + 30), display: "flex", gap: 30 }}>
              {Array.from({ length: 9 }, (_, i) => {
                const name = WALL[(i + r * 4) % WALL.length];
                return <Img key={i} src={asset(`apps/${name}-desktop.png`)} style={{ width: cardW, height: cardH, borderRadius: 16, objectFit: "cover", objectPosition: "top", boxShadow: "0 20px 50px rgba(0,0,0,0.2)" }} />;
              })}
            </div>
          );
        })}
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(244,243,239,0.15) 0%, rgba(244,243,239,0.5) 100%)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <div style={{ position: "relative", padding: portrait ? "20px 44px 26px" : "20px 60px 28px" }}>
          <div style={{ position: "absolute", inset: 0, background: BLACK, transform: `scaleX(${box})`, transformOrigin: cur % 2 ? "right" : "left" }} />
          <div style={{ position: "relative", overflow: "hidden" }}>
            <Big key={cur} size={portrait ? 170 : 230} color={WHITE} style={{ transform: `translateY(${(1 - prog(t, 2, 9)) * 110}%)`, whiteSpace: "nowrap" }}>
              {portrait ? APP_WORDS[cur].split(" ").map((w) => <div key={w}>{w}</div>) : APP_WORDS[cur]}
            </Big>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 30 }}>
          {APP_WORDS.map((w, i) => (
            <div key={w} style={{ width: i === cur ? 70 : 22, height: 10, background: i <= cur ? ORANGE : "rgba(5,5,6,0.25)" }} />
          ))}
        </div>
      </AbsoluteFill>
      {cur === 3 ? (
        <Float style={{ position: "absolute", right: portrait ? width * 0.05 : width * 0.05, bottom: portrait ? height * 0.08 : height * 0.08, opacity: prog(t, 0, 8) }} ry={-12}>
          <div style={{ width: portrait ? 560 : 520, height: ((portrait ? 560 : 520) * 9) / 16, overflow: "hidden" }}>
            <SchoolMock width={portrait ? 560 : 520} />
          </div>
        </Float>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- 4. trust */

const Trust = () => {
  const f = useCurrentFrame();
  const g = f + P.trust;
  return g < TRUST_AT[1] ? <Secure /> : <Found />;
};

const Secure = () => {
  const f = useCurrentFrame();
  const { width, height, portrait } = useLayout();
  const g = f + P.trust;
  const fill = prog(g, TRUST_AT[0], 50);
  const size = portrait ? 260 : 330;
  const cardH = portrait ? 700 : 760;
  const cardW = (cardH * 563) / 665;
  const scan = ((g - TRUST_AT[0]) % 45) / 45;
  const clean = g >= TRUST_AT[0] + 48;
  return (
    <AbsoluteFill style={{ background: BLACK }}>
      <div style={{ position: "absolute", left: portrait ? width * 0.07 : width * 0.06, top: portrait ? height * 0.1 : height * 0.22 }}>
        <div style={{ position: "relative" }}>
          <Big size={size} style={outline("rgba(244,243,239,0.6)", 3)}>
            Secure.
          </Big>
          <Big size={size} color={GREEN} style={{ position: "absolute", inset: 0, clipPath: `inset(${(1 - fill) * 100}% 0 0 0)` }}>
            Secure.
          </Big>
        </div>
        <Rise words={["From", "the", "first", "line."]} at={TRUST_AT[0] - P.trust + 34} size={portrait ? 96 : 100} style={{ marginTop: 18 }} />
      </div>
      <Float style={{ position: "absolute", left: portrait ? (width - cardW) / 2 : width * 0.62, top: portrait ? height * 0.5 : height * 0.14 }} ry={-14}>
        <div style={{ width: cardW, height: cardH, position: "relative", background: "#fff" }}>
          <Img src={asset("stills/security.png")} style={{ width: cardW, height: cardH }} />
          {clean ? null : <div style={{ position: "absolute", left: 0, right: 0, top: `${scan * 100}%`, height: 4, background: GREEN, boxShadow: `0 0 30px 10px rgba(34,197,94,0.5)` }} />}
        </div>
      </Float>
      <div
        style={{
          position: "absolute",
          left: portrait ? width / 2 : width * 0.62 + cardW / 2,
          top: portrait ? height * 0.5 + cardH + 30 : height * 0.14 + cardH + 24,
          transform: `translateX(-50%) scale(${clean ? spring({ frame: g - TRUST_AT[0] - 48, fps: 30, config: { damping: 12 } }) : 0})`,
          padding: "12px 28px",
          background: GREEN,
          color: BLACK,
          fontSize: portrait ? 30 : 26,
          fontWeight: 800,
          letterSpacing: "0.12em",
          whiteSpace: "nowrap",
        }}
      >
        0 ISSUES · SCANNED
      </div>
    </AbsoluteFill>
  );
};

const Found = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { width, height, portrait } = useLayout();
  const g = f + P.trust;
  const score = Math.round(interpolate(g, [TRUST_AT[2], TRUST_AT[3] + 10], [41, 98], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const cards = [
    { at: TRUST_AT[1], src: "stills/seo.png", w: 396, h: 595, label: "AI SEO" },
    { at: TRUST_AT[2], src: "stills/backlinks.png", w: 1492, h: 1197, label: "Backlinks agent" },
  ];
  const cardH = portrait ? 520 : 560;
  const google = g >= TRUST_AT[3];
  return (
    <AbsoluteFill style={{ background: BLUE }}>
      <div style={{ position: "absolute", left: portrait ? width * 0.07 : width * 0.06, top: portrait ? height * 0.08 : height * 0.12, width: portrait ? width * 0.86 : width * 0.46 }}>
        <Rise words={["AI", "SEO", "+", "backlinks."]} at={TRUST_AT[1] - P.trust} size={portrait ? 130 : 140} stagger={4} />
        {google ? (
          <Slam at={TRUST_AT[3] - P.trust} size={portrait ? 190 : 170} color={ORANGE} from={1.3} style={{ marginTop: 14 }}>
            Found on Google.
          </Slam>
        ) : null}
      </div>
      <div style={{ position: "absolute", left: portrait ? width * 0.07 : width * 0.06, bottom: portrait ? height * 0.06 : height * 0.06, display: "flex", alignItems: "baseline", gap: 20 }}>
        <Big size={portrait ? 200 : 170} style={{ fontVariantNumeric: "tabular-nums", opacity: prog(g, TRUST_AT[2], 8) }}>
          {score}
        </Big>
        <div style={{ fontSize: portrait ? 30 : 26, fontWeight: 800, letterSpacing: "0.16em", opacity: prog(g, TRUST_AT[2], 8) }}>
          / 100
          <br />
          SEO SCORE
        </div>
      </div>
      {cards.map((c, i) => {
        const p = spring({ frame: g - c.at, fps, config: { damping: 14, stiffness: 150 } });
        const w = (cardH * c.w) / c.h;
        return (
          <Float
            key={c.src}
            ry={-14 + i * 6}
            style={{
              position: "absolute",
              right: portrait ? (i ? width * 0.06 : undefined) : i ? width * 0.05 : width * 0.31,
              left: portrait && !i ? width * 0.06 : undefined,
              top: portrait ? height * (i ? 0.52 : 0.4) : height * (i ? 0.36 : 0.2),
              transform: `translateY(${(1 - p) * 200}px)`,
              opacity: Math.min(1, p * 2),
              zIndex: i,
            }}
          >
            <div style={{ width: portrait && i ? width * 0.62 : w, height: portrait && i ? (width * 0.62 * c.h) / c.w : cardH, background: "#fff" }}>
              <Img src={asset(c.src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          </Float>
        );
      })}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------- 5. live */

const Live = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { width, height, portrait } = useLayout();
  const g = f + P.live;
  const domain = "yourbusiness.com";
  const email = "hello@yourbusiness.com";
  const typed = (s: string, at: number) => s.slice(0, Math.max(0, Math.floor((g - at) / 1.4)));
  const live = g >= LIVE_AT[2];
  const pulse = (g - LIVE_AT[2]) % 30;
  const barW = portrait ? width * 0.86 : width * 0.42;
  const fs = portrait ? 52 : 46;
  const row = (at: number, icon: ReactNode, text: string, label: string) => {
    const p = spring({ frame: g - at + 4, fps, config: { damping: 15, stiffness: 160 } });
    return (
      <div style={{ marginBottom: 34, transform: `translateX(${(1 - p) * -80}px)`, opacity: Math.min(1, p * 2) }}>
        <div style={{ fontSize: portrait ? 24 : 20, fontWeight: 800, letterSpacing: "0.2em", color: "#77767a", marginBottom: 12 }}>{label}</div>
        <div style={{ width: barW, padding: portrait ? "26px 32px" : "22px 30px", background: "#fff", border: `3px solid ${BLACK}`, boxShadow: `10px 10px 0 ${BLACK}`, display: "flex", alignItems: "center", gap: 20, fontSize: fs, fontWeight: 700, letterSpacing: "-0.02em", color: BLACK }}>
          {icon}
          <span>
            {text}
            <span style={{ opacity: Math.floor(g / 8) % 2 ? 1 : 0 }}>|</span>
          </span>
        </div>
      </div>
    );
  };
  const lock = (
    <div style={{ position: "relative", width: fs * 0.6, height: fs * 0.7, flexShrink: 0 }}>
      <div style={{ position: "absolute", left: fs * 0.1, top: 0, width: fs * 0.4, height: fs * 0.45, border: `${fs * 0.08}px solid ${GREEN}`, borderBottom: "none", borderRadius: `${fs}px ${fs}px 0 0` }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: fs * 0.6, height: fs * 0.4, background: GREEN, borderRadius: 4 }} />
    </div>
  );
  const at = <div style={{ fontSize: fs, fontWeight: 800, color: ORANGE, flexShrink: 0 }}>@</div>;
  return (
    <AbsoluteFill style={{ background: WHITE, color: BLACK }}>
      <div style={{ position: "absolute", left: portrait ? width * 0.07 : width * 0.06, top: portrait ? height * 0.1 : height * 0.2 }}>
        {row(LIVE_AT[0], lock, typed(`https://${domain}`, LIVE_AT[0]), "Your own domain")}
        {g >= LIVE_AT[1] - 4 ? row(LIVE_AT[1], at, typed(email, LIVE_AT[1]), "Business email") : null}
      </div>
      {live ? (
        <div style={{ position: "absolute", left: portrait ? width * 0.07 : width * 0.55, top: portrait ? height * 0.5 : height * 0.2, display: "flex", flexDirection: "column", alignItems: portrait ? "flex-start" : "flex-start" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
            <div style={{ position: "relative", width: 70, height: 70 }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: 99, background: GREEN }} />
              <div style={{ position: "absolute", inset: -pulse, borderRadius: 99, border: `4px solid ${GREEN}`, opacity: 1 - pulse / 30 }} />
            </div>
            <Slam at={LIVE_AT[2] - P.live} size={portrait ? 400 : 360} color={BLACK} from={1.4}>
              Live.
            </Slam>
          </div>
          <Rise words={["In", "minutes."]} at={LIVE_AT[2] - P.live + 10} size={portrait ? 130 : 120} color={ORANGE} style={{ marginTop: 10 }} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------- 6. pay */

const Pay = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { width, height, portrait } = useLayout();
  const g = f + P.pay;
  const sheets = [
    { src: "stills/pay-momo.png", h: 410, label: "Mobile money" },
    { src: "stills/pay-mpesa.png", h: 410, label: "M-Pesa" },
    { src: "stills/pay-card.png", h: 455, label: "Card" },
  ];
  const w = portrait ? 300 : 330;
  const cx = portrait ? width / 2 : width * 0.7;
  const cy = portrait ? height * 0.64 : height * 0.52;
  return (
    <AbsoluteFill style={{ background: ORANGE, color: BLACK }}>
      <div style={{ position: "absolute", left: portrait ? width * 0.07 : width * 0.06, top: portrait ? height * 0.08 : height * 0.18, width: portrait ? width * 0.86 : width * 0.42 }}>
        <Rise words={["Get", "paid", "the", "way", "Africa", "pays."]} at={VO_AT[8] - P.pay} size={portrait ? 170 : 175} stagger={4} color={BLACK} accent={[]} />
      </div>
      {sheets.map((s, i) => {
        const p = spring({ frame: g - PAY_AT[i], fps, config: { damping: 13, stiffness: 140 } });
        const x = cx + (i - 1) * (portrait ? 310 : 330) * p;
        const rot = (i - 1) * 7 * p;
        const h = (w * s.h) / 336;
        return (
          <div key={s.src} style={{ position: "absolute", left: x, top: cy, transform: `translate(-50%, -50%) translateY(${(1 - p) * 500 + (i === 1 ? -30 : 10)}px) rotate(${rot}deg)`, zIndex: i === 1 ? 2 : 1 }}>
            <div style={{ border: `4px solid ${BLACK}`, boxShadow: `14px 14px 0 ${BLACK}`, background: "#fff" }}>
              <Img src={asset(s.src)} style={{ display: "block", width: w, height: h }} />
            </div>
            <div style={{ marginTop: 26, display: "flex", justifyContent: "center" }}>
              <div style={{ padding: "10px 22px", background: BLACK, color: WHITE, fontSize: portrait ? 28 : 26, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase" }}>{s.label}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------- 7. who */

const Who = () => {
  const f = useCurrentFrame();
  const { width, portrait } = useLayout();
  const g = f + P.who;
  const items = [
    { at: WHO_AT[0], text: "Yourself.", size: portrait ? 130 : 140 },
    { at: WHO_AT[1], text: "Your clients.", size: portrait ? 160 : 200 },
    { at: WHO_AT[2], text: portrait ? "Your whole\ncompany." : "Your whole company.", size: portrait ? 190 : 185 },
  ];
  return (
    <AbsoluteFill style={{ background: BLACK, justifyContent: "center", padding: portrait ? `0 ${width * 0.07}px` : `0 ${width * 0.06}px` }}>
      <div style={{ fontSize: portrait ? 34 : 30, fontWeight: 800, letterSpacing: "0.3em", color: ORANGE, marginBottom: 30, opacity: prog(g, WHO_AT[0] - 4, 8) }}>BUILD FOR</div>
      {items.map((it, i) => {
        const on = g >= it.at;
        const latest = on && (i === 2 || g < items[i + 1].at);
        return (
          <div key={it.text} style={{ minHeight: it.size * 0.9 * it.text.split("\n").length, marginBottom: 14 }}>
            {on ? (
              <Slam at={it.at - P.who} size={it.size} from={1.25} style={{ whiteSpace: "pre-line", ...(latest ? { color: WHITE } : outline("rgba(244,243,239,0.45)", 2)) }}>
                {it.text}
              </Slam>
            ) : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------- 8. stop */

const Stop = () => {
  const f = useCurrentFrame();
  const { portrait } = useLayout();
  const g = f + P.stop;
  const start = g >= STOP_AT[1];
  return (
    <AbsoluteFill style={{ background: start ? ORANGE : WHITE, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      {start ? (
        <Slam key="start" at={STOP_AT[1] - P.stop} size={portrait ? 270 : 330} color={BLACK} from={1.5}>
          Start
          {portrait ? <br /> : " "}
          building.
        </Slam>
      ) : g >= STOP_AT[0] ? (
        <Slam key="stop" at={STOP_AT[0] - P.stop} size={portrait ? 270 : 330} color={BLACK} from={1.3}>
          Stop
          {portrait ? <br /> : " "}
          waiting.
        </Slam>
      ) : null}
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------- 9. end */

const End = () => {
  const f = useCurrentFrame();
  const { width, height, portrait } = useLayout();
  const at = VO_AT[11] - P.end;
  const pulse = 1 + Math.max(0, Math.sin((f - 70) / 7)) * 0.03;
  const glow = prog(f, at, 40);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", background: BLACK }}>
      <div style={{ position: "absolute", left: width / 2 - width * 0.4, top: height / 2 - width * 0.4, width: width * 0.8, height: width * 0.8, borderRadius: 9999, background: `radial-gradient(circle, rgba(252,102,30,${0.28 * glow}) 0%, transparent 60%)` }} />
      <Mark height={portrait ? 260 : 220} at={at} />
      <div style={{ marginTop: 34, fontSize: portrait ? 160 : 150, fontWeight: 800, letterSpacing: "-0.06em", opacity: prog(f, at + 6, 10) }}>
        BuilDozify<span style={{ color: ORANGE }}>.</span>
      </div>
      <div style={{ marginTop: 6, overflow: "hidden" }}>
        <Big size={portrait ? 96 : 84} color={PEACH} style={{ transform: `translateY(${(1 - prog(f, at + 40, 10)) * 110}%)`, letterSpacing: "0.04em" }}>
          Start today
        </Big>
      </div>
      <div
        style={{
          marginTop: 40,
          padding: portrait ? "28px 64px" : "22px 58px",
          background: ORANGE,
          color: BLACK,
          fontSize: portrait ? 54 : 46,
          fontWeight: 800,
          letterSpacing: "-0.02em",
          opacity: prog(f, at + 48, 10),
          transform: `scale(${pulse})`,
          boxShadow: `0 20px 70px rgba(252,102,30,0.45)`,
        }}
      >
        buildozify.com →
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ soundtrack */

const Sfx = ({ at, src, volume = 0.4 }: { at: number; src: string; volume?: number }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={75} layout="none">
    <Html5Audio src={asset(`sfx/${src}`)} volume={volume} />
  </Sequence>
);

const speaking = (f: number) => VO_AT.some((at, i) => f >= at - 4 && f <= at + VO_SECONDS[i] * 30 + 4);

const Soundtrack = () => {
  const music = (f: number) => {
    let sum = 0;
    for (let k = -4; k <= 4; k++) sum += speaking(f + k) ? 0.22 : 0.42;
    return sum / 9;
  };
  const ticks = Array.from({ length: 9 }, (_, i) => P.waiting + 8 + i * 15);
  return (
    <>
      <Html5Audio src={asset("music-promo.wav")} volume={music} />
      {VO_AT.map((at, i) => (
        <Sequence key={at} from={at} layout="none">
          <Html5Audio src={asset(`vo-promo/${String(i).padStart(2, "0")}.wav`)} volume={1} />
        </Sequence>
      ))}
      <Sfx at={VO_AT[2] - 42} src="riser.wav" volume={0.35} />
      <Sfx at={STOP_AT[1] - 42} src="riser.wav" volume={0.3} />
      {[VO_AT[2], VO_AT[3], STOP_AT[1], VO_AT[11]].map((at) => (
        <Sfx key={at} at={at} src="impact.wav" volume={0.55} />
      ))}
      {[...WAIT_AT, ...BUILD_AT, ...APP_AT, ...WHO_AT, TRUST_AT[3], LIVE_AT[2], STOP_AT[0]].map((at) => (
        <Sfx key={`s${at}`} at={at} src="stamp.wav" volume={0.32} />
      ))}
      {ticks.map((at) => (
        <Sfx key={`t${at}`} at={at} src="tick.wav" volume={0.18} />
      ))}
      {SLATS.map((s) => (
        <Sfx key={`w${s.at}`} at={s.at - 10} src="whoosh_01.wav" volume={0.28} />
      ))}
      {PAY_AT.map((at) => (
        <Sfx key={`p${at}`} at={at} src="pop_01.wav" volume={0.25} />
      ))}
      <Sfx at={TRUST_AT[0] + 48} src="ding.wav" volume={0.25} />
      <Sfx at={VO_AT[11] + 50} src="kalimba-Ab5.wav" volume={0.3} />
    </>
  );
};
