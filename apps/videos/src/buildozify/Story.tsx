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
import { BrowserFrame, EASE, EASE_IN, gradientText, Line, PhoneFrame, prog, Rise, useLayout } from "./kit";
import { APP_BEATS, S, VO_AT } from "./story";

/**
 * BuilDozify story cut, about 43 s, with voiceover. Modelled on a multiplayer
 * product film: a sentence with UI chips in it, two named cursors working
 * together, and a launch tracker along the bottom that counts the steps to
 * live. Beats: prompt, what you can build (SaaS, school management, mobile),
 * high security, full AI SEO and backlinks, custom domain and business email,
 * paying for credits with mobile money, M-Pesa or card, "Secure. Searchable.
 * Live.", the mark.
 */
const CREAM = "#F4F1EC";
const COCOA = "#1E1714";
const GREEN = "#16a34a";
const KOFI = ORANGE;
const AMA = BLUE;

export const BuildozifyStory = () => (
  <AbsoluteFill style={{ fontFamily: FONT, background: CREAM }}>
    <Sequence from={S.intro} durationInFrames={S.prompt - S.intro} name="Intro">
      <Intro />
    </Sequence>
    <Sequence from={S.wipe} durationInFrames={S.prompt + 10 - S.wipe} name="Wipe">
      <Wipe />
    </Sequence>
    <Sequence from={S.prompt} durationInFrames={S.apps - S.prompt} name="Prompt">
      <Prompt />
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
    <Sequence from={S.domain} durationInFrames={S.pay - S.domain} name="Domain">
      <Domain />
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

/** A score ring that counts from `from` to `to`. */
const Ring = ({ p, from, to, size, label, dark }: { p: number; from: number; to: number; size: number; label: string; dark?: boolean }) => {
  const v = Math.round(from + (to - from) * p);
  const r = size / 2 - size * 0.08;
  const c = 2 * Math.PI * r;
  const color = v >= 90 ? GREEN : v >= 60 ? "#f59e0b" : "#ef4444";
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={dark ? "#3a3330" : "#ece8e3"} strokeWidth={size * 0.08} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={size * 0.08}
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v / 100)}
          strokeLinecap="round"
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontSize: size * 0.32, fontWeight: 700, color: dark ? "#fff" : INK, letterSpacing: "-0.04em" }}>{v}</div>
        <div style={{ fontSize: size * 0.1, color: MUTED, fontWeight: 600, letterSpacing: "0.08em" }}>{label}</div>
      </div>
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

const PROMPT = "Build a school management system with attendance, fees and parent logins";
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
            <Rise at={106}>Building school-hub</Rise>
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

/* ----------------------------------------------------------------- apps */

