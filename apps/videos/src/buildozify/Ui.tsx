import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Html5Audio, Img, interpolate, random, Sequence, useCurrentFrame } from "remotion";
import { asset, BLUE, FONT, INK, MARK, ORANGE, PEACH, TYPE_STILLS } from "./brand";
import { EASE, useLayout } from "./kit";
import { FEAT_AT, FPS, s, SHOW_AT, STEP_AT, U, VO_UI, VO_UI_SECONDS } from "./ui";

/**
 * BuilDozify UI animation, 38 s at 60 fps, with voiceover. Fast cuts between
 * a blurred colour field, a glossy blue ribbon and a cool light canvas; bold
 * type filled with the logo's gradient (blue, violet, orange); the real
 * product in 3D: the live composer, a giant Generate button, the code and
 * build steps, the real settings screens for security, SEO, backlinks,
 * domains and email, apps made with BuilDozify, Publish and the payment
 * sheets; then a dark stage with light rays and the address.
 */
const CANVAS = "#eef2f8";
const VIOLET = "#7b3fe4";
const GRAD = `linear-gradient(90deg, ${BLUE} 0%, ${VIOLET} 52%, ${ORANGE} 100%)`;
const GREEN = "#16a34a";

const shots: [number, number, () => ReactNode][] = [
  [U.ideas, U.apps, () => <Ideas />],
  [U.apps, U.intel, () => <IntoApps />],
  [U.intel, U.prompt, () => <Intel />],
  [U.prompt, U.type, () => <Prompt />],
  [U.type, U.generate, () => <BigType />],
  [U.generate, U.wall, () => <Generate />],
  [U.wall, U.code, () => <Wall />],
  [U.code, U.steps, () => <Code />],
  [U.steps, U.features, () => <Steps />],
  [U.features, U.showcase, () => <Features />],
  [U.showcase, U.publish, () => <Showcase />],
  [U.publish, U.pay, () => <Publish />],
  [U.pay, U.end, () => <Pay />],
  [U.end, U.done, () => <End />],
];

