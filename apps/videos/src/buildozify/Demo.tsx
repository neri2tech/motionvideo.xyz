import type { CSSProperties, ReactNode } from "react";
import { createContext, useContext } from "react";
import { AbsoluteFill, Html5Audio, Img, interpolate, Sequence, useCurrentFrame } from "remotion";
import { asset, BLUE, FONT, INK, MARK, ORANGE } from "./brand";
import { CAST, Character, ORDER } from "./Character";
import { D as D0, DV, E as E0, EV, FPS, s, VO_DEMO } from "./demo";
import { EASE, useLayout } from "./kit";

/**
 * BuilDozify SaaS demo, 38 s at 60 fps, music only (BuildozifyDemo), or
 * 40.5 s with a voiceover in the logo's blue, orange and peach
 * (BuildozifyDemoVoice). A light, airy explainer:
 * an off-white canvas with an orange glow bleeding in from the edges, short
 * lines of type that write themselves on behind a soft orange trail, blur
 * dissolves between shots, and the product shown up close: the prompt, the
 * code you no longer write, the app it builds, and a live edit where you click
 * a card, ask for a change in words, and watch it restyle. Ends on Publish and
 * the mark.
 */
const BG = "#fbfaf8";
const SOFT = "#9a9aa3";
const GREEN = "#16a34a";
const SELECT = "#3b82f6";

type Cut = { D: Record<keyof typeof D0, number>; E: Record<keyof typeof E0, number>; voice: boolean };
type Pal = { brand: boolean; accent: string; accent2: string; ifc: string; trail: string; panel: (deg: number) => string; band: string; real: string; revenue: string; nav: string; navBg: string; keyword: string; publish: string };

const PLAIN: Pal = {
  brand: false,
  accent: ORANGE,
  accent2: ORANGE,
  ifc: "#8a3a10",
  trail: `linear-gradient(90deg, rgba(252,102,30,0) 0%, rgba(252,102,30,0.55) 70%, ${ORANGE} 92%, #e8420a 100%)`,
  panel: (deg) => `linear-gradient(${deg}deg, #ff8a4c 0%, ${ORANGE} 45%, #f04a10 100%)`,
  band: `linear-gradient(180deg, ${ORANGE} 0%, #f2541a 100%)`,
  real: `linear-gradient(135deg, #ff8a4c 0%, ${ORANGE} 50%, #f04a10 100%)`,
  revenue: `linear-gradient(135deg, #ff8a4c 0%, ${ORANGE} 50%, #ef4b12 100%)`,
  nav: ORANGE,
  navBg: "rgba(252,102,30,0.1)",
  keyword: "#a1a1aa",
  publish: `linear-gradient(180deg, #ff7a3a, ${ORANGE} 60%, #ea4f12)`,
};

/** The logo's own colours: the blue leaf, the orange brackets and leaf, the peach leaf. */
const LOGO: Pal = {
  brand: true,
  accent: BLUE,
  accent2: ORANGE,
  ifc: BLUE,
  trail: `linear-gradient(90deg, rgba(5,31,229,0) 0%, rgba(5,31,229,0.5) 45%, ${ORANGE} 85%, #e8420a 100%)`,
  panel: (deg) => `linear-gradient(${deg}deg, #3a52ff 0%, ${BLUE} 55%, #0213a0 100%)`,
  band: `linear-gradient(180deg, ${BLUE} 0%, #0416b8 100%)`,
  real: `linear-gradient(135deg, ${BLUE} 0%, #4b3fd0 45%, ${ORANGE} 100%)`,
  revenue: `linear-gradient(135deg, #3a52ff 0%, ${BLUE} 55%, #0414a8 100%)`,
  nav: BLUE,
  navBg: "rgba(5,31,229,0.08)",
  keyword: BLUE,
  publish: `linear-gradient(180deg, #3a52ff, ${BLUE} 60%, #0416b8)`,
};

const CutCtx = createContext<{ cut: Cut; pal: Pal }>({ cut: { D: D0, E: E0, voice: false }, pal: PLAIN });
const useCut = () => useContext(CutCtx);

const Film = ({ cut, pal }: { cut: Cut; pal: Pal }) => {
  const { D } = cut;
  const shots: [number, number, () => ReactNode][] = [
    [D.whatIf, D.prompt, () => <WhatIf />],
    [D.prompt, D.before, () => <Prompt />],
    [D.before, D.meet, () => <Before />],
    [D.meet, D.learn, () => <Meet />],
    [D.learn, D.code, () => <Learn />],
    [D.code, D.logo, () => <Code />],
    [D.logo, D.band, () => <Logo />],
    [D.band, D.real, () => <Band />],
    [D.real, D.change, () => <Real />],
    [D.change, D.edit, () => <Change />],
    [D.edit, D.fromIdea, () => <Edit />],
    [D.fromIdea, D.ready, () => <Line parts={[["From ", INK], ["idea ", INK], ["to ", INK], ["app", pal.accent2]]} />],
    [D.ready, D.publish, () => <Line parts={[["Ready ", INK], ["to ", INK], ["launch", pal.accent]]} />],
    [D.publish, D.end, () => <Publish />],
    [D.end, D.done, () => <End />],
  ];
  return (
    <CutCtx.Provider value={{ cut, pal }}>
      <AbsoluteFill style={{ background: BG, fontFamily: FONT, color: INK, overflow: "hidden" }}>
        {shots.map(([a, b, render]) => (
          <Sequence key={a} from={s(a)} durationInFrames={s(b) - s(a)}>
            <Shot len={b - a}>{render()}</Shot>
          </Sequence>
        ))}
        <Soundtrack />
      </AbsoluteFill>
    </CutCtx.Provider>
  );
};

/** Music only, orange. */
export const BuildozifyDemo = () => <Film cut={{ D: D0, E: E0, voice: false }} pal={PLAIN} />;
/** Voiced, in the logo's blue, orange and peach. */
export const BuildozifyDemoVoice = () => <Film cut={{ D: DV, E: EV, voice: true }} pal={LOGO} />;

/* ------------------------------------------------------------------ kit */

