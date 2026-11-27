import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Html5Audio, Img, interpolate, random, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { asset, BLUE, FONT, INK, MARK, ORANGE } from "./brand";
import { CAST, Character, ORDER, type Pose, type Who } from "./Character";
import { MOUTH } from "./everyone-mouth";
import { E, VO_AT, VO_SECONDS } from "./everyone";
import { prog, useLayout } from "./kit";
import { SchoolMock } from "./Story";

/**
 * "BuilDozify is for everyone": a cartoon story, about 59 s. The camera walks
 * down one sunny street and stops at six people, each of whom tells you (in
 * their own voice, lip-synced) what they built: a market vendor, a student, a
 * developer, an SEO expert, a freelance agency and a school principal. Beside
 * each one floats the thing they made. Then everyone gathers, the narrator
 * names them, and the film ends on "BuilDozify is for everyone" and the logo.
 */
export const BuildozifyEveryone = () => (
  <AbsoluteFill style={{ background: "#fff7ec", fontFamily: FONT, overflow: "hidden" }}>
    <Street />
    <Sequence from={E.end}>
      <EndCard />
    </Sequence>
    <Soundtrack />
  </AbsoluteFill>
);

/* ------------------------------------------------------------- the street */

const STOPS = [E.intro, E.amaka, E.tunde, E.zara, E.kwame, E.ife, E.mensah, E.group];
const PAN = 14;

/** Where the camera is along the street, in sections (0 = intro, 7 = everyone together). */
const cameraAt = (f: number) => {
  let x = 0;
  for (let k = 1; k < STOPS.length; k++) {
    x += interpolate(f, [STOPS[k] - PAN, STOPS[k] + PAN], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
    });
  }
  return x;
};

const TINT: Record<Who, string> = {
  amaka: "#ffc58f",
  tunde: "#a9c4ff",
  zara: "#d2bcff",
  kwame: "#9fe6c4",
  ife: "#ffbfd3",
  mensah: "#a8e0e8",
};

const Street = () => {
  const f = useCurrentFrame();
  const { width, height, portrait } = useLayout();
  const cam = cameraAt(f);
  const groundY = height * (portrait ? 0.93 : 0.87);
  const sections: ReactNode[] = [];
  for (let k = Math.max(0, Math.floor(cam) - 1); k <= Math.min(7, Math.ceil(cam) + 1); k++) {
    const x = (k - cam) * width;
    if (Math.abs(x) > width * 1.2) continue;
    sections.push(
      <AbsoluteFill key={k} style={{ transform: `translateX(${x}px)` }}>
        {k === 0 ? <Intro /> : k === 7 ? <Together groundY={groundY} /> : <Stop who={ORDER[k - 1]} groundY={groundY} />}
      </AbsoluteFill>,
    );
  }
  return (
    <AbsoluteFill>
      <Sky cam={cam} groundY={groundY} />
      {sections}
    </AbsoluteFill>
  );
};

/** Sky, sun, drifting clouds and two layers of skyline, each moving at its own depth. */
const Sky = ({ cam, groundY }: { cam: number; groundY: number }) => {
  const f = useCurrentFrame();
  const { width, height } = useLayout();
  const layer = (depth: number, seed: string, color: string, minH: number, maxH: number, windows: boolean) => {
    const span = width * 9;
    const shift = -cam * width * depth;
    const blocks: ReactNode[] = [];
    let x = -width;
    let i = 0;
    while (x < span) {
      const w = 120 + random(`${seed}w${i}`) * 180;
      const h = minH + random(`${seed}h${i}`) * (maxH - minH);
      const left = x + shift;
      if (left > -w && left < width) {
        blocks.push(
          <div
            key={i}
            style={{
              position: "absolute",
              left,
              top: groundY - h,
              width: w - 14,
              height: h,
              background: color,
              borderRadius: "18px 18px 0 0",
              backgroundImage: windows
                ? "linear-gradient(90deg, transparent 0 22px, rgba(255,255,255,0.4) 22px 44px, transparent 44px), linear-gradient(transparent 0 30px, rgba(243,215,189,1) 30px)"
                : undefined,
              backgroundSize: windows ? "66px 52px, 66px 52px" : undefined,
            }}
          />,
        );
      }
      x += w;
      i++;
    }
    return blocks;
  };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #bfe3ff 0%, #e7f4ff 45%, #fff4e4 100%)" }} />
      <div
        style={{
          position: "absolute",
          left: width * 0.78 - cam * 20,
          top: height * 0.12,
          width: height * 0.16,
          height: height * 0.16,
          borderRadius: 999,
          background: "radial-gradient(circle, #fff6c9 0%, #ffd36b 60%, #ffb347 100%)",
          boxShadow: "0 0 120px 40px rgba(255,200,90,0.45)",
        }}
      />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = ((random(`c${i}`) * width * 1.6 - cam * width * 0.12 + f * (0.4 + i * 0.08)) % (width * 1.6)) - width * 0.3;
        const y = height * (0.06 + random(`cy${i}`) * 0.22);
        const s = 0.7 + random(`cs${i}`) * 0.8;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, transform: `scale(${s})`, opacity: 0.95 }}>
            <div style={{ position: "relative", width: 220, height: 70 }}>
              <div style={{ position: "absolute", left: 0, top: 30, width: 220, height: 40, borderRadius: 99, background: "#fff" }} />
              <div style={{ position: "absolute", left: 40, top: 6, width: 80, height: 70, borderRadius: 99, background: "#fff" }} />
              <div style={{ position: "absolute", left: 100, top: 0, width: 90, height: 80, borderRadius: 99, background: "#fff" }} />
            </div>
          </div>
        );
      })}
      {layer(0.25, "far", "#cfdcf2", height * 0.2, height * 0.42, false)}
      {layer(0.55, "near", "#f3d7bd", height * 0.12, height * 0.3, true)}
      <div style={{ position: "absolute", left: 0, top: groundY, width, height: height - groundY, background: "#efe0c9" }} />
      <div style={{ position: "absolute", left: 0, top: groundY, width, height: 14, background: "#e2cdb0" }} />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- people */