export const BuildozifyUi = () => (
  <AbsoluteFill style={{ background: CANVAS, fontFamily: FONT, color: INK, overflow: "hidden" }}>
    {shots.map(([a, b, render]) => (
      <Sequence key={a} from={s(a)} durationInFrames={s(b) - s(a)}>
        <Cut len={b - a}>{render()}</Cut>
      </Sequence>
    ))}
    <Soundtrack />
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ kit */

const useT = () => useCurrentFrame() / FPS;
const pr = (t: number, a: number, d: number, ease = EASE) => interpolate(t, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

/** Hard-ish cuts: a quick zoom-and-blur in, a short blur out. */
const Cut = ({ len, children }: { len: number; children: ReactNode }) => {
  const t = useT();
  const i = pr(t, 0, 0.22);
  const o = pr(t, len - 0.12, 0.12);
  const k = Math.min(i, 1 - o);
  return <AbsoluteFill style={{ opacity: Math.min(1, k * 1.4), transform: `scale(${1.04 - i * 0.04})`, filter: k < 1 ? `blur(${(1 - k) * 14}px)` : undefined }}>{children}</AbsoluteFill>;
};

const gradText = (bg = GRAD): CSSProperties => ({ backgroundImage: bg, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" });

/** Words that rise out of a blur, one after another, with a soft wave. */
const Words = ({ text, at = 0.05, size, color, grad = false, stagger = 0.08, style }: { text: string; at?: number; size: number; color?: string; grad?: boolean; stagger?: number; style?: CSSProperties }) => {
  const t = useT();
  const words = text.split(" ");
  return (
    <div style={{ fontSize: size, fontWeight: 760, letterSpacing: "-0.045em", lineHeight: 1.04, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: "0.24em", color, ...style }}>
      {words.map((w, i) => {
        const p = pr(t, at + i * stagger, 0.5);
        return (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed
            key={i}
            style={{ display: "inline-block", opacity: p, filter: `blur(${(1 - p) * 12}px)`, transform: `translateY(${(1 - p) * 0.35 * size}px) rotate(${(1 - p) * (i % 2 ? 4 : -4)}deg)`, paddingBottom: "0.08em", ...(grad ? gradText() : {}) }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** A sparkle: four-point star. */
const Spark = ({ size, color = BLUE, style }: { size: number; color?: string; style?: CSSProperties }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={style} aria-hidden="true">
    <path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0 Z" fill={color} />
  </svg>
);

/** A black pointer with a white edge. */
const Pointer = ({ x, y, size = 50, down = false }: { x: number; y: number; size?: number; down?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y, transform: `scale(${down ? 0.82 : 1})`, transformOrigin: "0 0", filter: "drop-shadow(0 6px 10px rgba(0,0,0,.3))", overflow: "visible" }}>
    <path d="M3 2 L3 19.5 L7.8 15.2 L11 22 L14 20.7 L10.9 14.1 L17.4 13.8 Z" fill={INK} stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" />
  </svg>
);

const path = (t: number, keys: [number, number, number][]) => {
  const ease = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const, easing: EASE };
  let x = keys[0][1];
  let y = keys[0][2];
  for (let i = 1; i < keys.length; i++) {
    if (t >= keys[i - 1][0]) {
      x = interpolate(t, [keys[i - 1][0], keys[i][0]], [keys[i - 1][1], keys[i][1]], ease);
      y = interpolate(t, [keys[i - 1][0], keys[i][0]], [keys[i - 1][2], keys[i][2]], ease);
    }
  }
  return [x, y];
};

/** A screenshot as a glossy card, floating in 3D. */
const Shot3D = ({ src, w, h, rx = 0, ry = 0, rz = 0, radius = 22, fit = "cover", pos = "top", style, children }: { src?: string; w: number; h: number; rx?: number; ry?: number; rz?: number; radius?: number; fit?: "cover" | "contain"; pos?: string; style?: CSSProperties; children?: ReactNode }) => {
  const t = useT();
  return (
    <div style={{ position: "absolute", width: w, height: h, perspective: 2200, ...style }}>
      <div style={{ width: w, height: h, borderRadius: radius, overflow: "hidden", position: "relative", background: "#fff", transform: `rotateX(${rx + Math.sin(t * 1.3) * 1.5}deg) rotateY(${ry + Math.sin(t * 1.1) * 2}deg) rotateZ(${rz}deg)`, boxShadow: "0 50px 100px rgba(20,20,60,0.35), 0 0 0 1px rgba(255,255,255,0.5)" }}>
        {src ? <Img src={asset(src)} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: pos, display: "block" }} /> : null}
        {children}
        <AbsoluteFill style={{ background: `linear-gradient(${120 + Math.sin(t) * 10}deg, rgba(255,255,255,0.22) 0%, transparent 30%)`, pointerEvents: "none" }} />
      </div>
    </div>
  );
};

/** Saturated brand field: blurred blue, violet and orange blobs drifting. */
const Field = ({ soft = false, children }: { soft?: boolean; children?: ReactNode }) => {
  const t = useT();
  const { width, height } = useLayout();
  const blob = (c: string, x: number, y: number, r: number, k: number) => (
    <div style={{ position: "absolute", left: width * x + Math.sin(t * 0.7 + k) * width * 0.08 - r, top: height * y + Math.cos(t * 0.6 + k) * height * 0.08 - r, width: r * 2, height: r * 2, borderRadius: 9999, background: c, filter: `blur(${r * 0.45}px)` }} />
  );
  const R = Math.max(width, height);
  return (
    <AbsoluteFill style={{ background: soft ? "#c9b8f0" : "#2a1a8a", overflow: "hidden" }}>
      {blob(BLUE, 0.15, 0.25, R * 0.38, 0)}
      {blob(VIOLET, 0.55, 0.6, R * 0.34, 2)}
      {blob(ORANGE, 0.95, 0.85, R * 0.34, 4)}
      {blob(soft ? PEACH : "#d2389a", 0.85, 0.1, R * 0.22, 6)}
      {children}
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------- shots */

/** "Turn your ideas" on the blurred colour field, letters waving into place. */
const Ideas = () => {
  const t = useT();
  const { portrait } = useLayout();
  const text = "Turn your ideas";
  return (
    <Field>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ display: "flex", fontSize: portrait ? 130 : 150, fontWeight: 700, letterSpacing: "-0.04em", color: "#fff" }}>
          {text.split("").map((c, i) => {
            const p = pr(t, 0.05 + i * 0.025, 0.7);
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed
              <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: p, transform: `translateY(${Math.sin(i * 0.7 + t * 6) * 40 * (1 - p)}px) rotate(${(1 - p) * Math.sin(i) * 15}deg)`, filter: `blur(${(1 - p) * 8}px)` }}>
                {c}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>
    </Field>
  );
};

/** "into real apps" over a deep blue with a glossy curved ribbon. */
const IntoApps = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const sw = interpolate(t, [0, 1.4], [0, 1]);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #0a1a9e 0%, ${BLUE} 60%, #1e3cff 100%)` }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }} aria-hidden="true">
        <defs>
          <linearGradient id="rib" x1="0" x2="1">
            <stop offset="0" stopColor="#0b1fd6" />
            <stop offset={0.4 + sw * 0.2} stopColor="#5a7bff" />
            <stop offset="1" stopColor="#0a17a8" />
          </linearGradient>
          <linearGradient id="rib2" x1="0" x2="1">
            <stop offset="0" stopColor="rgba(255,255,255,0)" />
            <stop offset={0.3 + sw * 0.4} stopColor="rgba(255,255,255,0.75)" />
            <stop offset="1" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>
        <path d={`M ${-width * 0.1} ${height * 0.78} C ${width * 0.3} ${height * 0.62}, ${width * 0.7} ${height * 0.98}, ${width * 1.1} ${height * 0.7} L ${width * 1.1} ${height * 1.1} L ${-width * 0.1} ${height * 1.1} Z`} fill="url(#rib)" />
        <path d={`M ${-width * 0.1} ${height * 0.78} C ${width * 0.3} ${height * 0.62}, ${width * 0.7} ${height * 0.98}, ${width * 1.1} ${height * 0.7}`} stroke="url(#rib2)" strokeWidth={6} fill="none" />
        <path d={`M ${-width * 0.1} ${height * 0.12} C ${width * 0.4} ${height * 0.02}, ${width * 0.6} ${height * 0.2}, ${width * 1.1} ${height * 0.06} L ${width * 1.1} ${-10} L ${-width * 0.1} ${-10} Z`} fill="#0812a0" opacity={0.6} />
      </svg>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Words text="into real apps" size={portrait ? 140 : 160} color="#fff" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** "with intelligence" in the gradient on white, a sparkle popping in. */
const Intel = () => {
  const t = useT();
  const { portrait } = useLayout();
  const sp = pr(t, 0.6, 0.4);
  return (
    <AbsoluteFill style={{ background: "#fff", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative" }}>
        <Words text="with intelligence" size={portrait ? 108 : 170} grad stagger={0.12} />
        <Spark size={portrait ? 60 : 70} color={ORANGE} style={{ position: "absolute", right: portrait ? -30 : -50, top: -20, transform: `scale(${sp}) rotate(${t * 60}deg)` }} />
        <Spark size={portrait ? 30 : 34} color={BLUE} style={{ position: "absolute", right: portrait ? -60 : -90, top: 40, transform: `scale(${pr(t, 0.75, 0.4)})` }} />
      </div>
    </AbsoluteFill>
  );
};

/** The live BuilDozify composer, in a browser card; the pointer clicks into it. */
const Prompt = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const w = portrait ? width * 1.5 : width * 0.82;
  const h = (w * 900) / 1440;
  const n = Math.max(0, Math.min(TYPE_STILLS - 1, Math.floor((t - 0.7) * 20)));
  const x0 = (width - w) / 2;
  const y0 = (height - h) / 2 + (portrait ? 0 : 20);
  const zoom = 1 + pr(t, 0, 1.4) * 0.12;
  const [px, py] = path(t, [
    [0.1, width * 0.8, height * 0.9],
    [0.6, x0 + w * 0.42, y0 + h * 0.42],
  ]);
  return (
    <AbsoluteFill style={{ background: CANVAS }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: `${(x0 + w * 0.45) / width * 100}% ${(y0 + h * 0.42) / height * 100}%` }}>
        <Shot3D src={`type/${String(n).padStart(2, "0")}.png`} w={w} h={h} rx={6} style={{ left: x0, top: y0 }} radius={20} />
      </div>
      <Pointer x={px} y={py} down={t > 0.6 && t < 0.72} />
    </AbsoluteFill>
  );
};

const ASK = "Build a booking app for my salon";

/** The prompt, giant, typing across the frame behind a gradient caret. */
const BigType = () => {
  const t = useT();
  const { width, portrait } = useLayout();
  const size = portrait ? 200 : 230;
  const cw = size * 0.52;
  const n = Math.max(0, Math.min(ASK.length, Math.floor((t - 0.1) * 24)));
  const pan = Math.min(0, width * (portrait ? 0.62 : 0.72) - n * cw);
  return (
    <AbsoluteFill style={{ background: "#fff", justifyContent: "center" }}>
      <div style={{ position: "absolute", left: portrait ? 60 : 110, transform: `translateX(${pan}px)`, display: "flex", alignItems: "center", fontSize: size, fontWeight: 600, letterSpacing: "-0.045em", whiteSpace: "pre" }}>
        {ASK.slice(0, n)}
        <span style={{ display: "inline-block", width: size * 0.07, height: size * 0.95, marginLeft: size * 0.05, borderRadius: 6, background: `linear-gradient(180deg, ${BLUE}, ${VIOLET}, ${ORANGE})` }} />
      </div>
    </AbsoluteFill>
  );
};

/** The composer, typed, then the camera dives into a giant gradient Generate button. */
const Generate = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const big = pr(t, 0.35, 0.45);
  const click = 0.85;
  const down = t > click && t < click + 0.14;
  const bw = interpolate(big, [0, 1], [portrait ? 300 : 260, portrait ? width * 0.86 : width * 0.44]);
  const bh = bw * 0.22;
  const [px, py] = path(t, [
    [0.2, width * 0.75, height * 0.85],
    [click - 0.05, width / 2 + bw * 0.08, height / 2 + bh * 0.18],
  ]);
  const ring = pr(t, click, 0.6);
  return (
    <AbsoluteFill style={{ background: CANVAS }}>
      <div style={{ position: "absolute", left: (width - (portrait ? width * 0.9 : width * 0.5)) / 2, top: height / 2 - (portrait ? 320 : 260), width: portrait ? width * 0.9 : width * 0.5, padding: 30, borderRadius: 24, background: "#fff", boxShadow: "0 30px 60px rgba(20,30,80,0.12)", opacity: 1 - big, transform: `scale(${1 + big * 0.4})`, fontSize: portrait ? 34 : 28, color: INK }}>
        {ASK} with payments and SMS reminders
        <div style={{ marginTop: 26, display: "inline-flex", padding: "8px 16px", borderRadius: 10, background: "#f1f3f8", fontSize: portrait ? 22 : 18, color: "#6b6f85" }}>Attach files</div>
      </div>
      <div style={{ position: "absolute", left: width / 2 - bw / 2, top: height / 2 - bh / 2 + (1 - big) * (portrait ? 190 : 160), width: bw, height: bh, borderRadius: 999, background: GRAD, display: "flex", alignItems: "center", justifyContent: "center", gap: bh * 0.22, color: "#fff", fontSize: bh * 0.4, fontWeight: 650, letterSpacing: "-0.02em", boxShadow: `0 ${bh * 0.25}px ${bh * 0.6}px rgba(91,50,220,0.35)`, transform: `scale(${down ? 0.95 : 1})` }}>
        <Spark size={bh * 0.42} color="#fff" style={{ transform: `rotate(${t * 90}deg)` }} />
        Generate
      </div>
      {t > click ? <div style={{ position: "absolute", left: width / 2 - bw / 2, top: height / 2 - bh / 2, width: bw, height: bh, borderRadius: 999, border: `4px solid ${VIOLET}`, opacity: 1 - ring, transform: `scale(${1 + ring * 0.25})` }} /> : null}
      <Pointer x={px} y={py} size={portrait ? 110 : 120} down={down} />
    </AbsoluteFill>
  );
};

/** A wall of "Intelligence" sliding in rows, "Meet BuilDozify AI" in the gradient. */
const Wall = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const rows = portrait ? 11 : 7;
  const size = portrait ? 110 : 120;
  const p = pr(t, 0.15, 0.6);
  return (
    <AbsoluteFill style={{ background: "#fff", overflow: "hidden" }}>
      {Array.from({ length: rows }, (_, r) => {
        const dir = r % 2 ? 1 : -1;
        const x = (t * 140 * dir) % (size * 6.2) - size * 6.2;
        return (
          <div key={r} style={{ position: "absolute", top: (height - rows * size * 1.05) / 2 + r * size * 1.05, left: x, whiteSpace: "nowrap", fontSize: size, fontWeight: 400, letterSpacing: "-0.03em", color: "#e3e5ec", fontStyle: r % 3 === 1 ? "italic" : "normal" }}>
            {"Intelligence ".repeat(12)}
          </div>
        );
      })}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.92) 22%, rgba(255,255,255,0) 60%)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <div style={{ fontSize: portrait ? 130 : 150, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1.02, transform: `scale(${1.25 - p * 0.25})`, opacity: p, filter: `blur(${(1 - p) * 12}px)`, width: portrait ? width * 0.9 : undefined }}>
          <span style={{ color: INK }}>Meet </span>
          <span style={gradText()}>BuilDozify AI</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const CODE = `export async function createOrder(req, res) {
  const { items, customer, payment } = req.body;
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const order = await db.orders.insert({ items, customer, total });
  if (payment === "mobile_money") {
    await momo.requestToPay({ amount: total, phone: customer.phone });
  }
  await sms.send(customer.phone, \`Order #\${order.id} confirmed\`);
  return res.status(201).json({ success: true, order });
}

app.get("/api/orders", async (req, res) => {
  const orders = await db.orders.find().sort({ createdAt: -1 });
  res.json(orders);
});

app.get("/api/revenue/today", async (req, res) => {
  const total = await db.orders.sum("total", { day: today() });
  res.json({ total, currency: "NGN" });
});`;

/** The code writing itself, scrolling, over a soft pink-violet glow. */
const Code = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const lines = CODE.split("\n");
  const n = Math.floor(t * 420);
  const fs = portrait ? 20 : 30;
  const lh = fs * 1.6;
  let left = n;
  let shown = 0;
  const rows = lines.map((line, i) => {
    const k = Math.max(0, Math.min(line.length, left));
    left -= line.length + 1;
    if (k > 0 || i === 0) shown = i;
    return { line: line.slice(0, k), i };
  });
  const scroll = Math.max(0, shown * lh - height * 0.5);
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle ${width * 0.6}px at 80% 110%, rgba(214,90,200,0.35) 0%, rgba(123,63,228,0.15) 40%, rgba(255,255,255,0) 70%)` }} />
      <div style={{ position: "absolute", left: portrait ? 40 : width * 0.12, top: height * 0.18 - scroll, fontFamily: "ui-monospace, Menlo, monospace", fontSize: fs, lineHeight: `${lh}px`, whiteSpace: "pre", transform: `perspective(1600px) rotateX(${portrait ? 0 : 8}deg)` }}>
        {rows.map(({ line, i }) => {
          const fade = Math.max(0, Math.min(1, ((height * 0.18 - scroll + i * lh) / height) * 3));
          return (
            <div key={i} style={{ opacity: fade, color: i % 4 === 0 ? VIOLET : i % 4 === 1 ? "#4b3fb0" : i % 4 === 2 ? BLUE : "#8a6ad8" }}>
              {line || " "}
              {line.length > 0 && line.length < lines[i].length ? <span style={{ display: "inline-block", width: fs * 0.5, height: fs, background: ORANGE, verticalAlign: "middle" }} /> : null}
            </div>
          );
        })}
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #fff 0%, rgba(255,255,255,0) 22%, rgba(255,255,255,0) 80%, #fff 100%)" }} />
    </AbsoluteFill>
  );
};

/** Build steps tick off one by one, then collapse into "Your app is ready!". */
const Steps = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const steps = ["Writing the code", "Designing every screen", "Setting up the backend"];
  const ready = pr(t, STEP_AT[3], 0.35);
  const fs = portrait ? 40 : 34;
  const cw = portrait ? width * 0.8 : width * 0.36;
  const tick = (on: number, spin: boolean) => (
    <div style={{ width: fs * 1.05, height: fs * 1.05, borderRadius: 99, flexShrink: 0, background: on ? GREEN : "transparent", border: on ? "none" : `3px solid #d5d8e2`, borderTopColor: spin && !on ? VIOLET : undefined, transform: spin && !on ? `rotate(${t * 540}deg)` : `scale(${0.7 + on * 0.3})`, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: fs * 0.6, fontWeight: 900 }}>
      {on ? "✓" : ""}
    </div>
  );
  return (
    <AbsoluteFill style={{ background: CANVAS, alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", top: height * (portrait ? 0.2 : 0.14), width, textAlign: "center", opacity: 1 - ready }}>
        <Words text="Building your app" size={portrait ? 90 : 84} grad />
      </div>
      <div style={{ width: cw, padding: `${fs * 0.6}px ${fs * 0.9}px`, borderRadius: 28, background: "#fff", boxShadow: "0 30px 70px rgba(20,30,80,0.14)", opacity: 1 - ready, transform: `scale(${1 - ready * 0.3}) translateY(${(1 - pr(t, 0, 0.4)) * 60}px)` }}>
        {steps.map((x, i) => {
          const on = pr(t, STEP_AT[i], 0.2);
          const vis = pr(t, i * 0.25, 0.3);
          return (
            <div key={x} style={{ display: "flex", alignItems: "center", gap: fs * 0.6, padding: `${fs * 0.5}px 0`, borderTop: i ? "1.5px solid #eef0f5" : undefined, fontSize: fs, fontWeight: 560, letterSpacing: "-0.02em", opacity: vis, color: on ? INK : "#6b6f85" }}>
              {tick(on, t > (i ? STEP_AT[i - 1] : 0.1))}
              <span style={{ flex: 1 }}>{x}</span>
              <span style={{ fontSize: fs * 0.6, color: "#a3a7b7" }}>⌄</span>
            </div>
          );
        })}
      </div>
      {ready > 0 ? (
        <div style={{ position: "absolute", display: "flex", alignItems: "center", gap: 22, padding: portrait ? "34px 56px" : "30px 50px", borderRadius: 26, background: "#fff", boxShadow: "0 30px 70px rgba(20,30,80,0.16)", fontSize: portrait ? 58 : 52, fontWeight: 650, letterSpacing: "-0.03em", opacity: ready, transform: `scale(${0.7 + ready * 0.3})` }}>
          <div style={{ width: 60, height: 60, borderRadius: 99, background: GREEN, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 900 }}>✓</div>
          Your app is ready!
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const FEATURES = [
  { title: "Security checks", src: "stills/security.png", w: 563, h: 665 },
  { title: "AI SEO report", src: "stills/seo.png", w: 396, h: 595 },
  { title: "Backlinks agent", src: "stills/backlinks.png", w: 1492, h: 1197 },
  { title: "Your own domain", src: "stills/domains.png", w: 1796, h: 1140 },
  { title: "Business email", src: "stills/email.png", w: 1800, h: 1170 },
];

/** The real settings screens, one after another in a 3D carousel on the brand field. */
const Features = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  let cur = 0;
  FEAT_AT.slice(0, 5).forEach((at, i) => {
    if (t >= at) cur = i;
  });
  const all = pr(t, FEAT_AT[5], 0.5);
  const H = portrait ? height * 0.42 : height * 0.6;
  return (
    <Field>
      <div style={{ position: "absolute", top: portrait ? height * 0.1 : height * 0.07, width, textAlign: "center", opacity: 1 - all }}>
        <div key={cur} style={{ fontSize: portrait ? 100 : 96, fontWeight: 800, letterSpacing: "-0.05em", color: "#fff", opacity: pr(t, FEAT_AT[cur], 0.25), transform: `translateY(${(1 - pr(t, FEAT_AT[cur], 0.35)) * 40}px)`, textShadow: "0 10px 40px rgba(0,0,40,0.3)" }}>
          {FEATURES[cur].title}
        </div>
      </div>
      {FEATURES.map((f, i) => {
        const at = FEAT_AT[i];
        const p = pr(t, at - 0.1, 0.55);
        if (t < at - 0.15) return null;
        const off = i - cur - (t - FEAT_AT[cur]) * 0.08;
        const shown = i <= cur ? 1 : p;
        const w = Math.min((H * f.w) / f.h, portrait ? width * 0.86 : width * 0.5);
        const h = (w * f.h) / f.w;
        const x = width / 2 + off * (portrait ? width * 0.55 : width * 0.32) * (1 - all * 0.6);
        const y = (portrait ? height * 0.58 : height * 0.58) + Math.abs(off) * 30;
        const sc = (1 - Math.min(1, Math.abs(off)) * 0.3) * (all ? 1 - all * 0.25 : 1);
        return (
          <Shot3D
            key={f.src}
            src={f.src}
            w={w}
            h={h}
            ry={-off * 28}
            rx={4}
            radius={18}
            pos="top left"
            style={{ left: x - w / 2, top: y - h / 2, transform: `scale(${sc}) translateY(${(1 - shown) * 300}px)`, opacity: Math.min(1, shown * 1.5) * (Math.abs(off) > 2.2 ? 0 : 1), zIndex: 10 - Math.round(Math.abs(off) * 2) }}
          />
        );
      })}
      {all > 0 ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: portrait ? "flex-start" : "flex-start", paddingTop: portrait ? height * 0.1 : height * 0.07 }}>
          <div style={{ fontSize: portrait ? 120 : 120, fontWeight: 800, letterSpacing: "-0.05em", color: "#fff", opacity: all, transform: `scale(${1.2 - all * 0.2})`, textShadow: "0 10px 40px rgba(0,0,40,0.3)" }}>All built in.</div>
        </AbsoluteFill>
      ) : null}
    </Field>
  );
};

/** Apps made with BuilDozify: phones and a desktop orbiting, the kind named in the gradient. */
const Showcase = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const names = ["Web apps.", "Mobile apps.", "Online stores."];
  let cur = 0;
  SHOW_AT.forEach((at, i) => {
    if (t >= at) cur = i;
  });
  const phones = ["orbit-card", "flux-store", "reed-chat", "afriwi", "keen-calc", "nexo-portfolio"];
  const ph = portrait ? 620 : 560;
  const pw = (ph * 1170) / 2532;
  const R = portrait ? width * 0.42 : width * 0.36;
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle ${width * 0.6}px at 50% 120%, rgba(123,63,228,0.25) 0%, rgba(5,31,229,0.08) 45%, rgba(255,255,255,0) 75%)` }} />
      <div style={{ position: "absolute", top: portrait ? height * 0.1 : height * 0.08, width, textAlign: "center" }}>
        <div key={cur} style={{ fontSize: portrait ? 130 : 130, fontWeight: 800, letterSpacing: "-0.05em", ...gradText(), opacity: pr(t, SHOW_AT[cur], 0.25), filter: `blur(${(1 - pr(t, SHOW_AT[cur], 0.3)) * 10}px)` }}>
          {names[cur]}
        </div>
      </div>
      {cur === 0 ? (
        <Shot3D src="apps/nexo-landing-desktop.png" w={portrait ? width * 0.9 : width * 0.56} h={(portrait ? width * 0.9 : width * 0.56) * 0.5625} rx={10} ry={-10} radius={18} style={{ left: portrait ? width * 0.05 : width * 0.22, top: portrait ? height * 0.42 : height * 0.36, transform: `scale(${0.9 + pr(t, 0, 0.5) * 0.1})` }} />
      ) : (
        phones.map((p, i) => {
          const a = (i / phones.length) * Math.PI * 2 + t * 0.9;
          const z = Math.cos(a);
          const x = width / 2 + Math.sin(a) * R - pw / 2;
          const y = (portrait ? height * 0.6 : height * 0.6) - ph / 2;
          const src = cur === 2 && i % 2 === 0 ? "apps/flux-store-phone.png" : `apps/${p}-phone.png`;
          return <Shot3D key={p} src={src} w={pw} h={ph} ry={-Math.sin(a) * 40} radius={34} style={{ left: x, top: y, transform: `scale(${0.7 + (z + 1) * 0.15})`, zIndex: Math.round((z + 1) * 10), opacity: 0.5 + (z + 1) * 0.25 }} />;
        })
      )}
    </AbsoluteFill>
  );
};

/** The real Publish panel, floating; "Live in one click". */
const Publish = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const w = portrait ? width * 0.86 : width * 0.4;
  const h = (w * 870) / 830;
  return (
    <AbsoluteFill style={{ background: CANVAS }}>
      <div style={{ position: "absolute", left: portrait ? 0 : width * 0.06, top: portrait ? height * 0.07 : height * 0.32, width: portrait ? width : width * 0.42, textAlign: portrait ? "center" : "left" }}>
        <Words text="Live in" size={portrait ? 120 : 130} color={INK} style={{ justifyContent: portrait ? "center" : "flex-start" }} />
        <Words text="one click." at={0.2} size={portrait ? 120 : 130} grad style={{ justifyContent: portrait ? "center" : "flex-start" }} />
      </div>
      <Shot3D src="stills/publish.png" w={w} h={h} ry={portrait ? -6 : -16} rx={6} radius={24} style={{ left: portrait ? (width - w) / 2 : width * 0.52, top: portrait ? height * 0.36 : (height - h) / 2, transform: `translateY(${(1 - pr(t, 0, 0.6)) * 200}px)` }} />
    </AbsoluteFill>
  );
};

/** The payment sheets fanned on the brand field. */
const Pay = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const sheets = [
    { src: "stills/pay-momo.png", h: 410, label: "Mobile money", at: 0.4 },
    { src: "stills/pay-mpesa.png", h: 410, label: "M-Pesa", at: 0.9 },
    { src: "stills/pay-card.png", h: 455, label: "Card", at: 1.45 },
  ];
  const w = portrait ? 300 : 340;
  return (
    <Field>
      <div style={{ position: "absolute", top: portrait ? height * 0.1 : height * 0.08, width, textAlign: "center" }}>
        <Words text="Get paid your way." size={portrait ? 110 : 120} color="#fff" style={{ textShadow: "0 10px 40px rgba(0,0,40,0.3)" }} />
      </div>
      {sheets.map((sh, i) => {
        const p = pr(t, sh.at, 0.6);
        const h = (w * sh.h) / 336;
        const x = width / 2 + (i - 1) * (portrait ? 330 : 400) * p - w / 2;
        return (
          <div key={sh.src} style={{ position: "absolute", left: x, top: (portrait ? height * 0.56 : height * 0.58) - h / 2, transform: `translateY(${(1 - p) * 400}px) rotate(${(i - 1) * 6 * p}deg)`, opacity: Math.min(1, p * 2), zIndex: i === 1 ? 2 : 1 }}>
            <Shot3D src={sh.src} w={w} h={h} ry={(1 - i) * 14} radius={22} style={{ position: "relative" }} />
            <div style={{ marginTop: 26, display: "flex", justifyContent: "center" }}>
              <div style={{ padding: "12px 26px", borderRadius: 99, background: "rgba(255,255,255,0.2)", border: "1.5px solid rgba(255,255,255,0.5)", color: "#fff", fontSize: portrait ? 30 : 28, fontWeight: 700 }}>{sh.label}</div>
            </div>
          </div>
        );
      })}
    </Field>
  );
};

/** A dark stage with slow light rays, the mark, the name and the address in a glass pill. */
const End = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const markH = portrait ? 200 : 170;
  const k = markH / MARK.height;
  const word = pr(t, 0.6, 0.6);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 0%, #1b2a6b 0%, #0a1030 45%, #05060f 100%)" }}>
      {Array.from({ length: 9 }, (_, i) => {
        const a = -30 + i * 7.5 + Math.sin(t * 0.6 + i) * 3;
        return <div key={i} style={{ position: "absolute", left: width / 2 - 40, top: -height * 0.2, width: 80 + random(`r${i}`) * 120, height: height * 1.6, transformOrigin: "50% 0", transform: `rotate(${a}deg)`, background: "linear-gradient(180deg, rgba(150,170,255,0.18) 0%, rgba(150,170,255,0) 70%)", filter: "blur(18px)", opacity: 0.5 + Math.sin(t * 1.5 + i * 2) * 0.3 }} />;
      })}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <div style={{ position: "relative", width: MARK.width * k, height: markH }}>
          {MARK.pieces.map((p, i) => {
            const sp = pr(t, 0.05 + i * 0.08, 0.6);
            return <Img key={p.src} src={asset(p.src)} style={{ position: "absolute", left: p.x * k + p.from[0] * 120 * (1 - sp), top: p.y * k + p.from[1] * 120 * (1 - sp), width: p.w * k, height: p.h * k, opacity: sp }} />;
          })}
        </div>
        <div style={{ marginTop: 30, fontSize: portrait ? 130 : 120, fontWeight: 800, letterSpacing: "-0.055em", color: "#fff", opacity: word, filter: `blur(${(1 - word) * 10}px)` }}>
          BuilDozify<span style={{ color: ORANGE }}>.</span>
        </div>
        <div style={{ marginTop: 8, fontSize: portrait ? 50 : 44, fontWeight: 700, letterSpacing: "-0.03em", ...gradText(`linear-gradient(90deg, #6f86ff, #b48cff, ${ORANGE})`), opacity: pr(t, 1.1, 0.5) }}>Turn your ideas into apps.</div>
        <div style={{ marginTop: 40, display: "flex", alignItems: "center", gap: 14, padding: portrait ? "20px 40px" : "16px 34px", borderRadius: 999, background: "rgba(255,255,255,0.08)", border: "1.5px solid rgba(255,255,255,0.25)", color: "#fff", fontSize: portrait ? 42 : 34, fontWeight: 600, opacity: pr(t, 1.6, 0.5), transform: `translateY(${(1 - pr(t, 1.6, 0.5)) * 20}px)` }}>
          <Img src={asset("brand/mark.png")} style={{ height: portrait ? 40 : 32 }} />
          buildozify.com
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ soundtrack */

const Sfx = ({ at, src, volume = 0.4 }: { at: number; src: string; volume?: number }) => (
  <Sequence from={Math.max(0, s(at))} durationInFrames={s(1.6)} layout="none">
    <Html5Audio src={asset(`sfx/${src}`)} volume={volume} />
  </Sequence>
);

const speaking = (f: number) => VO_UI.some((at, i) => f >= s(at) - 8 && f <= s(at + VO_UI_SECONDS[i]) + 8);

const Soundtrack = () => {
  const music = (f: number) => {
    let sum = 0;
    for (let k = -8; k <= 8; k += 2) sum += speaking(f + k) ? 0.2 : 0.42;
    return sum / 9;
  };
  const taps = Array.from({ length: 30 }, (_, i) => U.type + 0.1 + i * 0.045);
  const cuts = [U.apps, U.intel, U.prompt, U.type, U.generate, U.wall, U.code, U.steps, U.features, U.showcase, U.publish, U.pay, U.end];
  return (
    <>
      <Html5Audio src={asset("music-ui.wav")} volume={music} />
      {VO_UI.map((at, i) => (
        <Sequence key={at} from={s(at)} layout="none">
          <Html5Audio src={asset(`vo-ui/${String(i).padStart(2, "0")}.wav`)} volume={1} />
        </Sequence>
      ))}
      {taps.filter((_, i) => i % 2 === 0).map((at, i) => (
        <Sfx key={`k${at}`} at={at} src={`keypress_0${(i % 3) + 1}.wav`} volume={0.12} />
      ))}
      {cuts.map((at) => (
        <Sfx key={`w${at}`} at={at - 0.12} src="whoosh_01.wav" volume={0.14} />
      ))}
      <Sfx at={U.prompt + 0.6} src="click_02.wav" volume={0.35} />
      <Sfx at={U.generate + 0.85} src="click_02.wav" volume={0.45} />
      {STEP_AT.slice(0, 3).map((at) => (
        <Sfx key={`p${at}`} at={U.steps + at} src="pop_01.wav" volume={0.22} />
      ))}
      <Sfx at={U.steps + STEP_AT[3]} src="ding.wav" volume={0.3} />
      {FEAT_AT.slice(1, 5).map((at) => (
        <Sfx key={`f${at}`} at={U.features + at - 0.1} src="whoosh_01.wav" volume={0.1} />
      ))}
      <Sfx at={U.end + 0.2} src="kalimba-Ab5.wav" volume={0.3} />
    </>
  );
};
