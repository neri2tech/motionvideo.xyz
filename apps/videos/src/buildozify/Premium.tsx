import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Html5Audio, Img, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { asset, FONT, MARK, ORANGE } from "./brand";
import { prog, useLayout } from "./kit";
import { CARET_X, P, VO_AT, VO_SECONDS } from "./premium";

/**
 * BuilDozify premium film, 49 s, narrated. Shot like a product film on a dark
 * stage: BuilDozify's own dark theme floats as a tilted slab in a black void,
 * the camera looks along it from low and close, one line is sharp and the rest
 * melts into bokeh, and a soft pool of light follows whatever is happening.
 * The UI acts on its own (a tab selects, a prompt types itself, a payment
 * method switches) and every cut is a hard cut. It ends on one line of copy and
 * a still logo. The voice is cleaned and levelled by
 * scripts/buildozify-voice-polish.sh; under it sits a quiet ambient bed.
 */
export const BuildozifyPremium = () => (
  <AbsoluteFill style={{ background: "#000", fontFamily: FONT }}>
    <Sequence from={P.hero} durationInFrames={P.tab - P.hero}>
      <Hero />
    </Sequence>
    <Sequence from={P.tab} durationInFrames={P.type - P.tab}>
      <Tab />
    </Sequence>
    <Sequence from={P.type} durationInFrames={P.saas - P.type}>
      <Type />
    </Sequence>
    <Sequence from={P.saas} durationInFrames={P.school - P.saas}>
      <Saas />
    </Sequence>
    <Sequence from={P.school} durationInFrames={P.mobile - P.school}>
      <School />
    </Sequence>
    <Sequence from={P.mobile} durationInFrames={P.security - P.mobile}>
      <Mobile />
    </Sequence>
    <Sequence from={P.security} durationInFrames={P.seo - P.security}>
      <Security />
    </Sequence>
    <Sequence from={P.seo} durationInFrames={P.search - P.seo}>
      <Seo />
    </Sequence>
    <Sequence from={P.search} durationInFrames={P.email - P.search}>
      <Search />
    </Sequence>
    <Sequence from={P.email} durationInFrames={P.pay - P.email}>
      <Email />
    </Sequence>
    <Sequence from={P.pay} durationInFrames={P.live - P.pay}>
      <Pay />
    </Sequence>
    <Sequence from={P.live} durationInFrames={P.copy - P.live}>
      <Live />
    </Sequence>
    <Sequence from={P.copy} durationInFrames={P.logo - P.copy}>
      <Copy />
    </Sequence>
    <Sequence from={P.logo}>
      <Logo />
    </Sequence>
    <Grain />
    <Soundtrack />
  </AbsoluteFill>
);

/* ---------------------------------------------------------------- camera */

/** A camera looking at a point on the slab, in the content's own pixels. */
type Cam = { x: number; y: number; s: number; pitch: number; roll: number; yaw?: number };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Arrives with a short ease-out, then keeps drifting at a constant speed: it never stops. */
const drift = (p: number) => 0.4 * (1 - (1 - p) ** 3) + 0.6 * p;
const mix = (a: Cam, b: Cam, p: number): Cam => ({
  x: lerp(a.x, b.x, p),
  y: lerp(a.y, b.y, p),
  s: lerp(a.s, b.s, p),
  pitch: lerp(a.pitch, b.pitch, p),
  roll: lerp(a.roll, b.roll, p),
  yaw: lerp(a.yaw ?? 0, b.yaw ?? 0, p),
});

type SlabProps = {
  dur: number;
  /** Content size in its own pixels (a still's pixels, or CSS px for live UI). */
  w: number;
  h: number;
  /** The camera at the cut, and at the end of the shot. */
  a: Cam;
  b: Cam;
  /** Changes to the camera for the 9:16 frame. */
  pa?: Partial<Cam>;
  pb?: Partial<Cam>;
  /** Where the camera's point sits in the frame, as fractions. */
  anchor?: [number, number];
  panchor?: [number, number];
  /** Makes the camera's point follow the action (content pixels at frame t), overriding a/b x and y. */
  track?: (t: number) => [number, number];
  /** Where the sharp band and the light sit at frame t; defaults to the camera's point. */
  focus?: (t: number) => [number, number];
  /** Half depth of the sharp band, in content pixels. */
  band: number;
  /** Strongest blur on screen, px. */
  blur?: number;
  /** The light pool's radii along and across the line, in content pixels. */
  pool: [number, number];
  /** How much light falls outside the pool (0 = black void, 1 = none taken away). */
  spill?: number;
  /** Nudges the hot spot toward the key side, content pixels. */
  key?: number;
  radius?: number;
  /** Renders the content; called once per focus layer. */
  children: () => ReactNode;
};