export const SchoolMock = ({ width }: { width: number }) => {
  const f = useCurrentFrame();
  const u = width / 1440;
  const stat = (label: string, value: string, tint: string) => (
    <div style={{ flex: 1, padding: 26 * u, borderRadius: 18 * u, background: "#fff", boxShadow: "0 0 0 1px #ece9f5" }}>
      <div style={{ fontSize: 20 * u, color: "#6b6f85" }}>{label}</div>
      <div style={{ fontSize: 46 * u, fontWeight: 700, color: "#141a3a", letterSpacing: "-0.03em", marginTop: 6 * u }}>{value}</div>
      <div style={{ height: 6 * u, borderRadius: 9, background: tint, marginTop: 14 * u, width: `${60 + ((f * 0.8) % 30)}%` }} />
    </div>
  );
  const rows = [
    ["JSS 1A", "Mrs. Okafor", "32", "97%", "Paid"],
    ["JSS 2B", "Mr. Mensah", "29", "94%", "2 due"],
    ["SS 1 Science", "Dr. Adeyemi", "35", "98%", "Paid"],
    ["SS 2 Arts", "Ms. Boateng", "27", "92%", "1 due"],
  ];
  return (
    <div style={{ width, height: (width * 9) / 16, display: "flex", background: "#f6f5fb", fontFamily: FONT }}>
      <div style={{ width: 280 * u, background: "#141a3a", color: "#fff", padding: 30 * u }}>
        <div style={{ fontSize: 30 * u, fontWeight: 700, display: "flex", alignItems: "center", gap: 12 * u }}>
          <div style={{ width: 36 * u, height: 36 * u, borderRadius: 10 * u, background: "#6d5dfc" }} />
          School Hub
        </div>
        {["Dashboard", "Students", "Attendance", "Fees", "Timetable", "Parents"].map((t, i) => (
          <div
            key={t}
            style={{
              marginTop: i ? 10 * u : 40 * u,
              padding: `${14 * u}px ${18 * u}px`,
              borderRadius: 12 * u,
              fontSize: 22 * u,
              background: i === 0 ? "rgba(255,255,255,.12)" : "transparent",
              color: i === 0 ? "#fff" : "#a9add0",
            }}
          >
            {t}
          </div>
        ))}
      </div>
      <div style={{ flex: 1, padding: 40 * u }}>
        <div style={{ fontSize: 40 * u, fontWeight: 700, color: "#141a3a", letterSpacing: "-0.03em" }}>Good morning, Principal</div>
        <div style={{ fontSize: 22 * u, color: "#6b6f85", marginTop: 6 * u }}>Term 2 · Week 6</div>
        <div style={{ display: "flex", gap: 20 * u, marginTop: 30 * u }}>
          {stat("Students", "1,248", "#6d5dfc")}
          {stat("Attendance today", "96%", "#22c55e")}
          {stat("Fees collected", "₦4.2M", "#f59e0b")}
        </div>
        <div style={{ marginTop: 30 * u, borderRadius: 18 * u, background: "#fff", boxShadow: "0 0 0 1px #ece9f5", overflow: "hidden" }}>
          {[["Class", "Teacher", "Students", "Attendance", "Fees"], ...rows].map((r, i) => (
            <div
              key={r[0]}
              style={{
                display: "grid",
                gridTemplateColumns: "1.3fr 1.4fr 1fr 1fr 1fr",
                padding: `${16 * u}px ${24 * u}px`,
                fontSize: 21 * u,
                color: i ? "#141a3a" : "#6b6f85",
                fontWeight: i ? 400 : 600,
                borderTop: i ? "1px solid #f0eef7" : "none",
                background: i ? "#fff" : "#faf9fe",
              }}
            >
              {r.map((c, j) => (
                <span key={j} style={j === 4 && i ? { color: c === "Paid" ? "#16a34a" : "#d97706", fontWeight: 600 } : undefined}>
                  {c}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const APP_LABELS = ["SaaS platforms", "School management", "Mobile apps"];

const Apps = () => {
  const f = useCurrentFrame();
  const { portrait, width, height } = useLayout();
  const beat = APP_BEATS.filter((b) => f + S.apps >= b).length - 1;
  const local = f + S.apps - APP_BEATS[beat];
  const enter = prog(local, 0, 16);
  const frameW = portrait ? width - 80 : 1380;
  const visual = (() => {
    if (beat === 0)
      return <BrowserFrame src={asset("apps/nexo-landing-desktop.png")} width={frameW} url="buildozify.com" />;
    if (beat === 1)
      return (
        <div style={{ borderRadius: 18, overflow: "hidden", boxShadow: "0 40px 120px rgba(0,0,0,.45)" }}>
          <div style={{ height: frameW * 0.032, background: "#1d1d24", display: "flex", alignItems: "center", gap: 10, padding: "0 18px" }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
              <div key={c} style={{ width: 12, height: 12, borderRadius: 9, background: c }} />
            ))}
          </div>
          <SchoolMock width={frameW} />
        </div>
      );
    const h = portrait ? 1000 : 760;
    return (
      <div style={{ display: "flex", gap: portrait ? 30 : 60, alignItems: "center" }}>
        <div style={{ transform: `translateY(${(1 - enter) * 120}px) rotate(-4deg)` }}>
          <PhoneFrame src={asset("apps/reed-chat-phone.png")} height={portrait ? h * 0.82 : h} />
        </div>
        <div style={{ transform: `translateY(${(1 - prog(local, 4, 16)) * 160 - 40}px) rotate(3deg)` }}>
          <PhoneFrame src={asset("apps/orbit-card-phone.png")} height={portrait ? h * 0.82 : h} />
        </div>
      </div>
    );
  })();
  return (
    <AbsoluteFill style={{ background: COCOA }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 20% 110%, ${BLUE}55 0%, transparent 50%), radial-gradient(circle at 90% 100%, ${ORANGE}55 0%, transparent 50%)`,
        }}
      />
      <div style={{ position: "absolute", top: portrait ? 230 : 70, width: "100%", textAlign: "center" }}>
        <div key={beat} style={{ fontSize: portrait ? 92 : 80, fontWeight: 600, letterSpacing: "-0.045em", color: "#fff" }}>
          <Rise at={0}>
            <span style={gradientText}>{APP_LABELS[beat]}</span>
          </Rise>
        </div>
      </div>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            marginTop: portrait ? 120 : 130,
            transform: `scale(${0.92 + enter * 0.08 + local * 0.0006})`,
            opacity: enter,
            filter: `blur(${(1 - enter) * 12}px)`,
          }}
        >
          {visual}
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", top: height * 0.02, width: "100%" }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- security */

const AREAS = ["Secrets & keys", "Injection", "Cross-site scripting", "Auth & sessions", "Configuration", "Dependencies"];

const SecurityCard = ({ width }: { width: number }) => {
  const f = useCurrentFrame();
  const u = width / 760;
  const fix = prog(f, 70, 40);
  return (
    <div style={{ width, borderRadius: 26 * u, background: "#fff", padding: 36 * u, boxShadow: "0 40px 100px rgba(30,23,20,.18), 0 0 0 1px rgba(30,23,20,.06)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 * u, fontSize: 34 * u, fontWeight: 600, color: INK }}>
        <svg width={36 * u} height={36 * u} viewBox="0 0 24 24">
          <path d="M12 2 L20 5 V11 C20 16 16.5 20 12 22 C7.5 20 4 16 4 11 V5 Z" fill="none" stroke={INK} strokeWidth={2} />
        </svg>
        Security
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 28 * u, marginTop: 28 * u, padding: 26 * u, borderRadius: 20 * u, boxShadow: "0 0 0 1px #ece8e3" }}>
        <Ring p={fix} from={41} to={98} size={150 * u} label={fix > 0.9 ? "GRADE A" : "SCORE"} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 30 * u, fontWeight: 600, color: INK }}>Security check</div>
          <div style={{ fontSize: 22 * u, color: MUTED, marginTop: 6 * u }}>Runs after every build. Fixes what it finds.</div>
          <div
            style={{
              marginTop: 16 * u,
              display: "inline-block",
              padding: `${10 * u}px ${20 * u}px`,
              borderRadius: 12 * u,
              background: INK,
              color: "#fff",
              fontSize: 22 * u,
            }}
          >
            {fix > 0.95 ? "All clear" : "Fix with AI"}
          </div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 * u, marginTop: 22 * u }}>
        {AREAS.map((a, i) => {
          const ok = prog(f, 74 + i * 6, 8);
          return (
            <div key={a} style={{ display: "flex", alignItems: "center", gap: 12 * u, padding: `${14 * u}px ${18 * u}px`, borderRadius: 14 * u, boxShadow: "0 0 0 1px #ece8e3", fontSize: 22 * u, color: INK }}>
              <svg width={26 * u} height={26 * u} viewBox="0 0 24 24">
                <circle cx={12} cy={12} r={11} fill={ok > 0.5 ? GREEN : "#f59e0b"} />
                {ok > 0.5 ? (
                  <path d="M7 12.5 L10.5 16 L17 9" stroke="#fff" strokeWidth={2.6} fill="none" strokeLinecap="round" />
                ) : (
                  <path d="M12 7 V13 M12 16.5 V17" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
                )}
              </svg>
              <span style={{ flex: 1 }}>{a}</span>
              <span style={{ color: ok > 0.5 ? GREEN : "#d97706", fontWeight: 600 }}>{ok > 0.5 ? "Passed" : "Fixing"}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Security = () => {
  const f = useCurrentFrame();
  const { portrait, width, height } = useLayout();
  const cardW = portrait ? width - 100 : 820;
  const enter = prog(f, 6, 18);
  const btn = portrait ? { x: 50 + cardW * 0.62, y: height * 0.5 + 250 } : { x: width * 0.7 + 60, y: height / 2 - 130 };
  const glide = prog(f, 50, 16);
  const press = interpolate(f, [66, 69, 74], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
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
      <div
        style={{
          position: "absolute",
          left: portrait ? 50 : width * 0.71 - cardW / 2 + 60,
          top: portrait ? height * 0.5 - 20 : height / 2 - 340,
          opacity: enter,
          transform: `translateY(${(1 - enter) * 120}px) rotate(${(1 - enter) * 3}deg)`,
        }}
      >
        <SecurityCard width={cardW} />
      </div>
      {glide > 0 ? (
        <NameCursor
          x={interpolate(glide, [0, 1], [btn.x + 300, btn.x])}
          y={interpolate(glide, [0, 1], [btn.y + 260, btn.y])}
          name="Ama"
          color={AMA}
          press={press}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ seo */

const Seo = () => {
  const f = useCurrentFrame();
  const { portrait, width, height } = useLayout();
  const cardW = portrait ? width - 140 : 760;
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
        y={portrait ? height * 0.66 : height / 2 + 10}
        width={cardW}
        cards={[
          { at: 6, src: "stills/search.png", w: 1280, h: 1150 },
          { at: 70, src: "stills/analyzer.png", w: 824, h: 1500, scale: portrait ? 0.5 : 0.55 },
          { at: 150, src: "stills/backlinks.png", w: 1492, h: 1197 },
        ]}
      />
      {f > 150 ? (
        <div
          style={{
            position: "absolute",
            left: portrait ? width / 2 - 260 : width * 0.72 - 200,
            top: portrait ? height * 0.66 + 240 : height / 2 + 250,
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
        y={portrait ? height * 0.64 : height / 2}
        width={cardW}
        cards={[
          { at: 4, src: "stills/domains.png", w: 1796, h: 1140 },
          { at: 56, src: "stills/email.png", w: 1800, h: 1170 },
        ]}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ pay */

const PAY_CARDS = [
  { at: 10, src: "stills/pay-momo.png", h: 410, rot: -6, dx: -1 },
  { at: 52, src: "stills/pay-mpesa.png", h: 410, rot: 0, dx: 0 },
  { at: 96, src: "stills/pay-card.png", h: 455, rot: 6, dx: 1 },
];

const Pay = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { portrait, width, height } = useLayout();
  const w = portrait ? 400 : 440;
  const cx = portrait ? width / 2 : width * 0.7;
  const cy = portrait ? height * 0.66 : height / 2 + 10;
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
      {PAY_CARDS.map((c) => {
        const s = spring({ frame: f - c.at, fps, config: { damping: 15, stiffness: 120 } });
        const h = (w * c.h) / 336;
        return (
          <div
            key={c.src}
            style={{
              position: "absolute",
              left: cx - w / 2 + c.dx * (portrait ? 290 : 330) * s,
              top: cy - h / 2 + (1 - s) * 300 + Math.abs(c.dx) * 30,
              width: w,
              height: h,
              borderRadius: 22,
              overflow: "hidden",
              opacity: f < c.at ? 0 : Math.min(1, s * 1.5),
              transform: `rotate(${c.rot * s}deg)`,
              boxShadow: "0 40px 100px rgba(30,23,20,.35)",
              zIndex: c.dx === 0 ? 2 : 1,
            }}
          >
            <Img src={asset(c.src)} style={{ width: w, height: h }} />
          </div>
        );
      })}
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
  { at: APP_BEATS[0], label: "Building" },
  { at: APP_BEATS[1], label: "Building" },
  { at: APP_BEATS[2], label: "Building" },
  { at: S.security + 110, label: "Secured" },
  { at: S.seo + 120, label: "Optimised" },
  { at: S.domain + 60, label: "Domain set" },
  { at: S.pay + 60, label: "Payments on" },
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
      {portrait ? null : <div style={seg}>SCHOOL HUB</div>}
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
      <Html5Audio src={asset("music-story.wav")} volume={0.32} />
      {VO_AT.map((at, i) => (
        <Sequence key={at} from={at} layout="none">
          <Html5Audio src={asset(`vo/${String(i).padStart(2, "0")}.wav`)} volume={1} />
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
      <Sfx at={S.security + 69} src="click_02.wav" volume={0.45} />
      <Sfx at={S.live + 34} src="pop_01.wav" volume={0.4} />
      <Sfx at={S.logo + 4} src="kalimba-Ab5.wav" volume={0.45} />
    </>
  );
};
