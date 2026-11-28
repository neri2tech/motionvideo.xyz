import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Html5Audio, Img, interpolate, random, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { asset, BLUE, FONT, INK, MARK, ORANGE, PEACH } from "./brand";
import { Character, type Look } from "./Character";
import { C, PUBLISH, SEND, STEP_AT, VO_AT, VO_SECONDS } from "./crew";
import { MOUTH } from "./crew-mouth";
import { Chip, Phone } from "./Everyone";
import { prog, useLayout } from "./kit";

/**
 * "Kemi's Bakery": a story film, about 43 s. Kemi bakes the best bread in
 * Lagos but has no website. One night she describes the app she needs to
 * BuilDozify, and out of her laptop rolls the crew: five little bulldozer
 * robots in hard hats (Plan, Design, Code, Test, Grow). They build her app on
 * a construction site, a robot jumps on Publish, the app rockets into the
 * dawn on her own domain, and by morning the orders pour in, paid with mobile
 * money. Ends on "What will you build?" and the logo.
 */
export const BuildozifyCrew = () => (
  <AbsoluteFill style={{ background: "#14163a", fontFamily: FONT, overflow: "hidden" }}>
    <Sequence from={C.night} durationInFrames={C.prompt - C.night}>
      <Night />
    </Sequence>
    <Sequence from={C.prompt} durationInFrames={C.burst - C.prompt}>
      <Prompt />
    </Sequence>
    <Sequence from={C.burst} durationInFrames={C.build - C.burst}>
      <Burst />
    </Sequence>
    <Sequence from={C.build} durationInFrames={C.launch - C.build}>
      <Build />
    </Sequence>
    <Sequence from={C.launch} durationInFrames={C.morning - C.launch}>
      <Launch />
    </Sequence>
    <Sequence from={C.morning} durationInFrames={C.end - C.morning}>
      <Morning />
    </Sequence>
    <Sequence from={C.end}>
      <EndCard />
    </Sequence>
    <Soundtrack />
  </AbsoluteFill>
);

/* ------------------------------------------------------------ the cast */

const KEMI: Look = {
  skin: "#7d4a2c",
  hair: "#1a110d",
  style: "chef",
  top: "#e2552b",
  trim: "#ffb15c",
  bottom: "#3a2a3e",
  shoes: "#2a1d18",
  outfit: "apron",
  earrings: "#ffcf5a",
};

/** Kemi's pose at global frame f: breathing, blinking, and talking along to her lines. */
const kemiPose = (f: number, extra: { wave?: number; look?: number } = {}) => {
  let mouth = 0;
  for (const line of [1, 6]) {
    const local = f - VO_AT[line];
    if (local >= 0 && local < MOUTH[line].length) mouth = MOUTH[line][local];
  }
  const bf = f % 97;
  return {
    mouth,
    blink: bf < 3 ? 1 - Math.sin((bf / 3) * Math.PI) : 1,
    breath: Math.sin(f / 22),
    tilt: Math.sin(f / 30) * (mouth > 0.05 ? 4 : 2),
    ...extra,
  };
};

type Tool = "blueprint" | "roller" | "brick" | "magnifier" | "sign";
type Face = "normal" | "happy" | "wow" | "focus";

/** The crew, in the order they work. */
const CREW: { name: string; color: string; tool: Tool; done: string }[] = [
  { name: "Plan", color: BLUE, tool: "blueprint", done: "Planned" },
  { name: "Design", color: "#ff7eb0", tool: "roller", done: "Designed" },
  { name: "Code", color: ORANGE, tool: "brick", done: "Coded" },
  { name: "Test", color: "#16b06a", tool: "magnifier", done: "Tested & secured" },
  { name: "Grow", color: "#8b5cf6", tool: "sign", done: "Ready for Google" },
];

