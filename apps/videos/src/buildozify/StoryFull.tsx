import type { CSSProperties, ReactNode } from "react";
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
import { asset, BLUE, FONT, INK, MARK, MUTED, ORANGE, PEACH } from "./brand";
import { EASE, EASE_IN, gradientText, Line, prog, Rise, useLayout } from "./kit";
import { APP_BEATS, S, VO_AT } from "./storyfull";

/**
 * BuilDozify story, full cut, about 64 s, with the Story voice. The same film
 * as BuildozifyStory (a sentence with UI chips in it, named cursors, a launch
 * tracker counting the steps to live, cream and cocoa scenes) with every
 * feature in it and real screenshots from the builder (public/buildozify/
 * shots2, cropped from screen recordings): prompt, style and design system,
 * live preview on mobile and web, what people build, security, AI SEO and
 * backlinks, domain and business email, publish with GitHub sync and assets,
 * plans and paying with mobile money, "Secure. Searchable. Live.", the mark.
 */
const CREAM = "#F4F1EC";
const COCOA = "#1E1714";
const GREEN = "#16a34a";
const KOFI = ORANGE;
const AMA = BLUE;

export const BuildozifyStoryFull = () => (
  <AbsoluteFill style={{ fontFamily: FONT, background: CREAM }}>
    <Sequence from={S.intro} durationInFrames={S.prompt - S.intro} name="Intro">
      <Intro />
    </Sequence>
    <Sequence from={S.wipe} durationInFrames={S.prompt + 10 - S.wipe} name="Wipe">
      <Wipe />
    </Sequence>
    <Sequence from={S.prompt} durationInFrames={S.style - S.prompt} name="Prompt">
      <Prompt />
    </Sequence>
    <Sequence from={S.style} durationInFrames={S.preview - S.style} name="Style">
      <Style />
    </Sequence>
    <Sequence from={S.preview} durationInFrames={S.apps - S.preview} name="Preview">
      <Preview />
    </Sequence>
    <Sequence from={S.apps} durationInFrames={S.security - S.apps} name="Apps">
      <Apps />
    </Sequence>
    <Sequence from={S.security} durationInFrames={S.seo - S.security} name="Security">
      <Security />
    </Sequence>
    <Sequence from={S.seo} durationInFrames={S.domain - S.seo} name="SEO">
      <Seo />
    </Sequence>
    <Sequence from={S.domain} durationInFrames={S.publish - S.domain} name="Domain">
      <Domain />
    </Sequence>
    <Sequence from={S.publish} durationInFrames={S.pay - S.publish} name="Publish">
      <Publish />
    </Sequence>
    <Sequence from={S.pay} durationInFrames={S.live - S.pay} name="Pay">
      <Pay />
    </Sequence>
    <Sequence from={S.live} durationInFrames={S.logo - S.live} name="Live">
      <Live />
    </Sequence>
    <Sequence from={S.logo} durationInFrames={S.end - S.logo} name="Logo">
      <EndCard />
    </Sequence>
    <Sequence from={S.prompt} durationInFrames={S.logo - S.prompt} name="Tracker">
      <Tracker />
    </Sequence>
    <Soundtrack />
  </AbsoluteFill>
);

/* --------------------------------------------------------------- shared */

const Chip = ({ children, bg, color = INK, size }: { children: ReactNode; bg: string; color?: string; size: number }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      height: size * 0.72,
      minWidth: size * 0.72,
      padding: `0 ${size * 0.16}px`,
      borderRadius: size * 0.18,
      background: bg,
      color,
      fontSize: size * 0.34,
      fontWeight: 600,
      verticalAlign: "middle",
      boxShadow: "inset 0 -3px 0 rgba(0,0,0,.08)",
    }}
  >
    {children}
  </span>
);

/** A cursor with its owner's name, as in a multiplayer editor. */
const NameCursor = ({ x, y, name, color, press = 0, scale = 1 }: { x: number; y: number; name: string; color: string; press?: number; scale?: number }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `scale(${scale * (1 - press * 0.15)})`, transformOrigin: "0 0" }}>
    <svg width={40} height={40} viewBox="0 0 24 24" style={{ filter: "drop-shadow(0 4px 8px rgba(0,0,0,.25))" }}>
      <path d="M3 2 L21 10 L13 12.5 L10 21 Z" fill={color} stroke="#fff" strokeWidth={1.5} strokeLinejoin="round" />
    </svg>
    <div
      style={{
        position: "absolute",
        left: 30,
        top: 30,
        padding: "8px 20px",
        borderRadius: 999,
        background: color,
        color: "#fff",
        fontFamily: FONT,
        fontWeight: 500,
        fontSize: 28,
        whiteSpace: "nowrap",
      }}
    >
      {name}
    </div>
  </div>
);

