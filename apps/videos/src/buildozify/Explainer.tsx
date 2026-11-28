import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Html5Audio, Img, interpolate, random, Sequence, useCurrentFrame } from "remotion";
import { asset, BLUE, FONT, INK, MARK, ORANGE, PEACH } from "./brand";
import { CAST, Character, type Who } from "./Character";
import { Bakery } from "./Crew";
import { Phone } from "./Everyone";
import { AGENT_AT, FPS, LINK_AT, s, VO_AT, VO_SECONDS, WORRY_AT, X } from "./explainer";
import { EASE, useLayout } from "./kit";

/**
 * BuilDozify explainer, 55 s, voiced. An airy light-blue canvas with soft
 * blooms; one person's story told with her in a circle at the centre: the
 * chaos of building an app (icons and worry cards swarming), ribbons in the
 * logo's colours that wind into the mark, flowing lines with nodes for the AI
 * agents, real settings screens funnelled into one app, the shop going live
 * with confetti, payments, a big WOW, everyone it is for orbiting the mark,
 * and the call to action. Headlines are bold, filled with the logo gradient.
 */
const BG = "#f3f6ff";
const VIOLET = "#6d3fe0";
const GRAD = `linear-gradient(90deg, ${BLUE} 0%, ${VIOLET} 50%, ${ORANGE} 100%)`;
const GREEN = "#16a34a";

const shots: [number, number, () => ReactNode][] = [
  [X.amaka, X.chaos, () => <Amaka />],
  [X.chaos, X.found, () => <Chaos />],
  [X.found, X.describe, () => <Found />],
  [X.describe, X.agents, () => <Describe />],
  [X.agents, X.connect, () => <Agents />],
  [X.connect, X.live, () => <Connect />],
  [X.live, X.pay, () => <Live />],
  [X.pay, X.wow, () => <Pay />],
  [X.wow, X.everyone, () => <Wow />],
  [X.everyone, X.end, () => <Everyone />],
  [X.end, X.done, () => <End />],
];

