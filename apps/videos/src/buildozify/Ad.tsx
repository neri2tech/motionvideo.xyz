import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Html5Audio, Img, interpolate, random, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { asset, BLUE, FONT, MARK, ORANGE, PEACH } from "./brand";
import { Bakery, Composer } from "./Crew";
import { Phone } from "./Everyone";
import { A, VO_AT, VO_SECONDS } from "./ad";
import { prog, useLayout } from "./kit";

/**
 * BuilDozify marketing spot, 28 s, cut to a 120 BPM beat (15 frames). A
 * night-black stage with a slow brand-colour aurora, giant type that slides
 * up out of masks, full-frame colour wipes between beats, and the real
 * product floating as glossy 3D cards: the composer, apps you can build, a
 * bento grid of features, the payment sheets, then the call to action.
 */
export const BuildozifyAd = () => (
  <AbsoluteFill style={{ background: "#07070b", fontFamily: FONT, color: "#fff", overflow: "hidden" }}>
    <Aurora />
    <Sequence from={A.hook} durationInFrames={A.start - A.hook}>
      <Hook />
    </Sequence>
    <Sequence from={A.start} durationInFrames={A.describe - A.start}>
      <Start />
    </Sequence>
    <Sequence from={A.describe} durationInFrames={A.apps - A.describe}>
      <Describe />
    </Sequence>
    <Sequence from={A.apps} durationInFrames={A.features - A.apps}>
      <Apps />
    </Sequence>
    <Sequence from={A.features} durationInFrames={A.pay - A.features}>
      <Features />
    </Sequence>
    <Sequence from={A.pay} durationInFrames={A.today - A.pay}>
      <Pay />
    </Sequence>
    <Sequence from={A.today} durationInFrames={A.cta - A.today}>
      <Today />
    </Sequence>
    <Sequence from={A.cta}>
      <Cta />
    </Sequence>
    {[A.start, A.apps, A.features, A.pay, A.today, A.cta].map((at, i) => (
      <Wipe key={at} at={at} color={[ORANGE, BLUE, "#fff", ORANGE, BLUE, "#fff"][i]} />
    ))}
    <Soundtrack />
  </AbsoluteFill>
);

/* --------------------------------------------------------------- the stage */

/** Slow brand-colour light behind everything, over a faint grid. */
const Aurora = () => {
  const f = useCurrentFrame();
  const { width, height } = useLayout();
  const blob = (color: string, x: number, y: number, r: number, k: number) => (
    <div
      style={{
        position: "absolute",
        left: width * x + Math.sin(f / (60 + k * 13)) * width * 0.08 - r,
        top: height * y + Math.cos(f / (70 + k * 11)) * height * 0.08 - r,
        width: r * 2,
        height: r * 2,
        borderRadius: 999,
        background: `radial-gradient(circle, ${color} 0%, transparent 65%)`,
        opacity: 0.45,
      }}
    />
  );
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)", backgroundSize: "80px 80px" }} />
      {blob(BLUE, 0.2, 0.3, width * 0.45, 1)}
      {blob(ORANGE, 0.85, 0.75, width * 0.4, 2)}
      {blob("#7a3cff", 0.6, 0.1, width * 0.3, 3)}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(0,0,0,0.6) 100%)" }} />
    </AbsoluteFill>
  );
};

/** A full-frame colour panel that sweeps across on the cut. */
const Wipe = ({ at, color }: { at: number; color: string }) => {
  const f = useCurrentFrame();
  const { width } = useLayout();
  const t = f - at + 7;
  if (t < 0 || t > 16) return null;
  const x = interpolate(t, [0, 16], [-1.3, 1.3]) * width;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: x - width * 0.35, top: "-20%", width: width * 0.7, height: "140%", background: color, transform: "skewX(-14deg)" }} />
    </AbsoluteFill>
  );
};