/** The frame-by-frame pose of a person: breathing, blinking, and talking along to their line. */
const usePose = (who: Who, line: number, extra: Pose = {}): Pose => {
  const f = useCurrentFrame();
  const seed = ORDER.indexOf(who) + 1;
  const local = f - VO_AT[line];
  const m = line >= 0 && local >= 0 && local < (MOUTH[line]?.length ?? 0) ? MOUTH[line][local] : 0;
  const period = 96 + seed * 13;
  const bf = (f + seed * 37) % period;
  const blink = bf < 3 ? 1 - Math.sin((bf / 3) * Math.PI) : 1;
  const talking = m > 0.05;
  return {
    mouth: m,
    blink,
    breath: Math.sin((f + seed * 20) / 22),
    tilt: Math.sin((f + seed * 11) / 30) * (talking ? 4 : 2),
    look: 0,
    ...extra,
  };
};

/* ------------------------------------------------------------------ stops */

type StopSpec = {
  line: number;
  quote: string;
  device: "laptop" | "phone";
  url: string;
  screen: (w: number) => ReactNode;
  chips: { at: number; text: string; color: string }[];
};

const STOP: Record<Who, StopSpec> = {
  amaka: {
    line: 1,
    quote: "My shop is online, and my customers pay with mobile money!",
    device: "phone",
    url: "amakafabrics.com",
    screen: (w) => <Shop width={w} />,
    chips: [
      { at: 40, text: "amakafabrics.com", color: BLUE },
      { at: 120, text: "Paid with MTN MoMo  ✓", color: "#f5b400" },
    ],
  },
  tunde: {
    line: 2,
    quote: "I built my final-year project in one afternoon.",
    device: "laptop",
    url: "tunde-portfolio.buildozify.app",
    screen: (w) => <Shot src="apps/nexo-portfolio-desktop.png" width={w} />,
    chips: [
      { at: 50, text: "Final-year project", color: "#2f6bff" },
      { at: 110, text: "Live in one afternoon  ✓", color: "#16a34a" },
    ],
  },
  zara: {
    line: 3,
    quote: "The AI agents code with me. I ship 10× faster.",
    device: "laptop",
    url: "app.zara.dev",
    screen: (w) => <Code width={w} />,
    chips: [
      { at: 60, text: "Real code you own", color: "#7a4dff" },
      { at: 120, text: "Shipped 10× faster  ✓", color: "#16a34a" },
    ],
  },
  kwame: {
    line: 4,
    quote: "AI SEO and backlinks put my clients at the top of Google.",
    device: "laptop",
    url: "buildozify.com · SEO",
    screen: (w) => <Shot src="stills/search.png" width={w} dark />,
    chips: [
      { at: 45, text: "SEO score 98", color: "#16a34a" },
      { at: 95, text: "+128 backlinks", color: "#2f6bff" },
      { at: 140, text: "#1 on Google", color: ORANGE },
    ],
  },
  ife: {
    line: 5,
    quote: "Client sites with their own domain and business email.",
    device: "laptop",
    url: "nexoclient.com",
    screen: (w) => <Shot src="apps/nexo-landing-desktop.png" width={w} />,
    chips: [
      { at: 50, text: "nexoclient.com · Connected  ✓", color: "#16a34a" },
      { at: 95, text: "hello@nexoclient.com", color: "#2f6bff" },
      { at: 145, text: "Invoice paid · $1,200  ✓", color: "#ff5f8f" },
    ],
  },
  mensah: {
    line: 6,
    quote: "Our whole school runs on the system we built.",
    device: "laptop",
    url: "schoolhub.edu.ng",
    screen: (w) => <SchoolMock width={w} />,
    chips: [
      { at: 60, text: "Attendance 96%", color: "#16a34a" },
      { at: 100, text: "Fees collected  ✓", color: "#f59e0b" },
      { at: 145, text: "Parent logins", color: "#6d5dfc" },
    ],
  },
};