/** Seconds since the start of the current shot. */
const useT = () => useCurrentFrame() / FPS;
const pr = (t: number, a: number, d: number, ease = EASE) => interpolate(t, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

/** Every shot dissolves in and out through a blur. */
const Shot = ({ len, children }: { len: number; children: ReactNode }) => {
  const t = useT();
  const i = pr(t, 0, 0.28);
  const o = pr(t, len - 0.22, 0.22);
  const k = Math.min(i, 1 - o);
  return <AbsoluteFill style={{ opacity: k, filter: k < 1 ? `blur(${(1 - k) * 18}px)` : undefined }}>{children}</AbsoluteFill>;
};

/** The off-white canvas with the brand orange glowing in from one side. */
const Glow = ({ x = 1.05, y = 0.5, r = 0.55, a = 1, children }: { x?: number; y?: number; r?: number; a?: number; children?: ReactNode }) => {
  const { width, height } = useLayout();
  const { pal } = useCut();
  const R = Math.max(width, height) * r;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle ${R}px at ${x * 100}% ${y * 100}%, rgba(252,82,20,${a}) 0%, rgba(252,102,30,${a * 0.75}) 35%, rgba(252,140,80,${a * 0.25}) 70%, rgba(251,250,248,0) 100%)` }} />
      {pal.brand && a > 0 ? (
        <AbsoluteFill style={{ background: `radial-gradient(circle ${R * 0.85}px at ${(1 - x) * 100}% ${(1.1 - y) * 100}%, rgba(5,31,229,${a * 0.85}) 0%, rgba(5,31,229,${a * 0.4}) 40%, rgba(252,186,160,${a * 0.25}) 70%, rgba(251,250,248,0) 100%)` }} />
      ) : null}
      {children}
    </AbsoluteFill>
  );
};

type Part = [string, string];

/**
 * A line that writes itself on, character by character, behind a soft orange
 * trail that fades once the line is done.
 */
const Typed = ({ parts, at = 0.15, cps = 20, size, style, caret = true }: { parts: Part[]; at?: number; cps?: number; size: number; style?: CSSProperties; caret?: boolean }) => {
  const t = useT();
  const { pal } = useCut();
  const total = parts.reduce((n, [x]) => n + x.length, 0);
  const n = Math.max(0, Math.min(total, Math.floor((t - at) * cps)));
  const done = at + total / cps;
  const trail = caret ? (n < total ? 1 : 1 - pr(t, done + 0.15, 0.35)) : 0;
  let left = n;
  return (
    <div style={{ fontSize: size, fontWeight: 560, letterSpacing: "-0.035em", lineHeight: 1.15, whiteSpace: "pre-wrap", ...style }}>
      {parts.map(([x, c], i) => {
        const k = Math.max(0, Math.min(x.length, left));
        left -= k;
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed order
          <span key={i} style={{ color: c }}>
            {x.slice(0, k)}
          </span>
        );
      })}
      {trail > 0 && t >= at ? (
        <span style={{ display: "inline-block", width: "1.5em", height: "0.95em", marginLeft: "0.05em", verticalAlign: "-0.12em", opacity: trail, background: pal.trail, filter: "blur(1.2px)", borderRadius: 2 }} />
      ) : null}
    </div>
  );
};

/** A centred line on the plain canvas. */
const Line = ({ parts }: { parts: Part[] }) => {
  const { portrait } = useLayout();
  return (
    <Glow a={0} x={0.5}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 8%" }}>
        <Typed parts={parts} size={portrait ? 84 : 76} cps={16} />
      </AbsoluteFill>
    </Glow>
  );
};

/** A white pointer with an ink outline. `press` squashes it for a click. */
const Pointer = ({ x, y, size = 46, press = 0 }: { x: number; y: number; size?: number; press?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y, transform: `scale(${1 - press * 0.2})`, transformOrigin: "0 0", filter: "drop-shadow(0 4px 8px rgba(0,0,0,.25))", overflow: "visible" }}>
    <path d="M3 2 L3 19.5 L7.8 15.2 L11 22 L14 20.7 L10.9 14.1 L17.4 13.8 Z" fill="#fff" stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
  </svg>
);

/** A click: the pointer squashes for a beat. */
const press = (t: number, at: number) => (t >= at && t < at + 0.16 ? 1 : 0);

/** Eased path for the pointer through [time, x, y] keys. */
const path = (t: number, keys: [number, number, number][]) => {
  const ts = keys.map((k) => k[0]);
  const ease = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const, easing: EASE };
  let x = keys[0][1];
  let y = keys[0][2];
  for (let i = 1; i < keys.length; i++) {
    if (t >= ts[i - 1]) {
      x = interpolate(t, [ts[i - 1], ts[i]], [keys[i - 1][1], keys[i][1]], ease);
      y = interpolate(t, [ts[i - 1], ts[i]], [keys[i - 1][2], keys[i][2]], ease);
    }
  }
  return [x, y];
};

/* --------------------------------------------------------------- shots */

/** A big "What if" that slides through with motion blur. */
const WhatIf = () => {
  const t = useT();
  const { pal } = useCut();
  const { width, portrait } = useLayout();
  const x = interpolate(t, [0, 0.45, 1.25, 1.7], [-0.35, 0, 0.02, 0.55], { extrapolateRight: "clamp", easing: EASE });
  const v = Math.abs(interpolate(t, [0, 0.45, 1.25, 1.7], [1, 0, 0, 1], { extrapolateRight: "clamp" }));
  return (
    <Glow x={1.1} y={0.55} r={0.6}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontSize: portrait ? 220 : 360, fontWeight: 600, letterSpacing: "-0.06em", transform: `translateX(${x * width}px)`, filter: `blur(${v * 14}px)`, whiteSpace: "nowrap" }}>
          What <span style={{ color: pal.ifc }}>if</span>
        </div>
      </AbsoluteFill>
    </Glow>
  );
};

/** A laptop on the BuilDozify composer; an orange panel slides in and the prompt types. */
const Prompt = () => {
  const t = useT();
  const { pal } = useCut();
  const { width, height, portrait } = useLayout();
  const lw = portrait ? width * 1.05 : width * 0.62;
  const lh = (lw * 1800) / 2880;
  const panel = pr(t, 1.1, 0.5);
  const panelW = portrait ? width : width * 0.46;
  const panelH = portrait ? height * 0.42 : height;
  const send = t > 2.35;
  return (
    <AbsoluteFill style={{ background: "#efe9e3" }}>
      <div style={{ position: "absolute", left: portrait ? (width - lw) / 2 : width * 0.33, top: portrait ? height * 0.5 : height * 0.16, transform: `scale(${1.08 - pr(t, 0, 2.6) * 0.08})`, transformOrigin: "50% 50%" }}>
        <div style={{ width: lw, height: lh, borderRadius: 18, border: "12px solid #1d1d22", overflow: "hidden", boxShadow: "0 40px 80px rgba(60,40,20,0.25)" }}>
          <Img src={asset("type/00.png")} style={{ width: "100%", height: "100%" }} />
        </div>
        <div style={{ width: lw * 1.12, height: 22, marginLeft: -lw * 0.06, background: "linear-gradient(#c9c9cf, #9a9aa2)", borderRadius: "0 0 18px 18px" }} />
      </div>
      <div
        style={{
          position: "absolute",
          left: portrait ? 0 : -panelW + panel * panelW,
          top: portrait ? -panelH + panel * panelH : 0,
          width: panelW,
          height: panelH,
          background: pal.panel(portrait ? 160 : 120),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "18px 18px 18px 34px", width: portrait ? width * 0.84 : panelW * 0.8, background: "#fff", borderRadius: 999, boxShadow: "0 20px 50px rgba(120,40,0,0.3)", opacity: pr(t, 1.4, 0.25) }}>
          <div style={{ flex: 1, fontSize: portrait ? 34 : 28 }}>
            <Typed parts={[["Create a shop app for my bakery", INK]]} at={1.5} cps={36} size={portrait ? 34 : 28} caret={false} style={{ fontWeight: 500, letterSpacing: "-0.01em" }} />
          </div>
          <div style={{ width: portrait ? 56 : 48, height: portrait ? 56 : 48, borderRadius: 99, background: send ? ORANGE : "#e8e6e3", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 26, fontWeight: 700, transform: `scale(${t > 2.45 && t < 2.6 ? 0.88 : 1})` }}>↑</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Before = () => {
  const { portrait } = useLayout();
  return (
    <Glow a={0}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 8%" }}>
        <Typed parts={[["But before you build your product", INK]]} size={portrait ? 72 : 64} cps={26} />
      </AbsoluteFill>
    </Glow>
  );
};

/** Back-to-back calls with developers, the grid filling up. */
const Meet = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const cols = 3;
  const rows = portrait ? 4 : 3;
  const gap = 16;
  const tileW = portrait ? (width - gap * 4) / 3 : (width - gap * 4) / 3;
  const tileH = portrait ? (height - gap * 5) / 4 : (height - gap * 4) / 3;
  const zoom = interpolate(t, [0, 1.1], [2.1, 1], { extrapolateRight: "clamp", easing: EASE });
  const tints = ["#e9e4dc", "#dfe6ee", "#ece2d9", "#e3e8e1", "#efe5e8", "#e2e3ec"];
  const n = cols * rows;
  return (
    <AbsoluteFill style={{ background: "#f2efea" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 50%" }}>
        {Array.from({ length: n }, (_, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const who = ORDER[(i * 5 + 2) % ORDER.length];
          const on = pr(t, 0.08 * ((i * 7) % n) * 0.3, 0.25);
          const charH = tileH * 1.7;
          return (
            <div key={i} style={{ position: "absolute", left: gap + c * (tileW + gap), top: gap + r * (tileH + gap), width: tileW, height: tileH, borderRadius: 18, overflow: "hidden", background: tints[i % tints.length], opacity: on, transform: `scale(${0.92 + on * 0.08})` }}>
              <div style={{ position: "absolute", left: (tileW - (charH * 400) / 800) / 2, top: tileH * 0.12 }}>
                <Character look={CAST[who].look} height={charH} pose={{ mouth: (Math.sin(t * 14 + i) + 1) * 0.3 * (i % 3 === 0 ? 1 : 0), blink: Math.sin(t * 3 + i * 2) > 0.97 ? 1 : 0, tilt: Math.sin(t * 2 + i) * 3 }} />
              </div>
              <div style={{ position: "absolute", left: 14, bottom: 14, display: "flex", gap: 8 }}>
                {["#fff", "#fff", "#ef4444"].map((c2, k) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed
                  <div key={k} style={{ width: 26, height: 26, borderRadius: 99, background: c2, boxShadow: "0 2px 6px rgba(0,0,0,0.15)" }} />
                ))}
              </div>
              <div style={{ position: "absolute", right: 14, bottom: 16, fontSize: 18, fontWeight: 600, color: "rgba(20,20,30,0.55)" }}>{["Dev call", "Scoping", "Quote review", "Sprint 1", "Hiring", "Budget"][i % 6]}</div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** "Or learn to code", then "code" gets rewritten into an import path and the code takes over. */
const Learn = () => {
  const t = useT();
  const { portrait } = useLayout();
  const base = "Or learn to ";
  const typed = Math.max(0, Math.min(base.length + 4, Math.floor((t - 0.1) * 18)));
  let tail = "code".slice(0, Math.max(0, typed - base.length));
  let color = INK;
  if (t > 1.25) {
    const del = Math.floor((t - 1.25) * 16);
    if (del < 4) tail = "code".slice(0, 4 - del);
    else {
      tail = "@/cmp".slice(0, Math.min(5, Math.floor((t - 1.5) * 14)));
      color = ORANGE;
    }
  }
  const head = base.slice(0, Math.min(base.length, typed));
  const allOrange = t > 1.5;
  const zoom = interpolate(t, [2.2, 2.6], [1, 2.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing2 });
  return (
    <Glow a={0}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${zoom})`, filter: zoom > 1.05 ? `blur(${(zoom - 1) * 4}px)` : undefined }}>
        <div style={{ fontSize: portrait ? 84 : 76, fontWeight: 560, letterSpacing: "-0.035em", display: "flex", alignItems: "center" }}>
          <span style={{ color: allOrange ? ORANGE : INK, whiteSpace: "pre" }}>{head}</span>
          <span style={{ color }}>{tail}</span>
          <span style={{ display: "inline-block", width: "0.32em", height: "0.95em", marginLeft: 4, background: `linear-gradient(180deg, ${ORANGE}, #e8420a)`, opacity: Math.floor(t * 4) % 2 || t < 1.9 ? 1 : 0.2 }} />
        </div>
      </AbsoluteFill>
    </Glow>
  );
};
const Easing2 = (x: number) => x * x * x;