/** Words that slide up out of a mask, one after another. */
const Mask = ({ words, at, size, gap = 0.24, color = "#fff", accent, stagger = 3, style }: { words: string[]; at: number; size: number; gap?: number; color?: string; accent?: number[]; stagger?: number; style?: CSSProperties }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: `${gap}em`, fontSize: size, fontWeight: 800, letterSpacing: "-0.055em", lineHeight: 1.0, color, ...style }}>
      {words.map((w, i) => {
        const p = prog(f, at + i * stagger, 12);
        return (
          <span key={`${w}${i}`} style={{ display: "inline-block", overflow: "hidden", paddingBottom: "0.08em" }}>
            <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 110}%)`, color: accent?.includes(i) ? ORANGE : undefined }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

/** A product card floating in 3D, drifting slowly. */
const Float = ({ children, tilt = 1, rx = 8, ry = -14, style }: { children: ReactNode; tilt?: number; rx?: number; ry?: number; style?: CSSProperties }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ perspective: 1800, ...style }}>
      <div
        style={{
          transform: `rotateX(${rx * tilt + Math.sin(f / 40) * 2}deg) rotateY(${ry * tilt + Math.sin(f / 50) * 3}deg)`,
          transformStyle: "preserve-3d",
          borderRadius: 26,
          boxShadow: "0 60px 120px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.12)",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {children}
        <AbsoluteFill style={{ background: `linear-gradient(${115 + Math.sin(f / 30) * 10}deg, rgba(255,255,255,0.16) 0%, transparent 35%)`, pointerEvents: "none" }} />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ beats */

const Hook = () => {
  const { portrait } = useLayout();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 6%" }}>
      <Mask words={["Stop", "waiting", "for", "developers."]} at={4} size={portrait ? 150 : 190} stagger={6} />
    </AbsoluteFill>
  );
};

const Start = () => {
  const f = useCurrentFrame();
  const { portrait } = useLayout();
  const s = 1 + f * 0.004;
  return (
    <AbsoluteFill style={{ background: ORANGE, alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `scale(${s})` }}>
        <Mask words={["Start", "building."]} at={2} size={portrait ? 210 : 300} color="#fff" stagger={5} style={{ flexDirection: portrait ? "column" : "row", alignItems: "center" }} />
      </div>
    </AbsoluteFill>
  );
};

/** VO 2: the composer types, then the agents' steps fly in on "design, code, ship". */
const Describe = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { width, height, portrait } = useLayout();
  const g = f + A.describe;
  const w = portrait ? width * 0.92 : width * 0.56;
  const k = w / 1000;
  const steps = [
    { at: 169, text: "Design", color: PEACH },
    { at: 199, text: "Code", color: ORANGE },
    { at: 229, text: "Ship", color: "#22c55e" },
  ];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: portrait ? height * 0.07 : height * 0.08, width, textAlign: "center" }}>
        <Mask words={["Describe", "it."]} at={4} size={portrait ? 120 : 110} />
      </div>
      <Float style={{ position: "absolute", left: (width - w) / 2, top: portrait ? height * 0.26 : height * 0.26 }} ry={-10} rx={10}>
        <div style={{ width: w, height: 560 * k, overflow: "hidden" }}>
          <div style={{ zoom: k } as CSSProperties}>
            <Composer />
          </div>
        </div>
      </Float>
      <div
        style={{
          position: "absolute",
          top: portrait ? height * 0.62 : height * 0.82,
          width,
          display: "flex",
          justifyContent: "center",
          gap: portrait ? 22 : 30,
        }}
      >
        {steps.map((s) => {
          const p = spring({ frame: g - s.at, fps, config: { damping: 12, stiffness: 180 } });
          return (
            <div key={s.text} style={{ transform: `scale(${p}) translateY(${(1 - p) * 40}px)`, padding: portrait ? "22px 40px" : "18px 40px", borderRadius: 999, background: "rgba(255,255,255,0.08)", border: "1.5px solid rgba(255,255,255,0.2)", fontSize: portrait ? 56 : 48, fontWeight: 700, display: "flex", alignItems: "center", gap: 16 }}>
              <span style={{ width: 22, height: 22, borderRadius: 99, background: s.color, boxShadow: `0 0 20px ${s.color}` }} />
              {s.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const APP_BEATS = [
  { at: 274, label: "Web apps", src: "apps/afriwi-desktop.png", kind: "desktop" },
  { at: 297, label: "Mobile apps", src: "apps/orbit-card-phone.png", kind: "phone" },
  { at: 319, label: "SaaS platforms", src: "apps/nexo-landing-desktop.png", kind: "desktop" },
  { at: 343, label: "Online stores", src: "", kind: "store" },
] as const;

/** VO 3: one app per phrase, slamming in with its name. */
const Apps = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { width, height, portrait } = useLayout();
  const g = f + A.apps;
  let cur = 0;
  APP_BEATS.forEach((b, i) => {
    if (g >= b.at - 4) cur = i;
  });
  const b = APP_BEATS[cur];
  const t = g - b.at + 4;
  const s = spring({ frame: t, fps, config: { damping: 15, stiffness: 140 } });
  const cardW = portrait ? width * 0.9 : width * 0.58;
  const phoneH = portrait ? 1000 : 780;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: portrait ? height * 0.07 : height * 0.12, left: portrait ? 0 : width * 0.05, width: portrait ? width : width * 0.34, textAlign: portrait ? "center" : "left" }}>
        <div key={b.label} style={{ fontSize: portrait ? 120 : 130, fontWeight: 800, letterSpacing: "-0.055em", lineHeight: 0.95, overflow: "hidden" }}>
          <div style={{ transform: `translateY(${(1 - prog(t, 0, 10)) * 110}%)` }}>{b.label}</div>
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 30, justifyContent: portrait ? "center" : "flex-start" }}>
          {APP_BEATS.map((x, i) => (
            <div key={x.label} style={{ width: i === cur ? 60 : 18, height: 18, borderRadius: 99, background: i === cur ? ORANGE : "rgba(255,255,255,0.3)" }} />
          ))}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: portrait ? width / 2 : width * 0.68,
          top: portrait ? height * 0.6 : height * 0.52,
          width: "max-content",
          transform: `translate(-50%, -50%) translateX(${(1 - s) * width * 0.4}px) rotate(${(1 - s) * 6}deg)`,
        }}
      >
        {b.kind === "desktop" ? (
          <Float ry={-16} rx={8}>
            <Img src={asset(b.src)} style={{ display: "block", width: cardW, height: (cardW * 9) / 16, objectFit: "cover", objectPosition: "top" }} />
          </Float>
        ) : b.kind === "phone" ? (
          <Float ry={-18} rx={6} style={{ borderRadius: 60 }}>
            <Img src={asset(b.src)} style={{ display: "block", height: phoneH, width: (phoneH * 390) / 844, objectFit: "cover" }} />
          </Float>
        ) : (
          <div style={{ transform: "perspective(1800px) rotateY(-16deg) rotateX(6deg)" }}>
            <Phone height={phoneH}>
              <Bakery t={0} done />
            </Phone>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/** VO 4: a bento grid that fills in, one tile per feature as it is named. */
const Features = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { width, height, portrait } = useLayout();
  const g = f + A.features;
  const tiles: { at: number; title: string; sub: string; src: string; tint: string; pos: string }[] = [
    { at: 380, title: "Security scans", sub: "Every release, checked", src: "stills/publish.png", tint: "#22c55e", pos: "50% 68%" },
    { at: 410, title: "AI SEO", sub: "Scores and fixes every page", src: "stills/analyzer.png", tint: "#a78bfa", pos: "50% 55%" },
    { at: 440, title: "Backlinks agent", sub: "Grows your reach", src: "stills/search.png", tint: BLUE, pos: "50% 30%" },
    { at: 475, title: "Your own domain", sub: "Connect it in one click", src: "stills/domains.png", tint: ORANGE, pos: "50% 20%" },
    { at: 505, title: "Business email", sub: "hello@yourbusiness.com", src: "stills/email.png", tint: PEACH, pos: "70% 40%" },
  ];
  const gap = 22;
  const pad = portrait ? 50 : 80;
  const top = portrait ? height * 0.16 : height * 0.2;
  const W = width - pad * 2;
  const H = height - top - (portrait ? 80 : 60);
  // landscape: 3 columns, 2 rows (the first tile is tall). portrait: 2 columns, 3 rows.
  const cells = portrait
    ? [
        [0, 0, 1, 2],
        [1, 0, 1, 1],
        [1, 1, 1, 1],
        [0, 2, 1, 1],
        [1, 2, 1, 1],
      ]
    : [
        [0, 0, 1, 2],
        [1, 0, 1, 1],
        [2, 0, 1, 1],
        [1, 1, 1, 1],
        [2, 1, 1, 1],
      ];
  const cols = portrait ? 2 : 3;
  const rows = portrait ? 3 : 2;
  const cw = (W - gap * (cols - 1)) / cols;
  const ch = (H - gap * (rows - 1)) / rows;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: portrait ? height * 0.05 : height * 0.06, width, textAlign: "center" }}>
        <Mask words={["Everything", "built", "in."]} at={2} size={portrait ? 100 : 96} accent={[2]} />
      </div>
      {tiles.map((tile, i) => {
        const [c, r, sw, sh] = cells[i];
        const p = spring({ frame: g - tile.at, fps, config: { damping: 15, stiffness: 150 } });
        return (
          <div
            key={tile.title}
            style={{
              position: "absolute",
              left: pad + c * (cw + gap),
              top: top + r * (ch + gap),
              width: cw * sw + gap * (sw - 1),
              height: ch * sh + gap * (sh - 1),
              borderRadius: 30,
              overflow: "hidden",
              background: "#111118",
              border: "1.5px solid rgba(255,255,255,0.1)",
              transform: `scale(${0.85 + p * 0.15}) translateY(${(1 - p) * 60}px)`,
              opacity: Math.min(1, p * 1.4),
              boxShadow: `0 30px 80px rgba(0,0,0,0.4), inset 0 0 0 1px rgba(255,255,255,0.04)`,
            }}
          >
            <Img src={asset(tile.src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: tile.pos, opacity: 0.85, transform: `scale(${1.08 - prog(g, tile.at, 120) * 0.06})` }} />
            <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 30%, rgba(7,7,11,0.94) 80%)" }} />
            <div style={{ position: "absolute", left: 30, bottom: 26, right: 30 }}>
              <div style={{ width: 16, height: 16, borderRadius: 99, background: tile.tint, boxShadow: `0 0 18px ${tile.tint}`, marginBottom: 14 }} />
              <div style={{ fontSize: portrait ? 50 : 46, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1 }}>{tile.title}</div>
              <div style={{ fontSize: portrait ? 30 : 26, color: "#b9b9c6", marginTop: 8 }}>{tile.sub}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** VO 5: the three payment sheets fan out. */
const Pay = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { width, height, portrait } = useLayout();
  const sheets = [
    { src: "stills/pay-momo.png", label: "Mobile money", at: 6 },
    { src: "stills/pay-mpesa.png", label: "M-Pesa", at: 22 },
    { src: "stills/pay-card.png", label: "Card", at: 40 },
  ];
  const h = portrait ? 760 : 640;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: portrait ? height * 0.07 : height * 0.07, width, textAlign: "center" }}>
        <Mask words={["Get", "paid", "your", "way."]} at={2} size={portrait ? 120 : 110} accent={[3]} />
      </div>
      {sheets.map((s, i) => {
        const p = spring({ frame: f - s.at, fps, config: { damping: 14, stiffness: 120 } });
        const spread = portrait ? 260 : 420;
        const x = width / 2 + (i - 1) * spread * p;
        const rot = (i - 1) * 9 * p;
        return (
          <div key={s.src} style={{ position: "absolute", left: x, top: portrait ? height * 0.56 : height * 0.6, transform: `translate(-50%, -50%) rotate(${rot}deg) translateY(${(i === 1 ? -30 : 20) * p}px) scale(${0.7 + p * 0.3})`, opacity: Math.min(1, p * 2), zIndex: i === 1 ? 2 : 1 }}>
            <div style={{ borderRadius: 24, overflow: "hidden", boxShadow: "0 50px 100px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.12)" }}>
              <Img src={asset(s.src)} style={{ display: "block", height: h, width: (h * 336) / (s.src.includes("card") ? 455 : 410) }} />
            </div>
            <div style={{ marginTop: 24, textAlign: "center", fontSize: portrait ? 42 : 36, fontWeight: 700, opacity: prog(f, s.at + 10, 10) }}>{s.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** VO 6: "From idea, to live. Today." A bar fills from idea to live, then Today slams in. */
const Today = () => {
  const f = useCurrentFrame();
  const { width, portrait } = useLayout();
  const bar = prog(f, 6, 26);
  const today = prog(f, 34, 10);
  const w = portrait ? width * 0.8 : width * 0.6;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: w, opacity: 1 - today }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: portrait ? 80 : 90, fontWeight: 800, letterSpacing: "-0.05em" }}>
          <span>Idea</span>
          <span style={{ opacity: bar > 0.9 ? 1 : 0.3 }}>Live</span>
        </div>
        <div style={{ marginTop: 30, height: 18, borderRadius: 99, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
          <div style={{ width: `${bar * 100}%`, height: "100%", borderRadius: 99, background: `linear-gradient(90deg, ${BLUE}, ${ORANGE})`, boxShadow: `0 0 30px ${ORANGE}` }} />
        </div>
      </div>
      <div style={{ position: "absolute", fontSize: portrait ? 300 : 340, fontWeight: 800, letterSpacing: "-0.06em", transform: `scale(${1.4 - today * 0.4})`, opacity: today, color: "#fff", textShadow: `0 0 80px rgba(252,102,30,0.6)` }}>Today.</div>
    </AbsoluteFill>
  );
};

/** VO 7: the logo assembles, the URL, and a button that pulses. */
const Cta = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { portrait, width, height } = useLayout();
  const markH = portrait ? 280 : 220;
  const k = markH / MARK.height;
  const markW = MARK.width * k;
  const pulse = 1 + Math.max(0, Math.sin((f - 50) / 7)) * 0.035;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
      <div style={{ position: "relative", width: markW, height: markH }}>
        {MARK.pieces.map((p, i) => {
          const s = spring({ frame: f - 4 - i * 3, fps, config: { damping: 14, stiffness: 120, mass: 0.8 } });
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
      <div style={{ marginTop: 34, fontSize: portrait ? 140 : 130, fontWeight: 800, letterSpacing: "-0.06em", opacity: prog(f, 14, 12) }}>
        BuilDozify<span style={{ color: ORANGE }}>.</span>
      </div>
      <div style={{ marginTop: 10, fontSize: portrait ? 48 : 42, color: "#b9b9c6", letterSpacing: "-0.02em", opacity: prog(f, 22, 12) }}>Describe it. Build it. Launch it.</div>
      <div
        style={{
          marginTop: 44,
          padding: portrait ? "26px 60px" : "22px 56px",
          borderRadius: 999,
          background: `linear-gradient(90deg, ${ORANGE}, #ff8a4c)`,
          fontSize: portrait ? 52 : 44,
          fontWeight: 700,
          opacity: prog(f, 32, 12),
          transform: `scale(${pulse})`,
          boxShadow: `0 20px 60px rgba(252,102,30,0.45)`,
        }}
      >
        Start building at buildozify.com →
      </div>
      {Array.from({ length: 30 }, (_, i) => {
        const a = random(`sp${i}`) * Math.PI * 2;
        const d = prog(f, 4, 40) * (300 + random(`sd${i}`) * Math.max(width, height) * 0.5);
        return <div key={i} style={{ position: "absolute", left: width / 2 + Math.cos(a) * d, top: height / 2 + Math.sin(a) * d, width: 6, height: 6, borderRadius: 9, background: i % 2 ? ORANGE : "#fff", opacity: 1 - prog(f, 20, 30) }} />;
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ soundtrack */

const Sfx = ({ at, src, volume = 0.4 }: { at: number; src: string; volume?: number }) => (
  <Sequence from={Math.round(at)} durationInFrames={60} layout="none">
    <Html5Audio src={asset(`sfx/${src}`)} volume={volume} />
  </Sequence>
);

const speaking = (f: number) => VO_AT.some((at, i) => f >= at - 4 && f <= at + VO_SECONDS[i] * 30 + 4);

const Soundtrack = () => {
  const music = (f: number) => {
    let sum = 0;
    for (let k = -4; k <= 4; k++) sum += speaking(f + k) ? 0.2 : 0.38;
    return sum / 9;
  };
  return (
    <>
      <Html5Audio src={asset("music-ad.wav")} volume={music} />
      {VO_AT.map((at, i) => (
        <Sequence key={at} from={at} layout="none">
          <Html5Audio src={asset(`vo-ad/${String(i).padStart(2, "0")}.wav`)} volume={1} />
        </Sequence>
      ))}
      {[A.start, A.apps, A.features, A.pay, A.today, A.cta].map((at) => (
        <Sfx key={at} at={at - 8} src="whoosh_01.wav" volume={0.3} />
      ))}
      {APP_BEATS.slice(1).map((b) => (
        <Sfx key={b.at} at={b.at - 4} src="whoosh_01.wav" volume={0.16} />
      ))}
      {[380, 410, 440, 475, 505].map((at) => (
        <Sfx key={at} at={at} src="pop_01.wav" volume={0.22} />
      ))}
      {[169, 199, 229].map((at) => (
        <Sfx key={at} at={at} src="chirp_1.wav" volume={0.08} />
      ))}
      <Sfx at={A.today + 34} src="click_02.wav" volume={0.4} />
      <Sfx at={A.cta + 6} src="kalimba-Ab5.wav" volume={0.35} />
    </>
  );
};