export const BuildozifyExplainer = () => (
  <AbsoluteFill style={{ background: BG, fontFamily: FONT, color: INK, overflow: "hidden" }}>
    {shots.map(([a, b, render]) => (
      <Sequence key={a} from={s(a)} durationInFrames={s(b) - s(a)}>
        <Fade len={b - a}>{render()}</Fade>
      </Sequence>
    ))}
    <Soundtrack />
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ kit */

const useT = () => useCurrentFrame() / FPS;
const pr = (t: number, a: number, d: number, ease = EASE) => interpolate(t, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
const pop = (t: number, a: number) => interpolate(t, [a, a + 0.18, a + 0.3], [0, 1.08, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const Fade = ({ len, children }: { len: number; children: ReactNode }) => {
  const t = useT();
  const k = Math.min(pr(t, 0, 0.3), 1 - pr(t, len - 0.25, 0.25));
  return <AbsoluteFill style={{ opacity: k, transform: `scale(${0.97 + k * 0.03})` }}>{children}</AbsoluteFill>;
};

/** The airy canvas: white-blue with slow blooms of the brand blue and peach. */
const Sky = ({ children }: { children?: ReactNode }) => {
  const t = useT();
  const { width, height } = useLayout();
  const R = Math.max(width, height);
  const bloom = (c: string, x: number, y: number, r: number, k: number) => `radial-gradient(circle ${r * R}px at ${(x + Math.sin(t * 0.4 + k) * 0.05) * 100}% ${(y + Math.cos(t * 0.35 + k) * 0.05) * 100}%, ${c} 0%, rgba(243,246,255,0) 100%)`;
  return (
    <AbsoluteFill style={{ background: [bloom("rgba(5,31,229,0.22)", 0.1, 0.9, 0.5, 0), bloom("rgba(80,120,255,0.18)", 0.9, 0.1, 0.45, 2), bloom("rgba(252,186,160,0.35)", 0.85, 0.85, 0.35, 4), bloom("rgba(255,255,255,0.9)", 0.5, 0.45, 0.4, 1)].join(","), backgroundColor: BG }}>
      {children}
    </AbsoluteFill>
  );
};

const gradText: CSSProperties = { backgroundImage: GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" };

/** A bold headline in the logo gradient, rising in word by word. */
const Head = ({ text, at = 0.1, size, style }: { text: string; at?: number; size: number; style?: CSSProperties }) => {
  const t = useT();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: "0.24em", fontSize: size, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1.02, ...style }}>
      {text.split(" ").map((w, i) => {
        const p = pr(t, at + i * 0.08, 0.45);
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed
          <span key={i} style={{ display: "inline-block", paddingBottom: "0.08em", opacity: p, transform: `translateY(${(1 - p) * 0.4 * size}px)`, filter: `blur(${(1 - p) * 8}px)`, ...gradText }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** A person, head and shoulders, in a circle. */
const Face = ({ who, size, ring = ORANGE, bg = "#ffe9dc", mouth = 0, style }: { who: Who; size: number; ring?: string; bg?: string; mouth?: number; style?: CSSProperties }) => {
  const t = useT();
  const H = size * 2.25;
  return (
    <div style={{ position: "absolute", width: size, height: size, borderRadius: 9999, background: bg, overflow: "hidden", boxShadow: `0 0 0 ${size * 0.045}px ${ring}, 0 ${size * 0.1}px ${size * 0.3}px rgba(20,30,100,0.25)`, ...style }}>
      <div style={{ position: "absolute", left: (size - H / 2) / 2, top: size * 0.5 - H * 0.3 }}>
        <Character look={CAST[who].look} height={H} pose={{ mouth, blink: Math.sin(t * 2.3) > 0.97 ? 1 : 0, tilt: Math.sin(t * 1.4) * 3, breath: (Math.sin(t * 2) + 1) / 2 }} />
      </div>
    </div>
  );
};

/** Concentric pulse rings around a point. */
const Rings = ({ x, y, r, color = "rgba(5,31,229,0.12)" }: { x: number; y: number; r: number; color?: string }) => {
  const t = useT();
  return (
    <>
      {[0, 1, 2, 3].map((i) => {
        const k = (t * 0.35 + i / 4) % 1;
        return <div key={i} style={{ position: "absolute", left: x - r * (1 + k * 1.6), top: y - r * (1 + k * 1.6), width: r * 2 * (1 + k * 1.6), height: r * 2 * (1 + k * 1.6), borderRadius: 9999, border: `2px solid ${color}`, opacity: 1 - k }} />;
      })}
    </>
  );
};

type IconName = "code" | "palette" | "server" | "card" | "chat" | "plan" | "db" | "shield" | "chart" | "globe" | "mail" | "bag" | "bread";
const ICON: Record<IconName, string> = {
  code: "M8 6 L2 12 L8 18 M16 6 L22 12 L16 18",
  palette: "M12 3 A9 9 0 1 0 12 21 C13.5 21 14 20 13.4 18.8 C12.8 17.6 13.6 16 15 16 L17 16 A4 4 0 0 0 21 12 A9 9 0 0 0 12 3 Z M7.5 11 h.01 M10 7.5 h.01 M14.5 7.5 h.01",
  server: "M4 4 h16 v6 h-16 Z M4 14 h16 v6 h-16 Z M8 7 h.01 M8 17 h.01",
  card: "M3 6 h18 v12 h-18 Z M3 10 h18",
  chat: "M4 5 h16 v11 h-9 l-5 4 v-4 h-2 Z",
  plan: "M9 6 h11 M9 12 h11 M9 18 h11 M4 6 h.01 M4 12 h.01 M4 18 h.01",
  db: "M4 6 C4 3 20 3 20 6 C20 9 4 9 4 6 Z M4 6 v12 C4 21 20 21 20 18 V6 M4 12 C4 15 20 15 20 12",
  shield: "M12 3 L20 6 V12 C20 17 16 20 12 21 C8 20 4 17 4 12 V6 Z M8.5 12 L11 14.5 L15.5 9.5",
  chart: "M4 20 V4 M4 20 H20 M8 16 L12 11 L15 14 L20 8",
  globe: "M12 3 A9 9 0 1 0 12 21 A9 9 0 1 0 12 3 Z M3 12 H21 M12 3 C15 6 15 18 12 21 C9 18 9 6 12 3 Z",
  mail: "M3 6 h18 v12 h-18 Z M3 6 L12 13 L21 6",
  bag: "M5 8 h14 l-1 12 h-12 Z M9 8 V6 a3 3 0 0 1 6 0 V8",
  bread: "M4 12 C4 7 20 7 20 12 V18 H4 Z M8 9 L9 12 M12 8.5 L12.5 12 M16 9 L15 12",
};
const Icon = ({ name, size, color = BLUE }: { name: IconName; size: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={ICON[name]} />
  </svg>
);
/** An icon on a white rounded tile. */
const Tile = ({ name, size, color, style }: { name: IconName; size: number; color?: string; style?: CSSProperties }) => (
  <div style={{ position: "absolute", width: size, height: size, borderRadius: size * 0.28, background: "#fff", boxShadow: "0 12px 30px rgba(20,30,100,0.14)", display: "flex", alignItems: "center", justifyContent: "center", ...style }}>
    <Icon name={name} size={size * 0.52} color={color} />
  </div>
);

/** A small notification card. */
const Note = ({ title, body, tint = BLUE, w, style }: { title: string; body: string; tint?: string; w: number; style?: CSSProperties }) => (
  <div style={{ position: "absolute", width: w, padding: w * 0.06, borderRadius: w * 0.06, background: "#fff", boxShadow: "0 16px 40px rgba(20,30,100,0.16)", display: "flex", gap: w * 0.05, ...style }}>
    <div style={{ width: w * 0.12, height: w * 0.12, borderRadius: 999, background: tint, flexShrink: 0 }} />
    <div>
      <div style={{ fontSize: w * 0.065, fontWeight: 700 }}>{title}</div>
      <div style={{ fontSize: w * 0.056, color: "#6b6f85", marginTop: 4 }}>{body}</div>
    </div>
  </div>
);

/** A screenshot on a floating white card. */
const Shot = ({ src, w, h, pos = "top left", style }: { src: string; w: number; h: number; pos?: string; style?: CSSProperties }) => (
  <div style={{ position: "absolute", width: w, height: h, borderRadius: 18, overflow: "hidden", background: "#fff", boxShadow: "0 30px 70px rgba(20,30,100,0.22), 0 0 0 1px rgba(20,30,100,0.06)", ...style }}>
    <Img src={asset(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
  </div>
);

const Pointer = ({ x, y, size = 46, down = false }: { x: number; y: number; size?: number; down?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y, transform: `scale(${down ? 0.82 : 1})`, transformOrigin: "0 0", filter: "drop-shadow(0 6px 10px rgba(0,0,0,.3))", overflow: "visible" }}>
    <path d="M3 2 L3 19.5 L7.8 15.2 L11 22 L14 20.7 L10.9 14.1 L17.4 13.8 Z" fill={BLUE} stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" />
  </svg>
);

/** Ribbons in the logo's colours that spin and close into a ring. */
const Ribbons = ({ cx, cy, r, close }: { cx: number; cy: number; r: number; close: number }) => {
  const t = useT();
  const arcs = [
    { c: BLUE, a0: 200, len: 80 },
    { c: ORANGE, a0: 290, len: 70 },
    { c: PEACH, a0: 20, len: 60 },
    { c: "#3a52ff", a0: 110, len: 60 },
  ];
  return (
    <svg width={r * 4} height={r * 4} style={{ position: "absolute", left: cx - r * 2, top: cy - r * 2, overflow: "visible" }} aria-hidden="true">
      {arcs.map((a, i) => {
        const spin = (1 - close) * 260 + t * 40;
        const rr = r * (1 + (1 - close) * (0.6 + i * 0.25));
        const len = a.len * (0.5 + close * 0.5);
        const a0 = ((a.a0 + spin) * Math.PI) / 180;
        const a1 = ((a.a0 + spin + len) * Math.PI) / 180;
        const x0 = r * 2 + Math.cos(a0) * rr;
        const y0 = r * 2 + Math.sin(a0) * rr;
        const x1 = r * 2 + Math.cos(a1) * rr;
        const y1 = r * 2 + Math.sin(a1) * rr;
        return <path key={a.c} d={`M ${x0} ${y0} A ${rr} ${rr} 0 0 1 ${x1} ${y1}`} stroke={a.c} strokeWidth={r * 0.16} strokeLinecap="round" fill="none" opacity={0.95} />;
      })}
    </svg>
  );
};

/** The mark, assembled. */
const Mark = ({ h, at = 0 }: { h: number; at?: number }) => {
  const t = useT();
  const k = h / MARK.height;
  return (
    <div style={{ position: "relative", width: MARK.width * k, height: h }}>
      {MARK.pieces.map((p, i) => {
        const sp = pr(t, at + i * 0.06, 0.5);
        return <Img key={p.src} src={asset(p.src)} style={{ position: "absolute", left: p.x * k + p.from[0] * h * 0.6 * (1 - sp), top: p.y * k + p.from[1] * h * 0.6 * (1 - sp), width: p.w * k, height: p.h * k, opacity: sp }} />;
      })}
    </div>
  );
};

/* --------------------------------------------------------------- shots */

const Amaka = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const size = portrait ? 420 : 380;
  const cx = width / 2;
  const cy = height * (portrait ? 0.42 : 0.42);
  const p = pop(t, 0.1);
  const mouth = (Math.sin(t * 15) + 1) * 0.25 * (t > 0.3 && t < 5 ? 1 : 0);
  return (
    <Sky>
      <Rings x={cx} y={cy} r={size * 0.5} />
      <Face who="amaka" size={size} mouth={mouth} style={{ left: cx - size / 2, top: cy - size / 2, transform: `scale(${p})` }} />
      <div style={{ position: "absolute", left: cx - size / 2 - 70, top: cy + size * 0.15, padding: "12px 22px", borderRadius: 999, background: "#fff", boxShadow: "0 10px 30px rgba(20,30,100,0.15)", fontSize: portrait ? 30 : 26, fontWeight: 700, opacity: pr(t, 0.6, 0.3), transform: `scale(${pop(t, 0.6)})` }}>
        Amaka
      </div>
      <Tile name="bread" size={portrait ? 110 : 96} color={ORANGE} style={{ left: cx + size * 0.38, top: cy - size * 0.55, transform: `scale(${pop(t, 1.5)}) rotate(${Math.sin(t) * 6}deg)` }} />
      <Tile name="bag" size={portrait ? 96 : 84} color={BLUE} style={{ left: cx + size * 0.55, top: cy + size * 0.15, transform: `scale(${pop(t, 3.3)}) rotate(${Math.sin(t + 1) * 6}deg)` }} />
      <div style={{ position: "absolute", top: portrait ? height * 0.7 : height * 0.78, width }}>
        <Head text="Big idea: sell online." at={3.3} size={portrait ? 96 : 84} />
      </div>
    </Sky>
  );
};

const WORRIES: [string, string, string][] = [
  ["Developer quote", "NGN 2.4M, 4 months", ORANGE],
  ["Designer", "Can we start next month?", VIOLET],
  ["Hosting invoice", "Due today", "#ef4444"],
  ["Payment setup", "Failed: missing docs", "#ef4444"],
  ["Revision #7", "Can you move the logo again?", BLUE],
  ["Developer", "Delayed again, sorry", ORANGE],
];

const Chaos = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const size = portrait ? 340 : 300;
  const cx = width / 2;
  const cy = height * 0.5;
  const icons: IconName[] = ["code", "palette", "server", "card", "chat", "plan", "mail", "db"];
  const R = portrait ? width * 0.36 : height * 0.36;
  const cw = portrait ? 380 : 360;
  const pos = portrait
    ? [
        [0.04, 0.1],
        [0.6, 0.14],
        [0.02, 0.7],
        [0.58, 0.74],
        [0.3, 0.86],
        [0.32, 0.02],
      ]
    : [
        [0.05, 0.12],
        [0.72, 0.1],
        [0.04, 0.62],
        [0.74, 0.6],
        [0.62, 0.82],
        [0.12, 0.84],
      ];
  return (
    <Sky>
      <Rings x={cx} y={cy} r={size * 0.5} color="rgba(239,68,68,0.15)" />
      {icons.map((n, i) => {
        const a = (i / icons.length) * Math.PI * 2 + t * 0.5;
        const p = pop(t, 0.1 + i * 0.12);
        return <Tile key={n} name={n} size={portrait ? 92 : 80} color={i % 2 ? ORANGE : BLUE} style={{ left: cx + Math.cos(a) * R - 40, top: cy + Math.sin(a) * R * 0.9 - 40, transform: `scale(${p})` }} />;
      })}
      <Face who="amaka" size={size} ring="#ef4444" bg="#ffe1e1" style={{ left: cx - size / 2, top: cy - size / 2, transform: `rotate(${Math.sin(t * 9) * (t > 3 ? 2 : 0)}deg)` }} />
      {WORRIES.map(([a, b, c], i) => {
        const p = pop(t, WORRY_AT[i]);
        return <Note key={a} title={a} body={b} tint={c} w={cw} style={{ left: width * pos[i][0], top: height * pos[i][1], transform: `scale(${p}) rotate(${(random(`w${i}`) - 0.5) * 8}deg)`, opacity: Math.min(1, p) }} />;
      })}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: pr(t, 4.6, 0.3), background: `rgba(243,246,255,${0.85 * pr(t, 4.6, 0.3)})` }}>
        <Head text="Too many moving parts." at={4.6} size={portrait ? 104 : 110} style={{ width: portrait ? width * 0.9 : undefined }} />
      </AbsoluteFill>
    </Sky>
  );
};

const Found = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const close = pr(t, 0, 1.1);
  const r = portrait ? 200 : 170;
  const word = pr(t, 1.0, 0.5);
  return (
    <Sky>
      <Ribbons cx={width / 2} cy={height / 2 - (portrait ? 80 : 40) * word} r={r} close={close} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", transform: `translateY(${-(portrait ? 80 : 40) * word}px)` }}>
        <Mark h={r * 0.95} at={0.8} />
      </AbsoluteFill>
      <div style={{ position: "absolute", top: height / 2 + r * 1.2, width, textAlign: "center", fontSize: portrait ? 130 : 120, fontWeight: 800, letterSpacing: "-0.055em", opacity: word, transform: `translateY(${(1 - word) * 30}px)` }}>
        <span style={gradText}>BuilDozify</span>
        <span style={{ color: ORANGE }}>.</span>
      </div>
    </Sky>
  );
};

/** Flowing lines across the frame, with a prompt bubble and agent nodes. */
const Flow = ({ y, amp, n = 3, grow }: { y: number; amp: number; n?: number; grow: number }) => {
  const t = useT();
  const { width } = useLayout();
  const colors = [BLUE, ORANGE, "#7aa0ff", PEACH];
  return (
    <svg width={width} height={amp * 4} style={{ position: "absolute", left: 0, top: y - amp * 2 }} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const ph = t * 1.2 + i * 1.3;
        const pts = Array.from({ length: 41 }, (_, k) => {
          const x = (k / 40) * width;
          const yy = amp * 2 + Math.sin((k / 40) * Math.PI * 3 + ph) * amp * (0.6 + i * 0.2) * Math.sin((k / 40) * Math.PI);
          return `${k ? "L" : "M"} ${x} ${yy}`;
        }).join(" ");
        return <path key={i} d={pts} stroke={colors[i % colors.length]} strokeWidth={6 - i} fill="none" strokeLinecap="round" opacity={0.85} strokeDasharray={width * 1.2} strokeDashoffset={width * 1.2 * (1 - grow)} />;
      })}
    </svg>
  );
};

const ASK = "A bakery shop with online orders and mobile money";

const Describe = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const n = Math.max(0, Math.min(ASK.length, Math.floor((t - 0.6) * 26)));
  const bw = portrait ? width * 0.86 : width * 0.46;
  const agents = pr(t, 2.9, 0.4);
  return (
    <Sky>
      <div style={{ position: "absolute", top: portrait ? height * 0.1 : height * 0.1, width }}>
        <Head text="Describe it. AI builds it." size={portrait ? 78 : 96} style={{ width: portrait ? width * 0.96 : undefined, margin: "0 auto" }} />
      </div>
      <Flow y={height * 0.62} amp={portrait ? 90 : 70} grow={pr(t, 0.2, 1.6)} />
      <div style={{ position: "absolute", left: (width - bw) / 2, top: height * (portrait ? 0.36 : 0.36), width: bw, padding: portrait ? 34 : 28, borderRadius: 26, background: "#fff", boxShadow: "0 30px 70px rgba(20,30,100,0.18)", display: "flex", gap: 20, alignItems: "center", transform: `scale(${pop(t, 0.3)})` }}>
        <Face who="amaka" size={portrait ? 80 : 70} style={{ position: "relative", flexShrink: 0 }} />
        <div style={{ flex: 1, fontSize: portrait ? 36 : 30, letterSpacing: "-0.01em" }}>
          {ASK.slice(0, n)}
          {n < ASK.length ? <span style={{ display: "inline-block", width: 3, height: "1em", background: BLUE, verticalAlign: -4, marginLeft: 2 }} /> : null}
        </div>
        <div style={{ width: 56, height: 56, borderRadius: 16, background: GRAD, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, flexShrink: 0 }}>↑</div>
      </div>
      {["plan", "palette", "code", "db"].map((n2, i) => {
        const x = width * (0.2 + i * 0.2);
        const p = pop(t, 2.9 + i * 0.12);
        return (
          <div key={n2} style={{ position: "absolute", left: x - 55, top: height * 0.62 - 55 + Math.sin(t * 2 + i) * 10, width: 110, height: 110, borderRadius: 999, background: "#fff", boxShadow: "0 16px 40px rgba(20,30,100,0.2)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, opacity: agents }}>
            <Icon name={n2 as IconName} size={52} color={i % 2 ? ORANGE : BLUE} />
          </div>
        );
      })}
    </Sky>
  );
};

const AGENTS: { icon: IconName; label: string; shot?: { src: string; w: number; h: number } }[] = [
  { icon: "plan", label: "Plan the pages" },
  { icon: "palette", label: "Design every screen", shot: { src: "stills/design.png", w: 900, h: 770 } },
  { icon: "code", label: "Write the code" },
  { icon: "db", label: "Set up the database", shot: { src: "stills/database.png", w: 1360, h: 700 } },
];

const Agents = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  let cur = 0;
  AGENT_AT.forEach((a, i) => {
    if (t >= a) cur = i;
  });
  const y = portrait ? height * 0.36 : height * 0.32;
  const node = portrait ? 120 : 120;
  return (
    <Sky>
      <Flow y={y} amp={50} n={2} grow={1} />
      {AGENTS.map((a, i) => {
        const x = width * (0.14 + i * 0.24);
        const on = t >= AGENT_AT[i];
        const p = pop(t, AGENT_AT[i]);
        return (
          <div key={a.label} style={{ position: "absolute", left: x - node / 2, top: y - node / 2 }}>
            <div style={{ width: node, height: node, borderRadius: 999, background: on ? GRAD : "#fff", boxShadow: on ? "0 20px 50px rgba(80,60,220,0.35)" : "0 12px 30px rgba(20,30,100,0.12)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${on ? 0.9 + p * 0.1 : 0.85})` }}>
              <Icon name={a.icon} size={node * 0.46} color={on ? "#fff" : "#a9b0c8"} />
            </div>
            <div style={{ position: "absolute", top: node + 18, left: node / 2 - 150, width: 300, textAlign: "center", fontSize: portrait ? 26 : 24, fontWeight: 700, color: on ? INK : "#a9b0c8" }}>{a.label}</div>
          </div>
        );
      })}
      {AGENTS.map((a, i) => {
        if (!a.shot) return null;
        const p = pr(t, AGENT_AT[i], 0.45);
        const vis = t >= AGENT_AT[i] && (cur === i || cur === i + 1);
        if (!vis) return null;
        const w = portrait ? width * 0.86 : width * 0.44;
        const h = (w * a.shot.h) / a.shot.w;
        return <Shot key={a.shot.src} src={a.shot.src} w={w} h={Math.min(h, height * (portrait ? 0.42 : 0.46))} style={{ left: (width - w) / 2, top: portrait ? height * 0.5 : height * 0.5, opacity: cur === i ? p : 1 - pr(t, AGENT_AT[i + 1] ?? 99, 0.2), transform: `translateY(${(1 - p) * 80}px)` }} />;
      })}
      <div style={{ position: "absolute", top: portrait ? height * 0.08 : height * 0.06, width }}>
        <Head text="Agents that build." size={portrait ? 100 : 90} />
      </div>
    </Sky>
  );
};

const LINKS: { icon: IconName; label: string; src: string; w: number; h: number }[] = [
  { icon: "shield", label: "Security", src: "stills/security.png", w: 563, h: 665 },
  { icon: "chart", label: "SEO", src: "stills/seo.png", w: 396, h: 595 },
  { icon: "globe", label: "Your domain", src: "stills/domains.png", w: 1796, h: 1140 },
  { icon: "mail", label: "Business email", src: "stills/email.png", w: 1800, h: 1170 },
];

/** Real settings screens on the left, lines funnelling into her app. */
const Connect = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const hub = { x: portrait ? width / 2 : width * 0.74, y: portrait ? height * 0.8 : height * 0.55 };
  const cardW = portrait ? 440 : 330;
  const cardH = portrait ? 300 : 205;
  const src = (i: number) => (portrait ? { x: width * (0.27 + (i % 2) * 0.46), y: height * (0.27 + Math.floor(i / 2) * 0.2) } : { x: width * 0.07 + cardW / 2, y: height * (0.14 + i * 0.24) });
  const dash = -t * 120;
  return (
    <Sky>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }} aria-hidden="true">
        {LINKS.map((l, i) => {
          const a = src(i);
          const on = pr(t, LINK_AT[i], 0.6);
          const d = portrait ? `M ${a.x} ${a.y + cardH / 2} C ${a.x} ${hub.y - 200}, ${hub.x} ${hub.y - 300}, ${hub.x} ${hub.y}` : `M ${a.x + cardW / 2} ${a.y} C ${width * 0.45} ${a.y}, ${width * 0.5} ${hub.y}, ${hub.x} ${hub.y}`;
          return (
            <g key={l.label} opacity={on}>
              <path d={d} stroke={i % 2 ? ORANGE : BLUE} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.35} />
              <path d={d} stroke={i % 2 ? ORANGE : BLUE} strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray="14 22" strokeDashoffset={dash} />
            </g>
          );
        })}
      </svg>
      {LINKS.map((l, i) => {
        const a = src(i);
        const p = pop(t, LINK_AT[i]);
        return (
          <div key={l.label} style={{ position: "absolute", left: a.x - cardW / 2, top: a.y - cardH / 2, transform: `scale(${p})` }}>
            <Shot src={l.src} w={cardW} h={cardH} style={{ position: "relative" }} />
            <div style={{ position: "absolute", left: -18, top: -18, width: 54, height: 54, borderRadius: 16, background: "#fff", boxShadow: "0 8px 20px rgba(20,30,100,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name={l.icon} size={30} color={i % 2 ? ORANGE : BLUE} />
            </div>
            <div style={{ position: "absolute", left: 14, bottom: 12, padding: "6px 14px", borderRadius: 99, background: "#fff", boxShadow: "0 6px 16px rgba(20,30,100,0.18)", fontSize: portrait ? 26 : 22, fontWeight: 800 }}>{l.label}</div>
          </div>
        );
      })}
      <Rings x={hub.x} y={hub.y} r={110} />
      <div style={{ position: "absolute", left: hub.x - 110, top: hub.y - 110, width: 220, height: 220, borderRadius: 999, background: "#fff", boxShadow: "0 30px 70px rgba(20,30,100,0.25)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, transform: `scale(${pop(t, 0.1)})` }}>
        <Mark h={70} at={0.1} />
        <div style={{ fontSize: 24, fontWeight: 800 }}>Amaka's Bakery</div>
      </div>
      <div style={{ position: "absolute", top: portrait ? height * 0.06 : height * 0.08, left: portrait ? 0 : width * 0.5, width: portrait ? width : width * 0.48 }}>
        <Head text="All connected." at={4.7} size={portrait ? 104 : 96} />
      </div>
    </Sky>
  );
};

/** Her shop goes live: the phone, the real Publish panel, confetti. */
const Live = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const ph = portrait ? 900 : 760;
  const pw = portrait ? width * 0.62 : width * 0.3;
  const phh = (pw * 870) / 830;
  const burst = t - 0.9;
  return (
    <Sky>
      <div style={{ position: "absolute", top: portrait ? height * 0.05 : height * 0.08, width: portrait ? width : width * 0.5, left: portrait ? 0 : width * 0.5 }}>
        <Head text="Live in minutes." size={portrait ? 104 : 100} />
      </div>
      <div style={{ position: "absolute", left: portrait ? width * 0.08 : width * 0.12, top: portrait ? height * 0.2 : (height - ph) / 2, transform: `translateY(${(1 - pr(t, 0, 0.5)) * 120}px) rotate(-3deg) ${portrait ? "scale(0.8)" : ""}`, transformOrigin: "0 0" }}>
        <Phone height={ph}>
          <Bakery t={0} done />
        </Phone>
      </div>
      <Shot src="stills/publish.png" w={pw} h={phh} pos="top" style={{ left: portrait ? width * 0.32 : width * 0.55, top: portrait ? height * 0.52 : height * 0.3, transform: `scale(${pop(t, 0.5)})` }} />
      {burst > 0
        ? Array.from({ length: 60 }, (_, i) => {
            const a = random(`ca${i}`) * Math.PI * 2;
            const v = 400 + random(`cv${i}`) * 700;
            const x = width * 0.6 + Math.cos(a) * v * burst;
            const y = height * 0.45 + Math.sin(a) * v * burst + 900 * burst * burst;
            return <div key={i} style={{ position: "absolute", left: x, top: y, width: 14, height: 8, borderRadius: 2, background: [BLUE, ORANGE, PEACH, VIOLET, GREEN][i % 5], transform: `rotate(${burst * 600 + i * 30}deg)`, opacity: 1 - pr(t, 2.0, 0.6) }} />;
          })
        : null}
    </Sky>
  );
};

const Pay = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const sheets = [
    { src: "stills/pay-momo.png", h: 410, label: "Mobile money", at: 1.0 },
    { src: "stills/pay-mpesa.png", h: 410, label: "M-Pesa", at: 2.3 },
    { src: "stills/pay-card.png", h: 455, label: "Card", at: 3.4 },
  ];
  const w = portrait ? 310 : 380;
  const paid = pop(t, 1.6);
  return (
    <Sky>
      <div style={{ position: "absolute", top: height * 0.07, width }}>
        <Head text="Get paid your way." size={portrait ? 104 : 100} />
      </div>
      {sheets.map((sh, i) => {
        const p = pr(t, sh.at - 0.6, 0.5);
        const h = (w * sh.h) / 336;
        const x = width / 2 + (i - 1) * (portrait ? 340 : 450) - w / 2;
        const active = t >= sh.at && (i === 2 || t < sheets[i + 1].at);
        return (
          <div key={sh.src} style={{ position: "absolute", left: x, top: height * (portrait ? 0.5 : 0.55) - h / 2, opacity: p, transform: `translateY(${(1 - p) * 80 - (active ? 20 : 0)}px) scale(${active ? 1.05 : 0.95})` }}>
            <Shot src={sh.src} w={w} h={h} style={{ position: "relative", boxShadow: active ? "0 30px 70px rgba(5,31,229,0.35), 0 0 0 3px #051FE5" : undefined }} />
            <div style={{ marginTop: 22, textAlign: "center", fontSize: portrait ? 30 : 26, fontWeight: 800, ...(active ? gradText : { color: "#8a90a8" }) }}>{sh.label}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: width / 2 - (portrait ? 340 : 450) - w * 0.2, top: height * (portrait ? 0.3 : 0.24), padding: "14px 24px", borderRadius: 16, background: "#fff", boxShadow: "0 16px 40px rgba(20,30,100,0.2)", display: "flex", alignItems: "center", gap: 12, fontSize: portrait ? 28 : 24, fontWeight: 700, transform: `scale(${paid})` }}>
        <div style={{ width: 34, height: 34, borderRadius: 99, background: GREEN, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>✓</div>
        Paid · NGN 12,500
      </div>
    </Sky>
  );
};

/** WOW: huge outlined letters scrolling behind her, delighted. */
const Wow = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const size = portrait ? 460 : 420;
  const x = -((t * 500) % (size * 2.2));
  return (
    <Sky>
      <div style={{ position: "absolute", top: height / 2 - size * 0.55, left: x, whiteSpace: "nowrap", fontSize: size, fontWeight: 900, letterSpacing: "-0.04em", color: "transparent", WebkitTextStroke: "4px rgba(5,31,229,0.25)" }}>{"WOW WOW WOW WOW WOW"}</div>
      <Rings x={width / 2} y={height / 2} r={size * 0.42} />
      <Face who="amaka" size={size * 0.9} mouth={0.9} bg="#ffe9dc" style={{ left: width / 2 - size * 0.45, top: height / 2 - size * 0.45, transform: `scale(${pop(t, 0.05)})` }} />
      <Note title="New order #001" body="NGN 12,500 · paid with M-Pesa" tint={GREEN} w={portrait ? 460 : 420} style={{ left: portrait ? width * 0.08 : width * 0.62, top: portrait ? height * 0.72 : height * 0.18, transform: `scale(${pop(t, 0.5)})` }} />
      <div style={{ position: "absolute", top: portrait ? height * 0.12 : height * 0.78, width }}>
        <Head text="Day one." at={0.6} size={portrait ? 110 : 96} />
      </div>
    </Sky>
  );
};

const PEOPLE: { who: Who; label: string; bg: string }[] = [
  { who: "amaka", label: "Vendors", bg: "#ffe9dc" },
  { who: "tunde", label: "Students", bg: "#dfe8ff" },
  { who: "ife", label: "Agencies", bg: "#ffe1ec" },
  { who: "mensah", label: "Schools", bg: "#e5e7f3" },
  { who: "zara", label: "Developers", bg: "#ece4ff" },
  { who: "kwame", label: "SEO experts", bg: "#ddf5ea" },
];

const Everyone = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const cx = width / 2;
  const cy = height * (portrait ? 0.5 : 0.52);
  const R = portrait ? width * 0.36 : height * 0.34;
  const size = portrait ? 170 : 150;
  return (
    <Sky>
      <Rings x={cx} y={cy} r={110} />
      <div style={{ position: "absolute", left: cx - 110, top: cy - 110, width: 220, height: 220, borderRadius: 999, background: "#fff", boxShadow: "0 30px 70px rgba(20,30,100,0.22)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Mark h={110} />
      </div>
      {PEOPLE.map((p, i) => {
        const a = (i / PEOPLE.length) * Math.PI * 2 + t * 0.35 - Math.PI / 2;
        const x = cx + Math.cos(a) * R * (portrait ? 1 : 1.5);
        const y = cy + Math.sin(a) * R;
        const s0 = pop(t, 0.2 + i * 0.45);
        return (
          <div key={p.who} style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, transform: `scale(${s0})` }}>
            <Face who={p.who} size={size} ring={i % 2 ? ORANGE : BLUE} bg={p.bg} style={{ position: "relative" }} />
            <div style={{ marginTop: 14, textAlign: "center", fontSize: portrait ? 28 : 24, fontWeight: 800, whiteSpace: "nowrap", marginLeft: -40, marginRight: -40 }}>{p.label}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", top: portrait ? height * 0.06 : height * 0.04, width }}>
        <Head text="Anyone with an idea." at={3.9} size={portrait ? 100 : 88} style={{ width: portrait ? width * 0.9 : undefined, margin: "0 auto" }} />
      </div>
    </Sky>
  );
};

const End = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const close = pr(t, 0, 1.0);
  const r = portrait ? 150 : 120;
  const cy = height * (portrait ? 0.36 : 0.32);
  const click = 3.0;
  const down = t > click && t < click + 0.15;
  const btnY = height * (portrait ? 0.66 : 0.68);
  const [px, py] = [interpolate(t, [1.8, click - 0.05], [width * 0.8, width / 2 + 60], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE }), interpolate(t, [1.8, click - 0.05], [height * 0.95, btnY + 20], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE })];
  return (
    <Sky>
      <Ribbons cx={width / 2} cy={cy} r={r} close={close} />
      <div style={{ position: "absolute", left: width / 2 - (MARK.width * (r * 0.95)) / MARK.height / 2, top: cy - r * 0.475 }}>
        <Mark h={r * 0.95} at={0.7} />
      </div>
      <div style={{ position: "absolute", top: cy + r * 1.25, width, textAlign: "center", fontSize: portrait ? 120 : 110, fontWeight: 800, letterSpacing: "-0.055em", opacity: pr(t, 0.9, 0.4) }}>
        <span style={gradText}>BuilDozify</span>
        <span style={{ color: ORANGE }}>.</span>
      </div>
      <div style={{ position: "absolute", left: width / 2 - (portrait ? 300 : 260), top: btnY - 40, width: portrait ? 600 : 520, height: portrait ? 96 : 84, borderRadius: 999, background: GRAD, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: portrait ? 40 : 34, fontWeight: 800, boxShadow: "0 20px 50px rgba(80,60,220,0.4)", opacity: pr(t, 1.3, 0.4), transform: `scale(${(down ? 0.95 : 1) * (0.9 + pr(t, 1.3, 0.4) * 0.1)})` }}>
        Start building free
      </div>
      <div style={{ position: "absolute", top: btnY + (portrait ? 90 : 76), width, textAlign: "center", fontSize: portrait ? 36 : 30, color: "#5b6078", fontWeight: 600, opacity: pr(t, 1.6, 0.4) }}>buildozify.com</div>
      {t > 1.8 ? <Pointer x={px} y={py} size={portrait ? 60 : 52} down={down} /> : null}
    </Sky>
  );
};

/* ------------------------------------------------------------ soundtrack */

const Sfx = ({ at, src, volume = 0.4 }: { at: number; src: string; volume?: number }) => (
  <Sequence from={Math.max(0, s(at))} durationInFrames={s(1.6)} layout="none">
    <Html5Audio src={asset(`sfx/${src}`)} volume={volume} />
  </Sequence>
);

const speaking = (f: number) => VO_AT.some((at, i) => f >= s(at) - 4 && f <= s(at + VO_SECONDS[i]) + 4);

const Soundtrack = () => {
  const music = (f: number) => {
    let sum = 0;
    for (let k = -4; k <= 4; k++) sum += speaking(f + k) ? 0.2 : 0.4;
    return sum / 9;
  };
  return (
    <>
      <Html5Audio src={asset("music-explainer.wav")} volume={music} />
      {VO_AT.map((at, i) => (
        <Sequence key={at} from={s(at)} layout="none">
          <Html5Audio src={asset(`vo-story2/${String(i).padStart(2, "0")}.wav`)} volume={1} />
        </Sequence>
      ))}
      {WORRY_AT.map((at) => (
        <Sfx key={`w${at}`} at={X.chaos + at} src="pop_01.wav" volume={0.18} />
      ))}
      {AGENT_AT.map((at) => (
        <Sfx key={`a${at}`} at={X.agents + at} src="chirp_1.wav" volume={0.1} />
      ))}
      {LINK_AT.map((at) => (
        <Sfx key={`l${at}`} at={X.connect + at} src="pop_01.wav" volume={0.16} />
      ))}
      {[X.found, X.describe, X.agents, X.connect, X.live, X.pay, X.wow, X.everyone, X.end].map((at) => (
        <Sfx key={`s${at}`} at={at - 0.1} src="whoosh_01.wav" volume={0.14} />
      ))}
      <Sfx at={X.live + 0.9} src="ding.wav" volume={0.3} />
      <Sfx at={X.pay + 1.6} src="click_02.wav" volume={0.3} />
      <Sfx at={X.wow + 0.05} src="kalimba-Ab5.wav" volume={0.25} />
      <Sfx at={X.end + 3.0} src="click_02.wav" volume={0.4} />
    </>
  );
};