const CODE = `import { Header } from "@/components/layout/Header";
import { ProductCard } from "@/components/shop/ProductCard";
import { OrderList } from "@/components/shop/OrderList";
import { useCart } from "@/hooks/useCart";
import { formatNaira } from "@/lib/money";

export default function Shop() {
  const { items, total } = useCart();
  return (
    <main className="mx-auto max-w-6xl px-6">
      <Header title="Kemi's Bakery" />
      <section className="grid grid-cols-3 gap-6">
        {items.map((item) => (
          <ProductCard key={item.id} {...item} />
        ))}
      </section>
      <OrderList total={formatNaira(total)} />
    </main>
  );
}`;

const tokens = (line: string, keyword: string) => {
  const out: Part[] = [];
  const re = /("[^"]*"|\b(?:import|from|export|default|function|const|return)\b|<\/?[A-Za-z]+|\/?>)/g;
  let last = 0;
  for (let m = re.exec(line); m; m = re.exec(line)) {
    if (m.index > last) out.push([line.slice(last, m.index), "#55565f"]);
    const w = m[0];
    out.push([w, w.startsWith('"') ? ORANGE : w.startsWith("<") || w.endsWith(">") ? GREEN : keyword]);
    last = m.index + w.length;
  }
  if (last < line.length) out.push([line.slice(last), "#55565f"]);
  return out;
};