/** One stop on the street: the person, their set, what they built, and what they say. */
const Stop = ({ who, groundY }: { who: Who; groundY: number }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { width, height, portrait } = useLayout();
  const spec = STOP[who];
  const start = STOPS[ORDER.indexOf(who) + 1];
  const t = f - start;
  const at = VO_AT[spec.line] - start;
  const pose = usePose(who, spec.line, { wave: interpolate(t, [8, 18, 26, 34, 42, 52], [0, 1, 0.75, 1, 0.75, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) });
  const pop = spring({ frame: t - 4, fps, config: { damping: 13, stiffness: 140 } });
  const devIn = spring({ frame: t - 10, fps, config: { damping: 16, stiffness: 110 } });
  const charH = portrait ? 1000 : 860;
  const charX = portrait ? width * 0.3 : width * 0.25;
  const devW = portrait ? width * 0.88 : width * 0.47;
  const devCX = portrait ? width * 0.5 : width * 0.665;
  const devCY = portrait ? height * (spec.device === "phone" ? 0.25 : 0.22) : height * 0.47;
  const speech = Math.max(0, Math.min(1, (t - at) / (VO_SECONDS[spec.line] * 30 * 0.8)));
  return (
    <AbsoluteFill>
      {/* the person's colour, a soft disc behind them */}
      <div
        style={{
          position: "absolute",
          left: charX - charH * 0.42,
          top: groundY - charH * 0.95,
          width: charH * 0.84,
          height: charH * 0.84,
          borderRadius: 999,
          background: TINT[who],
          opacity: 0.75,
          transform: `scale(${0.6 + pop * 0.4})`,
        }}
      />
      <Set who={who} groundY={groundY} x={charX} scale={charH / 860} />
      <div style={{ position: "absolute", left: charX - charH * 0.25, top: groundY - charH * 0.985 + (1 - pop) * 120 }}>
        <Character look={CAST[who].look} pose={pose} height={charH} />
      </div>
      {/* what they built */}
      <div
        style={{
          position: "absolute",
          left: devCX,
          top: devCY,
          transform: `translate(-50%, -50%) translateY(${(1 - devIn) * 80}px) scale(${0.9 + devIn * 0.1}) rotate(${Math.sin(f / 50) * 0.6}deg)`,
          opacity: Math.min(1, devIn * 1.5),
        }}
      >
        {spec.device === "phone" ? (
          <Phone height={portrait ? 760 : 700}>{spec.screen(390)}</Phone>
        ) : (
          <Laptop width={devW} url={spec.url}>
            {spec.screen(devW * 0.94)}
          </Laptop>
        )}
        {spec.chips.map((c, i) => (
          <Chip
            key={c.text}
            t={t - c.at}
            color={c.color}
            style={{
              position: "absolute",
              ...(spec.device === "phone"
                ? { left: i % 2 ? "70%" : "-55%", top: `${20 + i * 45}%` }
                : { left: `${(portrait ? [1, 46, 14] : [-8, 58, 18])[i]}%`, top: `${[72, 84, 96][i]}%` }),
            }}
            size={portrait ? 34 : 30}
          >
            {c.text}
          </Chip>
        ))}
      </div>
      {/* what they say */}
      <Bubble
        p={speech}
        on={prog(t, at - 4, 10)}
        text={spec.quote}
        style={
          portrait
            ? { left: width * 0.5, top: groundY - charH * 0.98, width: width * 0.46 }
            : { left: width * 0.3, top: height * 0.05, width: width * 0.27 }
        }
        tail={portrait ? "left" : "down"}
        size={portrait ? 44 : 38}
      />
      <NameTag who={who} on={prog(t, 16, 14)} style={{ left: charX, top: portrait ? groundY + 26 : groundY + 30 }} size={portrait ? 36 : 30} />
    </AbsoluteFill>
  );
};

export const Chip = ({ t, color, children, style, size }: { t: number; color: string; children: ReactNode; style: CSSProperties; size: number }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: t, fps, config: { damping: 12, stiffness: 170 } });
  if (t < 0) return null;
  return (
    <div
      style={{
        ...style,
        transform: `scale(${s}) translateY(${Math.sin(t / 18) * 4}px)`,
        transformOrigin: "left center",
        display: "flex",
        alignItems: "center",
        gap: size * 0.4,
        whiteSpace: "nowrap",
        padding: `${size * 0.42}px ${size * 0.75}px`,
        borderRadius: 999,
        background: "#fff",
        boxShadow: "0 18px 50px rgba(30,20,60,0.18), 0 0 0 1px rgba(30,20,60,0.05)",
        fontSize: size,
        fontWeight: 600,
        color: INK,
        letterSpacing: "-0.02em",
      }}
    >
      <div style={{ width: size * 0.5, height: size * 0.5, borderRadius: 99, background: color }} />
      {children}
    </div>
  );
};

/** A speech bubble whose words appear as they are spoken. */
export const Bubble = ({ p, on, text, style, tail, size }: { p: number; on: number; text: string; style: CSSProperties; tail: "down" | "left"; size: number }) => {
  const words = text.split(" ");
  const shown = Math.ceil(p * words.length);
  return (
    <div
      style={{
        position: "absolute",
        ...style,
        opacity: on,
        transform: `scale(${0.85 + on * 0.15})`,
        transformOrigin: tail === "down" ? "10% 100%" : "0% 50%",
        padding: `${size * 0.7}px ${size * 0.85}px`,
        background: "#fff",
        borderRadius: size * 1.1,
        boxShadow: "0 24px 60px rgba(30,20,60,0.16)",
        fontSize: size,
        lineHeight: 1.22,
        fontWeight: 600,
        color: INK,
        letterSpacing: "-0.025em",
      }}
    >
      {words.map((w, i) => (
        <span key={`${w}${i}`} style={{ opacity: i < shown ? 1 : 0.14 }}>
          {w}{" "}
        </span>
      ))}
      <div
        style={{
          position: "absolute",
          width: size * 1.1,
          height: size * 1.1,
          background: "#fff",
          transform: "rotate(45deg)",
          ...(tail === "down" ? { left: size * 1.4, bottom: -size * 0.45 } : { left: -size * 0.4, top: "55%" }),
          borderRadius: 6,
        }}
      />
    </div>
  );
};