/**
 * One hero shot: the content laid out at the shot's own magnification (so text
 * stays crisp), tilted back in perspective around the camera's point, with
 * three focus layers (heavy bokeh, soft, sharp) masked into bands along the
 * plane's depth, and a pool of light on the plane that trails the action.
 */
const Slab = ({
  dur,
  w,
  h,
  a,
  b,
  pa,
  pb,
  anchor = [0.5, 0.5],
  panchor,
  focus,
  track,
  band,
  blur = 14,
  pool,
  spill = 0.04,
  key = 0,
  radius = 0,
  children,
}: SlabProps) => {
  const t = useCurrentFrame();
  const { width, height, portrait } = useLayout();
  const A = portrait ? { ...a, ...pa } : a;
  const B = portrait ? { ...b, ...pb } : b;
  const cam = mix(A, B, drift(Math.min(1, t / dur)));
  if (track) [cam.x, cam.y] = track(t);
  const s0 = A.s;
  const zoom = cam.s / s0;
  const [ax, ay] = portrait ? (panchor ?? [0.5, 0.5]) : anchor;
  const AX = ax * width;
  const AY = ay * height;
  const [fx, fy] = focus ? focus(t) : [cam.x, cam.y];
  const [lx, ly] = focus ? focus(Math.max(0, t - 7)) : [cam.x, cam.y];
  // Depth on the plane runs across the rolled lines of text.
  const r = (cam.roll * Math.PI) / 180;
  const W = w * s0;
  const H = h * s0;
  const L = Math.abs(W * Math.sin(r)) + Math.abs(H * Math.cos(r));
  const at = L / 2 + (fx * s0 - W / 2) * Math.sin(r) + (fy * s0 - H / 2) * Math.cos(r);
  const bw = band * s0;
  const mask = (core: number, feather: number) =>
    `linear-gradient(${180 - cam.roll}deg, transparent ${at - core - feather}px, #000 ${at - core}px, #000 ${at + core}px, transparent ${at + core + feather}px)`;
  const blurL = blur / zoom;
  const layer = (filter: string, m?: string) => (
    <div style={{ position: "absolute", inset: 0, filter, maskImage: m, WebkitMaskImage: m }}>
      <div style={{ width: w, height: h, zoom: s0 } as CSSProperties}>{children()}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden", perspective: 1350, perspectiveOrigin: `${AX}px ${AY}px` }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: W,
          height: H,
          transformOrigin: `${cam.x * s0}px ${cam.y * s0}px`,
          transform: `translate(${AX - cam.x * s0}px, ${AY - cam.y * s0}px) rotateY(${cam.yaw}deg) rotateX(${cam.pitch}deg) rotateZ(${cam.roll}deg) scale(${zoom})`,
          borderRadius: radius * s0,
          overflow: "hidden",
          boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.07)",
        }}
      >
        {layer(`blur(${blurL}px) brightness(0.8)`)}
        {layer(`blur(${blurL * 0.4}px) brightness(0.92)`, mask(bw * 2.2, bw * 3))}
        {layer("none", mask(bw * 0.6, bw * 1.1))}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse ${pool[0] * s0}px ${pool[1] * s0}px at ${(lx + key) * s0}px ${ly * s0}px, rgba(0,0,0,0) 0%, rgba(0,0,0,${0.3 * (1 - spill)}) 45%, rgba(0,0,0,${1 - spill}) 100%)`,
          }}
        />
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 75% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

const Still = ({ src }: { src: string }) => <Img src={asset(src)} style={{ display: "block", width: "100%", height: "100%" }} />;

/* ------------------------------------------------------------------ shots */

/** Extreme close-up of the home headline, sliding toward "AI". */
const Hero = () => (
  <Slab
    dur={P.tab - P.hero}
    w={4320}
    h={2700}
    a={{ x: 1950, y: 585, s: 0.9, pitch: 42, roll: -14, yaw: 8 }}
    b={{ x: 2400, y: 590, s: 0.94, pitch: 42, roll: -12.5, yaw: 8 }}
    pa={{ s: 0.58 }}
    pb={{ s: 0.6 }}
    anchor={[0.46, 0.55]}
    panchor={[0.46, 0.5]}
    band={70}
    blur={18}
    pool={[1400, 560]}
    spill={0.06}
    key={160}
  >
    {() => <Still src="dark/hero.png" />}
  </Slab>
);

/** The composer's tabs: Mobile app selects itself and its hint appears. */
const Tab = () => {
  const t = useCurrentFrame();
  const on = interpolate(t, [24, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Slab
      dur={P.type - P.tab}
      w={2100}
      h={1110}
      a={{ x: 470, y: 100, s: 1.55, pitch: 46, roll: 15, yaw: -10 }}
      b={{ x: 720, y: 112, s: 1.62, pitch: 46, roll: 13, yaw: -10 }}
      pa={{ s: 1.25 }}
      pb={{ s: 1.3 }}
      anchor={[0.44, 0.52]}
      focus={(f) => [interpolate(f, [0, 75], [470, 800]), 104]}
      band={34}
      blur={20}
      pool={[760, 280]}
      spill={0.06}
      key={-60}
    >
      {() => (
        <div style={{ position: "relative", width: "100%", height: "100%" }}>
          <Still src="dark/tab-web.png" />
          <div style={{ position: "absolute", inset: 0, opacity: on }}>
            <Still src="dark/tab-mobile.png" />
          </div>
        </div>
      )}
    </Slab>
  );
};

/** Frames per typed still (two characters each): about 12.5 characters a second. */
const TYPE_RATE = 4.8;
const TYPE_START = 10;
const typedAt = (t: number) => Math.max(0, Math.min(CARET_X.length - 1, Math.floor((t - TYPE_START) / TYPE_RATE)));

/** The prompt types itself, the camera riding along with the caret. */
const Type = () => {
  const t = useCurrentFrame();
  const i = typedAt(t);
  const done = TYPE_START + (CARET_X.length - 1) * TYPE_RATE;
  const caretX = (f: number) => CARET_X[typedAt(f)] + 8;
  const blink = t < done + 4 || Math.floor((t - done) / 8) % 2 === 0;
  return (
    <Slab
      dur={P.saas - P.type}
      w={2100}
      h={1110}
      a={{ x: 260, y: 232, s: 1.4, pitch: 40, roll: -12, yaw: 9 }}
      b={{ x: 1560, y: 260, s: 1.48, pitch: 38, roll: -10, yaw: 9 }}
      pa={{ s: 1.0 }}
      pb={{ s: 1.05 }}
      track={(f) => [Math.min(caretX(Math.max(0, f - 5)), 1420), 240]}
      anchor={[0.6, 0.5]}
      panchor={[0.72, 0.5]}
      focus={(f) => [Math.min(caretX(f), 1700), 232]}
      band={40}
      blur={18}
      pool={[1000, 340]}
      spill={0.06}
      key={-160}
    >
      {() => (
        <div style={{ position: "relative", width: "100%", height: "100%" }}>
          <Still src={`dark/type/${String(i).padStart(2, "0")}.png`} />
          {i > 0 && blink ? (
            <div style={{ position: "absolute", left: CARET_X[i] + 8, top: 206, width: 4, height: 54, background: "#fff", borderRadius: 2 }} />
          ) : null}
        </div>
      )}
    </Slab>
  );
};

/** A SaaS landing page built with BuilDozify. */
const Saas = () => (
  <Slab
    dur={P.school - P.saas}
    w={2880}
    h={1620}
    a={{ x: 1150, y: 600, s: 0.78, pitch: 34, roll: 11, yaw: -8 }}
    b={{ x: 1450, y: 610, s: 0.81, pitch: 34, roll: 10, yaw: -8 }}
    pa={{ s: 0.6 }}
    pb={{ s: 0.62 }}
    band={70}
    blur={16}
    pool={[1900, 820]}
    spill={0.4}
    key={-100}
  >
    {() => <Still src="apps/nexo-landing-desktop.png" />}
  </Slab>
);

/** A portal with sign-ins, profiles and records: the school-system shot. */
const School = () => (
  <Slab
    dur={P.mobile - P.school}
    w={2880}
    h={1620}
    a={{ x: 560, y: 470, s: 0.8, pitch: 38, roll: -13, yaw: 8 }}
    b={{ x: 780, y: 500, s: 0.83, pitch: 38, roll: -12, yaw: 8 }}
    pa={{ s: 0.62 }}
    pb={{ s: 0.64 }}
    band={60}
    blur={16}
    pool={[1800, 800]}
    spill={0.4}
    key={120}
  >
    {() => <Still src="apps/afriwi-desktop.png" />}
  </Slab>
);

/** A native mobile app: the camera drifts down the wallet. */
const Mobile = () => (
  <Slab
    dur={P.security - P.mobile}
    w={1170}
    h={2532}
    a={{ x: 420, y: 760, s: 0.95, pitch: 36, roll: 12, yaw: -10 }}
    b={{ x: 470, y: 1140, s: 0.99, pitch: 36, roll: 11, yaw: -10 }}
    pa={{ s: 0.95 }}
    pb={{ s: 0.99 }}
    anchor={[0.55, 0.5]}
    band={70}
    blur={16}
    pool={[900, 560]}
    spill={0.3}
    key={-80}
    radius={120}
  >
    {() => <Still src="apps/orbit-card-phone.png" />}
  </Slab>
);

/** Publish panel: "No security findings, scanned 10 minutes ago". */
const Security = () => (
  <Slab
    dur={P.seo - P.security}
    w={830}
    h={870}
    a={{ x: 150, y: 575, s: 2.9, pitch: 44, roll: -13, yaw: 9 }}
    b={{ x: 330, y: 585, s: 3.0, pitch: 44, roll: -11, yaw: 9 }}
    pa={{ s: 2.3 }}
    pb={{ x: 300, s: 2.4 }}
    anchor={[0.45, 0.5]}
    band={16}
    blur={18}
    pool={[480, 190]}
    spill={0.06}
    key={50}
    radius={24}
  >
    {() => <Still src="stills/publish.png" />}
  </Slab>
);

/** The AI SEO analyzer: the camera racks from the project score to Auto-Fix. */
const Seo = () => (
  <Slab
    dur={P.search - P.seo}
    w={824}
    h={1500}
    a={{ x: 300, y: 850, s: 2.2, pitch: 40, roll: 13, yaw: -9 }}
    b={{ x: 470, y: 960, s: 2.28, pitch: 40, roll: 11.5, yaw: -9 }}
    pa={{ s: 1.85 }}
    pb={{ s: 1.92 }}
    focus={(f) => [interpolate(f, [0, 90], [300, 520]), interpolate(f, [30, 50], [850, 980], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })]}
    band={26}
    blur={18}
    pool={[520, 240]}
    spill={0.06}
    key={-40}
  >
    {() => <Still src="stills/analyzer.png" />}
  </Slab>
);

/** Search performance: a long track along the chart. */
const Search = () => (
  <Slab
    dur={P.email - P.search}
    w={1280}
    h={1150}
    a={{ x: 280, y: 480, s: 1.8, pitch: 36, roll: -10, yaw: 10 }}
    b={{ x: 800, y: 420, s: 1.86, pitch: 36, roll: -9, yaw: 10 }}
    pa={{ s: 1.5 }}
    pb={{ x: 760, s: 1.55 }}
    anchor={[0.42, 0.52]}
    band={60}
    blur={18}
    pool={[760, 340]}
    spill={0.06}
    key={90}
  >
    {() => <Still src="stills/search.png" />}
  </Slab>
);

/** Business email on the project's own domain. */
const Email = () => (
  <Slab
    dur={P.pay - P.email}
    w={1800}
    h={1170}
    a={{ x: 1100, y: 374, s: 2.0, pitch: 42, roll: 12, yaw: -9 }}
    b={{ x: 1480, y: 380, s: 2.08, pitch: 42, roll: 10.5, yaw: -9 }}
    pa={{ s: 1.3 }}
    pb={{ s: 1.35 }}
    anchor={[0.46, 0.5]}
    panchor={[0.3, 0.5]}
    band={22}
    blur={18}
    pool={[700, 240]}
    spill={0.06}
    key={-60}
  >
    {() => <Still src="stills/email.png" />}
  </Slab>
);

/** Paying for credits: Mobile Money selects itself and an MTN number types in. */
const Pay = () => (
  <Slab
    dur={P.live - P.pay}
    w={336}
    h={410}
    a={{ x: 150, y: 252, s: 4.8, pitch: 40, roll: -12, yaw: 9 }}
    b={{ x: 175, y: 330, s: 4.95, pitch: 40, roll: -10.5, yaw: 9 }}
    pa={{ s: 3.1 }}
    pb={{ s: 3.2 }}
    panchor={[0.4, 0.5]}
    focus={(f) => [
      interpolate(f, [0, 30, 55, 150], [130, 168, 140, 175], { extrapolateRight: "clamp" }),
      interpolate(f, [0, 40, 58], [252, 252, 362], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    ]}
    band={12}
    blur={18}
    pool={[230, 100]}
    spill={0.06}
    key={30}
    radius={14}
  >
    {() => <PayPanel />}
  </Slab>
);

/** The payoff: the whole Published panel, near-frontal, the light opening up. */
const Live = () => {
  const t = useCurrentFrame();
  const { portrait } = useLayout();
  const open = prog(t, 0, 40);
  return (
    <Slab
      dur={P.copy - P.live}
      w={830}
      h={870}
      a={{ x: 415, y: 420, s: 1.12, pitch: 11, roll: 0, yaw: 2 }}
      b={{ x: 415, y: 410, s: 1.16, pitch: 10, roll: 0, yaw: -1 }}
      pa={{ s: portrait ? 1.22 : 1.12 }}
      pb={{ s: 1.26 }}
      band={260 + open * 140}
      blur={10}
      pool={[560 + open * 260, 520 + open * 240]}
      key={-60}
      radius={28}
    >
      {() => <Still src="stills/publish.png" />}
    </Slab>
  );
};

/* ----------------------------------------------------- the payment panel */

const PAY_DARK = "#1b1b1d";
const payText: CSSProperties = { fontFamily: FONT, color: "#f4f4f5", letterSpacing: "-0.01em" };
const NUMBER = "671234567";

/** BuilDozify's payment sheet (rebuilt from the app at 336x410 so it stays crisp in macro). */
const PayPanel = () => {
  const t = useCurrentFrame();
  const slide = prog(t, 22, 9);
  const typed = Math.max(0, Math.min(NUMBER.length, Math.floor((t - 62) / 2.4)));
  const badge = prog(t, 62 + NUMBER.length * 2.4, 8);
  const segX = 6 + slide * 99;
  return (
    <div style={{ ...payText, position: "relative", width: 336, height: 410, background: PAY_DARK, overflow: "hidden", borderRadius: 14 }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 336, height: 118, background: "linear-gradient(135deg, #f0721c 0%, #d9600f 55%, #a84c10 100%)" }}>
        <div style={{ position: "absolute", left: 240, top: -40, width: 150, height: 150, borderRadius: 999, background: "rgba(255,255,255,0.08)" }} />
        <div style={{ position: "absolute", left: 16, top: 22, fontSize: 14.5, fontWeight: 700 }}>Choose how to pay</div>
        <div style={{ position: "absolute", left: 16, top: 46, fontSize: 10, color: "rgba(255,255,255,0.8)" }}>Team · 1,000 credits / mo</div>
        <div style={{ position: "absolute", left: 16, top: 68, fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>
          45,000 FCFA <span style={{ fontSize: 12, fontWeight: 400, opacity: 0.85 }}>/mo</span>
        </div>
        <div style={{ position: "absolute", left: 307, top: 16, fontSize: 14, color: "#fff" }}>×</div>
      </div>
      <div style={{ position: "absolute", left: 16, top: 134, fontSize: 10.5, color: "#a1a1aa" }}>Payment Method</div>
      <div style={{ position: "absolute", left: 16, top: 156, width: 304, height: 59, borderRadius: 9, border: "1px solid #e8701f", background: "#2a1d14" }}>
        <div style={{ position: "absolute", left: 12, top: 14, width: 4, height: 32, borderRadius: 2, background: ORANGE }} />
        <div style={{ position: "absolute", left: 27, top: 12, fontSize: 12, fontWeight: 600 }}>Card, Mobile Money or Crypto</div>
        <div style={{ position: "absolute", left: 27, top: 33, fontSize: 9, color: "#a1a1aa" }}>Visa, Mastercard, MoMo &amp; crypto in 18 countries</div>
        <div style={{ position: "absolute", left: 275, top: 21, width: 16, height: 16, borderRadius: 99, background: ORANGE, display: "grid", placeItems: "center" }}>
          <div style={{ width: 6, height: 6, borderRadius: 9, background: "#fff" }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 16, top: 230, width: 304, height: 46, borderRadius: 10, border: "1px solid #2f2f33" }}>
        <div style={{ position: "absolute", left: segX, top: 4, width: 97, height: 36, borderRadius: 7, background: ORANGE }} />
        {["Card", "Mobile Money", "Crypto"].map((label, i) => (
          <div
            key={label}
            style={{
              position: "absolute",
              left: 6 + i * 99,
              top: 4,
              width: 97,
              height: 36,
              display: "grid",
              placeItems: "center",
              fontSize: 10.5,
              fontWeight: 600,
              color: (i === 0 && slide < 0.5) || (i === 1 && slide >= 0.5) ? "#fff" : "#a1a1aa",
            }}
          >
            {label}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 16, top: 288, display: "flex", gap: 6, opacity: prog(t, 28, 10) }}>
        {["MTN MoMo", "Orange Money", "M-Pesa", "Wave"].map((c) => (
          <div key={c} style={{ padding: "5px 6px", fontSize: 8.6, borderRadius: 4, border: "1px solid #2f2f33", color: "#d4d4d8", background: "#202023" }}>
            {c}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 16, top: 325, fontSize: 10.5, fontWeight: 500 }}>Mobile Money Number</div>
      <div style={{ position: "absolute", left: 16, top: 344, width: 76, height: 32, borderRadius: 99, border: "1px solid #3a3a3e", background: "#232326", display: "flex", alignItems: "center", paddingLeft: 10, fontSize: 12 }}>
        +237 <span style={{ marginLeft: 10, fontSize: 9, color: "#a1a1aa" }}>⌄</span>
      </div>
      <div style={{ position: "absolute", left: 98, top: 343, width: 222, height: 35, borderRadius: 8, border: "1.5px solid #d4d4d8", background: "#0b0b0c", display: "flex", alignItems: "center", paddingLeft: 10, fontSize: 15 }}>
        {NUMBER.slice(0, typed)}
        {typed < NUMBER.length && Math.floor(t / 8) % 2 === 0 ? <span style={{ width: 1.5, height: 16, background: "#fff", marginLeft: 1 }} /> : null}
        <div style={{ position: "absolute", right: 6, top: 7, padding: "3px 6px", borderRadius: 4, background: "#ffcc00", color: "#111", fontSize: 9.5, fontWeight: 800, opacity: badge }}>MTN</div>
      </div>
      <div style={{ position: "absolute", left: 16, top: 390, fontSize: 9.5, color: "#a1a1aa" }}>MTN MoMo · Cameroon · charged in XAF</div>
    </div>
  );
};

/* ------------------------------------------------------- copy and logo */

/** Words that resolve out of a blur, then stay. */
const Resolve = ({ at, children }: { at: number; children: ReactNode }) => {
  const t = useCurrentFrame();
  const p = prog(t, at, 22);
  return <span style={{ display: "inline-block", opacity: p, filter: `blur(${(1 - p) * 16}px)` }}>{children}</span>;
};

/** One line, set as the voice says it: the name, then the three verbs. */
const Copy = () => {
  const { portrait } = useLayout();
  const t = useCurrentFrame();
  const glow = 1 - prog(t, 13, 40);
  const words: [number, string][] = [
    [39, "Describe it."],
    [70, "Build it."],
    [88, "Launch it."],
  ];
  return (
    <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 500, letterSpacing: "-0.02em" }}>
      <div
        style={{
          textAlign: "center",
          fontSize: portrait ? 96 : 70,
          lineHeight: 1.12,
          textShadow: `0 0 ${40 * glow}px rgba(255,255,255,${0.35 * glow})`,
          display: "flex",
          flexDirection: portrait ? "column" : "row",
          gap: portrait ? 0 : "0.32em",
          alignItems: "center",
        }}
      >
        <Resolve at={13}>BuilDozify.</Resolve>
        {words.map(([at, w]) =>
          t >= at ? (
            <span key={w} style={{ color: "#b8b8bf", fontSize: portrait ? 72 : undefined }}>
              <Resolve at={at}>{w}</Resolve>
            </span>
          ) : null,
        )}
      </div>
    </AbsoluteFill>
  );
};

/** The still logo: the mark in its own colours and the wordmark in white. */
const Logo = () => {
  const t = useCurrentFrame();
  const { portrait } = useLayout();
  const h = portrait ? 150 : 118;
  return (
    <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center", opacity: prog(t, 0, 9) }}>
      <div style={{ display: "flex", flexDirection: portrait ? "column" : "row", alignItems: "center", gap: portrait ? 40 : 38 }}>
        <Img src={asset("brand/mark.png")} style={{ height: h, width: (h * MARK.width) / MARK.height }} />
        <div style={{ color: "#fff", fontSize: h * 0.82, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1 }}>BuilDozify</div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ grain */

const Grain = () => {
  const t = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.09, mixBlendMode: "screen" }}>
      <svg width={width} height={height}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={t % 24} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- soundtrack */

const Sfx = ({ at, src, volume = 0.4 }: { at: number; src: string; volume?: number }) => (
  <Sequence from={Math.round(at)} durationInFrames={45} layout="none">
    <Html5Audio src={asset(`sfx/${src}`)} volume={volume} />
  </Sequence>
);

/** The bed sits at -8 dB under the voice and comes up a little between lines. */
const bedVolume = (f: number) => {
  const speaking = VO_AT.some((at, i) => f >= at - 6 && f <= at + VO_SECONDS[i] * 30 + 6);
  return speaking ? 0.2 : 0.34;
};

const Soundtrack = () => {
  const keys: number[] = [];
  for (let i = 1; i < CARET_X.length; i++) keys.push(P.type + TYPE_START + i * TYPE_RATE);
  const digits: number[] = [];
  for (let i = 1; i <= NUMBER.length; i++) digits.push(P.pay + 62 + i * 2.4);
  // Smooth the ducking: average the target over a quarter second.
  const smooth = (f: number) => {
    let sum = 0;
    for (let k = -4; k <= 4; k++) sum += bedVolume(f + k);
    return sum / 9;
  };
  return (
    <>
      <Html5Audio src={asset("music-premium.wav")} volume={smooth} />
      {VO_AT.map((at, i) => (
        <Sequence key={at} from={at} layout="none">
          <Html5Audio src={asset(`vo-premium/${String(i).padStart(2, "0")}.wav`)} volume={1} />
        </Sequence>
      ))}
      <Sfx at={P.tab + 24} src="click_02.wav" volume={0.32} />
      {keys.map((k, i) => (
        <Sfx key={k} at={k} src={`keypress_0${(i % 3) + 1}.wav`} volume={0.11} />
      ))}
      <Sfx at={P.saas - 4} src="whoosh_01.wav" volume={0.14} />
      <Sfx at={P.pay + 22} src="click_02.wav" volume={0.3} />
      {digits.map((k, i) => (
        <Sfx key={k} at={k} src={`keypress_0${(i % 3) + 1}.wav`} volume={0.09} />
      ))}
    </>
  );
};