/** The code you would have written, typing itself fast while the camera pulls back. */
const Code = () => {
  const t = useT();
  const { pal } = useCut();
  const { width, height, portrait } = useLayout();
  const lines = CODE.split("\n");
  const n = Math.floor(t * 340);
  const zoom = interpolate(t, [0, 2.2], [2.4, portrait ? 0.95 : 1.05], { extrapolateRight: "clamp", easing: EASE });
  const fs = portrait ? 26 : 30;
  let left = n;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #ffffff, #f1efec)" }}>
      <div style={{ position: "absolute", left: portrait ? 40 : width * 0.08, top: portrait ? height * 0.24 : height * 0.12, transform: `scale(${zoom})`, transformOrigin: "0 0", fontFamily: "ui-monospace, Menlo, monospace", fontSize: fs, lineHeight: 1.55 }}>
        {lines.map((line, i) => {
          const k = Math.max(0, Math.min(line.length, left));
          left -= line.length + 1;
          if (k === 0 && left < -line.length) return null;
          let rest = k;
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed
            <div key={i} style={{ display: "flex", whiteSpace: "pre" }}>
              <span style={{ width: fs * 2, color: "#c4c4cc" }}>{i + 1}</span>
              {tokens(line, pal.keyword).map(([w, c], j) => {
                const m = Math.max(0, Math.min(w.length, rest));
                rest -= m;
                return (
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed
                  <span key={j} style={{ color: c }}>
                    {w.slice(0, m)}
                  </span>
                );
              })}
              {k < line.length && k > 0 ? <span style={{ display: "inline-block", width: fs * 0.55, background: ORANGE }} /> : null}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** The mark, huge and cropped, settles into the wordmark. */
const Logo = () => {
  const t = useT();
  const { pal } = useCut();
  const { width, portrait } = useLayout();
  const big = interpolate(t, [0, 0.7], [portrait ? 5 : 4.2, 1], { extrapolateRight: "clamp", easing: EASE });
  const markH = portrait ? 170 : 150;
  const k = markH / MARK.height;
  const word = pr(t, 0.55, 0.5);
  return (
    <AbsoluteFill style={{ background: BG, alignItems: "center", justifyContent: "center" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle ${width * 0.5}px at 50% 50%, ${pal.brand ? `rgba(5,31,229,${0.22 * (1 - word)})` : `rgba(252,102,30,${0.25 * (1 - word)})`} 0%, rgba(251,250,248,0) 100%)` }} />
      <div style={{ display: "flex", alignItems: "center", gap: 28 * word, transform: `scale(${big})` }}>
        <div style={{ position: "relative", width: MARK.width * k, height: markH }}>
          {MARK.pieces.map((p, i) => {
            const sp = pr(t, 0.1 + i * 0.06, 0.55);
            return <Img key={p.src} src={asset(p.src)} style={{ position: "absolute", left: p.x * k + p.from[0] * 40 * (1 - sp), top: p.y * k + p.from[1] * 40 * (1 - sp), width: p.w * k, height: p.h * k }} />;
          })}
        </div>
        <div style={{ width: word * (portrait ? 560 : 520), overflow: "hidden", whiteSpace: "nowrap", fontSize: portrait ? 120 : 110, fontWeight: 700, letterSpacing: "-0.055em", opacity: word, filter: `blur(${(1 - word) * 10}px)` }}>
          BuilDozify<span style={{ color: ORANGE }}>.</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** A light composer box: placeholder, then the typed prompt, toolbar and send. */
const Composer = ({ width, text, n, pressed }: { width: number; text: string; n: number; pressed: boolean }) => {
  const k = width / 900;
  const has = n > 0;
  return (
    <div style={{ width, borderRadius: 22 * k, background: "#fff", boxShadow: "0 30px 70px rgba(120,50,10,0.22), 0 0 0 1px rgba(0,0,0,0.05)", padding: `${24 * k}px ${26 * k}px ${18 * k}px` }}>
      <div style={{ height: 70 * k, fontSize: 24 * k, color: has ? INK : "#a9a9b0", letterSpacing: "-0.01em" }}>
        {has ? text.slice(0, n) : "Describe the app you want to build..."}
        {has && n < text.length ? <span style={{ display: "inline-block", width: 2 * k, height: 26 * k, background: INK, verticalAlign: -4 * k, marginLeft: 2 }} /> : null}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14 * k }}>
        {["+", "◫", "⌘"].map((g) => (
          <div key={g} style={{ width: 38 * k, height: 38 * k, borderRadius: 10 * k, border: "1.5px solid #e6e4e0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 * k, color: "#77767d" }}>
            {g === "+" ? "+" : ""}
          </div>
        ))}
        <div style={{ flex: 1 }} />
        <div style={{ fontSize: 17 * k, color: "#77767d" }}>Plan first</div>
        <div style={{ width: 44 * k, height: 24 * k, borderRadius: 99, background: "#e6e4e0", position: "relative" }}>
          <div style={{ position: "absolute", left: 3 * k, top: 3 * k, width: 18 * k, height: 18 * k, borderRadius: 99, background: "#fff" }} />
        </div>
        <div style={{ width: 42 * k, height: 42 * k, borderRadius: 12 * k, background: has ? ORANGE : "#ecebe8", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 * k, fontWeight: 800, transform: `scale(${pressed ? 0.86 : 1})` }}>↑</div>
      </div>
    </div>
  );
};

const ASK = "A bakery shop with online orders and mobile money";

const Band = () => {
  const t = useT();
  const { pal } = useCut();
  const { width, height, portrait } = useLayout();
  const band = pr(t, 0.1, 0.6);
  const n = Math.max(0, Math.min(ASK.length, Math.floor((t - 0.7) * 34)));
  const cw = portrait ? width * 0.88 : width * 0.5;
  const markH = portrait ? 80 : 66;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: height * (portrait ? 0.5 : 0.46) + (1 - band) * height * 0.5, bottom: 0, background: pal.band }} />
      <div style={{ position: "absolute", top: portrait ? height * 0.33 : height * 0.22, width, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
        <Img src={asset("brand/mark.png")} style={{ height: markH }} />
        <div style={{ fontSize: portrait ? 96 : 84, fontWeight: 700, letterSpacing: "-0.055em" }}>
          BuilDozify<span style={{ color: ORANGE }}>.</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: (width - cw) / 2, top: height * (portrait ? 0.44 : 0.38), transform: `translateY(${(1 - pr(t, 0.3, 0.5)) * 60}px)`, opacity: pr(t, 0.3, 0.4) }}>
        <Composer width={cw} text={ASK} n={n} pressed={t > 2.2 && t < 2.35} />
      </div>
    </AbsoluteFill>
  );
};

/* ----------------------------------------------------- the app it builds */

const DW = 1440;
const DH = 900;
/** The orders card that gets edited, in dashboard pixels. */
const CARD = { x: 930, y: 150, w: 470, h: 330 };

/** Kemi's Bakery admin, the app BuilDozify built, at 1440x900. `glass` 0..1 is the edit. */
const Dash = ({ glass = 0, selected = 0 }: { glass?: number; selected?: number }) => {
  const { pal } = useCut();
  const nav = ["Dashboard", "Orders", "Products", "Customers", "Payments", "Settings"];
  const rows: [string, string, string][] = [
    ["Bread & pastries", "42 orders", "+ NGN 63,000"],
    ["Celebration cakes", "9 orders", "+ NGN 81,000"],
    ["Drinks", "31 orders", "+ NGN 18,600"],
    ["Paid by mobile money", "58%", "+ NGN 107,000"],
  ];
  const card = (x: number, y: number, w: number, h: number, children: ReactNode, extra?: CSSProperties) => (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 20, background: "#fff", boxShadow: "0 1px 0 rgba(0,0,0,0.04), 0 10px 30px rgba(40,20,0,0.06)", border: "1px solid #eeebe6", padding: 26, boxSizing: "border-box", ...extra }}>{children}</div>
  );
  return (
    <div style={{ width: DW, height: DH, position: "relative", background: "#f7f5f2", fontFamily: FONT, color: INK, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle 700px at 85% 25%, rgba(252,102,30,${0.7 * glass}) 0%, rgba(255,170,110,${0.4 * glass}) 45%, rgba(247,245,242,0) 100%)` }} />
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 230, background: "#fff", borderRight: "1px solid #eeebe6", padding: "30px 20px", boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 19, fontWeight: 700, letterSpacing: "-0.02em" }}>
          <div style={{ width: 30, height: 30, borderRadius: 9, background: pal.brand ? `linear-gradient(135deg, ${BLUE}, ${ORANGE})` : `linear-gradient(135deg, #ff8a4c, ${ORANGE})` }} />
          Kemi's Bakery
        </div>
        <div style={{ marginTop: 36 }}>
          {nav.map((x, i) => (
            <div key={x} style={{ padding: "11px 14px", borderRadius: 10, fontSize: 16, fontWeight: i ? 500 : 650, color: i ? "#6b6b74" : pal.nav, background: i ? "transparent" : pal.navBg, marginBottom: 4 }}>
              {x}
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 20, bottom: 26, display: "flex", alignItems: "center", gap: 10, fontSize: 14, color: "#6b6b74" }}>
          <div style={{ width: 30, height: 30, borderRadius: 99, background: "#dcefe2", border: `2px solid ${GREEN}` }} />
          Kemi A. · Owner
        </div>
      </div>
      <div style={{ position: "absolute", left: 270, top: 42, fontSize: 32, fontWeight: 700, letterSpacing: "-0.035em" }}>Sales dashboard</div>
      <div style={{ position: "absolute", left: 270, top: 88, fontSize: 16, color: "#7a7a83" }}>Orders, revenue and payouts in one place.</div>
      <div style={{ position: "absolute", right: 40, top: 46, padding: "12px 20px", borderRadius: 12, background: ORANGE, color: "#fff", fontSize: 16, fontWeight: 700 }}>+ New order</div>
      {card(
        270,
        CARD.y,
        630,
        CARD.h,
        <>
          <div style={{ display: "inline-block", padding: "6px 12px", borderRadius: 99, background: "rgba(255,255,255,0.2)", fontSize: 13, fontWeight: 700, letterSpacing: "0.08em" }}>TODAY'S REVENUE</div>
          <div style={{ marginTop: 18, fontSize: 58, fontWeight: 750, letterSpacing: "-0.045em" }}>NGN 184,500</div>
          <div style={{ marginTop: 18, height: 10, borderRadius: 99, background: "rgba(255,255,255,0.3)" }}>
            <div style={{ width: "72%", height: 10, borderRadius: 99, background: "#fff" }} />
          </div>
          <div style={{ marginTop: 10, fontSize: 15, opacity: 0.9 }}>72% of today's goal</div>
          <div style={{ position: "absolute", left: 26, right: 26, bottom: 24, display: "flex", gap: 12 }}>
            <div style={{ flex: 1, padding: "13px 16px", borderRadius: 12, background: "#fff", color: "#9a9aa3", fontSize: 15 }}>Record a sale...</div>
            <div style={{ padding: "13px 18px", borderRadius: 12, background: INK, color: "#fff", fontSize: 15, fontWeight: 700 }}>Record</div>
          </div>
        </>,
        { background: pal.revenue, color: "#fff", border: "none", boxShadow: pal.brand ? "0 20px 40px rgba(5,31,229,0.3)" : "0 20px 40px rgba(252,102,30,0.3)" },
      )}
      {card(
        CARD.x,
        CARD.y,
        CARD.w,
        CARD.h,
        <>
          <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.02em" }}>Orders breakdown</div>
          <div style={{ fontSize: 14, color: "#7a7a83", marginTop: 4 }}>Today, by category</div>
          {rows.map(([a, b, c]) => (
            <div key={a} style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 18 }}>
              <div style={{ width: 30, height: 30, borderRadius: 9, background: glass ? `rgba(252,102,30,${0.12 + glass * 0.1})` : "#f4f2ef", border: "1px solid #ece9e4" }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 600 }}>{a}</div>
                <div style={{ fontSize: 13, color: "#8a8a93" }}>{b}</div>
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: GREEN }}>{c}</div>
            </div>
          ))}
        </>,
        {
          background: `linear-gradient(135deg, rgba(255,255,255,${1 - glass * 0.62}) 0%, rgba(255,240,230,${1 - glass * 0.8}) 100%)`,
          border: `1px solid rgba(255,255,255,${0.4 + glass * 0.6})`,
          boxShadow: `0 10px 30px rgba(40,20,0,0.06), 0 ${30 * glass}px ${70 * glass}px rgba(252,102,30,${0.4 * glass}), inset 0 1px 0 rgba(255,255,255,${glass})`,
          outline: selected ? `${2.5}px solid rgba(59,130,246,${selected})` : undefined,
          outlineOffset: 6,
        },
      )}
      {[
        ["Orders", "82", "+12 since yesterday"],
        ["Customers", "64", "18 new this week"],
        ["Avg. basket", "NGN 2,250", "Up 6%"],
      ].map(([a, b, c], i) => card(270 + i * 385, 510, 360, 150, <><div style={{ fontSize: 15, color: "#7a7a83" }}>{a}</div><div style={{ fontSize: 40, fontWeight: 750, letterSpacing: "-0.04em", marginTop: 10 }}>{b}</div><div style={{ fontSize: 13, color: GREEN, marginTop: 6 }}>{c}</div></>))}
      {card(
        270,
        690,
        1130,
        180,
        <>
          <div style={{ fontSize: 18, fontWeight: 700 }}>Recent orders</div>
          {[
            ["#1042", "Adaeze O.", "Agege bread x4", "M-Pesa", "Paid"],
            ["#1041", "Tunde B.", "Birthday cake", "Mobile money", "Paid"],
            ["#1040", "Wanjiru K.", "Meat pie x6", "Card", "Preparing"],
          ].map((r) => (
            <div key={r[0]} style={{ display: "flex", gap: 20, marginTop: 14, fontSize: 15, color: "#55555e" }}>
              <span style={{ width: 70, fontWeight: 700, color: INK }}>{r[0]}</span>
              <span style={{ width: 170 }}>{r[1]}</span>
              <span style={{ flex: 1 }}>{r[2]}</span>
              <span style={{ width: 150 }}>{r[3]}</span>
              <span style={{ width: 100, color: r[4] === "Paid" ? GREEN : ORANGE, fontWeight: 600 }}>{r[4]}</span>
            </div>
          ))}
        </>,
      )}
    </div>
  );
};