const NameTag = ({ who, on, style, size }: { who: Who; on: number; style: CSSProperties; size: number }) => (
  <div
    style={{
      position: "absolute",
      ...style,
      transform: `translate(-50%, ${(1 - on) * 20}px)`,
      opacity: on,
      display: "flex",
      gap: size * 0.4,
      alignItems: "baseline",
      whiteSpace: "nowrap",
      padding: `${size * 0.35}px ${size * 0.8}px`,
      borderRadius: 999,
      background: INK,
      color: "#fff",
      fontSize: size,
      fontWeight: 600,
      letterSpacing: "-0.02em",
    }}
  >
    {CAST[who].name}
    <span style={{ fontWeight: 400, color: "#c9c9d6" }}>{CAST[who].role}</span>
  </div>
);

/* ----------------------------------------------------------------- devices */

const Laptop = ({ width, url, children }: { width: number; url: string; children: ReactNode }) => {
  const inner = width * 0.94;
  const bar = inner * 0.035;
  return (
    <div style={{ width, position: "relative" }}>
      <div style={{ margin: "0 auto", width, padding: width * 0.03, paddingBottom: width * 0.03, borderRadius: width * 0.03, background: "#1c1b22", boxShadow: "0 40px 90px rgba(30,20,60,0.28)" }}>
        <div style={{ borderRadius: width * 0.008, overflow: "hidden", background: "#fff" }}>
          <div style={{ height: bar, display: "flex", alignItems: "center", gap: bar * 0.25, padding: `0 ${bar * 0.5}px`, background: "#f3f3f6", borderBottom: "1px solid #e4e4ea" }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
              <div key={c} style={{ width: bar * 0.3, height: bar * 0.3, borderRadius: 99, background: c }} />
            ))}
            <div style={{ margin: "0 auto", padding: `${bar * 0.08}px ${bar * 0.6}px`, borderRadius: 99, background: "#fff", color: "#55586a", fontSize: bar * 0.42 }}>{url}</div>
          </div>
          <div style={{ width: inner, height: (inner * 9) / 16, overflow: "hidden" }}>{children}</div>
        </div>
      </div>
      <div style={{ width: width * 1.12, marginLeft: -width * 0.06, height: width * 0.028, borderRadius: `0 0 ${width * 0.03}px ${width * 0.03}px`, background: "linear-gradient(#d9d8e0, #a9a8b4)" }} />
    </div>
  );
};

export const Phone = ({ height, children }: { height: number; children: ReactNode }) => {
  const w = (height * 390) / 844;
  const bezel = height * 0.02;
  return (
    <div style={{ width: w + bezel * 2, height: height + bezel * 2, padding: bezel, borderRadius: height * 0.075, background: "#16151c", boxShadow: "0 40px 90px rgba(30,20,60,0.3)" }}>
      <div style={{ width: w, height, borderRadius: height * 0.06, overflow: "hidden", position: "relative", background: "#fff" }}>
        <div style={{ zoom: w / 390 } as CSSProperties}>{children}</div>
        <div style={{ position: "absolute", top: height * 0.014, left: "50%", width: w * 0.3, height: height * 0.034, transform: "translateX(-50%)", borderRadius: 99, background: "#16151c" }} />
      </div>
    </div>
  );
};

const Shot = ({ src, width, dark = false }: { src: string; width: number; dark?: boolean }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ width, height: (width * 9) / 16, overflow: "hidden", background: dark ? "#111" : "#fff" }}>
      <Img src={asset(src)} style={{ width, display: "block", transform: `translateY(${-Math.min(40, (f % 400) * 0.05)}px)` }} />
    </div>
  );
};

/* ------------------------------------------------------- built things */

const FABRICS = [
  { name: "Ankara Sunset", price: "₦12,000", a: "#f06a25", b: "#ffd23f" },
  { name: "Royal Kente", price: "₦18,500", a: "#1a7f4b", b: "#f5c518" },
  { name: "Indigo Adire", price: "₦9,500", a: "#23307a", b: "#9fb4ff" },
  { name: "Lace Blush", price: "₦22,000", a: "#ff8fb1", b: "#fff1f5" },
];

