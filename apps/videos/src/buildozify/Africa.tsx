import { loadFont } from "@remotion/fonts";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Html5Audio, Img, interpolate, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { APP_AT, BUILDING_AT, CITY_AT, F, PAY_AT, TRUST_AT, VO_AT, VO_SECONDS } from "./africa";
import { asset, FONT, MARK, ORANGE } from "./brand";
import { Bakery, Composer } from "./Crew";
import { Phone } from "./Everyone";
import { prog, useLayout } from "./kit";
import { SchoolMock } from "./Story";

/** Fraunces (SIL OFL 1.1), a soft display serif, bundled so renders never hit the network. */
const SERIF = "Fraunces";
loadFont({ family: SERIF, url: staticFile("buildozify/fonts/Fraunces-Variable.woff2"), weight: "100 900", display: "block" });

/**
 * "Africa is building": a 31 s marketing film with a male narrator, in an
 * editorial, print-inspired look. Warm paper, a soft display serif, an earthy
 * palette (terracotta, ochre, forest, indigo) beside BuilDozify's orange and
 * blue, and original geometric tile patterns that sweep the frame between
 * scenes. The product sits in arch-shaped frames like prints on a wall: the
 * composer, four apps you can build, three round stamps (secure, Google, your
 * domain), the payment sheets with African currencies, and the logo.
 */
export const BuildozifyAfrica = () => (
  <AbsoluteFill style={{ background: PAPER, fontFamily: FONT, color: INK, overflow: "hidden" }}>
    <Paper />
    <Sequence from={F.cities} durationInFrames={F.describe - F.cities}>
      <Cities />
    </Sequence>
    <Sequence from={F.describe} durationInFrames={F.apps - F.describe}>
      <Describe />
    </Sequence>
    <Sequence from={F.apps} durationInFrames={F.trust - F.apps}>
      <Apps />
    </Sequence>
    <Sequence from={F.trust} durationInFrames={F.pay - F.trust}>
      <Trust />
    </Sequence>
    <Sequence from={F.pay} durationInFrames={F.end - F.pay}>
      <Pay />
    </Sequence>
    <Sequence from={F.end}>
      <End />
    </Sequence>
    {[F.describe, F.apps, F.trust, F.pay, F.end].map((at, i) => (
      <TileWipe key={at} at={at} seed={i} />
    ))}
    <Soundtrack />
  </AbsoluteFill>
);

const PAPER = "#f6eedf";
const INK = "#1a1410";
const CLAY = "#c4532d";
const OCHRE = "#e0a526";
const FOREST = "#1f5c46";
const INDIGO = "#1e2a78";
const PALETTE = [CLAY, OCHRE, FOREST, INDIGO, ORANGE, INK];

/** A faint paper grain over everything. */
const Paper = () => (
  <AbsoluteFill
    style={{
      backgroundImage: "radial-gradient(rgba(26,20,16,0.06) 1px, transparent 1.2px)",
      backgroundSize: "6px 6px",
    }}
  />
);

/* ------------------------------------------------------------- patterns */

/** One square tile with an original geometric motif. */
const Tile = ({ size, kind, a, b }: { size: number; kind: number; a: string; b: string }) => {
  const s = size;
  const motif = (() => {
    switch (kind % 6) {
      case 0:
        return <path d={`M0,${s} L${s / 2},0 L${s},${s} Z`} fill={b} />;
      case 1:
        return <path d={`M${s / 2},${s * 0.08} L${s * 0.92},${s / 2} L${s / 2},${s * 0.92} L${s * 0.08},${s / 2} Z`} fill={b} />;
      case 2:
        return (
          <g fill="none" stroke={b} strokeWidth={s * 0.08}>
            <circle cx={s / 2} cy={s / 2} r={s * 0.36} />
            <circle cx={s / 2} cy={s / 2} r={s * 0.16} />
          </g>
        );
      case 3:
        return (
          <g fill={b}>
            {[0, 1, 2].map((i) => (
              <rect key={i} x={0} y={s * (0.1 + i * 0.3)} width={s} height={s * 0.14} />
            ))}
          </g>
        );
      case 4:
        return <path d={`M0,${s} A${s / 2},${s / 2} 0 0 1 ${s},${s} Z M0,0 A${s / 2},${s / 2} 0 0 0 ${s},0 Z`} fill={b} />;
      default:
        return (
          <g fill={b}>
            <path d={`M0,0 L${s / 2},${s / 2} L0,${s} Z`} />
            <path d={`M${s},0 L${s / 2},${s / 2} L${s},${s} Z`} />
          </g>
        );
    }
  })();
  return (
    <svg width={s} height={s} style={{ display: "block" }}>
      <rect width={s} height={s} fill={a} />
      {motif}
    </svg>
  );
};