/** "And it turns into a real application": text left, the app sliding in on orange. */
const Real = () => {
  const t = useT();
  const { pal } = useCut();
  const { width, height, portrait } = useLayout();
  const slide = pr(t, 0.05, 0.8);
  const k = portrait ? (width * 1.15) / DW : (width * 0.68) / DW;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <div style={{ position: "absolute", left: portrait ? 0 : width * 0.3, top: portrait ? height * 0.36 : 0, right: 0, bottom: 0, background: pal.real, transform: portrait ? `translateY(${(1 - slide) * height * 0.6}px)` : `translateX(${(1 - slide) * width * 0.7}px)` }} />
      <div
        style={{
          position: "absolute",
          left: portrait ? width * 0.06 : width * 0.36,
          top: portrait ? height * 0.45 : (height - DH * k) / 2,
          width: DW,
          height: DH,
          transform: `translateX(${(1 - slide) * width * 0.8}px) scale(${k})`,
          transformOrigin: "0 0",
          borderRadius: 24,
          overflow: "hidden",
          boxShadow: "0 40px 90px rgba(90,30,0,0.35)",
          border: "10px solid #16161a",
          filter: slide < 1 ? `blur(${(1 - slide) * 12}px)` : undefined,
        }}
      >
        <Dash />
      </div>
      <div style={{ position: "absolute", left: portrait ? width * 0.08 : width * 0.04, top: portrait ? height * 0.12 : height * 0.4, width: portrait ? width * 0.84 : width * 0.26 }}>
        <Typed parts={[["And it turns\ninto a ", INK], ["real\napplication", pal.accent]]} at={0.4} cps={22} size={portrait ? 84 : 56} style={{ fontWeight: 650 }} />
      </div>
    </AbsoluteFill>
  );
};