/** Amaka's shop, 390 px wide like a phone. */
const Shop = (_: { width: number }) => {
  const f = useCurrentFrame();
  const t = f - E.amaka;
  const toast = spring({ frame: t - 118, fps: 30, config: { damping: 14, stiffness: 140 } });
  return (
    <div style={{ width: 390, height: 844, background: "#fffaf4", position: "relative", fontFamily: FONT, color: INK }}>
      <div style={{ padding: "58px 22px 14px", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 38, height: 38, borderRadius: 12, background: "linear-gradient(135deg,#f06a25,#ffd23f)" }} />
        <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: "-0.03em" }}>Amaka Fabrics</div>
        <div style={{ marginLeft: "auto", width: 36, height: 36, borderRadius: 99, background: "#f2e6d8" }} />
      </div>
      <div style={{ margin: "6px 22px", height: 132, borderRadius: 22, padding: 20, color: "#fff", background: "repeating-linear-gradient(45deg,#f06a25 0 18px,#e85a14 18px 36px)" }}>
        <div style={{ fontSize: 13, opacity: 0.9 }}>New this week</div>
        <div style={{ fontSize: 25, fontWeight: 700, lineHeight: 1.1, marginTop: 6, letterSpacing: "-0.03em" }}>Fresh Ankara{"\n"}arrivals</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, padding: "16px 22px" }}>
        {FABRICS.map((p) => (
          <div key={p.name} style={{ background: "#fff", borderRadius: 18, padding: 10, boxShadow: "0 6px 18px rgba(60,30,10,0.07)" }}>
            <div style={{ height: 118, borderRadius: 12, background: `radial-gradient(circle at 30% 30%, ${p.b} 0 10px, transparent 11px) 0 0/34px 34px, ${p.a}` }} />
            <div style={{ fontSize: 14, fontWeight: 600, marginTop: 8 }}>{p.name}</div>
            <div style={{ fontSize: 14, color: "#a8441a", fontWeight: 700 }}>{p.price}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 22, right: 22, bottom: 34, height: 58, borderRadius: 18, background: INK, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, fontWeight: 600 }}>
        Checkout · Mobile money
      </div>
      <div
        style={{
          position: "absolute",
          left: 18,
          right: 18,
          top: 46,
          padding: "16px 18px",
          borderRadius: 20,
          background: "#fff",
          boxShadow: "0 18px 40px rgba(0,0,0,0.18)",
          transform: `translateY(${(1 - toast) * -140}px)`,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div style={{ padding: "6px 8px", borderRadius: 8, background: "#ffcc00", fontWeight: 800, fontSize: 13 }}>MTN</div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700 }}>Payment received</div>
          <div style={{ fontSize: 13, color: "#6b6f85" }}>Royal Kente · ₦18,500 · MoMo</div>
        </div>
        <div style={{ marginLeft: "auto", width: 30, height: 30, borderRadius: 99, background: "#16a34a", color: "#fff", display: "grid", placeItems: "center", fontSize: 16 }}>✓</div>
      </div>
    </div>
  );
};

const CODE = [
  ["k", "export async function ", "f", "createOrder", "p", "(cart: Cart) {"],
  ["p", "  const ", "v", "total", "p", " = cart.items.reduce(sum, 0);"],
  ["p", "  const ", "v", "order", "p", " = await db.orders.insert({"],
  ["p", "    total, status: ", "s", "'pending'", "p", ","],
  ["p", "  });"],
  ["p", "  await ", "f", "notify", "p", "(order.customer, ", "s", "'Order received'", "p", ");"],
  ["k", "  return ", "p", "order;"],
  ["p", "}"],
  ["p", ""],
  ["k", "export const ", "v", "routes", "p", " = [", "s", "'/shop'", "p", ", ", "s", "'/orders'", "p", "];"],
];
const CODE_COLOR: Record<string, string> = { k: "#c792ea", f: "#82aaff", v: "#f78c6c", s: "#c3e88d", p: "#d6deeb" };