const ToolArt = ({ tool, color }: { tool: Tool; color: string }) => {
  switch (tool) {
    case "blueprint":
      return (
        <g>
          <rect x={-14} y={-10} width={28} height={70} rx={12} fill="#cfe0ff" stroke="#2f5bd8" strokeWidth={4} />
          <path d="M-6,4 L6,4 M-6,18 L6,18 M-6,32 L6,32" stroke="#2f5bd8" strokeWidth={3} />
        </g>
      );
    case "roller":
      return (
        <g>
          <rect x={-4} y={-6} width={8} height={50} fill="#7a6a5a" />
          <rect x={-30} y={40} width={60} height={26} rx={12} fill={PEACH} stroke="#e06a8f" strokeWidth={4} />
        </g>
      );
    case "brick":
      return (
        <g>
          <rect x={-34} y={0} width={68} height={46} rx={8} fill="#ffb15c" stroke="#c4561c" strokeWidth={4} />
          <text x={0} y={32} fontSize={24} fontWeight={800} textAnchor="middle" fill="#7a2e0c" fontFamily="ui-monospace, monospace">
            {"</>"}
          </text>
        </g>
      );
    case "magnifier":
      return (
        <g>
          <rect x={-5} y={0} width={10} height={36} rx={5} fill="#2a2838" />
          <circle cx={0} cy={56} r={24} fill="rgba(200,255,230,0.6)" stroke="#2a2838" strokeWidth={7} />
        </g>
      );
    case "sign":
      return (
        <g>
          <rect x={-4} y={-30} width={8} height={90} fill="#6b5a4a" />
          <rect x={-40} y={-74} width={80} height={52} rx={10} fill="#fff" stroke={color} strokeWidth={5} />
          <path d="M-26,-34 L-10,-46 L4,-40 L24,-62" stroke="#16a34a" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14,-64 L26,-64 L26,-52" stroke="#16a34a" strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      );
    default:
      return null;
  }
};

/** A little bulldozer robot in a hard hat (canvas 300x380). */
const Bot = ({
  color,
  tool,
  height,
  face = "normal",
  arm = 0,
  roll = 0,
  blink = 1,
  talk = 0,
}: {
  color: string;
  tool: Tool;
  height: number;
  face?: Face;
  arm?: number;
  roll?: number;
  blink?: number;
  talk?: number;
}) => {
  const led = "#7ef3ff";
  const eye = (x: number) => {
    if (face === "happy") return <path key={x} d={`M${x - 16},128 Q${x},104 ${x + 16},128`} stroke={led} strokeWidth={9} fill="none" strokeLinecap="round" />;
    if (face === "wow") return <circle key={x} cx={x} cy={120} r={15} fill="none" stroke={led} strokeWidth={8} />;
    if (face === "focus") return <rect key={x} x={x - 16} y={116} width={32} height={10} rx={5} fill={led} />;
    return <rect key={x} x={x - 11} y={120 - 17 * blink} width={22} height={34 * blink + 2} rx={11} fill={led} />;
  };
  return (
    <svg viewBox="0 0 300 380" width={(height * 300) / 380} height={height} style={{ overflow: "visible", display: "block" }}>
      <ellipse cx={150} cy={372} rx={120} ry={12} fill="rgba(0,0,0,0.25)" />
      {/* treads */}
      <rect x={44} y={300} width={212} height={64} rx={32} fill="#262433" />
      {[86, 150, 214].map((x) => (
        <g key={x} transform={`rotate(${roll} ${x} 332)`}>
          <circle cx={x} cy={332} r={22} fill="#4a4760" />
          <path d={`M${x - 14},332 L${x + 14},332 M${x},318 L${x},346`} stroke="#262433" strokeWidth={5} />
        </g>
      ))}
      {/* left arm, waving free */}
      <g transform={`rotate(${-20 - arm * 0.4} 76 226)`}>
        <rect x={20} y={216} width={64} height={20} rx={10} fill="#3a3850" />
        <circle cx={22} cy={226} r={16} fill="#3a3850" />
      </g>
      {/* body */}
      <rect x={68} y={186} width={164} height={126} rx={32} fill={color} />
      <rect x={104} y={214} width={92} height={68} rx={16} fill="rgba(255,255,255,0.88)" />
      <rect x={118} y={238} width={64} height={8} rx={4} fill={color} />
      <rect x={118} y={254} width={40} height={8} rx={4} fill={color} opacity={0.6} />
      {/* neck and head */}
      <rect x={134} y={168} width={32} height={26} fill="#3a3850" />
      <rect x={48} y={58} width={204} height={122} rx={46} fill="#f4f3fb" />
      <rect x={66} y={74} width={168} height={92} rx={32} fill="#141428" />
      {[116, 184].map(eye)}
      <rect x={150 - 14 - talk * 10} y={150 - talk * 5} width={28 + talk * 20} height={6 + talk * 10} rx={4} fill={led} opacity={0.9} />
      {/* hard hat */}
      <path d="M62,66 C62,10 238,10 238,66 Z" fill="#ffc531" />
      <rect x={36} y={58} width={228} height={18} rx={9} fill="#f0a800" />
      <rect x={140} y={16} width={20} height={44} rx={8} fill="#ffda6b" />
      {/* right arm with the tool */}
      <g transform={`rotate(${arm} 226 226)`}>
        <rect x={216} y={216} width={70} height={20} rx={10} fill="#3a3850" />
        <g transform="translate(286 226)">
          <ToolArt tool={tool} color={color} />
        </g>
        <circle cx={286} cy={226} r={15} fill="#3a3850" />
      </g>
    </svg>
  );
};

/** A crew member at global frame f: idle bob, blink, a hop and a tool swing on `act`. */
const CrewBot = ({ i, height, act, cheer = 0, face }: { i: number; height: number; act?: number; cheer?: number; face?: Face }) => {
  const f = useCurrentFrame();
  const g = f + i * 17;
  const t = act === undefined ? -1 : f - act;
  const hop = t >= 0 && t < 16 ? Math.sin((t / 16) * Math.PI) * height * 0.14 : 0;
  const swing = t >= 0 && t < 26 ? Math.sin((t / 26) * Math.PI * 2) * 45 : 0;
  const bob = Math.sin(g / 9) * 3 + (cheer ? Math.abs(Math.sin(g / 6)) * height * 0.06 * cheer : 0);
  const bf = g % 83;
  const working = t >= 0 && t < 40;
  return (
    <div style={{ transform: `translateY(${-hop - bob}px)` }}>
      <Bot
        color={CREW[i].color}
        tool={CREW[i].tool}
        height={height}
        face={face ?? (working ? "happy" : cheer ? "happy" : "normal")}
        arm={swing + (cheer ? Math.sin(g / 5) * 25 * cheer : 0)}
        roll={g * 6}
        blink={bf < 3 ? 0.1 : 1}
        talk={working ? Math.abs(Math.sin(t / 2.5)) : 0}
      />
    </div>
  );
};

/* -------------------------------------------------------- bits of scenery */

const Loaf = ({ w, tone = "#c8803e" }: { w: number; tone?: string }) => (
  <svg viewBox="0 0 120 70" width={w} height={(w * 70) / 120} style={{ display: "block", overflow: "visible" }}>
    <ellipse cx={60} cy={66} rx={54} ry={6} fill="rgba(0,0,0,0.2)" />
    <path d="M8,56 C4,20 34,6 60,6 C86,6 116,20 112,56 Z" fill={tone} />
    {[34, 58, 82].map((x) => (
      <path key={x} d={`M${x - 8},22 Q${x},14 ${x + 10},26`} stroke="#f6d39a" strokeWidth={6} fill="none" strokeLinecap="round" />
    ))}
  </svg>
);

const Stars = () => {
  const { width, height } = useLayout();
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 40 }, (_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: random(`sx${i}`) * width,
            top: random(`sy${i}`) * height * 0.6,
            width: 4,
            height: 4,
            borderRadius: 9,
            background: "#fff",
            opacity: 0.3 + 0.5 * Math.abs(Math.sin(f / 20 + i)),
          }}
        />
      ))}
    </>
  );
};