const Change = () => {
  const { portrait } = useLayout();
  const { pal } = useCut();
  return (
    <Glow a={0}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Typed parts={[["Need a ", INK], ["change?", pal.brand ? ORANGE : "#f7a274"]]} size={portrait ? 92 : 80} cps={18} />
      </AbsoluteFill>
    </Glow>
  );
};

const EDIT_TEXT = "Glass card with an orange glow";

/** The live edit: zoom to a card, select it, ask for a change, watch it restyle. */
const Edit = () => {
  const t = useT();
  const { pal, cut } = useCut();
  const { E } = cut;
  const { width, height, portrait } = useLayout();
  const fit = portrait ? (width * 0.92) / DW : (width * 0.72) / DW;
  const close = portrait ? (width * 0.95) / (CARD.w + 140) : (height * 0.8) / (CARD.h + 160);
  const fx0 = DW / 2;
  const fy0 = DH / 2;
  const fx1 = CARD.x + CARD.w / 2 - (portrait ? 0 : 70);
  const fy1 = CARD.y + CARD.h / 2 - 40;
  const zin = pr(t, E.zoom - 0.9, 1.1);
  const zout = pr(t, E.out, 1.4);
  const z = zin * (1 - zout);
  const sc = fit + (close - fit) * z;
  const fx = fx0 + (fx1 - fx0) * z;
  const fy = fy0 + (fy1 - fy0) * z;
  const tilt = (1 - pr(t, 0, 1.2)) * 8;
  const selected = pr(t, E.click, 0.15) * (1 - pr(t, E.morph + 1.2, 0.3));
  const pill = pr(t, E.pill, 0.25) * (1 - pr(t, E.send + 0.15, 0.25));
  const n = Math.max(0, Math.min(EDIT_TEXT.length, Math.floor(((t - E.type) * EDIT_TEXT.length) / (E.send - E.type - 0.25))));
  const glass = pr(t, E.morph, 1.0);
  const shimmer = interpolate(t, [E.morph - 0.1, E.morph + 0.7], [-0.4, 1.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // Pointer keys in dashboard pixels.
  const tb = { x: CARD.x + 4, y: CARD.y - 62 };
  const sendX = CARD.x + 44 + 380;
  const sendY = CARD.y - 74 + 26;
  const [px, py] = path(t, [
    [E.zoom, CARD.x + CARD.w + 160, CARD.y + CARD.h + 140],
    [E.click - 0.05, CARD.x + CARD.w * 0.62, CARD.y + CARD.h * 0.45],
    [E.editIcon - 0.05, tb.x + 30, tb.y + 22],
    [E.type, tb.x + 120, tb.y + 120],
    [E.send - 0.05, sendX, sendY],
    [E.morph + 0.6, CARD.x + CARD.w + 40, CARD.y + CARD.h + 30],
    [E.out + 0.6, CARD.x + CARD.w + 300, CARD.y + CARD.h + 300],
  ]);
  const clicks = [E.click, E.editIcon, E.send];
  const p = clicks.some((c) => press(t, c - 0.04)) ? 1 : 0;
  return (
    <AbsoluteFill>
      <Glow x={0.95} y={0.15} r={0.95} a={0.95} />
      <AbsoluteFill style={{ background: `radial-gradient(circle ${width}px at 0% 110%, ${pal.brand ? "rgba(5,31,229,0.8)" : "rgba(252,102,30,0.75)"} 0%, rgba(251,250,248,0) 70%)` }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: DW, height: DH, transformOrigin: "0 0", transform: `translate(${width / 2 - fx * sc}px, ${height / 2 - fy * sc}px) scale(${sc}) perspective(3000px) rotateX(${tilt}deg)` }}>
        <div style={{ width: DW, height: DH, borderRadius: 26, overflow: "hidden", boxShadow: `0 ${50 / sc}px ${100 / sc}px rgba(120,40,0,0.3)`, opacity: 0.92 + z * 0.08 }}>
          <Dash glass={glass} selected={selected} />
          <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 20, overflow: "hidden", pointerEvents: "none" }}>
            <div style={{ position: "absolute", top: 0, bottom: 0, left: `${shimmer * 100}%`, width: "35%", transform: "translateX(-50%) skewX(-18deg)", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)" }} />
          </div>
        </div>
        {selected > 0 ? (
          <>
            <div style={{ position: "absolute", left: tb.x, top: tb.y, display: "flex", gap: 6, padding: 8, borderRadius: 12, background: "#fff", boxShadow: "0 10px 30px rgba(0,0,0,0.15)", opacity: selected * (1 - pill) }}>
              <div style={{ padding: "6px 12px", borderRadius: 8, background: "#f1f5ff", color: SELECT, fontSize: 14, fontWeight: 700 }}>✎ Edit</div>
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} style={{ width: 30, height: 30, borderRadius: 8, border: "1.5px solid #e6e4e0" }} />
              ))}
            </div>
            {[
              [0, 0],
              [1, 0],
              [0, 1],
              [1, 1],
            ].map(([a, b]) => (
              <div key={`${a}${b}`} style={{ position: "absolute", left: CARD.x - 6 + a * (CARD.w + 12) - 6, top: CARD.y - 6 + b * (CARD.h + 12) - 6, width: 12, height: 12, borderRadius: 3, background: "#fff", border: `2.5px solid ${SELECT}`, opacity: selected }} />
            ))}
          </>
        ) : null}
        {pill > 0 ? (
          <div style={{ position: "absolute", left: CARD.x - 10, top: CARD.y - 74, width: 470, display: "flex", alignItems: "center", gap: 10, padding: "9px 9px 9px 12px", borderRadius: 14, background: "#fff", boxShadow: "0 18px 40px rgba(0,0,0,0.18)", opacity: pill, transform: `translateY(${(1 - pill) * 12}px) scale(${0.96 + pill * 0.04})`, transformOrigin: "0 100%" }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, border: "1.5px solid #e6e4e0", display: "flex", alignItems: "center", justifyContent: "center", color: "#6b6b74", fontSize: 18 }}>‹</div>
            <div style={{ flex: 1, fontSize: 18, color: n ? INK : "#a9a9b0", letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>
              {n ? EDIT_TEXT.slice(0, n) : "Describe the change..."}
              {n < EDIT_TEXT.length ? <span style={{ display: "inline-block", width: 2, height: 20, background: INK, verticalAlign: -3, marginLeft: 2 }} /> : null}
            </div>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: ORANGE, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, transform: `scale(${press(t, E.send - 0.04) ? 0.85 : 1})` }}>↑</div>
          </div>
        ) : null}
        {t > E.zoom - 0.2 && t < E.out + 0.5 ? <Pointer x={px} y={py} size={34} press={p} /> : null}
      </div>
    </AbsoluteFill>
  );
};