const Avatar = ({ name, color, size }: { name: string; color: string; size: number }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: 99,
      background: color,
      color: "#fff",
      fontSize: size * 0.45,
      fontWeight: 600,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      border: "2px solid #2c2420",
    }}
  >
    {name[0]}
  </div>
);

/** Small labelled feature chip. */
const Feature = ({ at, children, dark = false, size }: { at: number; children: ReactNode; dark?: boolean; size: number }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 170 } });
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: size * 0.4,
        padding: `${size * 0.42}px ${size * 0.8}px`,
        borderRadius: 999,
        background: dark ? "rgba(255,255,255,.08)" : "#fff",
        color: dark ? "#fff" : INK,
        boxShadow: dark ? "inset 0 0 0 1px rgba(255,255,255,.14)" : "0 8px 30px rgba(30,23,20,.08), 0 0 0 1px rgba(30,23,20,.06)",
        fontSize: size,
        fontWeight: 500,
        letterSpacing: "-0.02em",
        opacity: f < at ? 0 : 1,
        transform: `scale(${s}) translateY(${(1 - s) * 20}px)`,
        transformOrigin: "left center",
        whiteSpace: "nowrap",
      }}
    >
      <svg width={size * 1.1} height={size * 1.1} viewBox="0 0 24 24">
        <circle cx={12} cy={12} r={11} fill={GREEN} />
        <path d="M7 12.5 L10.5 16 L17 9" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </div>
  );
};

/** Cards that pile up, each new one sliding in on top. */
const Stack = ({
  cards,
  x,
  y,
  width,
}: {
  cards: { at: number; src: string; w: number; h: number; scale?: number }[];
  x: number;
  y: number;
  width: number;
}) => {
  const f = useCurrentFrame();
  const current = cards.filter((c) => f >= c.at).length - 1;
  return (
    <>
      {cards.map((c, i) => {
        if (f < c.at) return null;
        const p = prog(f, c.at, 18);
        const depth = current - i;
        const back = Math.min(1, prog(f, cards[i + 1]?.at ?? 99999, 18) + Math.max(0, depth - 1));
        const w = width * (c.scale ?? 1);
        const h = (w * c.h) / c.w;
        return (
          <div
            key={c.src}
            style={{
              position: "absolute",
              left: x - w / 2 - back * 60 * (i % 2 ? -1 : 1),
              top: y - h / 2 - back * 50 + (1 - p) * 220,
              width: w,
              height: h,
              borderRadius: 20,
              overflow: "hidden",
              opacity: p * (1 - back * 0.3),
              transform: `scale(${1 - back * 0.07}) rotate(${(1 - p) * (i % 2 ? 5 : -5) + back * (i % 2 ? 2 : -2)}deg)`,
              boxShadow: "0 40px 100px rgba(10,6,4,.35), 0 0 0 1px rgba(0,0,0,.08)",
              filter: `blur(${back * 2}px)`,
            }}
          >
            <Img src={asset(c.src)} style={{ width: w, height: h }} />
          </div>
        );
      })}
    </>
  );
};