/** The whole frame tiles over in a diagonal wave, then tiles away again, around a cut. */
const TileWipe = ({ at, seed }: { at: number; seed: number }) => {
  const f = useCurrentFrame();
  const { width, height } = useLayout();
  const t = f - at;
  if (t < -14 || t > 14) return null;
  const size = Math.ceil(Math.max(width, height) / 9);
  const cols = Math.ceil(width / size);
  const rows = Math.ceil(height / size);
  const tiles: ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const d = (c + r) / (cols + rows);
      const inP = interpolate(t, [-14 + d * 10, -10 + d * 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const outP = interpolate(t, [2 + d * 10, 6 + d * 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const sc = inP * (1 - outP);
      if (sc <= 0.001) continue;
      const k = Math.floor(random(`k${seed}${r}${c}`) * 6);
      const ai = Math.floor(random(`a${seed}${r}${c}`) * PALETTE.length);
      tiles.push(
        <div key={`${r}-${c}`} style={{ position: "absolute", left: c * size, top: r * size, transform: `scale(${sc * 1.02}) rotate(${(1 - sc) * 90}deg)` }}>
          <Tile size={size} kind={k} a={PALETTE[ai]} b={PALETTE[(ai + 2) % PALETTE.length] === PALETTE[ai] ? PAPER : PALETTE[(ai + 2) % PALETTE.length]} />
        </div>,
      );
    }
  }
  return <AbsoluteFill style={{ pointerEvents: "none" }}>{tiles}</AbsoluteFill>;
};

/** A strip of pattern tiles, used as a border. */
const Band = ({ size, count, seed, style }: { size: number; count: number; seed: string; style?: CSSProperties }) => (
  <div style={{ display: "flex", ...style }}>
    {Array.from({ length: count }, (_, i) => (
      <Tile key={i} size={size} kind={Math.floor(random(`${seed}k${i}`) * 6)} a={PALETTE[i % 4]} b={i % 2 ? PAPER : OCHRE} />
    ))}
  </div>
);

/* --------------------------------------------------------------- pieces */

/** A serif line whose words rise into place. */
const Serif = ({ text, at, size, color = INK, italicWord, style }: { text: string; at: number; size: number; color?: string; italicWord?: number; style?: CSSProperties }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontFamily: SERIF, fontSize: size, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1.02, color, ...style }}>
      {text.split(" ").map((w, i) => {
        const p = prog(f, at + i * 3, 14);
        return (
          <span key={`${w}${i}`} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", marginRight: "0.12em", paddingRight: "0.1em" }}>
            <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 105}%)`, fontStyle: italicWord === i ? "italic" : undefined, color: italicWord === i ? CLAY : undefined, fontVariationSettings: italicWord === i ? '"SOFT" 100, "WONK" 1' : undefined }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

/** An arch-topped frame, like a print hung on a wall. */
const Arch = ({ width, height, children, color = CLAY, style }: { width: number; height: number; children: ReactNode; color?: string; style?: CSSProperties }) => (
  <div style={{ width, height, borderRadius: `${width / 2}px ${width / 2}px 22px 22px`, overflow: "hidden", position: "relative", background: color, boxShadow: `0 30px 60px rgba(60,30,10,0.22), 0 0 0 10px ${PAPER}, 0 0 0 12px rgba(26,20,16,0.15)`, ...style }}>
    {children}
  </div>
);

const Label = ({ children, color = INK, size = 30, style }: { children: ReactNode; color?: string; size?: number; style?: CSSProperties }) => (
  <div style={{ fontFamily: FONT, fontSize: size, fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color, ...style }}>{children}</div>
);

/* ----------------------------------------------------------- 1. cities */

const CITIES = ["Lagos", "Nairobi", "Accra", "Johannesburg"];
const MORE = ["Kigali", "Dakar", "Douala", "Kampala", "Abidjan", "Cairo", "Addis Ababa", "Lusaka", "Kumasi", "Abuja"];

const Cities = () => {
  const f = useCurrentFrame();
  const { width, height, portrait } = useLayout();
  const lit = CITIES.map((_, i) => prog(f, CITY_AT[i], 8));
  const rows = portrait ? 7 : 5;
  const size = portrait ? 150 : 150;
  const final = prog(f, BUILDING_AT - 4, 16);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - final * 0.85 }}>
        {Array.from({ length: rows }, (_, r) => {
          const dir = r % 2 ? 1 : -1;
          const names = [...MORE.slice(r % 5, r % 5 + 4), CITIES[r % 4], ...MORE.slice((r + 3) % 6, ((r + 3) % 6) + 3)];
          const x = dir * (f * 3 + r * 140) - width * 0.6;
          return (
            <div key={r} style={{ position: "absolute", top: (height / rows) * r + (height / rows - size) / 2, left: x, whiteSpace: "nowrap", fontFamily: SERIF, fontSize: size, fontWeight: 500, letterSpacing: "-0.03em", lineHeight: 1 }}>
              {[...names, ...names].map((n, i) => {
                const ci = CITIES.indexOf(n);
                const on = ci >= 0 ? lit[ci] : 0;
                return (
                  <span key={`${n}${i}`} style={{ marginRight: 60, color: on > 0 ? `rgba(196,83,45,${0.15 + on * 0.85})` : "rgba(26,20,16,0.12)", fontStyle: on > 0.5 ? "italic" : undefined }}>
                    {n}
                    <span style={{ color: "rgba(26,20,16,0.2)", marginLeft: 60 }}>·</span>
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: final }}>
        <Band size={portrait ? 60 : 56} count={Math.ceil(width / 56) + 1} seed="top" style={{ position: "absolute", top: 0, left: 0 }} />
        <Serif text="Africa is building." at={BUILDING_AT} size={portrait ? 190 : 210} italicWord={2} style={{ textAlign: "center", width: width * 0.9 }} />
        <Band size={portrait ? 60 : 56} count={Math.ceil(width / 56) + 1} seed="bottom" style={{ position: "absolute", bottom: 0, left: 0 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------- 2. describe */

const Describe = () => {
  const f = useCurrentFrame();
  const { width, height, portrait } = useLayout();
  const archW = portrait ? width * 0.86 : width * 0.5;
  const archH = portrait ? height * 0.52 : height * 0.82;
  const cw = archW * 0.92;
  const k = cw / 1000;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: portrait ? width * 0.07 : width * 0.06, top: portrait ? height * 0.06 : height * 0.2, width: portrait ? width * 0.86 : width * 0.38 }}>
        <Label color={CLAY} size={portrait ? 30 : 26}>
          Step one
        </Label>
        <Serif text="Just describe it." at={60} size={portrait ? 140 : 150} italicWord={1} style={{ marginTop: 20 }} />
        <div style={{ marginTop: 30, fontSize: portrait ? 40 : 34, lineHeight: 1.35, color: "#5a4a3e", opacity: prog(f, 80, 14), maxWidth: 640 }}>
          Your idea, in your words. BuilDozify's AI agents plan, design and build the real app.
        </div>
      </div>
      <div style={{ position: "absolute", left: portrait ? (width - archW) / 2 : width * 0.47, top: portrait ? height * 0.42 : height * 0.1, transform: `translateY(${(1 - prog(f, 0, 20)) * 80}px)` }}>
        <Arch width={archW} height={archH} color={INDIGO}>
          <Band size={archW / 10} count={10} seed="arch" style={{ position: "absolute", top: archH * 0.14 }} />
          <div style={{ position: "absolute", left: (archW - cw) / 2, top: archH * 0.14 + archW / 10 + 24, width: cw, height: 560 * k, borderRadius: 16, overflow: "hidden", boxShadow: "0 20px 50px rgba(0,0,0,0.4)" }}>
            <div style={{ zoom: k } as CSSProperties}>
              <Composer />
            </div>
          </div>
        </Arch>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ 3. apps */

const APPS: { label: string; color: string; render: (w: number, h: number) => ReactNode }[] = [
  { label: "Websites", color: CLAY, render: (w, h) => <Img src={asset("apps/afriwi-desktop.png")} style={{ width: w, height: h, objectFit: "cover", objectPosition: "18% top" }} /> },
  { label: "Mobile apps", color: OCHRE, render: (w, h) => <Img src={asset("apps/orbit-card-phone.png")} style={{ width: w, height: h, objectFit: "cover", objectPosition: "center top" }} /> },
  {
    label: "School systems",
    color: FOREST,
    render: (w, h) => (
      <div style={{ width: w, height: h, overflow: "hidden", background: "#f6f5fb" }}>
        <div style={{ width: h * 1.4, transform: `translateX(${-(h * 1.4 - w) * 0.15}px)` }}>
          <SchoolMock width={h * 1.4} />
        </div>
      </div>
    ),
  },
  {
    label: "Online stores",
    color: INDIGO,
    render: (w, h) => (
      <div style={{ width: w, height: h, overflow: "hidden" }}>
        <div style={{ zoom: w / 390, height: 844 } as CSSProperties}>
          <Bakery t={0} done />
        </div>
      </div>
    ),
  },
];

const Apps = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { width, height, portrait } = useLayout();
  const g = f + F.apps;
  const cols = portrait ? 2 : 4;
  const gap = portrait ? 50 : 44;
  const pad = portrait ? 70 : 90;
  const w = (width - pad * 2 - gap * (cols - 1)) / cols;
  const h = portrait ? w * 1.45 : height * 0.56;
  const top = portrait ? height * 0.2 : height * 0.3;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: portrait ? height * 0.05 : height * 0.07, width, textAlign: "center" }}>
        <Serif text="Build anything." at={2} size={portrait ? 130 : 120} italicWord={1} />
      </div>
      {APPS.map((a, i) => {
        const s = spring({ frame: g - APP_AT[i], fps, config: { damping: 14, stiffness: 130 } });
        const c = i % cols;
        const r = Math.floor(i / cols);
        return (
          <div key={a.label} style={{ position: "absolute", left: pad + c * (w + gap), top: top + r * (h + 130), transform: `translateY(${(1 - s) * 140}px)`, opacity: Math.min(1, s * 1.5) }}>
            <Arch width={w} height={h} color={a.color}>
              {a.render(w, h)}
            </Arch>
            <Label size={portrait ? 32 : 28} color={a.color} style={{ marginTop: 26, textAlign: "center" }}>
              {a.label}
            </Label>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ----------------------------------------------------------- 4. trust */

const STAMPS = [
  { ring: "SECURE BY DEFAULT · SECURITY SCANS · ", title: "Secure", src: "stills/security.png", pos: "50% 25%", color: FOREST },
  { ring: "READY FOR GOOGLE · AI SEO · BACKLINKS · ", title: "Google-ready", src: "stills/seo.png", pos: "50% 45%", color: OCHRE },
  { ring: "YOUR OWN DOMAIN · BUSINESS EMAIL · ", title: "Your domain", src: "stills/domains.png", pos: "60% 10%", color: CLAY },
];

/** A round stamp: a rotating ring of words around a disc with a product detail. */
const Stamp = ({ ring, src, pos, color, size, t }: { ring: string; src: string; pos: string; color: string; size: number; t: number }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: t, fps, config: { damping: 10, stiffness: 120 } });
  const r = size / 2 - 34;
  const id = `ring${ring.length}`;
  return (
    <div style={{ width: size, height: size, position: "relative", transform: `scale(${s}) rotate(${(1 - s) * -40}deg)` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 999, background: color }} />
      <svg width={size} height={size} style={{ position: "absolute", inset: 0, transform: `rotate(${t * 0.8}deg)` }}>
        <defs>
          <path id={id} d={`M${size / 2},${size / 2} m-${r},0 a${r},${r} 0 1,1 ${r * 2},0 a${r},${r} 0 1,1 -${r * 2},0`} />
        </defs>
        <text fontFamily={FONT} fontSize={size * 0.065} fontWeight={700} letterSpacing={size * 0.012} fill={PAPER}>
          <textPath href={`#${id}`}>{ring.repeat(2)}</textPath>
        </text>
      </svg>
      <div style={{ position: "absolute", inset: size * 0.2, borderRadius: 999, overflow: "hidden", border: `6px solid ${PAPER}`, background: "#111" }}>
        <Img src={asset(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
      </div>
    </div>
  );
};

const Trust = () => {
  const f = useCurrentFrame();
  const { width, height, portrait } = useLayout();
  const g = f + F.trust;
  const size = portrait ? 400 : 470;
  return (
    <AbsoluteFill style={{ background: "#efe3cd" }}>
      <Paper />
      <div style={{ position: "absolute", top: portrait ? height * 0.05 : height * 0.07, width, textAlign: "center" }}>
        <Serif text="Built in, not bolted on." at={2} size={portrait ? 110 : 110} italicWord={3} />
      </div>
      {STAMPS.map((s, i) => {
        const x = portrait ? width * [0.32, 0.68, 0.32][i] : width * (0.2 + i * 0.3);
        const y = portrait ? height * [0.33, 0.57, 0.81][i] : height * 0.58;
        return (
          <div key={s.title} style={{ position: "absolute", left: x - size / 2, top: y - size / 2 }}>
            <Stamp {...s} size={size} t={g - TRUST_AT[i]} />
            <div style={{ position: "absolute", top: size + 10, width: size, textAlign: "center", fontFamily: SERIF, fontSize: portrait ? 56 : 52, fontWeight: 600, letterSpacing: "-0.03em", opacity: prog(g, TRUST_AT[i] + 8, 10) }}>{s.title}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- 5. pay */

const CURRENCIES = ["NGN", "KES", "GHS", "XAF", "ZAR", "UGX"];

const Pay = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { width, height, portrait } = useLayout();
  const g = f + F.pay;
  const sheets = [
    { src: "stills/pay-momo.png", h: 410, label: "Mobile money" },
    { src: "stills/pay-mpesa.png", h: 410, label: "M-Pesa" },
    { src: "stills/pay-card.png", h: 455, label: "Card" },
  ];
  const archW = portrait ? width * 0.28 : width * 0.165;
  const archH = archW * 1.5;
  return (
    <AbsoluteFill style={{ background: FOREST, color: PAPER }}>
      <div style={{ position: "absolute", top: portrait ? height * 0.05 : height * 0.08, left: portrait ? width * 0.07 : width * 0.06, width: portrait ? width * 0.86 : width * 0.34 }}>
        <Label color={OCHRE} size={portrait ? 30 : 26}>
          Get paid
        </Label>
        <Serif text="The way your customers already pay." at={4} size={portrait ? 104 : 92} color={PAPER} italicWord={4} style={{ marginTop: 18 }} />
      </div>
      <div style={{ position: "absolute", left: portrait ? width * 0.07 : width * 0.06, top: portrait ? height * 0.34 : height * 0.7, display: "flex", flexWrap: "wrap", gap: 16, width: portrait ? width * 0.86 : width * 0.34 }}>
        {CURRENCIES.map((c, i) => {
          const s = spring({ frame: f - 30 - i * 5, fps, config: { damping: 13, stiffness: 160 } });
          return (
            <div key={c} style={{ transform: `scale(${s})`, padding: "12px 24px", borderRadius: 999, border: `2px solid ${OCHRE}`, color: PAPER, fontSize: portrait ? 34 : 30, fontWeight: 600 }}>
              {c}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", right: portrait ? width * 0.04 : width * 0.05, top: portrait ? height * 0.48 : height * 0.18, display: "flex", gap: portrait ? 26 : 36 }}>
        {sheets.map((s, i) => {
          const p = spring({ frame: g - PAY_AT[i], fps, config: { damping: 13, stiffness: 130 } });
          return (
            <div key={s.src} style={{ transform: `translateY(${(1 - p) * 160}px)`, opacity: Math.min(1, p * 1.6) }}>
              <Arch width={archW} height={archH} color={[CLAY, OCHRE, INDIGO][i]} style={{ boxShadow: `0 30px 60px rgba(0,0,0,0.35), 0 0 0 8px ${PAPER}` }}>
                <Img src={asset(s.src)} style={{ position: "absolute", left: 0, top: archH * 0.12, width: archW, height: (archW * s.h) / 336 }} />
              </Arch>
              <Label size={portrait ? 28 : 26} color={PAPER} style={{ marginTop: 24, textAlign: "center" }}>
                {s.label}
              </Label>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- 6. end */

const End = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { width, height, portrait } = useLayout();
  const markH = portrait ? 240 : 190;
  const k = markH / MARK.height;
  const markW = MARK.width * k;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
      <Band size={portrait ? 60 : 56} count={Math.ceil(width / 56) + 1} seed="end1" style={{ position: "absolute", top: 0, left: 0 }} />
      <div style={{ position: "relative", width: markW, height: markH }}>
        {MARK.pieces.map((p, i) => {
          const s = spring({ frame: f - 6 - i * 3, fps, config: { damping: 14, stiffness: 120, mass: 0.8 } });
          return (
            <Img
              key={p.src}
              src={asset(p.src)}
              style={{ position: "absolute", left: p.x * k + p.from[0] * 260 * (1 - s), top: p.y * k + p.from[1] * 200 * (1 - s), width: p.w * k, height: p.h * k, transform: `rotate(${(1 - s) * p.from[0] * 40}deg)`, opacity: Math.min(1, s * 2) }}
            />
          );
        })}
      </div>
      <div style={{ marginTop: 26, fontSize: portrait ? 140 : 128, fontWeight: 700, letterSpacing: "-0.055em", opacity: prog(f, 14, 12) }}>
        BuilDozify<span style={{ color: ORANGE }}>.</span>
      </div>
      <Serif text="Built for builders." at={40} size={portrait ? 84 : 76} italicWord={2} style={{ marginTop: 10, textAlign: "center" }} />
      <div style={{ marginTop: 40, padding: portrait ? "24px 56px" : "20px 52px", borderRadius: 999, background: CLAY, color: PAPER, fontSize: portrait ? 46 : 40, fontWeight: 700, opacity: prog(f, 70, 12), transform: `scale(${1 + Math.max(0, Math.sin((f - 90) / 8)) * 0.03})` }}>
        Start today at buildozify.com
      </div>
      <Band size={portrait ? 60 : 56} count={Math.ceil(width / 56) + 1} seed="end2" style={{ position: "absolute", bottom: 0, left: 0 }} />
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
    for (let k = -4; k <= 4; k++) sum += speaking(f + k) ? 0.14 : 0.3;
    return sum / 9;
  };
  return (
    <>
      <Html5Audio src={asset("music-africa.wav")} volume={music} />
      {VO_AT.map((at, i) => (
        <Sequence key={at} from={at} layout="none">
          <Html5Audio src={asset(`vo-africa/${String(i).padStart(2, "0")}.wav`)} volume={1} />
        </Sequence>
      ))}
      {[F.describe, F.apps, F.trust, F.pay, F.end].map((at) => (
        <Sfx key={at} at={at - 12} src="whoosh_01.wav" volume={0.25} />
      ))}
      {[...APP_AT, ...TRUST_AT, ...PAY_AT].map((at) => (
        <Sfx key={at} at={at} src="pop_01.wav" volume={0.2} />
      ))}
      <Sfx at={F.end + 8} src="kalimba-Ab5.wav" volume={0.35} />
    </>
  );
};