/** The Publish button, pressed. */
const Publish = () => {
  const t = useT();
  const { pal } = useCut();
  const { width, height, portrait } = useLayout();
  const pop = interpolate(t, [0.05, 0.3, 0.45], [0.6, 1.06, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const click = 0.95;
  const down = t >= click && t < click + 0.15;
  const [px, py] = path(t, [
    [0.2, width * 0.62, height * 0.75],
    [click - 0.05, width / 2 + 30, height / 2 + 6],
  ]);
  const ring = pr(t, click, 0.5);
  const fs = portrait ? 50 : 42;
  return (
    <AbsoluteFill style={{ background: BG, alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", width: 300, height: 300, borderRadius: 999, border: `3px solid ${ORANGE}`, opacity: t > click ? 1 - ring : 0, transform: `scale(${0.4 + ring * 1.2})` }} />
      <div style={{ padding: portrait ? "24px 60px" : "20px 52px", borderRadius: 16, background: pal.publish, color: "#fff", fontSize: fs, fontWeight: 700, letterSpacing: "-0.02em", boxShadow: down ? "0 4px 10px rgba(0,0,0,0.2)" : `0 18px 40px ${pal.brand ? "rgba(5,31,229,0.4)" : "rgba(252,102,30,0.45)"}, inset 0 1px 0 rgba(255,255,255,0.4)`, transform: `scale(${pop * (down ? 0.94 : 1)})`, opacity: pr(t, 0.02, 0.15) }}>
        {t > click + 0.15 ? "Published ✓" : "Publish"}
      </div>
      <Pointer x={px} y={py} size={portrait ? 60 : 52} press={down ? 1 : 0} />
    </AbsoluteFill>
  );
};

/** The mark assembles, the name and the address. */
const End = () => {
  const t = useT();
  const { pal } = useCut();
  const { portrait } = useLayout();
  const markH = portrait ? 220 : 180;
  const k = markH / MARK.height;
  const word = pr(t, 0.8, 0.6);
  return (
    <Glow x={0.5} y={1.25} r={0.7} a={0.9 * pr(t, 0.6, 1.2)}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <div style={{ position: "relative", width: MARK.width * k, height: markH, transform: `translateY(${(1 - word) * 60}px)` }}>
          {MARK.pieces.map((p, i) => {
            const sp = pr(t, 0.05 + i * 0.08, 0.6);
            return <Img key={p.src} src={asset(p.src)} style={{ position: "absolute", left: p.x * k + p.from[0] * 120 * (1 - sp), top: p.y * k + p.from[1] * 120 * (1 - sp), width: p.w * k, height: p.h * k, opacity: sp, transform: `scale(${0.6 + sp * 0.4})` }} />;
          })}
        </div>
        <div style={{ marginTop: 30, fontSize: portrait ? 120 : 104, fontWeight: 700, letterSpacing: "-0.055em", opacity: word, filter: `blur(${(1 - word) * 10}px)` }}>
          BuilDozify<span style={{ color: ORANGE }}>.</span>
        </div>
        <div style={{ marginTop: 10, fontSize: portrait ? 42 : 34, color: SOFT, letterSpacing: "-0.01em", opacity: pr(t, 1.3, 0.5) }}>
          From idea to app. <span style={{ color: pal.brand ? BLUE : INK, fontWeight: 600 }}>buildozify.com</span>
        </div>
      </AbsoluteFill>
    </Glow>
  );
};

/* ------------------------------------------------------------ soundtrack */

const Sfx = ({ at, src, volume = 0.4 }: { at: number; src: string; volume?: number }) => (
  <Sequence from={Math.max(0, s(at))} durationInFrames={s(1.6)} layout="none">
    <Html5Audio src={asset(`sfx/${src}`)} volume={volume} />
  </Sequence>
);

/** Soft key taps every `step` seconds while something is typing. */
const keys = (from: number, to: number, step = 0.09) => Array.from({ length: Math.floor((to - from) / step) }, (_, i) => from + i * step);

const Soundtrack = () => {
  const { D, E, voice } = useCut().cut;
  const speaking = (f: number) => VO_DEMO.some((v, i) => f >= s(v.at) - 6 && f <= s(v.at) + s([3.08, 4.66, 1.95, 4.02, 2.91, 1.25, 4.46, 3.3, 4.71][i]) + 6);
  const music = (f: number) => (voice ? (speaking(f) ? 0.2 : 0.42) : 0.5);
  const taps = [...keys(D.prompt + 1.5, D.prompt + 2.35), ...keys(D.band + 0.7, D.band + 2.1), ...keys(D.edit + E.type, D.edit + E.send - 0.3, 0.1)];
  const cuts = [D.prompt, D.meet, D.code, D.logo, D.real, D.edit, D.end];
  return (
    <>
      <Html5Audio src={asset(voice ? "music-demo-voice.wav" : "music-demo.wav")} volume={music} />
      {voice
        ? VO_DEMO.map((v) => (
            <Sequence key={v.file} from={s(v.at)} layout="none">
              <Html5Audio src={asset(`vo-demo/${v.file}`)} volume={1} />
            </Sequence>
          ))
        : null}
      {taps.map((at, i) => (
        <Sfx key={`k${at}`} at={at} src={`keypress_0${(i % 3) + 1}.wav`} volume={0.12} />
      ))}
      {cuts.map((at) => (
        <Sfx key={`w${at}`} at={at - 0.15} src="whoosh_01.wav" volume={0.18} />
      ))}
      {[D.prompt + 2.45, D.band + 2.2, D.edit + E.click, D.edit + E.editIcon, D.edit + E.send, D.publish + 0.95].map((at) => (
        <Sfx key={`c${at}`} at={at} src="click_02.wav" volume={0.4} />
      ))}
      <Sfx at={D.edit + E.morph} src="chirp_2.wav" volume={0.12} />
      <Sfx at={D.publish + 1.0} src="ding.wav" volume={0.3} />
      <Sfx at={D.logo + 0.1} src="pop_01.wav" volume={0.25} />
      <Sfx at={D.end + 0.4} src="kalimba-Ab5.wav" volume={0.3} />
    </>
  );
};