/** Zara's editor: code writes itself while the agents tick off their steps. */
const Code = ({ width }: { width: number }) => {
  const f = useCurrentFrame();
  const t = f - E.zara;
  const u = width / 1280;
  const lines = Math.floor(Math.max(0, t - 14) / 7);
  const steps = ["Plan the feature", "Design the screens", "Write the code", "Test and deploy"];
  return (
    <div style={{ width, height: (width * 9) / 16, display: "flex", background: "#0f1324", fontFamily: FONT }}>
      <div style={{ width: 230 * u, padding: 22 * u, background: "#0b0e1b", color: "#7f88a8", fontSize: 19 * u, lineHeight: 2 }}>
        {["src", "  app", "  orders.ts", "  shop.tsx", "  db.ts", "tests"].map((n, i) => (
          <div key={n} style={{ color: i === 2 ? "#fff" : undefined, background: i === 2 ? "rgba(122,77,255,0.25)" : undefined, borderRadius: 6 * u, paddingLeft: 6 * u, whiteSpace: "pre" }}>
            {n}
          </div>
        ))}
      </div>
      <div style={{ flex: 1, padding: `${30 * u}px ${30 * u}px`, fontFamily: "ui-monospace, Menlo, monospace", fontSize: 22 * u, lineHeight: 1.75 }}>
        {CODE.slice(0, lines).map((row, i) => (
          <div key={i} style={{ whiteSpace: "pre", opacity: Math.min(1, (t - 14 - i * 7) / 6) }}>
            <span style={{ color: "#4b5578", marginRight: 22 * u }}>{String(i + 1).padStart(2, " ")}</span>
            {row.map((part, j) => (j % 2 === 1 ? <span key={j} style={{ color: CODE_COLOR[row[j - 1]] }}>{part}</span> : null))}
          </div>
        ))}
      </div>
      <div style={{ width: 330 * u, padding: 24 * u, background: "#141936", color: "#fff" }}>
        <div style={{ fontSize: 22 * u, fontWeight: 700, marginBottom: 18 * u }}>BuilDozify agents</div>
        {steps.map((s, i) => {
          const done = t > 30 + i * 30;
          return (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 12 * u, fontSize: 19 * u, margin: `${14 * u}px 0`, color: done ? "#fff" : "#7f88a8" }}>
              <div style={{ width: 24 * u, height: 24 * u, borderRadius: 99, display: "grid", placeItems: "center", fontSize: 14 * u, background: done ? "#16a34a" : "transparent", border: done ? "none" : `${2 * u}px solid #4b5578` }}>
                {done ? "✓" : ""}
              </div>
              {s}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------- the people's sets */

/** A few props on the ground behind each person, drawn flat. */
const Set = ({ who, groundY, x, scale }: { who: Who; groundY: number; x: number; scale: number }) => {
  const { portrait, width } = useLayout();
  const left = portrait ? width * 0.02 : x - 380 * scale;
  const s = portrait ? scale * 0.8 : scale;
  const style: CSSProperties = { position: "absolute", left, top: groundY - 520 * s, width: 300 * s, height: 520 * s };
  const svg = (children: ReactNode) => (
    <svg viewBox="0 0 300 520" style={style}>
      {children}
    </svg>
  );
  switch (who) {
    case "amaka":
      return svg(
        <g>
          <rect x={20} y={150} width={12} height={370} fill="#7a4a2a" />
          <rect x={268} y={150} width={12} height={370} fill="#7a4a2a" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${i * 50},150 L${i * 50 + 50},150 L${i * 50 + 50},210 Q${i * 50 + 25},236 ${i * 50},210 Z`} fill={i % 2 ? "#fff" : "#f06a25"} />
          ))}
          <rect x={10} y={380} width={280} height={24} rx={6} fill="#a8683c" />
          {["#1a7f4b", "#23307a", "#ff8fb1", "#f5c518"].map((c, i) => (
            <rect key={c} x={24 + i * 66} y={318} width={58} height={62} rx={14} fill={c} />
          ))}
        </g>,
      );
    case "tunde":
      return svg(
        <g>
          <rect x={20} y={120} width={260} height={180} rx={16} fill="#2c4a3e" stroke="#a8683c" strokeWidth={12} />
          <text x={150} y={232} fontSize={92} fontWeight={800} textAnchor="middle" fill="#fff" fontFamily={FONT}>
            A+
          </text>
          {["#ff6b6b", "#ffd23f", "#2f6bff", "#16a34a"].map((c, i) => (
            <rect key={c} x={70 - i * 4} y={496 - i * 26} width={170} height={24} rx={5} fill={c} />
          ))}
        </g>,
      );
    case "zara":
      return svg(
        <g>
          <path d="M90,520 L110,400 L190,400 L210,520 Z" fill="#c76b43" />
          {[-40, -10, 20, 50].map((r, i) => (
            <ellipse key={r} cx={150 + r * 1.2} cy={330 - i * 18} rx={28} ry={80} fill="#2f9e62" transform={`rotate(${r} ${150 + r * 1.2} 400)`} />
          ))}
          <rect x={40} y={60} width={220} height={120} rx={26} fill="#7a4dff" />
          <text x={150} y={142} fontSize={70} fontWeight={800} textAnchor="middle" fill="#fff" fontFamily="ui-monospace, monospace">
            {"</>"}
          </text>
        </g>,
      );
    case "kwame":
      return svg(
        <g>
          {[110, 170, 240, 320].map((h, i) => (
            <rect key={h} x={20 + i * 66} y={520 - h} width={52} height={h} rx={10} fill={i === 3 ? "#10a36b" : "#9fe6c4"} />
          ))}
          <circle cx={150} cy={110} r={64} fill="none" stroke="#1f2a37" strokeWidth={20} />
          <circle cx={150} cy={110} r={54} fill="rgba(255,255,255,0.6)" />
          <rect x={196} y={160} width={26} height={90} rx={12} fill="#1f2a37" transform="rotate(-40 209 205)" />
        </g>,
      );
    case "ife":
      return svg(
        <g>
          <path d="M60,520 L150,120 L240,520" stroke="#a8683c" strokeWidth={14} fill="none" />
          <rect x={40} y={150} width={220} height={250} rx={14} fill="#fff" stroke="#e6d3c1" strokeWidth={6} />
          <rect x={64} y={176} width={172} height={60} rx={10} fill="#ff5f8f" />
          <rect x={64} y={250} width={110} height={16} rx={8} fill="#d7d0e8" />
          <rect x={64} y={278} width={150} height={16} rx={8} fill="#d7d0e8" />
          <rect x={64} y={330} width={84} height={40} rx={20} fill={INK} />
        </g>,
      );
    case "mensah":
      return svg(
        <g>
          <rect x={14} y={250} width={272} height={270} fill="#f7e9d4" stroke="#d8c3a5" strokeWidth={6} />
          <path d="M0,260 L150,170 L300,260 Z" fill="#c2553a" />
          <rect x={120} y={400} width={60} height={120} rx={8} fill="#7a4a2a" />
          {[40, 200].map((x) => (
            <rect key={x} x={x} y={300} width={60} height={60} rx={6} fill="#a8e0e8" />
          ))}
          <rect x={146} y={40} width={8} height={130} fill="#555" />
          <rect x={154} y={44} width={70} height={46} fill="#16a34a" />
          <rect x={177} y={44} width={24} height={46} fill="#fff" />
        </g>,
      );
    default:
      return null;
  }
};

/* ------------------------------------------------------------------ intro */

const Intro = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { width, height, portrait } = useLayout();
  const words = ["Everyone", "has", "something", "to", "build."];
  const headH = portrait ? 230 : 210;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: portrait ? height * 0.2 : height * 0.17,
          width: width * 0.9,
          textAlign: "center",
          fontSize: portrait ? 118 : 120,
          fontWeight: 700,
          letterSpacing: "-0.05em",
          lineHeight: 1.02,
          color: INK,
        }}
      >
        {words.map((w, i) => {
          const s = spring({ frame: f - 8 - i * 4, fps, config: { damping: 14, stiffness: 150 } });
          return (
            <span key={w} style={{ display: "inline-block", marginRight: "0.24em", opacity: s, transform: `translateY(${(1 - s) * 50}px)`, color: i === 4 ? ORANGE : undefined }}>
              {w}
            </span>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          top: portrait ? height * 0.52 : height * 0.5,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          width: portrait ? width * 0.86 : width,
          gap: portrait ? 26 : 22,
        }}
      >
        {ORDER.map((who, i) => (
          <Head key={who} who={who} size={headH} t={f - 24 - i * 5} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** A character from the shoulders up, in a round frame of their colour. */
const Head = ({ who, size, t }: { who: Who; size: number; t: number }) => {
  const { fps } = useVideoConfig();
  const pose = usePose(who, -1);
  const s = spring({ frame: t, fps, config: { damping: 11, stiffness: 160 } });
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 999,
        background: TINT[who],
        overflow: "hidden",
        position: "relative",
        transform: `scale(${s}) translateY(${Math.sin((t + 10) / 14) * 3}px)`,
        boxShadow: "0 18px 40px rgba(30,20,60,0.14)",
      }}
    >
      <div style={{ position: "absolute", left: size * 0.06, top: size * 0.08 }}>
        <Character look={CAST[who].look} pose={pose} height={size * 2.2} />
      </div>
    </div>
  );
};

/* ----------------------------------------------------------- everyone */

const WAVE_AT: Record<Who, number> = { amaka: 1356, tunde: 1380, zara: 1404, kwame: 1431, ife: 1455, mensah: 1494 };
const GROUP_WORDS = [
  { at: 1356, text: "Vendors" },
  { at: 1380, text: "Students" },
  { at: 1404, text: "Developers" },
  { at: 1431, text: "SEO experts" },
  { at: 1455, text: "Agencies" },
  { at: 1478, text: "Companies" },
  { at: 1494, text: "Institutions" },
];

const Together = ({ groundY }: { groundY: number }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { width, height, portrait } = useLayout();
  const big = spring({ frame: f - VO_AT[8], fps, config: { damping: 14, stiffness: 120 } });
  const listOut = prog(f, VO_AT[8] - 10, 12);
  // Landscape: one row. Portrait: three at the back, three in front.
  const place = (i: number) => {
    if (!portrait) return { x: width * (0.1 + i * 0.16), y: groundY, h: 560 };
    const back = i % 2 === 0;
    const col = Math.floor(i / 2);
    return { x: width * (0.2 + col * 0.3) + (back ? 0 : width * 0.08), y: back ? groundY - 190 : groundY, h: back ? 600 : 660 };
  };
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: portrait ? height * 0.12 : height * 0.1,
          width,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: portrait ? "14px 22px" : "14px 26px",
          padding: `0 ${width * 0.06}px`,
          opacity: 1 - listOut,
        }}
      >
        {GROUP_WORDS.map((w) => {
          const s = spring({ frame: f - w.at, fps, config: { damping: 13, stiffness: 170 } });
          return (
            <div key={w.text} style={{ transform: `scale(${s})`, padding: "12px 28px", borderRadius: 999, background: "#fff", boxShadow: "0 14px 36px rgba(30,20,60,0.12)", fontSize: portrait ? 52 : 46, fontWeight: 600, color: INK, letterSpacing: "-0.03em" }}>
              {w.text}
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          top: portrait ? height * 0.13 : height * 0.1,
          width,
          textAlign: "center",
          fontSize: portrait ? 124 : 128,
          fontWeight: 800,
          letterSpacing: "-0.055em",
          lineHeight: 1,
          color: INK,
          opacity: big,
          transform: `scale(${0.8 + big * 0.2})`,
        }}
      >
        <span style={{ background: `linear-gradient(90deg, ${BLUE}, ${ORANGE})`, WebkitBackgroundClip: "text", color: "transparent" }}>BuilDozify</span>
        {portrait ? <br /> : " "}is for everyone.
      </div>
      {ORDER.map((who, i) => (
        <GroupMember key={who} who={who} {...place(i)} />
      ))}
    </AbsoluteFill>
  );
};

const GroupMember = ({ who, x, y, h }: { who: Who; x: number; y: number; h: number }) => {
  const f = useCurrentFrame();
  const t = f - WAVE_AT[who];
  const cheer = f >= VO_AT[8] ? Math.max(0, Math.sin(((f - VO_AT[8]) / 24) * Math.PI)) * 0.9 : 0;
  const wave = Math.max(interpolate(t, [0, 8, 16, 24, 32, 40], [0, 1, 0.75, 1, 0.75, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), cheer);
  const hop = t >= 0 && t < 14 ? Math.sin((t / 14) * Math.PI) * 30 : 0;
  const pose = usePose(who, -1, { wave, mouth: (t >= 0 && t < 18) || cheer > 0.3 ? 0.5 : 0 });
  return (
    <div style={{ position: "absolute", left: x - h * 0.25, top: y - h * 0.985 - hop }}>
      <Character look={CAST[who].look} pose={pose} height={h} />
    </div>
  );
};

/* ---------------------------------------------------------------- end */

const EndCard = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { portrait, width, height } = useLayout();
  const reveal = prog(f, 0, 16);
  const markH = portrait ? 300 : 230;
  const k = markH / MARK.height;
  const markW = MARK.width * k;
  return (
    <AbsoluteFill
      style={{
        background: "#fffaf3",
        clipPath: `circle(${reveal * 120}% at 50% 60%)`,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
      }}
    >
      <div style={{ position: "relative", width: markW, height: markH }}>
        {MARK.pieces.map((p, i) => {
          const s = spring({ frame: f - 6 - i * 3, fps, config: { damping: 14, stiffness: 120, mass: 0.8 } });
          return (
            <Img
              key={p.src}
              src={asset(p.src)}
              style={{
                position: "absolute",
                left: p.x * k + p.from[0] * 300 * (1 - s),
                top: p.y * k + p.from[1] * 220 * (1 - s),
                width: p.w * k,
                height: p.h * k,
                transform: `rotate(${(1 - s) * p.from[0] * 40}deg)`,
                opacity: Math.min(1, s * 2),
              }}
            />
          );
        })}
      </div>
      <div style={{ marginTop: 40, fontSize: portrait ? 130 : 120, fontWeight: 700, letterSpacing: "-0.055em", color: INK, opacity: prog(f, 18, 14) }}>
        BuilDozify<span style={{ color: ORANGE }}>.</span>
      </div>
      <div style={{ marginTop: 18, fontSize: portrait ? 50 : 44, color: "#6b6577", letterSpacing: "-0.02em", opacity: prog(f, 26, 14) }}>Describe it. Build it. Launch it.</div>
      <div style={{ marginTop: 44, padding: "18px 44px", borderRadius: 999, background: INK, color: "#fff", fontSize: portrait ? 46 : 38, fontWeight: 500, opacity: prog(f, 40, 14) }}>
        buildozify.com
      </div>
      {ORDER.map((who, i) => {
        const s = spring({ frame: f - 50 - i * 4, fps, config: { damping: 12, stiffness: 150 } });
        const size = portrait ? 170 : 150;
        const angle = (i / ORDER.length) * Math.PI * 2 - Math.PI / 2;
        const rx = portrait ? width * 0.36 : width * 0.36;
        const ry = portrait ? height * 0.36 : height * 0.36;
        return (
          <div key={who} style={{ position: "absolute", left: width / 2 + Math.cos(angle) * rx - size / 2, top: height / 2 + Math.sin(angle) * ry - size / 2, transform: `scale(${s})` }}>
            <Head who={who} size={size} t={f - 50 - i * 4} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ soundtrack */

const Sfx = ({ at, src, volume = 0.4 }: { at: number; src: string; volume?: number }) => (
  <Sequence from={Math.round(at)} durationInFrames={45} layout="none">
    <Html5Audio src={asset(`sfx/${src}`)} volume={volume} />
  </Sequence>
);

const speaking = (f: number) => VO_AT.some((at, i) => f >= at - 6 && f <= at + VO_SECONDS[i] * 30 + 6);

const Soundtrack = () => {
  const music = (f: number) => {
    let sum = 0;
    for (let k = -4; k <= 4; k++) sum += speaking(f + k) ? 0.11 : 0.26;
    return sum / 9;
  };
  return (
    <>
      <Html5Audio src={asset("music-everyone.wav")} volume={music} />
      {VO_AT.map((at, i) => (
        <Sequence key={at} from={at} layout="none">
          <Html5Audio src={asset(`vo-everyone/${String(i).padStart(2, "0")}.wav`)} volume={1} />
        </Sequence>
      ))}
      {STOPS.slice(1).map((s) => (
        <Sfx key={s} at={s - PAN} src="whoosh_01.wav" volume={0.18} />
      ))}
      {ORDER.flatMap((who) => STOP[who].chips.map((c) => <Sfx key={`${who}${c.at}`} at={STOPS[ORDER.indexOf(who) + 1] + c.at} src="pop_01.wav" volume={0.22} />))}
      {ORDER.map((who, i) => (
        <Sfx key={who} at={24 + i * 5} src="pop_01.wav" volume={0.16} />
      ))}
      <Sfx at={VO_AT[8]} src="kalimba-Ab5.wav" volume={0.35} />
      <Sfx at={E.end + 8} src="whoosh_01.wav" volume={0.2} />
    </>
  );
};