/** Title block with a gradient last word and a line of feature chips. */
const Headline = ({
  title,
  sub,
  features,
  dark = false,
  align = "left",
  width,
}: {
  title: string;
  sub?: string;
  features: string[];
  dark?: boolean;
  align?: "left" | "center";
  width: number;
}) => {
  const { portrait } = useLayout();
  const words = title.split(" ");
  return (
    <div style={{ width, textAlign: align }}>
      <Line
        text={title}
        at={0}
        stagger={3}
        style={{ fontSize: portrait ? 96 : 92, fontWeight: 600, lineHeight: 1.04, textAlign: align, color: dark ? "#fff" : INK }}
        wordStyle={(i) => (i === words.length - 1 ? gradientText : undefined)}
      />
      {sub ? (
        <div style={{ marginTop: 20, fontSize: portrait ? 38 : 34, color: dark ? "#b9b0aa" : MUTED, letterSpacing: "-0.02em" }}>
          <Rise at={8}>{sub}</Rise>
        </div>
      ) : null}
      <div
        style={{
          marginTop: 40,
          display: "flex",
          flexDirection: portrait ? "row" : "column",
          flexWrap: "wrap",
          justifyContent: align === "center" ? "center" : "flex-start",
          alignItems: align === "center" ? "center" : "flex-start",
          gap: 18,
        }}
      >
        {features.map((t, i) => (
          <Feature key={t} at={16 + i * 12} dark={dark} size={portrait ? 34 : 32}>
            {t}
          </Feature>
        ))}
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- intro */

const TOKENS: { at: number; node: (s: number) => ReactNode }[] = [
  { at: 0, node: () => "One" },
  {
    at: 8,
    node: (s) => (
      <>
        (
        <Chip bg={ORANGE} color="#fff" size={s}>
          Button
        </Chip>
        )
      </>
    ),
  },
  { at: 16, node: () => "platform" },
  { at: 22, node: () => "to" },
  {
    at: 30,
    node: (s) => (
      <>
        (
        <Chip bg="#e7e2ff" size={s}>
          Aa
        </Chip>
        )(
        <Chip bg="#dff3e7" size={s}>
          <svg width={s * 0.36} height={s * 0.36} viewBox="0 0 24 24">
            <rect x={3} y={4} width={18} height={16} rx={3} fill="none" stroke={GREEN} strokeWidth={2.4} />
            <circle cx={9} cy={10} r={2} fill={GREEN} />
            <path d="M5 18 L11 13 L15 16 L19 12" stroke={GREEN} strokeWidth={2.4} fill="none" />
          </svg>
        </Chip>
        )(
        <Chip bg="#fff" size={s}>
          <span style={{ display: "inline-flex", gap: 3 }}>
            {[BLUE, ORANGE, PEACH].map((c) => (
              <span key={c} style={{ width: s * 0.12, height: s * 0.36, borderRadius: 4, background: c }} />
            ))}
          </span>
        </Chip>
        )
      </>
    ),
  },
  { at: 44, node: () => "design," },
  { at: 54, node: () => "build" },
  { at: 62, node: () => "and" },
  { at: 68, node: () => <span style={gradientText}>launch.</span> },
];

const Intro = () => {
  const f = useCurrentFrame();
  const { portrait, width } = useLayout();
  const size = portrait ? 92 : 112;
  const shown = TOKENS.filter((t) => f >= t.at);
  const out = prog(f, S.wipe - S.intro - 6, 10, EASE_IN);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 1 - out }}>
      <div
        style={{
          width: portrait ? width - 100 : 1500,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          columnGap: size * 0.28,
          rowGap: size * 0.2,
          fontSize: size,
          fontWeight: 500,
          letterSpacing: "-0.045em",
          color: INK,
        }}
      >
        {shown.map((t, i) => (
          <Rise key={i} at={t.at} dur={10} y={24}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: size * 0.06 }}>{t.node(size)}</span>
          </Rise>
        ))}
        <span style={{ width: 6, height: size * 0.9, background: INK, opacity: Math.floor(f / 8) % 2 ? 1 : 0, marginLeft: -size * 0.15 }} />
      </div>
    </AbsoluteFill>
  );
};

