import type { CSSProperties } from "react";
import {
  AbsoluteFill,
  Html5Audio,
  Img,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  APPS,
  asset,
  BLUE,
  FONT,
  INK,
  MARK,
  MUTED,
  ORANGE,
  PEACH,
  PROMPT,
  TYPE_STILLS,
} from "./brand";
import {
  Backdrop,
  BrowserFrame,
  Cursor,
  EASE,
  EASE_IN,
  gradientText,
  Line,
  PhoneFrame,
  Pill,
  prog,
  Rise,
  useLayout,
} from "./kit";
import { SHOT, T } from "./timeline";

/**
 * BuilDozify hype cut, about 24 s. The story: you have an idea, building it
 * the old way is a long list, so just describe it; the real composer is typed
 * into and sent; a montage of real apps built with BuilDozify; publish, domain
 * and business email; "Your idea, live."; the mark assembles.
 *
 * Every frame is a pure function of time. Renders at 1920x1080
 * (BuldozifyHype) and 1080x1920 (BuldozifyHypeVertical); each scene lays
 * itself out for the frame it is given.
 */
export const BuldozifyHype = () => (
  <AbsoluteFill style={{ fontFamily: FONT, background: "#fff" }}>
    <Backdrop />
    <Sequence from={T.hook} durationInFrames={T.nowWhat - T.hook} name="Hook">
      <Hook />
    </Sequence>
    <Sequence from={T.nowWhat} durationInFrames={T.oldWay - T.nowWhat} name="Now what">
      <NowWhat />
    </Sequence>
    <Sequence from={T.oldWay} durationInFrames={T.describe - T.oldWay} name="Old way">
      <OldWay />
    </Sequence>
    <Sequence from={T.describe} durationInFrames={T.composer - T.describe} name="Describe">
      <Describe />
    </Sequence>
    <Sequence from={T.composer} durationInFrames={T.montage + 24 - T.composer} name="Composer">
      <Composer />
    </Sequence>
    <Sequence from={T.montage} durationInFrames={T.ship - T.montage} name="Montage">
      <Montage />
    </Sequence>
    <Sequence from={T.burst} durationInFrames={36} name="Burst">
      <Burst />
    </Sequence>
    <Sequence from={T.ship} durationInFrames={T.live - T.ship} name="Ship">
      <Ship />
    </Sequence>
    <Sequence from={T.live} durationInFrames={T.logo - T.live} name="Live">
      <Live />
    </Sequence>
    <Sequence from={T.logo} durationInFrames={T.end - T.logo} name="Logo">
      <EndCard />
    </Sequence>
    <Soundtrack />
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ hook */

const Hook = () => {
  const f = useCurrentFrame();
  const { portrait } = useLayout();
  const idea = T.idea - T.hook;
  const p = prog(f, idea, 22);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      {f < idea ? (
        <Line text="You have an" at={0} stagger={4} style={{ fontSize: portrait ? 104 : 112 }} />
      ) : (
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: portrait ? 330 : 440,
            letterSpacing: "-0.07em",
            lineHeight: 1,
            paddingBottom: 30,
            transform: `scale(${1.18 - p * 0.18})`,
            filter: `blur(${(1 - prog(f, idea, 8)) * 20}px)`,
            ...gradientText,
          }}
        >
          idea.
        </div>
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------- now what */

const SNIPPETS = [
  "const app = await build(idea);",
  "import { launch } from 'dream';",
  "db.createTable('bookings');",
  "deploy({ domain: 'you.com' });",
  "auth.enable(['google', 'email']);",
  "// TODO: everything",
];

const NowWhat = () => {
  const f = useCurrentFrame();
  const { portrait, width, height } = useLayout();
  const p = prog(f, 0, 14);
  const size = portrait ? 92 : 96;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      {SNIPPETS.map((s, i) => {
        const x = [0.16, 0.74, 0.1, 0.78, 0.3, 0.62][i] * width;
        const y = [0.2, 0.24, 0.72, 0.7, 0.86, 0.12][i] * height;
        return (
          <div
            key={s}
            style={{
              position: "absolute",
              left: x - (portrait ? 220 : 160),
              top: y + Math.sin((f + i * 20) / 18) * 8 - f * 0.6,
              fontFamily: "ui-monospace, Menlo, monospace",
              fontSize: portrait ? 28 : 24,
              color: INK,
              opacity: prog(f, 2 + i * 2, 12) * 0.28,
              whiteSpace: "nowrap",
            }}
          >
            {s}
          </div>
        );
      })}
      <div
        style={{
          display: "flex",
          alignItems: "stretch",
          border: `3px solid ${INK}`,
          borderRadius: 18,
          background: "rgba(255,255,255,.7)",
          opacity: p,
          transform: `scale(${0.9 + p * 0.1})`,
          boxShadow: "0 20px 60px rgba(20,20,60,.12)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: `0 ${size * 0.32}px`,
            borderRight: `3px solid ${INK}`,
            fontSize: size * 0.8,
            color: INK,
          }}
        >
          →
        </div>
        <div style={{ padding: `${size * 0.12}px ${size * 0.4}px`, fontSize: size, fontWeight: 500, letterSpacing: "-0.045em", color: INK }}>
          <Rise at={4}>Now&nbsp;</Rise>
          <Rise at={9} style={{ color: MUTED }}>
            what?
          </Rise>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------- old way */

const CHORES = [
  { text: "Hire developers", color: BLUE },
  { text: "Design every screen", color: ORANGE },
  { text: "Set up a database", color: "#7c3aed" },
  { text: "Buy a domain", color: ORANGE },
  { text: "Configure email", color: BLUE },
  { text: "Deploy and pray", color: "#e11d48" },
];

const OldWay = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { portrait, width, height } = useLayout();
  const strike = T.strike - T.oldWay;
  const sink = prog(f, strike + 6, 14, EASE_IN);
  const spots = portrait
    ? [
        [0.5, 0.36],
        [0.5, 0.45],
        [0.5, 0.54],
        [0.5, 0.63],
        [0.5, 0.72],
        [0.5, 0.81],
      ]
    : [
        [0.24, 0.42],
        [0.72, 0.38],
        [0.36, 0.6],
        [0.78, 0.58],
        [0.2, 0.78],
        [0.62, 0.8],
      ];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: portrait ? height * 0.2 : height * 0.14, width: "100%" }}>
        <Line text="Building it used to mean…" at={0} stagger={3} style={{ fontSize: portrait ? 76 : 84 }} />
      </div>
      {CHORES.map((c, i) => {
        const at = 6 + i * 7;
        const pop = spring({ frame: f - at, fps, config: { damping: 13, stiffness: 180 } });
        const line = prog(f, strike + i * 1.5, 8);
        const [x, y] = spots[i];
        return (
          <div
            key={c.text}
            style={{
              position: "absolute",
              left: x * width,
              top: y * height + sink * 120,
              transform: `translate(-50%,-50%) scale(${pop}) rotate(${(i % 2 ? 1 : -1) * 2}deg)`,
              opacity: (f < at ? 0 : 1) * (1 - sink),
            }}
          >
            <Pill style={{ fontSize: portrait ? 50 : 46, padding: "18px 34px", position: "relative", whiteSpace: "nowrap" }}>
              <span style={{ width: 22, height: 22, borderRadius: 7, background: c.color, display: "inline-block" }} />
              <span style={{ opacity: 1 - line * 0.55 }}>{c.text}</span>
              <span
                style={{
                  position: "absolute",
                  left: 24,
                  right: 24,
                  top: "50%",
                  height: 5,
                  borderRadius: 4,
                  background: INK,
                  transformOrigin: "left",
                  transform: `scaleX(${line})`,
                }}
              />
            </Pill>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------- describe */

const Describe = () => {
  const f = useCurrentFrame();
  const { portrait } = useLayout();
  const p = prog(f, 0, 16);
  const size = portrait ? 104 : 140;
  const brace: CSSProperties = { color: ORANGE, fontWeight: 400, display: "inline-block" };
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontSize: size, fontWeight: 500, letterSpacing: "-0.05em", color: INK, whiteSpace: "nowrap" }}>
        <span style={{ ...brace, transform: `translateX(${(1 - p) * size * 1.6}px)`, opacity: p }}>{"{"}</span>
        <Rise at={5}>&nbsp;just&nbsp;</Rise>
        <Rise at={9}>describe&nbsp;</Rise>
        <Rise at={13} style={gradientText}>
          it
        </Rise>
        <span style={{ ...brace, transform: `translateX(${-(1 - p) * size * 1.6}px)`, opacity: p }}>&nbsp;{"}"}</span>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------- composer */

/** Where the composer sits on screen, and where its send button lands. */
const useComposerGeometry = () => {
  const { portrait, width, height } = useLayout();
  // Region of the 1440x900 home page to show, in CSS px.
  const r = portrait ? { x: 372, y: 292, w: 696, h: 250 } : { x: 300, y: 250, w: 840, h: 290 };
  const shown = portrait ? width - 80 : 1580;
  const s = shown / r.w;
  const left = (width - shown) / 2;
  const top = (height - r.h * s) / 2 + (portrait ? 200 : 30);
  const send = { x: left + (1028 - r.x) * s, y: top + (466 - r.y) * s };
  return { r, s, left, top, shown, send };
};

const Composer = () => {
  const f = useCurrentFrame();
  const { portrait } = useLayout();
  const { r, s, left, top, shown, send } = useComposerGeometry();
  const local = (g: number) => g - T.composer;
  const enter = prog(f, 0, 16);
  const typed = interpolate(f, [local(T.typeFrom), local(T.typeTo)], [0, TYPE_STILLS - 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const still = Math.round(typed);
  const push = interpolate(f, [0, local(T.burst)], [1, 1.05], { extrapolateRight: "clamp" });
  // Cursor glides to send, clicks.
  const glide = prog(f, local(T.typeTo) + 2, 18);
  const cx = interpolate(glide, [0, 1], [send.x + 260, send.x - 8]);
  const cy = interpolate(glide, [0, 1], [send.y + 220, send.y - 6]);
  const press = interpolate(f, [local(T.click) - 2, local(T.click), local(T.click) + 5], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ring = prog(f, local(T.click), 16);
  return (
    <AbsoluteFill>
      {portrait ? (
        // On a phone the composer's own text is small, so the prompt is
        // typed out large above it, in step with the captured stills.
        <div
          style={{
            position: "absolute",
            left: 70,
            right: 70,
            top: top - 640,
            height: 560,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            fontSize: 76,
            fontWeight: 500,
            letterSpacing: "-0.04em",
            lineHeight: 1.12,
            color: INK,
            opacity: enter,
          }}
        >
          <div style={{ fontSize: 40, color: MUTED, marginBottom: 24, letterSpacing: "-0.02em" }}>Type what you want.</div>
          <div>
            {PROMPT.slice(0, Math.min(PROMPT.length, Math.round((typed / (TYPE_STILLS - 1)) * PROMPT.length)))}
            <span style={{ color: BLUE, opacity: Math.floor(f / 8) % 2 ? 1 : 0.2 }}>|</span>
          </div>
        </div>
      ) : (
        <div style={{ position: "absolute", top: top - 170, width: "100%" }}>
          <Line text="Type what you want." at={2} stagger={3} style={{ fontSize: 64, color: MUTED }} />
        </div>
      )}
      <div
        style={{
          position: "absolute",
          left,
          top,
          width: shown,
          height: r.h * s,
          overflow: "hidden",
          borderRadius: 28,
          opacity: enter,
          filter: `blur(${(1 - enter) * 16}px)`,
          transform: `scale(${(0.94 + enter * 0.06) * push})`,
          transformOrigin: `${send.x - left}px ${send.y - top}px`,
          boxShadow: "0 40px 120px rgba(5,31,229,.18), 0 0 0 1px rgba(20,20,60,.08)",
        }}
      >
        <Img
          src={asset(`type/${String(still).padStart(2, "0")}.png`)}
          style={{ position: "absolute", left: -r.x * s, top: -r.y * s, width: 1440 * s, height: 900 * s, maxWidth: "none" }}
        />
      </div>
      {ring > 0 && ring < 1 ? (
        <div
          style={{
            position: "absolute",
            left: send.x,
            top: send.y,
            width: 40 + ring * 260,
            height: 40 + ring * 260,
            borderRadius: 999,
            border: `${6 * (1 - ring)}px solid ${BLUE}`,
            transform: "translate(-50%,-50%)",
            opacity: 1 - ring,
          }}
        />
      ) : null}
      {glide > 0 ? <Cursor x={cx} y={cy} press={press} size={portrait ? 64 : 56} /> : null}
    </AbsoluteFill>
  );
};

/* ----------------------------------------------------------------- burst */

const Burst = () => {
  const f = useCurrentFrame();
  const { width, height } = useLayout();
  const { send } = useComposerGeometry();
  const reach = Math.hypot(width, height) * 1.1;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {[BLUE, ORANGE, PEACH].map((c, i) => {
        const p = prog(f, i * 3, 16, EASE_IN);
        const out = prog(f, 10 + i * 3, 14);
        return (
          <div
            key={c}
            style={{
              position: "absolute",
              left: send.x,
              top: send.y,
              width: reach * 2 * p,
              height: reach * 2 * p,
              borderRadius: "50%",
              background: c,
              transform: "translate(-50%,-50%)",
              opacity: 1 - out,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------- montage */

const Montage = () => {
  const f = useCurrentFrame();
  const { portrait, width, height } = useLayout();
  const { send } = useComposerGeometry();
  const reveal = prog(f, 0, 18, EASE_IN);
  const i = Math.min(APPS.length - 1, Math.floor(f / SHOT));
  const local = f - i * SHOT;
  const app = APPS[i];
  const desk = asset(`apps/${app.name}-desktop.png`);
  const phone = asset(`apps/${app.name}-phone.png`);
  const zoom = interpolate(local, [0, SHOT], [1.1, 1.0], { easing: EASE });
  const punch = prog(local, 0, 6);
  const label = prog(local, 3, 10);
  return (
    <AbsoluteFill
      style={{
        clipPath: `circle(${reveal * Math.hypot(width, height)}px at ${send.x}px ${send.y}px)`,
        background: "#0b0b12",
      }}
    >
      <Img
        src={desk}
        style={{
          position: "absolute",
          inset: -80,
          width: width + 160,
          height: height + 160,
          objectFit: "cover",
          filter: "blur(42px) saturate(1.3) brightness(.7)",
          transform: `scale(${1.1 + local * 0.002})`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, rgba(0,0,0,0) 0%, rgba(0,0,0,.45) 100%)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            transform: `translateY(${portrait ? 60 : 40}px) scale(${zoom}) rotate(${(i % 2 ? 1 : -1) * (1 - punch) * 2}deg)`,
            opacity: 0.4 + punch * 0.6,
          }}
        >
          {portrait ? (
            <PhoneFrame src={phone} height={1340} />
          ) : (
            <BrowserFrame src={desk} width={1440} url={`${app.name}.buldozify.cc`} />
          )}
        </div>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: portrait ? 110 : 54,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          opacity: label,
          transform: `translateY(${(1 - label) * -20}px)`,
        }}
      >
        <Pill style={{ fontSize: portrait ? 40 : 34, background: "rgba(255,255,255,.92)" }}>
          <Img src={asset("brand/mark.png")} style={{ height: portrait ? 40 : 34 }} />
          <span style={{ color: MUTED }}>Built with BuilDozify</span>
          <span>·</span>
          <span style={{ fontWeight: 600 }}>{app.label}</span>
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ ship */

const STEPS = [
  { at: 0, text: "Publish it.", src: "stills/publish.png", w: 830, h: 870 },
  { at: 28, text: "Add your domain.", src: "stills/domains.png", w: 1796, h: 1140 },
  { at: 56, text: "Get business email.", src: "stills/email.png", w: 1800, h: 1170 },
];

const Ship = () => {
  const f = useCurrentFrame();
  const { portrait, width, height } = useLayout();
  const current = STEPS.filter((s) => f >= s.at).length - 1;
  const stackW = portrait ? width - 120 : 860;
  const stackX = portrait ? width / 2 : width * 0.7;
  const stackY = portrait ? height * 0.6 : height * 0.52;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: portrait ? 0 : 140,
          width: portrait ? "100%" : 720,
          top: portrait ? height * 0.13 : height * 0.5 - 70,
        }}
      >
        {STEPS.map((s, i) =>
          i === current ? (
            <Line
              key={s.text}
              text={s.text}
              at={s.at}
              stagger={3}
              style={{ fontSize: portrait ? 96 : 92, fontWeight: 600, lineHeight: 1.05, textAlign: portrait ? "center" : "left" }}
              wordStyle={(w) => (w === s.text.split(" ").length - 1 ? gradientText : undefined)}
            />
          ) : null,
        )}
        <div
          style={{
            marginTop: 24,
            textAlign: portrait ? "center" : "left",
            fontSize: portrait ? 40 : 36,
            color: MUTED,
            letterSpacing: "-0.02em",
            opacity: prog(f, 6, 12),
          }}
        >
          From the same workspace. No extra tools.
        </div>
      </div>
      {STEPS.map((s, i) => {
        if (f < s.at) return null;
        const p = prog(f, s.at, 18);
        const depth = current - i;
        const back = prog(f, STEPS[i + 1]?.at ?? 9999, 18);
        const w = stackW * (s.w > s.h ? 1 : 0.62);
        const h = (w * s.h) / s.w;
        return (
          <div
            key={s.src}
            style={{
              position: "absolute",
              left: stackX - w / 2 + back * (portrait ? 0 : -40) * Math.max(1, depth),
              top: stackY - h / 2 - back * 70 * Math.max(1, depth) + (1 - p) * 240,
              width: w,
              height: h,
              borderRadius: 22,
              overflow: "hidden",
              opacity: p * (1 - back * 0.35),
              transform: `scale(${1 - back * 0.08 * Math.max(1, depth)}) rotate(${(1 - p) * (i % 2 ? 4 : -4)}deg)`,
              boxShadow: "0 40px 100px rgba(10,10,40,.3), 0 0 0 1px rgba(20,20,60,.1)",
              filter: `blur(${back * 3}px)`,
            }}
          >
            <Img src={asset(s.src)} style={{ width: w, height: h }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ live */

const Live = () => {
  const f = useCurrentFrame();
  const { portrait } = useLayout();
  const big = prog(f, 16, 20);
  const dot = 0.5 + 0.5 * Math.sin(f / 4);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: portrait ? 10 : 0 }}>
      <Line text="Your idea," at={0} stagger={4} style={{ fontSize: portrait ? 120 : 120 }} />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: portrait ? 36 : 50,
          opacity: big,
          transform: `scale(${1.15 - big * 0.15})`,
          filter: `blur(${(1 - big) * 18}px)`,
        }}
      >
        <div
          style={{
            width: portrait ? 64 : 80,
            height: portrait ? 64 : 80,
            borderRadius: 99,
            background: "#16a34a",
            boxShadow: `0 0 0 ${10 + dot * 16}px rgba(22,163,74,${0.25 - dot * 0.15})`,
          }}
        />
        <div style={{ fontSize: portrait ? 260 : 300, fontWeight: 700, letterSpacing: "-0.07em", lineHeight: 1.05, paddingBottom: 20, ...gradientText }}>
          live.
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------- end card */

const EndCard = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { portrait, width, height } = useLayout();
  const markH = portrait ? 380 : 300;
  const k = markH / MARK.height;
  const markW = MARK.width * k;
  const slide = portrait ? 0 : prog(f, 34, 20);
  const word = prog(f, 40, 22);
  const markX = width / 2 - markW / 2 - slide * 430;
  const markY = portrait ? height * 0.36 - markH / 2 : height / 2 - markH / 2 - 20;
  return (
    <AbsoluteFill>
      {MARK.pieces.map((p, i) => {
        const s = spring({ frame: f - i * 3, fps, config: { damping: 14, stiffness: 120, mass: 0.8 } });
        const dx = p.from[0] * 700 * (1 - s);
        const dy = p.from[1] * 500 * (1 - s);
        return (
          <Img
            key={p.src}
            src={asset(p.src)}
            style={{
              position: "absolute",
              left: markX + p.x * k + dx,
              top: markY + p.y * k + dy,
              width: p.w * k,
              height: p.h * k,
              transform: `rotate(${(1 - s) * p.from[0] * 40}deg) scale(${0.5 + s * 0.5})`,
              opacity: Math.min(1, s * 2),
            }}
          />
        );
      })}
      <div
        style={{
          position: "absolute",
          left: portrait ? 0 : markX + markW + 60,
          width: portrait ? "100%" : undefined,
          top: portrait ? markY + markH + 70 : markY + markH / 2 - 120,
          textAlign: portrait ? "center" : "left",
        }}
      >
        <div
          style={{
            fontSize: portrait ? 150 : 170,
            fontWeight: 700,
            letterSpacing: "-0.055em",
            color: INK,
            lineHeight: 1,
            clipPath: portrait ? `inset(0 0 ${(1 - word) * 100}% 0)` : `inset(0 ${(1 - word) * 100}% 0 0)`,
            transform: `translateY(${portrait ? (1 - word) * 40 : 0}px)`,
          }}
        >
          BuilDozify<span style={{ color: ORANGE }}>.</span>
        </div>
        <div style={{ marginTop: 28, fontSize: portrait ? 46 : 44, color: MUTED, letterSpacing: "-0.02em" }}>
          <Rise at={56}>Describe it.&nbsp;</Rise>
          <Rise at={61}>Build it.&nbsp;</Rise>
          <Rise at={66}>Launch it.</Rise>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          bottom: portrait ? 260 : 110,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          opacity: prog(f, 74, 14),
          transform: `translateY(${(1 - prog(f, 74, 14)) * 20}px)`,
        }}
      >
        <Pill style={{ fontSize: portrait ? 48 : 40, background: INK, color: "#fff", padding: "18px 40px" }}>buildozify.com</Pill>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ soundtrack */

const Sfx = ({ at, src, volume = 0.5 }: { at: number; src: string; volume?: number }) => (
  <Sequence from={at} durationInFrames={45} layout="none">
    <Html5Audio src={asset(`sfx/${src}`)} volume={volume} />
  </Sequence>
);

const Soundtrack = () => {
  const keys: number[] = [];
  for (let k = T.typeFrom; k < T.typeTo; k += 3) keys.push(k);
  return (
    <>
      <Html5Audio src={asset("music.wav")} volume={0.75} />
      <Sfx at={T.idea} src="whoosh_01.wav" volume={0.35} />
      <Sfx at={T.nowWhat} src="pop_01.wav" volume={0.45} />
      {CHORES.map((_, i) => (
        <Sfx key={i} at={T.oldWay + 6 + i * 7} src="pop_01.wav" volume={0.32} />
      ))}
      <Sfx at={T.describe} src="whoosh_01.wav" volume={0.35} />
      {keys.map((k, i) => (
        <Sfx key={k} at={k} src={`keypress_0${(i % 3) + 1}.wav`} volume={0.28} />
      ))}
      <Sfx at={T.click} src="click_02.wav" volume={0.7} />
      <Sfx at={T.burst} src="whoosh_01.wav" volume={0.55} />
      {APPS.map((_, i) => (i ? <Sfx key={i} at={T.montage + i * SHOT} src="whoosh_01.wav" volume={0.2} /> : null))}
      {STEPS.map((s) => (
        <Sfx key={s.src} at={T.ship + s.at} src="pop_01.wav" volume={0.4} />
      ))}
      <Sfx at={T.logo + 4} src="kalimba-Ab5.wav" volume={0.5} />
    </>
  );
};