/** Big words that bounce in one by one. */
const Title = ({ words, at, size, color = "#fff", style }: { words: string[]; at: number; size: number; color?: string; style?: CSSProperties }) => {
  const f = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  return (
    <div style={{ position: "absolute", width, textAlign: "center", fontSize: size, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1.02, color, ...style }}>
      {words.map((w, i) => {
        const s = spring({ frame: f - at - i * 4, fps, config: { damping: 12, stiffness: 160 } });
        return (
          <span key={`${w}${i}`} style={{ display: "inline-block", marginRight: "0.22em", opacity: Math.min(1, s * 2), transform: `translateY(${(1 - s) * 60}px) scale(${0.7 + s * 0.3})` }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

/* --------------------------------------------------------- 1. the night */

const MESSAGES = ["Can I order online?", "Do you deliver?", "Can I pay with MoMo?"];

const Night = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { width, height, portrait } = useLayout();
  const L = <T,>(a: T, b: T) => (portrait ? b : a);
  const push = 1 + f * 0.00025;
  const counterY = height * L(0.7, 0.72);
  const sign = interpolate(f, [4, 6, 9, 11, 14], [0, 1, 0.3, 1, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #1b1f4f 0%, #2a2466 70%, #3a2a5a 100%)", transform: `scale(${push})` }}>
      {/* the window and the moon */}
      <div style={{ position: "absolute", left: width * L(0.6, 0.1), top: height * L(0.08, 0.05), width: width * L(0.32, 0.8), height: height * L(0.42, 0.22), borderRadius: 30, overflow: "hidden", border: "14px solid #5a3a2a", background: "linear-gradient(#0b1030, #22306b)" }}>
        <Stars />
        <div style={{ position: "absolute", right: "14%", top: "16%", width: 110, height: 110, borderRadius: 99, background: "#fff6d6", boxShadow: "0 0 60px 20px rgba(255,240,200,0.35)" }} />
        <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 14, background: "#5a3a2a" }} />
      </div>
      {/* the neon sign */}
      <div
        style={{
          position: "absolute",
          left: width * L(0.07, 0.08),
          top: height * L(0.12, 0.3),
          fontSize: L(96, 104),
          fontWeight: 800,
          letterSpacing: "-0.04em",
          color: "#ffd9c2",
          opacity: sign,
          textShadow: `0 0 12px ${ORANGE}, 0 0 40px ${ORANGE}, 0 0 80px #ff3d7f`,
          lineHeight: 1,
        }}
      >
        Kemi's
        <br />
        Bakery
      </div>
      {/* warm lamps */}
      {[0.3, 0.52].map((x) => (
        <div key={x} style={{ position: "absolute", left: width * x, top: 0 }}>
          <div style={{ marginLeft: 10, width: 4, height: height * 0.14, background: "#111" }} />
          <div style={{ width: 24, height: 24, borderRadius: 99, background: "#ffe2a8", boxShadow: "0 0 80px 50px rgba(255,190,110,0.35)" }} />
        </div>
      ))}
      {/* Kemi behind the counter */}
      <div style={{ position: "absolute", left: width * L(0.36, 0.5) - 225, top: counterY - 560 }}>
        <Character look={KEMI} pose={kemiPose(f, { look: f > VO_AT[1] ? 1 : 0 })} height={900} />
      </div>
      <div style={{ position: "absolute", left: 0, top: counterY, width, height: height - counterY, background: "linear-gradient(#a8683c, #7a4a2a)" }} />
      <div style={{ position: "absolute", left: 0, top: counterY, width, height: 22, background: "#d9955c" }} />
      {/* bread on the counter */}
      <div style={{ position: "absolute", left: width * L(0.04, 0.05), top: counterY - 96, display: "flex", gap: 18 }}>
        <Loaf w={L(150, 160)} />
        <Loaf w={L(120, 130)} tone="#b86f30" />
      </div>
      <div style={{ position: "absolute", left: width * L(0.58, 0.62), top: counterY - 80, display: "flex", gap: 14 }}>
        <Loaf w={L(110, 120)} tone="#d0904a" />
        {portrait ? null : <Loaf w={140} />}
      </div>
      <Chip t={f - 40} color="#ffc531" style={{ position: "absolute", left: width * L(0.05, 0.08), top: counterY + L(70, 80) }} size={L(40, 44)}>
        Best bread in Lagos
      </Chip>
      <Chip t={f - 118} color="#ff4d4d" style={{ position: "absolute", left: width * L(0.05, 0.08), top: counterY + L(160, 180) }} size={L(40, 44)}>
        Website: none
      </Chip>
      {/* customers asking, from off screen */}
      {MESSAGES.map((m, i) => {
        const s = spring({ frame: f - (VO_AT[1] + 6 + i * 20), fps, config: { damping: 13, stiffness: 150 } });
        return (
          <div
            key={m}
            style={{
              position: "absolute",
              right: width * L(0.04, 0.05),
              top: height * L(0.52, 0.07) + i * L(92, 104),
              transform: `translateX(${(1 - s) * 1000}px)`,
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "18px 26px",
              borderRadius: 30,
              borderBottomRightRadius: 6,
              background: "#fff",
              boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
              fontSize: L(36, 40),
              fontWeight: 600,
              color: INK,
            }}
          >
            <div style={{ width: 40, height: 40, borderRadius: 99, background: ["#6dd3ff", "#ffb15c", "#b39bff"][i] }} />
            {m}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------- 2. the prompt */

const ASK = "A bakery app with online orders and mobile money";
const TYPE_FROM = 11;
const CPS = 12.5;

/** BuilDozify's composer, rebuilt in its dark theme at 1000x560. */
export const Composer = () => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.min(ASK.length, Math.floor(((f - TYPE_FROM) / 30) * CPS)));
  const press = SEND - C.prompt;
  const pressed = f >= press && f < press + 6;
  const ready = n === ASK.length;
  return (
    <div style={{ width: 1000, height: 560, background: "radial-gradient(ellipse at 50% 90%, #13304a 0%, #08080c 70%)", position: "relative", color: "#fff", fontFamily: FONT }}>
      <div style={{ position: "absolute", left: 30, top: 24, display: "flex", alignItems: "center", gap: 10, fontSize: 20, fontWeight: 700 }}>
        <Img src={asset("brand/mark.png")} style={{ height: 26 }} /> BuilDozify<span style={{ color: ORANGE }}>.</span>
      </div>
      <div style={{ position: "absolute", top: 90, width: 1000, textAlign: "center", fontSize: 50, fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1.05 }}>
        Build Web & Mobile
        <br />
        Apps with{" "}
        <span style={{ padding: "0 8px", border: "2px solid #c9a7ff", borderRadius: 10, boxShadow: "0 0 18px rgba(170,120,255,0.6)" }}>AI</span>
      </div>
      <div style={{ position: "absolute", left: 160, top: 262, display: "flex" }}>
        <div style={{ padding: "8px 16px", borderRadius: "12px 12px 0 0", border: "1.5px solid #e8e8ee", borderBottom: "none", background: "#111", display: "flex", gap: 8 }}>
          <span style={{ padding: "6px 12px", borderRadius: 8, background: "#2a2a2f", fontSize: 15 }}>Web app</span>
          <span style={{ padding: "6px 12px", fontSize: 15, color: "#9a9aa5" }}>Mobile app</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 160, top: 310, width: 680, height: 160, borderRadius: "0 14px 14px 14px", border: "1.5px solid #e8e8ee", background: "#151517" }}>
        <div style={{ padding: "18px 20px", fontSize: 22, color: n ? "#fff" : "#8a8a94", letterSpacing: "-0.01em" }}>
          {n ? ASK.slice(0, n) : "Describe an application or feature to build..."}
          {n && !ready ? <span style={{ display: "inline-block", width: 2, height: 24, marginLeft: 2, background: "#fff", verticalAlign: -4 }} /> : null}
        </div>
        <div style={{ position: "absolute", left: 20, bottom: 16, display: "flex", gap: 26, fontSize: 16, color: "#b8b8c2" }}>
          <span>+</span>
          <span>Default model ⌄</span>
          <span>Plan</span>
        </div>
        <div
          style={{
            position: "absolute",
            right: 14,
            bottom: 12,
            width: 44,
            height: 44,
            borderRadius: 10,
            display: "grid",
            placeItems: "center",
            fontSize: 24,
            fontWeight: 700,
            background: ready ? "#fff" : "#5a5a62",
            color: ready ? "#111" : "#ddd",
            transform: `scale(${pressed ? 0.86 : 1})`,
            boxShadow: ready ? `0 0 ${20 + Math.sin(f / 3) * 8}px rgba(255,255,255,0.5)` : "none",
          }}
        >
          ↑
        </div>
      </div>
    </div>
  );
};

const Prompt = () => {
  const f = useCurrentFrame();
  const { width, height, portrait } = useLayout();
  const L = <T,>(a: T, b: T) => (portrait ? b : a);
  const press = SEND - C.prompt;
  const flash = interpolate(f, [press + 4, press + 12, press + 25], [0, 1, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lapW = width * L(0.62, 0.94);
  const k = (lapW * 0.94) / 1000;
  const zoom = 1 + prog(f, 0, 140) * 0.05;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 60% 45%, #3a2d6b 0%, #14163a 70%)" }}>
      <div style={{ position: "absolute", left: width * L(0.6, 0.5), top: height * L(0.46, 0.33), transform: `translate(-50%, -50%) scale(${zoom})` }}>
        <div style={{ width: lapW, padding: lapW * 0.03, borderRadius: lapW * 0.03, background: "#1c1b22", boxShadow: "0 40px 120px rgba(0,0,0,0.5)" }}>
          <div style={{ width: lapW * 0.94, height: 560 * k, overflow: "hidden", borderRadius: 8, position: "relative" }}>
            <div style={{ zoom: k } as CSSProperties}>
              <Composer />
            </div>
            <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, #fff 0%, #ffe8c9 40%, rgba(255,200,120,0) 75%)", opacity: flash }} />
          </div>
        </div>
        <div style={{ width: lapW * 1.12, marginLeft: -lapW * 0.06, height: lapW * 0.03, borderRadius: `0 0 ${lapW * 0.03}px ${lapW * 0.03}px`, background: "linear-gradient(#d9d8e0, #a9a8b4)" }} />
      </div>
      <div style={{ position: "absolute", left: width * L(0.13, 0.5) - 210, top: height * L(0.98, 0.99) - 840 * L(0.96, 0.98) }}>
        <Character look={KEMI} pose={kemiPose(f + C.prompt, { look: L(1, 0) })} height={840} />
      </div>
      {portrait ? null : (
        <div style={{ position: "absolute", left: width * 0.33, top: height * 0.84, width: width * 0.6, height: 40, borderRadius: 20, background: "#5a3a2a" }} />
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------- 3. the crew */

const Burst = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { width, height, portrait } = useLayout();
  const L = <T,>(a: T, b: T) => (portrait ? b : a);
  const botH = L(300, 300);
  const spots = CREW.map((_, i) =>
    portrait
      ? { x: width * [0.2, 0.5, 0.8, 0.33, 0.67][i], y: height * (i < 3 ? 0.6 : 0.82) }
      : { x: width * (0.14 + i * 0.18), y: height * 0.86 },
  );
  const origin = { x: width / 2, y: height * L(0.55, 0.45) };
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #ffb15c 0%, #c4447a 30%, #2a1f5e 70%, #14163a 100%)" }}>
      <AbsoluteFill
        style={{
          background: "repeating-conic-gradient(from 0deg at 50% 55%, rgba(255,255,255,0.10) 0deg 8deg, transparent 8deg 20deg)",
          transform: `rotate(${f * 0.4}deg) scale(2)`,
          opacity: 0.8,
        }}
      />
      <Title words={["The", "crew", "clocks", "in."]} at={VO_AT[3] - C.burst - 6} size={L(150, 140)} style={{ top: height * L(0.1, 0.16) }} />
      {CREW.map((bot, i) => {
        const s = spring({ frame: f - i * 5, fps, config: { damping: 14, stiffness: 90 } });
        const x = interpolate(s, [0, 1], [origin.x, spots[i].x]);
        const y = interpolate(s, [0, 1], [origin.y, spots[i].y]) - Math.sin(Math.min(1, s) * Math.PI) * height * 0.25;
        const tag = spring({ frame: f - 30 - i * 6, fps, config: { damping: 12, stiffness: 170 } });
        return (
          <div key={bot.name} style={{ position: "absolute", left: x - (botH * 300) / 380 / 2, top: y - botH, transform: `scale(${0.3 + Math.min(1, s) * 0.7}) rotate(${(1 - Math.min(1, s)) * (i - 2) * 40}deg)` }}>
            <CrewBot i={i} height={botH} cheer={f > 30 ? 0.6 : 0} face={f > 26 ? "happy" : "wow"} />
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: botH + 8,
                transform: `translateX(-50%) scale(${tag})`,
                padding: "8px 22px",
                borderRadius: 99,
                background: bot.color,
                color: "#fff",
                fontSize: 34,
                fontWeight: 700,
                whiteSpace: "nowrap",
              }}
            >
              {bot.name}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ----------------------------------------------------- the bakery app */

const MENU = [
  { name: "Agege bread", note: "Soft, fresh at 6 am", price: "₦800", tone: "#d0904a" },
  { name: "Puff-puff (10)", note: "Warm and sugared", price: "₦500", tone: "#e8a94e" },
  { name: "Meat pie", note: "Flaky, peppery", price: "₦700", tone: "#c8803e" },
  { name: "Celebration cake", note: "Order a day ahead", price: "₦15,000", tone: "#ff8fb1" },
];

/**
 * Kemi's app, 390x844 like a phone. `t` is frames since the build began; each
 * crew step changes it: wireframe, colour, content, a security check, Google.
 */
export const Bakery = ({ t, done = false }: { t: number; done?: boolean }) => {
  const at = (i: number) => STEP_AT[i] - C.build;
  const plan = done ? 1 : prog(t, at(0) - 4, 16);
  const design = done ? 1 : prog(t, at(1), 18);
  const code = (k: number) => (done ? 1 : prog(t, at(2) + k * 3, 10));
  const scan = done ? 2 : interpolate(t, [at(3), at(3) + 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const wire: CSSProperties = { border: "3px dashed #6a8cff", borderRadius: 18, opacity: plan };
  const text = (k: number): CSSProperties => ({ opacity: code(k), transform: `translateY(${(1 - code(k)) * -40}px)` });
  const blocks = [
    { top: 52, h: 46 },
    { top: 112, h: 190 },
    { top: 320, h: 34 },
    ...MENU.map((_, i) => ({ top: 366 + i * 86, h: 74 })),
    { top: 728, h: 60 },
  ];
  return (
    <div style={{ width: 390, height: 844, position: "relative", background: "#0f1534", fontFamily: FONT, overflow: "hidden" }}>
      {/* blueprint */}
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(106,140,255,0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(106,140,255,0.25) 1px, transparent 1px)", backgroundSize: "26px 26px", opacity: plan }} />
      {blocks.map((b, i) => (
        <div key={i} style={{ position: "absolute", left: 20, right: 20, top: b.top, height: b.h, ...wire, opacity: Math.min(plan, prog(t, at(0) - 4 + i * 2, 8)) * (done ? 0 : 1) }} />
      ))}
      {/* the designed, coded app, painted in from the top */}
      <div style={{ position: "absolute", inset: 0, background: "#fff8ef", clipPath: `inset(0 0 ${(1 - design) * 100}% 0)`, color: INK }}>
        <div style={{ position: "absolute", left: 20, right: 20, top: 52, height: 46, display: "flex", alignItems: "center", gap: 10, ...text(0) }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: `linear-gradient(135deg, ${ORANGE}, #ffb15c)` }} />
          <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.03em" }}>Kemi's Bakery</div>
          <div style={{ marginLeft: "auto", padding: "8px 12px", borderRadius: 99, background: INK, color: "#fff", fontSize: 13, fontWeight: 600 }}>Cart · 2</div>
        </div>
        <div style={{ position: "absolute", left: 20, right: 20, top: 112, height: 190, borderRadius: 26, background: "linear-gradient(135deg, #ffb15c, #f0722a)", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 22, top: 24, color: "#fff", ...text(1) }}>
            <div style={{ fontSize: 13, opacity: 0.9 }}>Order by 7 am · pick up by 8</div>
            <div style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.05, marginTop: 8, letterSpacing: "-0.04em" }}>
              Fresh from
              <br />
              the oven
            </div>
            <div style={{ marginTop: 14, display: "inline-block", padding: "8px 14px", borderRadius: 99, background: "#fff", color: "#c4561c", fontSize: 14, fontWeight: 700 }}>Order now</div>
          </div>
          <div style={{ position: "absolute", right: -10, bottom: 14, ...text(2) }}>
            <Loaf w={170} tone="#a8622a" />
          </div>
        </div>
        <div style={{ position: "absolute", left: 22, top: 322, fontSize: 19, fontWeight: 800, ...text(3) }}>Today's menu</div>
        {MENU.map((m, i) => (
          <div key={m.name} style={{ position: "absolute", left: 20, right: 20, top: 366 + i * 86, height: 74, borderRadius: 18, background: "#fff", boxShadow: "0 6px 18px rgba(90,50,10,0.08)", display: "flex", alignItems: "center", gap: 12, padding: "0 12px" }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: "#fff1e0", display: "grid", placeItems: "center", ...text(4 + i) }}>
              <Loaf w={40} tone={m.tone} />
            </div>
            <div style={text(4 + i)}>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{m.name}</div>
              <div style={{ fontSize: 12, color: "#8a7a6a" }}>{m.note}</div>
            </div>
            <div style={{ marginLeft: "auto", fontSize: 16, fontWeight: 800, color: "#c4561c", ...text(4 + i) }}>{m.price}</div>
            <div style={{ width: 30, height: 30, borderRadius: 99, background: ORANGE, color: "#fff", display: "grid", placeItems: "center", fontWeight: 800, ...text(4 + i) }}>+</div>
          </div>
        ))}
        <div style={{ position: "absolute", left: 20, right: 20, top: 728, height: 60, borderRadius: 20, background: INK, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontSize: 17, fontWeight: 700, ...text(9) }}>
          Checkout · Pay with
          <span style={{ padding: "3px 8px", borderRadius: 6, background: "#ffcc00", color: INK, fontSize: 13, fontWeight: 800 }}>MoMo</span>
        </div>
      </div>
      {/* the security scan */}
      {scan > 0 && scan < 1 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: scan * 844 - 60, height: 60, background: "linear-gradient(transparent, rgba(22,176,106,0.45))", borderBottom: "3px solid #16b06a" }} />
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------- 4. the build */

const Site = ({ children }: { children?: ReactNode }) => {
  const { width, height, portrait } = useLayout();
  const ground = height * (portrait ? 0.9 : 0.86);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #1d1747 0%, #3b2a6e 60%, #6b3a6e 100%)" }}>
      <Stars />
      {/* a crane in the background */}
      <svg style={{ position: "absolute", left: width * (portrait ? 0.62 : 0.74), top: height * 0.08 }} width={420} height={ground - height * 0.08} viewBox={`0 0 420 ${ground - height * 0.08}`}>
        <g stroke="#5b4a9a" strokeWidth={10} fill="none">
          <path d={`M60,${ground} L60,40 M100,${ground} L100,40`} />
          {Array.from({ length: 14 }, (_, i) => (
            <path key={i} d={`M60,${60 + i * 60} L100,${100 + i * 60}`} />
          ))}
          <path d="M0,40 L420,40 M80,40 L80,0 M80,0 L380,40" />
          <path d="M330,40 L330,170" strokeWidth={4} />
        </g>
        <rect x={310} y={170} width={40} height={30} rx={6} fill="#ffc531" />
      </svg>
      {/* floodlights */}
      {[0.1, 0.9].map((x) => (
        <div key={x} style={{ position: "absolute", left: width * x - 300, top: -200, width: 600, height: ground + 200, background: "conic-gradient(from 160deg at 50% 0%, transparent 0deg, rgba(255,230,170,0.16) 20deg, transparent 40deg)" }} />
      ))}
      <div style={{ position: "absolute", left: 0, top: ground, width, height: height - ground, background: "#2a2240" }} />
      <div style={{ position: "absolute", left: 0, top: ground, width, height: 26, background: "repeating-linear-gradient(-45deg, #ffc531 0 30px, #1a1a1a 30px 60px)" }} />
      {children}
    </AbsoluteFill>
  );
};

const Build = () => {
  const f = useCurrentFrame();
  const { width, height, portrait } = useLayout();
  const L = <T,>(a: T, b: T) => (portrait ? b : a);
  const ground = height * L(0.86, 0.9);
  const phoneH = L(820, 1000);
  const botH = L(250, 200);
  const at = (i: number) => STEP_AT[i] - C.build;
  const spots = portrait ? CREW.map((_, i) => width * (0.1 + i * 0.2)) : [0.07, 0.19, 0.31, 0.72, 0.86].map((x) => width * x);
  const secure = spring({ frame: f - at(3) - 24, fps: 30, config: { damping: 12, stiffness: 160 } });
  return (
    <Site>
      {/* scaffolding */}
      <div style={{ position: "absolute", left: width / 2 - phoneH * 0.33, top: ground - phoneH - 60, width: phoneH * 0.66, height: phoneH + 60, border: "8px solid #8a7ab8", borderBottom: "none", borderRadius: 8, opacity: 1 - prog(f, at(4), 20) }}>
        {[0.33, 0.66].map((y) => (
          <div key={y} style={{ position: "absolute", left: 0, right: 0, top: `${y * 100}%`, height: 8, background: "#8a7ab8" }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: width / 2, top: ground - phoneH / 2 - L(30, 160), transform: "translate(-50%, -50%)" }}>
        <Phone height={phoneH}>
          <Bakery t={f} />
        </Phone>
        <div style={{ position: "absolute", right: -40, top: phoneH * 0.12, transform: `scale(${Math.max(0, secure)})` }}>
          <div style={{ width: 120, height: 120, borderRadius: 40, background: "#16b06a", color: "#fff", display: "grid", placeItems: "center", fontSize: 64, fontWeight: 800, boxShadow: "0 20px 40px rgba(0,0,0,0.35)" }}>✓</div>
        </div>
        <Chip t={f - at(3) - 30} color="#16b06a" style={{ position: "absolute", left: L(330, 300), top: phoneH * 0.4 }} size={L(34, 38)}>
          Security scan passed
        </Chip>
        <Chip t={f - at(4)} color="#8b5cf6" style={{ position: "absolute", left: L(330, 300), top: phoneH * 0.52 }} size={L(34, 38)}>
          SEO ready · Google ↑
        </Chip>
      </div>
      {CREW.map((bot, i) => {
        const done = spring({ frame: f - at(i), fps: 30, config: { damping: 12, stiffness: 170 } });
        return (
          <div key={bot.name} style={{ position: "absolute", left: spots[i] - (botH * 300) / 380 / 2, top: ground - botH + 10 }}>
            <CrewBot i={i} height={botH} act={at(i)} cheer={f > at(4) + 40 ? 0.6 : 0} face={f < at(i) ? "focus" : undefined} />
            {f >= at(i) ? (
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  bottom: botH + 14 + (portrait ? (i % 2) * 52 : 0),
                  transform: `translateX(-50%) scale(${done})`,
                  padding: "10px 20px",
                  borderRadius: 99,
                  background: "#fff",
                  color: INK,
                  fontSize: L(28, 22),
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  boxShadow: "0 14px 30px rgba(0,0,0,0.3)",
                }}
              >
                <span style={{ color: bot.color }}>✓</span> {bot.done}
              </div>
            ) : null}
          </div>
        );
      })}
    </Site>
  );
};

/* ------------------------------------------------------- 5. the launch */

const Launch = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { width, height, portrait } = useLayout();
  const L = <T,>(a: T, b: T) => (portrait ? b : a);
  const press = PUBLISH - C.launch;
  const dawn = prog(f, press, 90);
  const ground = height * L(0.88, 0.9);
  const lift = spring({ frame: f - press - 4, fps, config: { damping: 16, stiffness: 60 } });
  const phoneH = L(640, 860);
  const phoneY = interpolate(lift, [0, 1], [ground + phoneH * 0.6, height * L(0.47, 0.42)]);
  const pushed = f >= press && f < press + 8;
  const url = "kemisbakery.com";
  const typed = Math.max(0, Math.min(url.length, Math.floor((f - press - 40) / 2)));
  const live = spring({ frame: f - press - 40 - url.length * 2 - 4, fps, config: { damping: 12, stiffness: 170 } });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #1d1747 0%, #3b2a6e 60%, #6b3a6e 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #6fc3ff 0%, #ffd2a1 70%, #ffb07a 100%)", opacity: dawn }} />
      <div style={{ position: "absolute", left: width * 0.5 - 160, top: interpolate(dawn, [0, 1], [height, height * L(0.6, 0.62)]), width: 320, height: 320, borderRadius: 999, background: "radial-gradient(circle, #fff6c9, #ffc35a)", boxShadow: "0 0 160px 60px rgba(255,200,100,0.5)" }} />
      <div style={{ position: "absolute", left: 0, top: ground, width, height: height - ground, background: "#2a2240" }} />
      <div style={{ position: "absolute", left: 0, top: ground, width, height: height - ground, background: "#e9d6b8", opacity: dawn }} />
      {/* the smoke trail */}
      {Array.from({ length: 16 }, (_, i) => {
        const t = f - press - 4 - i * 2;
        if (t < 0) return null;
        const r = 40 + t * 3;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: width / 2 - r + (random(`smk${i}`) - 0.5) * 120,
              top: ground - r * 0.4 - i * 10,
              width: r * 2,
              height: r * 2,
              borderRadius: 999,
              background: "#fff",
              opacity: Math.max(0, 0.8 - t / 40),
            }}
          />
        );
      })}
      <div style={{ position: "absolute", left: width / 2, top: phoneY, transform: `translate(-50%, -50%) rotate(${(1 - lift) * 8}deg)` }}>
        <Phone height={phoneH}>
          <Bakery t={0} done />
        </Phone>
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: -L(90, 110),
            transform: `translateX(-50%) scale(${typed ? 1 : 0})`,
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "14px 26px",
            borderRadius: 99,
            background: "#fff",
            boxShadow: "0 20px 50px rgba(0,0,0,0.2)",
            fontSize: L(36, 42),
            fontWeight: 700,
            color: INK,
            whiteSpace: "nowrap",
          }}
        >
          {url.slice(0, typed)}
          <span style={{ transform: `scale(${live})`, padding: "4px 14px", borderRadius: 99, background: "#16a34a", color: "#fff", fontSize: L(26, 30) }}>Live</span>
        </div>
      </div>
      {/* the Publish button, and Code jumping on it */}
      <div style={{ position: "absolute", left: width / 2, top: ground, transform: `translate(-50%, -100%) translateY(${lift * 400}px)` }}>
        <div style={{ padding: `${pushed ? 18 : 28}px 70px`, marginTop: pushed ? 10 : 0, borderRadius: 30, background: `linear-gradient(${ORANGE}, #e04f10)`, boxShadow: `0 ${pushed ? 4 : 14}px 0 #9a3208`, color: "#fff", fontSize: L(56, 60), fontWeight: 800, letterSpacing: "-0.03em" }}>Publish</div>
      </div>
      {CREW.map((bot, i) => {
        const side = i < 2 ? -1 : 1;
        const isCode = i === 2;
        const jump = interpolate(f, [press - 20, press - 8, press], [0, 1, 0.75], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const x = isCode ? width / 2 + interpolate(f, [press - 20, press], [width * 0.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : width / 2 + side * width * L(0.18 + (i % 2) * 0.13, 0.2 + (i % 2) * 0.16);
        const y = isCode ? ground - 140 - Math.sin(jump * Math.PI) * 160 - (f >= press ? -lift * 400 : 0) : ground;
        const h = L(220, 190);
        return (
          <div key={bot.name} style={{ position: "absolute", left: x - (h * 300) / 380 / 2, top: y - h + 10 }}>
            <CrewBot i={i} height={h} cheer={f > press + 10 ? 1 : 0} />
          </div>
        );
      })}
      <Confetti at={press + 40} />
    </AbsoluteFill>
  );
};

const Confetti = ({ at }: { at: number }) => {
  const f = useCurrentFrame();
  const { width, height } = useLayout();
  const t = f - at;
  if (t < 0) return null;
  const colors = [BLUE, ORANGE, PEACH, "#ffc531", "#16b06a", "#8b5cf6"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 80 }, (_, i) => {
        const vx = (random(`vx${i}`) - 0.5) * 30;
        const vy = -18 - random(`vy${i}`) * 22;
        const x = width / 2 + vx * t;
        const y = height * 0.45 + vy * t + 0.6 * t * t;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 18, height: 30, borderRadius: 4, background: colors[i % colors.length], transform: `rotate(${t * (8 + i)}deg)`, opacity: y > height ? 0 : 1 }} />
        );
      })}
    </AbsoluteFill>
  );
};

/* --------------------------------------------------- 6. the morning rush */

const ORDERS = [
  { item: "Agege bread ×4", price: "₦3,200", pay: "MTN MoMo", tint: "#ffcc00" },
  { item: "Puff-puff ×10", price: "₦5,000", pay: "M-Pesa", tint: "#4ade80" },
  { item: "Meat pie ×6", price: "₦4,200", pay: "Orange Money", tint: "#ff7a00" },
  { item: "Celebration cake", price: "₦15,000", pay: "Card", tint: "#93c5fd" },
  { item: "Agege bread ×2", price: "₦1,600", pay: "MTN MoMo", tint: "#ffcc00" },
];
const ORDER_FROM = 32;
const ORDER_EVERY = 16;

const Morning = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { width, height, portrait } = useLayout();
  const L = <T,>(a: T, b: T) => (portrait ? b : a);
  const g = f + C.morning;
  const ground = height * L(0.86, 0.9);
  const count = Math.round(interpolate(f, [ORDER_FROM, 140], [0, 52], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const ask = VO_AT[7] - C.morning;
  const shopX = width * L(0.04, 0.04);
  const shopW = width * L(0.46, 0.92);
  const shopTop = ground - height * L(0.62, 0.36);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #8fd3ff 0%, #dff2ff 60%, #fff3e0 100%)" }}>
      {/* the shop front */}
      <div style={{ position: "absolute", left: shopX, top: shopTop, width: shopW, height: ground - shopTop, background: "#fff1df", borderRadius: "20px 20px 0 0", boxShadow: "0 0 0 8px #e7c9a6 inset" }}>
        <div style={{ position: "absolute", left: -20, right: -20, top: 70, height: 90, background: `repeating-linear-gradient(90deg, ${ORANGE} 0 60px, #fff 60px 120px)`, borderRadius: "0 0 30px 30px" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 10, textAlign: "center", fontSize: L(54, 60), fontWeight: 800, color: "#a8441a", letterSpacing: "-0.04em" }}>Kemi's Bakery</div>
        <div style={{ position: "absolute", left: "8%", top: 200, width: "40%", height: "36%", borderRadius: 16, background: "#bfe6ff", border: "10px solid #a8683c", display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 6, paddingBottom: 8 }}>
          <Loaf w={L(90, 100)} />
          <Loaf w={L(70, 80)} tone="#b86f30" />
        </div>
        <div style={{ position: "absolute", right: "10%", bottom: 0, width: "26%", height: "48%", borderRadius: "16px 16px 0 0", background: "#7a4a2a" }} />
      </div>
      {/* the crew on the awning */}
      {CREW.map((bot, i) => (
        <div key={bot.name} style={{ position: "absolute", left: shopX + shopW * (0.12 + i * 0.18) - 50, top: shopTop - 20 }}>
          <CrewBot i={i} height={L(110, 110)} cheer={0.8} />
        </div>
      ))}
      {/* Kemi, delighted */}
      <div style={{ position: "absolute", left: width * L(0.52, 0.74) - L(780, 600) * 0.25, top: ground - L(780, 600) * 0.985 }}>
        <Character look={KEMI} pose={kemiPose(g, { wave: f > 20 && f < 70 ? Math.abs(Math.sin(f / 6)) : 0 })} height={L(780, 600)} />
      </div>
      {/* the orders coming in */}
      <div
        style={{
          position: "absolute",
          left: width * L(0.82, 0.5),
          top: height * L(0.57, 0.25),
          transform: `translate(-50%, -50%) translateY(${portrait ? -prog(f, ask - 6, 14) * height * 0.5 : 0}px)`,
        }}
      >
        <Phone height={L(760, 760)}>
          <div style={{ width: 390, height: 844, background: "#f5f3ff", fontFamily: FONT, position: "relative" }}>
            <div style={{ padding: "64px 22px 0", fontSize: 15, color: "#6b6f85" }}>Kemi's Bakery · Orders</div>
            <div style={{ padding: "6px 22px", fontSize: 64, fontWeight: 800, letterSpacing: "-0.05em", color: INK }}>{count}</div>
            <div style={{ padding: "0 22px", fontSize: 15, color: "#16a34a", fontWeight: 600 }}>orders today, all paid</div>
            {ORDERS.map((o, i) => {
              const s = spring({ frame: f - ORDER_FROM - i * ORDER_EVERY, fps, config: { damping: 14, stiffness: 160 } });
              const slot = ORDERS.length - 1 - i;
              return (
                <div
                  key={`${o.item}${i}`}
                  style={{
                    position: "absolute",
                    left: 16,
                    right: 16,
                    top: 220 + slot * 112,
                    height: 98,
                    borderRadius: 20,
                    background: "#fff",
                    boxShadow: "0 8px 24px rgba(40,20,90,0.08)",
                    padding: "14px 16px",
                    transform: `translateX(${(1 - s) * 420}px)`,
                    opacity: s > 0.01 ? 1 : 0,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 700, color: INK }}>
                    {o.item}
                    <span>{o.price}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, fontSize: 14, color: "#6b6f85" }}>
                    <span style={{ padding: "3px 9px", borderRadius: 6, background: o.tint, color: INK, fontWeight: 700 }}>{o.pay}</span>
                    Paid
                    <span style={{ marginLeft: "auto", width: 24, height: 24, borderRadius: 99, background: "#16a34a", color: "#fff", display: "grid", placeItems: "center", fontSize: 13 }}>✓</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Phone>
      </div>
      <Title words={["What", "will", "you", "build?"]} at={ask} size={L(130, 120)} color={INK} style={{ top: height * L(0.02, 0.12), textShadow: "0 6px 0 #fff" }} />
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------- the end */

const EndCard = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { portrait, width, height } = useLayout();
  const markH = portrait ? 260 : 200;
  const k = markH / MARK.height;
  const markW = MARK.width * k;
  const botH = portrait ? 190 : 170;
  return (
    <AbsoluteFill style={{ background: "#fffaf3", clipPath: `circle(${prog(f, 0, 16) * 120}% at 50% 50%)`, alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
      <div style={{ position: "relative", width: markW, height: markH, marginTop: portrait ? -height * 0.1 : -height * 0.12 }}>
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
      <div style={{ marginTop: 30, fontSize: portrait ? 130 : 116, fontWeight: 700, letterSpacing: "-0.055em", color: INK, opacity: prog(f, 16, 14) }}>
        BuilDozify<span style={{ color: ORANGE }}>.</span>
      </div>
      <div style={{ marginTop: 14, fontSize: portrait ? 50 : 44, color: "#6b6577", letterSpacing: "-0.02em", opacity: prog(f, 24, 14) }}>Describe it. Build it. Launch it.</div>
      <div style={{ marginTop: 36, padding: "18px 44px", borderRadius: 999, background: ORANGE, color: "#fff", fontSize: portrait ? 46 : 40, fontWeight: 700, opacity: prog(f, 36, 14), transform: `scale(${1 + Math.max(0, Math.sin((f - 60) / 8)) * 0.03})` }}>
        Start building at buildozify.com
      </div>
      <div style={{ position: "absolute", bottom: portrait ? height * 0.06 : 0, display: "flex", gap: portrait ? 10 : 50 }}>
        {CREW.map((bot, i) => {
          const s = spring({ frame: f - 40 - i * 4, fps, config: { damping: 12, stiffness: 150 } });
          return (
            <div key={bot.name} style={{ transform: `translateY(${(1 - s) * 300}px)` }}>
              <CrewBot i={i} height={botH} cheer={0.7} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ soundtrack */

const Sfx = ({ at, src, volume = 0.4 }: { at: number; src: string; volume?: number }) => (
  <Sequence from={Math.round(at)} durationInFrames={60} layout="none">
    <Html5Audio src={asset(`sfx/${src}`)} volume={volume} />
  </Sequence>
);

const speaking = (f: number) => VO_AT.some((at, i) => f >= at - 6 && f <= at + VO_SECONDS[i] * 30 + 6);

const Soundtrack = () => {
  const music = (f: number) => {
    let sum = 0;
    for (let k = -4; k <= 4; k++) sum += speaking(f + k) ? 0.12 : 0.28;
    return sum / 9;
  };
  const keys: number[] = [];
  for (let i = 1; i <= ASK.length; i += 2) keys.push(C.prompt + TYPE_FROM + (i / CPS) * 30);
  return (
    <>
      <Html5Audio src={asset("music-crew.wav")} volume={music} />
      {VO_AT.map((at, i) => (
        <Sequence key={at} from={at} layout="none">
          <Html5Audio src={asset(`vo-crew/${String(i).padStart(2, "0")}.wav`)} volume={1} />
        </Sequence>
      ))}
      <Sfx at={40} src="pop_01.wav" volume={0.25} />
      <Sfx at={118} src="pop_01.wav" volume={0.25} />
      {MESSAGES.map((_, i) => (
        <Sfx key={i} at={VO_AT[1] + 6 + i * 20} src="ding.wav" volume={0.12} />
      ))}
      {keys.map((k, i) => (
        <Sfx key={k} at={k} src={`keypress_0${(i % 3) + 1}.wav`} volume={0.12} />
      ))}
      <Sfx at={SEND} src="click_02.wav" volume={0.45} />
      <Sfx at={SEND + 6} src="whoosh_01.wav" volume={0.35} />
      {CREW.map((_, i) => (
        <Sfx key={i} at={C.burst + 4 + i * 5} src={`chirp_${(i % 3) + 1}.wav`} volume={0.18} />
      ))}
      {STEP_AT.map((s, i) => (
        <Sfx key={s} at={s} src={`chirp_${(i % 3) + 1}.wav`} volume={0.16} />
      ))}
      <Sfx at={STEP_AT[3] + 24} src="pop_01.wav" volume={0.3} />
      <Sfx at={PUBLISH} src="click_02.wav" volume={0.5} />
      <Sfx at={PUBLISH + 4} src="rocket.wav" volume={0.35} />
      <Sfx at={PUBLISH + 40} src="kalimba-Ab5.wav" volume={0.3} />
      {ORDERS.map((_, i) => (
        <Sfx key={i} at={C.morning + ORDER_FROM + i * ORDER_EVERY} src="ding.wav" volume={0.16} />
      ))}
      <Sfx at={C.end + 8} src="whoosh_01.wav" volume={0.2} />
      {CREW.map((_, i) => (
        <Sfx key={`e${i}`} at={C.end + 40 + i * 4} src={`chirp_${(i % 3) + 1}.wav`} volume={0.1} />
      ))}
    </>
  );
};