const Wipe = () => {
  const f = useCurrentFrame();
  const { width, height } = useLayout();
  const p = prog(f, 0, 22, EASE);
  const span = width + height;
  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      {[COCOA, BLUE, ORANGE, PEACH, CREAM].map((c, i) => (
        <div
          key={c}
          style={{
            position: "absolute",
            top: -height,
            left: -span + (p * 2.2 - i * 0.14) * span,
            width: span * (1 - i * 0.12),
            height: height * 3,
            background: c,
            transform: "rotate(25deg)",
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------- prompt */

const PROMPT = "Build a pharmacy app with prescription uploads and instant doctor booking";
const PLAN = ["Plan pages and data", "Create the design system", "Build features and sign-in", "Test and fix every screen"];

const Prompt = () => {
  const f = useCurrentFrame();
  const { portrait, width, height } = useLayout();
  const boxW = portrait ? width - 100 : 1180;
  const boxH = portrait ? 380 : 300;
  const lift = prog(f, 100, 20);
  const boxX = (width - boxW) / 2;
  const boxY = height / 2 - boxH / 2 - lift * (portrait ? 420 : 230);
  const typed = Math.round(interpolate(f, [14, 84], [0, PROMPT.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const send = { x: boxX + boxW - 70, y: boxY + boxH - 66 };
  const glide = prog(f, 80, 14);
  const press = interpolate(f, [92, 95, 100], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fs = portrait ? 46 : 42;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: boxY - (portrait ? 150 : 120), width: "100%", display: "flex", justifyContent: "center", opacity: 1 - lift }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "14px 30px",
            borderRadius: 999,
            background: "#fff",
            fontSize: portrait ? 34 : 30,
            color: MUTED,
            boxShadow: "0 8px 30px rgba(30,23,20,.08)",
          }}
        >
          <Img src={asset("brand/mark.png")} style={{ height: portrait ? 36 : 32 }} />
          Ask BuilDozify to build anything
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: boxX,
          top: boxY,
          width: boxW,
          height: boxH,
          borderRadius: 28,
          background: "#fff",
          boxShadow: "0 30px 90px rgba(30,23,20,.12), 0 0 0 1px rgba(30,23,20,.06)",
          padding: 40,
          fontSize: fs,
          letterSpacing: "-0.02em",
          color: INK,
          opacity: prog(f, 0, 12),
          transform: `scale(${0.96 + prog(f, 0, 14) * 0.04})`,
        }}
      >
        {PROMPT.slice(0, typed)}
        <span style={{ color: BLUE, opacity: Math.floor(f / 7) % 2 ? 1 : 0.15 }}>|</span>
        <div style={{ position: "absolute", left: 40, bottom: 34, display: "flex", gap: 14, fontSize: 26, color: MUTED }}>
          <span style={{ padding: "8px 18px", borderRadius: 12, background: "#f3f1ee" }}>Web app</span>
          <span style={{ padding: "8px 18px", borderRadius: 12 }}>Mobile app</span>
        </div>
        <div
          style={{
            position: "absolute",
            right: 34,
            bottom: 34,
            width: 64,
            height: 64,
            borderRadius: 18,
            background: typed >= PROMPT.length ? BLUE : "#c9c6ff",
            color: "#fff",
            fontSize: 34,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${1 - press * 0.12})`,
          }}
        >
          ↑
        </div>
      </div>
      {f >= 100 ? (
        <div style={{ position: "absolute", left: boxX, top: boxY + boxH + 50, width: boxW }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: portrait ? 40 : 36, fontWeight: 600, color: INK }}>
            <Img src={asset("brand/mark.png")} style={{ height: portrait ? 44 : 40 }} />
            <Rise at={102}>BuilDozify agents</Rise>
          </div>
          <div style={{ marginTop: 10, marginLeft: portrait ? 60 : 56, fontSize: portrait ? 30 : 28, color: MUTED }}>
            <Rise at={106}>Building pixel-booking</Rise>
          </div>
          <div style={{ marginTop: 24, marginLeft: portrait ? 60 : 56, display: "flex", flexDirection: "column", gap: 14 }}>
            {PLAN.map((t, i) => {
              const at = 110 + i * 7;
              const done = prog(f, at + 4, 6);
              return (
                <div key={t} style={{ display: "flex", alignItems: "center", gap: 16, fontSize: portrait ? 36 : 32, color: INK, opacity: prog(f, at, 6) }}>
                  <svg width={34} height={34} viewBox="0 0 24 24">
                    <circle cx={12} cy={12} r={10} fill="none" stroke="#d8d3cd" strokeWidth={2} />
                    <circle cx={12} cy={12} r={11} fill={GREEN} opacity={done} />
                    <path d="M7 12.5 L10.5 16 L17 9" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={done} />
                  </svg>
                  {t}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
      {glide > 0 && f < 104 ? (
        <NameCursor
          x={interpolate(glide, [0, 1], [send.x - 360, send.x - 10])}
          y={interpolate(glide, [0, 1], [send.y + 200, send.y - 6])}
          name="Kofi"
          color={KOFI}
          press={press}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/** A real screenshot in a window frame, at its own aspect. */
const Shot = ({ src, w, h, width, dark = false }: { src: string; w: number; h: number; width: number; dark?: boolean }) => {
  const bar = Math.round(width * 0.03);
  return (
    <div style={{ width, borderRadius: width * 0.016, overflow: "hidden", background: dark ? "#16161c" : "#fff", boxShadow: "0 40px 120px rgba(10,6,4,.4), 0 0 0 1px rgba(255,255,255,.12)" }}>
      <div style={{ height: bar, display: "flex", alignItems: "center", gap: bar * 0.25, padding: `0 ${bar * 0.5}px`, background: dark ? "#1d1d24" : "#f3f3f6", borderBottom: `1px solid ${dark ? "#2a2a33" : "#e4e4ea"}` }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <div key={c} style={{ width: bar * 0.28, height: bar * 0.28, borderRadius: 99, background: c }} />
        ))}
        <div style={{ margin: "0 auto", padding: `${bar * 0.08}px ${bar * 0.6}px`, borderRadius: 99, background: dark ? "#2a2a33" : "#fff", color: dark ? "#c8c8d0" : "#55586a", fontSize: bar * 0.4 }}>buildozify.com</div>
      </div>
      <Img src={asset(src)} style={{ display: "block", width, height: (width * h) / w }} />
    </div>
  );
};

/** A phone body around a cropped phone screen. */
const Phone = ({ src, w, h, height }: { src: string; w: number; h: number; height: number }) => {
  const sw = (height * w) / h;
  const pad = height * 0.022;
  return (
    <div style={{ width: sw + pad * 2, height: height + pad * 2, padding: pad, borderRadius: height * 0.07, background: "#0b0b12", boxShadow: "0 40px 120px rgba(0,0,0,.5), inset 0 0 0 2px #2a2a33" }}>
      <div style={{ width: sw, height, borderRadius: height * 0.055, overflow: "hidden", background: "#fff" }}>
        <Img src={asset(src)} style={{ width: sw, height }} />
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- style */

const Style = () => {
  const { portrait, width, height } = useLayout();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: portrait ? 50 : 140, top: portrait ? 200 : height / 2 - 300 }}>
        <Headline
          title="Your style, your way."
          features={["Let the agent decide, or pick", "Colour palettes", "Fonts, corners and brand voice", "A full design system"]}
          width={portrait ? width - 100 : 760}
          align={portrait ? "center" : "left"}
        />
      </div>
      <Stack
        x={portrait ? width / 2 : width * 0.7}
        y={portrait ? height * 0.6 : height / 2 + 10}
        width={portrait ? width - 140 : 880}
        cards={[
          { at: 4, src: "shots2/style.png", w: 368, h: 466, scale: portrait ? 0.6 : 0.52 },
          { at: 50, src: "shots2/design.png", w: 896, h: 570 },
          { at: 92, src: "shots2/design2.png", w: 896, h: 570 },
        ]}
      />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------- preview */

const Preview = () => {
  const f = useCurrentFrame();
  const { portrait, width, height } = useLayout();
  const ph = portrait ? 860 : 720;
  const web = prog(f, 58, 18);
  const phoneIn = prog(f, 6, 18);
  const webW = portrait ? width - 120 : 900;
  return (
    <AbsoluteFill style={{ background: COCOA }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 20% 110%, ${BLUE}55 0%, transparent 50%), radial-gradient(circle at 90% 100%, ${ORANGE}55 0%, transparent 50%)` }} />
      <div style={{ position: "absolute", left: portrait ? 50 : 140, top: portrait ? 200 : height / 2 - 300 }}>
        <Headline
          title="See it live."
          sub="Every change shows up live."
          features={["Live mobile preview", "Web preview", "Test on your phone"]}
          width={portrait ? width - 100 : 600}
          align={portrait ? "center" : "left"}
          dark
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: portrait ? width / 2 - webW / 2 : width * 0.5,
          top: portrait ? height * 0.5 : height / 2 - 210,
          opacity: web,
          transform: `translateY(${(1 - web) * 160}px) rotate(${(1 - web) * 3}deg)`,
        }}
      >
        <Shot src="shots2/web.png" w={1037} h={623} width={webW} dark />
      </div>
      <div
        style={{
          position: "absolute",
          left: portrait ? width / 2 - 260 : width * 0.41,
          top: portrait ? height * 0.4 : height / 2 - ph / 2 - 10,
          opacity: phoneIn,
          transform: `translateX(${portrait ? -web * 220 : 0}px) translateY(${(1 - phoneIn) * 160}px) rotate(-4deg) scale(${portrait ? 0.8 : 1})`,
          transformOrigin: "50% 0",
        }}
      >
        <Phone src="shots2/phone2.png" w={262} h={556} height={ph} />
      </div>
    </AbsoluteFill>
  );
};

/* ----------------------------------------------------------------- apps */

const APPS = [
  { label: "Booking sites", src: "shots2/halo.png" },
  { label: "Portfolios", src: "shots2/neri.png" },
  { label: "Fintech apps", src: "shots2/orbit.png" },
  { label: "SaaS platforms", src: "shots2/afriwi.png" },
];

const Apps = () => {
  const f = useCurrentFrame();
  const { portrait, width } = useLayout();
  const beat = APP_BEATS.filter((b) => f + S.apps >= b).length - 1;
  const local = f + S.apps - APP_BEATS[beat];
  const enter = prog(local, 0, 14);
  const frameW = portrait ? width - 80 : 1400;
  return (
    <AbsoluteFill style={{ background: COCOA }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 20% 110%, ${BLUE}55 0%, transparent 50%), radial-gradient(circle at 90% 100%, ${ORANGE}55 0%, transparent 50%)`,
        }}
      />
      <div style={{ position: "absolute", top: portrait ? 330 : 80, width: "100%", textAlign: "center" }}>
        <div key={beat} style={{ fontSize: portrait ? 100 : 84, fontWeight: 600, letterSpacing: "-0.045em", color: "#fff" }}>
          <Rise at={0}>
            <span style={gradientText}>{APPS[beat].label}</span>
          </Rise>
        </div>
      </div>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            marginTop: portrait ? 60 : 130,
            transform: `scale(${0.92 + enter * 0.08 + local * 0.0008})`,
            opacity: enter,
            filter: `blur(${(1 - enter) * 12}px)`,
          }}
        >
          {portrait && beat === 2 ? (
            <Phone src="shots2/orbitphone.png" w={461} h={636} height={1000} />
          ) : (
            <Shot src={APPS[beat].src} w={1358} h={604} width={frameW} dark={beat === 1} />
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- security */

const Security = () => {
  const { portrait, width, height } = useLayout();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: portrait ? 50 : 140, top: portrait ? 230 : height / 2 - 300 }}>
        <Headline
          title="High security, built in."
          features={["Private data for every user", "Google, GitHub and Apple sign-in", "Two-factor login", "Automatic security scans"]}
          width={portrait ? width - 100 : 760}
          align={portrait ? "center" : "left"}
        />
      </div>
      <Stack
        x={portrait ? width / 2 : width * 0.7}
        y={portrait ? height * 0.6 : height / 2}
        width={portrait ? width - 120 : 900}
        cards={[{ at: 6, src: "shots2/security.png", w: 896, h: 570 }]}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ seo */

const Seo = () => {
  const f = useCurrentFrame();
  const { portrait, width, height } = useLayout();
  const cardW = portrait ? width - 120 : 860;
  return (
    <AbsoluteFill style={{ background: COCOA }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 85% 20%, ${BLUE}44 0%, transparent 45%), radial-gradient(circle at 10% 100%, ${ORANGE}40 0%, transparent 50%)` }} />
      <div style={{ position: "absolute", left: portrait ? 50 : 140, top: portrait ? 200 : height / 2 - 320 }}>
        <Headline
          title="Full AI SEO."
          sub="Get found on Google, Bing and AI search."
          features={["SEO score with one-click AI fixes", "Sitemaps, schema and share cards", "Search Console and Bing, connected", "AI backlinks agent"]}
          width={portrait ? width - 100 : 820}
          align={portrait ? "center" : "left"}
          dark
        />
      </div>
      <Stack
        x={portrait ? width / 2 : width * 0.72}
        y={portrait ? height * 0.6 : height / 2 + 10}
        width={cardW}
        cards={[
          { at: 6, src: "shots2/seosocial.png", w: 896, h: 570 },
          { at: 70, src: "shots2/analyzer.png", w: 896, h: 570 },
          { at: 150, src: "shots2/backlinks.png", w: 896, h: 570 },
        ]}
      />
      {f > 150 ? (
        <div
          style={{
            position: "absolute",
            left: portrait ? width / 2 - 260 : width * 0.72 - 200,
            top: portrait ? height * 0.68 + 230 : height / 2 + 260,
            opacity: prog(f, 170, 12),
            transform: `translateY(${(1 - prog(f, 170, 12)) * 20}px)`,
          }}
        >
          <div style={{ padding: "16px 30px", borderRadius: 999, background: "#fff", color: INK, fontSize: 30, fontWeight: 600, boxShadow: "0 20px 50px rgba(0,0,0,.35)" }}>
            Suggest backlinks with AI ✦
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------- domain */

const Domain = () => {
  const { portrait, width, height } = useLayout();
  const cardW = portrait ? width - 120 : 900;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: portrait ? 50 : 140, top: portrait ? 230 : height / 2 - 260 }}>
        <Headline
          title="Your domain. Your email."
          features={["Buy or connect a custom domain", "Business mailboxes on it", "Webmail, or Gmail and Outlook"]}
          width={portrait ? width - 100 : 720}
          align={portrait ? "center" : "left"}
        />
      </div>
      <Stack
        x={portrait ? width / 2 : width * 0.7}
        y={portrait ? height * 0.6 : height / 2}
        width={cardW}
        cards={[
          { at: 4, src: "shots2/domains.png", w: 896, h: 570 },
          { at: 56, src: "shots2/email.png", w: 896, h: 570 },
        ]}
      />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------- publish */

const Publish = () => {
  const { portrait, width, height } = useLayout();
  return (
    <AbsoluteFill style={{ background: COCOA }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 85% 20%, ${ORANGE}40 0%, transparent 45%), radial-gradient(circle at 10% 100%, ${BLUE}55 0%, transparent 50%)` }} />
      <div style={{ position: "absolute", left: portrait ? 50 : 140, top: portrait ? 200 : height / 2 - 300 }}>
        <Headline
          title="Publish in one click."
          features={["A free live address", "GitHub sync", "Database and assets", "Republish any time"]}
          width={portrait ? width - 100 : 720}
          align={portrait ? "center" : "left"}
          dark
        />
      </div>
      <Stack
        x={portrait ? width / 2 : width * 0.7}
        y={portrait ? height * 0.6 : height / 2 + 10}
        width={portrait ? width - 120 : 900}
        cards={[
          { at: 6, src: "shots2/publish.png", w: 955, h: 644 },
          { at: 62, src: "shots2/github.png", w: 519, h: 554, scale: 0.6 },
          { at: 110, src: "shots2/assets.png", w: 1023, h: 644 },
        ]}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ pay */

const Pay = () => {
  const { portrait, width, height } = useLayout();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: portrait ? 50 : 140, top: portrait ? 200 : height / 2 - 300 }}>
        <Headline
          title="Pay your way."
          sub="Buy credits in your own currency."
          features={["MTN MoMo and Orange Money", "M-Pesa and Wave", "Visa and Mastercard", "18 countries and counting"]}
          width={portrait ? width - 100 : 760}
          align={portrait ? "center" : "left"}
        />
      </div>
      <Stack
        x={portrait ? width / 2 : width * 0.7}
        y={portrait ? height * 0.6 : height / 2 + 10}
        width={portrait ? width - 140 : 860}
        cards={[
          { at: 8, src: "shots2/plans.png", w: 873, h: 603 },
          { at: 80, src: "shots2/paymethod.png", w: 444, h: 492, scale: portrait ? 0.62 : 0.55 },
        ]}
      />
    </AbsoluteFill>
  );
};

/* ----------------------------------------------------------------- live */

const Live = () => {
  const f = useCurrentFrame();
  const { portrait } = useLayout();
  const words = [
    { at: 4, text: "Secure." },
    { at: 18, text: "Searchable." },
    { at: 34, text: "Live." },
  ];
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", flexDirection: portrait ? "column" : "row", alignItems: "center", gap: portrait ? 10 : 50 }}>
        {words.map((w, i) => (
          <Rise key={w.text} at={w.at} y={50}>
            <span
              style={{
                fontSize: portrait ? 170 : 150,
                fontWeight: 700,
                letterSpacing: "-0.06em",
                ...(i === 2 ? gradientText : { color: f > words[i + 1]?.at ? "#b8b0a8" : INK }),
              }}
            >
              {w.text}
            </span>
          </Rise>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------- tracker */

const STEPS_AT = [
  { at: S.prompt + 96, label: "Building" },
  { at: S.style + 90, label: "Styled" },
  { at: S.preview + 60, label: "Previewing" },
  { at: S.security + 110, label: "Secured" },
  { at: S.seo + 120, label: "Optimised" },
  { at: S.domain + 60, label: "Domain set" },
  { at: S.publish + 60, label: "Published" },
  { at: S.pay + 80, label: "Payments on" },
  { at: S.live + 34, label: "Live" },
];

const Tracker = () => {
  const f = useCurrentFrame();
  const { portrait, width } = useLayout();
  const g = f + S.prompt;
  const done = STEPS_AT.filter((s) => g >= s.at).length;
  const live = done === STEPS_AT.length;
  const label = done ? STEPS_AT[done - 1].label : "Not live";
  const sc = portrait ? 1.25 : 1;
  const enter = prog(f, 0, 14);
  const seg: CSSProperties = { padding: "0 22px", display: "flex", alignItems: "center", gap: 12, height: "100%", borderLeft: "1px solid #3a302b" };
  return (
    <div
      style={{
        position: "absolute",
        bottom: portrait ? 120 : 50,
        left: portrait ? (width - 900) / 2 : 60,
        height: 56,
        display: "flex",
        alignItems: "center",
        borderRadius: 14,
        background: "#231b17",
        color: "#f1ebe6",
        fontSize: 22,
        letterSpacing: "0.02em",
        overflow: "hidden",
        transform: `scale(${sc}) translateY(${(1 - enter) * 80}px)`,
        transformOrigin: portrait ? "center bottom" : "left bottom",
        boxShadow: "0 10px 30px rgba(0,0,0,.25)",
        width: portrait ? 900 / sc : undefined,
        whiteSpace: "nowrap",
      }}
    >
      <div style={{ ...seg, borderLeft: "none", background: live ? GREEN : ORANGE, color: "#fff", fontWeight: 600 }}>
        <span style={{ width: 10, height: 10, borderRadius: 9, background: "#fff", opacity: Math.floor(f / 10) % 2 ? 1 : 0.4 }} />
        {live ? "LIVE" : "BUILDING"}
      </div>
      {portrait ? null : <div style={seg}>PIXEL BOOKING</div>}
      <div style={seg}>
        <div style={{ display: "flex" }}>
          <Avatar name="Kofi" color={KOFI} size={30} />
          <div style={{ marginLeft: -8 }}>
            <Avatar name="Ama" color={AMA} size={30} />
          </div>
        </div>
        Kofi &amp; Ama
      </div>
      <div style={{ ...seg, fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>{done}/{STEPS_AT.length}</div>
      <div style={{ ...seg, color: live ? "#86efac" : "#b9b0aa" }}>{label}</div>
    </div>
  );
};

/* ------------------------------------------------------------- end card */

const EndCard = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { portrait, width, height } = useLayout();
  const markH = portrait ? 340 : 260;
  const k = markH / MARK.height;
  const markW = MARK.width * k;
  const slide = portrait ? 0 : prog(f, 26, 18);
  const word = prog(f, 32, 20);
  const markX = width / 2 - markW / 2 - slide * 400;
  const markY = portrait ? height * 0.38 - markH / 2 : height / 2 - markH / 2 - 30;
  return (
    <AbsoluteFill style={{ background: COCOA }}>
      {MARK.pieces.map((p, i) => {
        const s = spring({ frame: f - i * 3, fps, config: { damping: 14, stiffness: 120, mass: 0.8 } });
        return (
          <Img
            key={p.src}
            src={asset(p.src)}
            style={{
              position: "absolute",
              left: markX + p.x * k + p.from[0] * 600 * (1 - s),
              top: markY + p.y * k + p.from[1] * 420 * (1 - s),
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
          left: portrait ? 0 : markX + markW + 56,
          width: portrait ? "100%" : undefined,
          top: portrait ? markY + markH + 70 : markY + markH / 2 - 110,
          textAlign: portrait ? "center" : "left",
        }}
      >
        <div
          style={{
            fontSize: portrait ? 140 : 150,
            fontWeight: 700,
            letterSpacing: "-0.055em",
            color: "#fff",
            lineHeight: 1,
            clipPath: portrait ? `inset(0 0 ${(1 - word) * 100}% 0)` : `inset(0 ${(1 - word) * 100}% 0 0)`,
          }}
        >
          BuilDozify<span style={{ color: ORANGE }}>.</span>
        </div>
        <div style={{ marginTop: 26, fontSize: portrait ? 44 : 40, color: "#b9b0aa", letterSpacing: "-0.02em" }}>
          <Rise at={44}>Describe it.&nbsp;</Rise>
          <Rise at={52}>Build it.&nbsp;</Rise>
          <Rise at={60}>Launch it.</Rise>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          bottom: portrait ? 260 : 100,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          opacity: prog(f, 70, 14),
        }}
      >
        <div style={{ padding: "18px 40px", borderRadius: 999, background: "#fff", color: INK, fontSize: portrait ? 46 : 38, fontWeight: 500 }}>
          buildozify.com
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ----------------------------------------------------------- soundtrack */

const Sfx = ({ at, src, volume = 0.4 }: { at: number; src: string; volume?: number }) => (
  <Sequence from={at} durationInFrames={45} layout="none">
    <Html5Audio src={asset(`sfx/${src}`)} volume={volume} />
  </Sequence>
);

const Soundtrack = () => {
  const keys: number[] = [];
  for (let k = S.prompt + 14; k < S.prompt + 84; k += 3) keys.push(k);
  return (
    <>
      <Html5Audio src={asset("music-story3.wav")} volume={0.32} />
      {VO_AT.map((at, i) => (
        <Sequence key={at} from={at} layout="none">
          <Html5Audio src={asset(`vo-story3/${String(i).padStart(2, "0")}.wav`)} volume={1} />
        </Sequence>
      ))}
      <Sfx at={S.wipe} src="whoosh_01.wav" volume={0.4} />
      {keys.map((k, i) => (
        <Sfx key={k} at={k} src={`keypress_0${(i % 3) + 1}.wav`} volume={0.18} />
      ))}
      <Sfx at={S.prompt + 95} src="click_02.wav" volume={0.5} />
      {APP_BEATS.map((b) => (
        <Sfx key={b} at={b} src="whoosh_01.wav" volume={0.22} />
      ))}
      <Sfx at={S.style + 50} src="whoosh_01.wav" volume={0.2} />
      <Sfx at={S.preview + 58} src="whoosh_01.wav" volume={0.2} />
      <Sfx at={S.publish + 62} src="pop_01.wav" volume={0.35} />
      <Sfx at={S.pay + 80} src="click_02.wav" volume={0.4} />
      <Sfx at={S.live + 34} src="pop_01.wav" volume={0.4} />
      <Sfx at={S.logo + 4} src="kalimba-Ab5.wav" volume={0.45} />
    </>
  );
};
