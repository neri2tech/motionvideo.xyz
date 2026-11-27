import type { CSSProperties, ReactNode } from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BLUE, FONT, INK, ORANGE, PAPER, PEACH } from "./brand";

export const EASE = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN = Easing.bezier(0.7, 0, 0.84, 0);

/** 0 → 1 between `start` and `start + dur`, eased. */
export const prog = (f: number, start: number, dur: number, ease = EASE) =>
  interpolate(f, [start, start + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

export const useLayout = () => {
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  return { width, height, portrait };
};

/** The light canvas with the mark's three colours bleeding in, slowly drifting. */
export const Backdrop = ({ tone = 1 }: { tone?: number }) => {
  const f = useCurrentFrame();
  const { width, height } = useLayout();
  const d = (k: number) => Math.sin(f / 70 + k) * 0.04;
  const blob = (color: string, x: number, y: number, r: number, a: number) =>
    `radial-gradient(circle at ${(x + d(x * 9)) * 100}% ${(y + d(y * 7)) * 100}%, ${color}${Math.round(
      a * tone * 255,
    )
      .toString(16)
      .padStart(2, "0")} 0%, ${color}00 ${r}%)`;
  return (
    <AbsoluteFill
      style={{
        background: [
          blob(BLUE, 0.05, 1.0, width > height ? 42 : 55, 0.2),
          blob(ORANGE, 0.98, 0.95, width > height ? 46 : 60, 0.28),
          blob(PEACH, 0.85, 0.1, 40, 0.35),
        ].join(","),
        backgroundColor: PAPER,
      }}
    />
  );
};

/** A word that rises out of a blur. */
export const Rise = ({
  at,
  children,
  dur = 14,
  y = 40,
  style,
}: {
  at: number;
  children: ReactNode;
  dur?: number;
  y?: number;
  style?: CSSProperties;
}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, dur);
  return (
    <span
      style={{
        display: "inline-block",
        opacity: p,
        transform: `translateY(${(1 - p) * y}px)`,
        filter: `blur(${(1 - p) * 14}px)`,
        ...style,
      }}
    >
      {children}
    </span>
  );
};

/** Words of a line, each rising a beat after the one before. */
export const Line = ({
  text,
  at,
  stagger = 3,
  style,
  wordStyle,
}: {
  text: string;
  at: number;
  stagger?: number;
  style?: CSSProperties;
  wordStyle?: (i: number) => CSSProperties | undefined;
}) => (
  <div
    style={{
      fontFamily: FONT,
      color: INK,
      letterSpacing: "-0.045em",
      fontWeight: 500,
      textAlign: "center",
      ...style,
    }}
  >
    {text.split(" ").map((w, i) => (
      <Rise key={i} at={at + i * stagger} style={wordStyle?.(i)}>
        {w}
        {i < text.split(" ").length - 1 ? " " : ""}
      </Rise>
    ))}
  </div>
);

export const gradientText: CSSProperties = {
  backgroundImage: `linear-gradient(100deg, ${BLUE} 0%, #5b3cf0 38%, ${ORANGE} 78%, ${PEACH} 100%)`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

/** A mouse pointer. `press` 0..1 squashes it for a click. */
export const Cursor = ({ x, y, press = 0, size = 44 }: { x: number; y: number; press?: number; size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `scale(${1 - press * 0.18})`,
      transformOrigin: "0 0",
      filter: "drop-shadow(0 6px 10px rgba(0,0,0,.25))",
    }}
  >
    <path d="M4 2 L4 19 L8.6 14.8 L11.6 21.4 L14.4 20.2 L11.5 13.8 L17.6 13.6 Z" fill={INK} stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" />
  </svg>
);

/** A browser window around a desktop shot. */
export const BrowserFrame = ({
  src,
  width,
  url,
  dark = false,
}: {
  src: string;
  width: number;
  url: string;
  dark?: boolean;
}) => {
  const bar = Math.round(width * 0.032);
  return (
    <div
      style={{
        width,
        borderRadius: width * 0.014,
        overflow: "hidden",
        background: dark ? "#16161c" : "#fff",
        boxShadow: "0 40px 120px rgba(10,10,30,.35), 0 0 0 1px rgba(255,255,255,.12)",
      }}
    >
      <div
        style={{
          height: bar,
          display: "flex",
          alignItems: "center",
          gap: bar * 0.25,
          padding: `0 ${bar * 0.5}px`,
          background: dark ? "#1d1d24" : "#f3f3f6",
          borderBottom: `1px solid ${dark ? "#2a2a33" : "#e4e4ea"}`,
        }}
      >
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <div key={c} style={{ width: bar * 0.28, height: bar * 0.28, borderRadius: 99, background: c }} />
        ))}
        <div
          style={{
            margin: "0 auto",
            padding: `${bar * 0.1}px ${bar * 0.6}px`,
            borderRadius: 99,
            background: dark ? "#2a2a33" : "#fff",
            color: dark ? "#c8c8d0" : "#55586a",
            fontFamily: FONT,
            fontSize: bar * 0.4,
          }}
        >
          {url}
        </div>
      </div>
      <Img src={src} style={{ display: "block", width, height: (width * 9) / 16, objectFit: "cover", objectPosition: "top" }} />
    </div>
  );
};

/** A phone around a phone shot (390x844 source). */
export const PhoneFrame = ({ src, height }: { src: string; height: number }) => {
  const w = (height * 390) / 844;
  const bezel = height * 0.018;
  return (
    <div
      style={{
        width: w + bezel * 2,
        height: height + bezel * 2,
        padding: bezel,
        borderRadius: height * 0.075,
        background: "#0d0d12",
        boxShadow: "0 50px 120px rgba(10,10,30,.4), inset 0 0 0 2px #3a3a44",
      }}
    >
      <div style={{ width: w, height, borderRadius: height * 0.06, overflow: "hidden", position: "relative" }}>
        <Img src={src} style={{ width: w, height, objectFit: "cover", objectPosition: "top" }} />
        <div
          style={{
            position: "absolute",
            top: height * 0.012,
            left: "50%",
            width: w * 0.3,
            height: height * 0.034,
            transform: "translateX(-50%)",
            borderRadius: 99,
            background: "#0d0d12",
          }}
        />
      </div>
    </div>
  );
};

/** A rounded pill label. */
export const Pill = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 14,
      padding: "14px 28px",
      borderRadius: 999,
      background: "rgba(255,255,255,.86)",
      boxShadow: "0 10px 40px rgba(20,20,60,.14), 0 0 0 1px rgba(20,20,60,.06)",
      fontFamily: FONT,
      fontWeight: 500,
      color: INK,
      letterSpacing: "-0.02em",
      ...style,
    }}
  >
    {children}
  </div>
);
