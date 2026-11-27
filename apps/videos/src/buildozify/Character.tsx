import type { ReactNode } from "react";

/**
 * Flat cartoon people for BuildozifyEveryone, drawn in SVG on a 400x800
 * canvas (head at the top, feet at the bottom). Everything that moves is a
 * prop, so a scene drives the character frame by frame: `mouth` (0 closed to
 * 1 open, from the voice), `blink`, `wave` (0 to 1, raises the right arm),
 * `tilt` (head, degrees) and `breath`.
 */
export type Look = {
  skin: string;
  hair: string;
  style: "gele" | "afro" | "bun" | "fade" | "braids" | "grey" | "chef";
  top: string;
  /** Second colour of the outfit: pattern, collar, lapel, hoodie strings. */
  trim: string;
  bottom: string;
  shoes: string;
  outfit: "wrapper" | "hoodie" | "tee" | "shirt" | "blazer" | "suit" | "apron";
  glasses?: boolean;
  beard?: boolean;
  headphones?: boolean;
  earrings?: string;
};

export type Pose = {
  mouth?: number;
  blink?: number;
  wave?: number;
  tilt?: number;
  breath?: number;
  /** -1 looks left, 1 looks right. */
  look?: number;
};

const shade = (hex: string, k: number) => {
  const n = Number.parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * k))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

const HairBack = ({ look }: { look: Look }) => {
  const h = look.hair;
  switch (look.style) {
    case "afro":
      return (
        <g fill={h}>
          <circle cx={200} cy={150} r={122} />
          <circle cx={112} cy={190} r={58} />
          <circle cx={288} cy={190} r={58} />
        </g>
      );
    case "bun":
      return (
        <g fill={h}>
          <circle cx={200} cy={62} r={48} />
          <ellipse cx={200} cy={178} rx={104} ry={114} />
        </g>
      );
    case "braids":
      return (
        <g fill={h}>
          <ellipse cx={200} cy={176} rx={106} ry={116} />
          {[-1, 1].map((s) => (
            <g key={s}>
              <rect x={200 + s * 92 - 22} y={170} width={44} height={250} rx={22} />
              <rect x={200 + s * 70 - 18} y={200} width={36} height={230} rx={18} />
            </g>
          ))}
        </g>
      );
    default:
      return null;
  }
};

const HairFront = ({ look }: { look: Look }) => {
  const h = look.hair;
  switch (look.style) {
    case "gele":
      // A tall, folded head wrap in the outfit's fabric.
      return (
        <g>
          <path d="M96,168 C86,70 150,24 214,30 C292,36 330,90 306,166 C268,120 140,120 96,168 Z" fill={look.top} />
          <path d="M110,140 C150,96 250,92 300,132" stroke={look.trim} strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d="M130,92 C170,64 236,62 278,88" stroke={look.trim} strokeWidth={10} fill="none" strokeLinecap="round" />
          <path d="M268,60 C318,30 352,58 330,96 C318,80 296,70 268,60 Z" fill={shade(look.top, 0.85)} />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={140 + i * 32} cy={118 - Math.sin(i) * 8} r={6} fill="#fff" opacity={0.7} />
          ))}
        </g>
      );
    case "afro":
      return <path d="M112,150 C130,96 270,96 288,150 C270,122 130,122 112,150 Z" fill={h} />;
    case "bun":
    case "braids":
      return <path d="M100,186 C96,92 160,70 200,70 C246,70 306,92 300,186 C282,128 232,112 200,112 C164,112 118,128 100,186 Z" fill={h} />;
    case "fade":
      return <path d="M106,170 C104,96 160,74 200,74 C244,74 298,96 294,170 C280,122 240,108 200,108 C160,108 122,122 106,170 Z" fill={h} />;
    case "chef":
      // short hair under a tall, puffy chef's hat
      return (
        <g>
          <path d="M106,170 C104,110 150,92 200,92 C250,92 296,110 294,170 C280,134 240,124 200,124 C160,124 120,134 106,170 Z" fill={h} />
          <rect x={118} y={78} width={164} height={52} rx={14} fill="#fff" stroke="#e6e1da" strokeWidth={4} />
          <circle cx={140} cy={44} r={44} fill="#fff" />
          <circle cx={200} cy={22} r={52} fill="#fff" />
          <circle cx={260} cy={44} r={44} fill="#fff" />
          <rect x={112} y={40} width={176} height={60} fill="#fff" />
          <path d="M150,84 L150,126 M200,84 L200,126 M250,84 L250,126" stroke="#ece6de" strokeWidth={4} />
        </g>
      );
    case "grey":
      return (
        <g fill={h}>
          <path d="M104,196 C98,150 112,126 132,118 C122,146 122,172 128,200 Z" />
          <path d="M296,196 C302,150 288,126 268,118 C278,146 278,172 272,200 Z" />
        </g>
      );
    default:
      return null;
  }
};

const Face = ({ look, pose }: { look: Look; pose: Pose }) => {
  const m = Math.max(0, Math.min(1, pose.mouth ?? 0));
  const b = pose.blink ?? 1;
  const lx = (pose.look ?? 0) * 5;
  const dark = "#1d1414";
  const lip = shade(look.skin, 0.62);
  const brow = 6 + m * 4;
  return (
    <g>
      {/* ears */}
      <circle cx={108} cy={198} r={20} fill={look.skin} />
      <circle cx={292} cy={198} r={20} fill={look.skin} />
      {look.earrings ? (
        <>
          <circle cx={106} cy={226} r={8} fill={look.earrings} />
          <circle cx={294} cy={226} r={8} fill={look.earrings} />
        </>
      ) : null}
      {/* head */}
      <ellipse cx={200} cy={186} rx={94} ry={104} fill={look.skin} />
      {/* cheeks */}
      <ellipse cx={146} cy={228} rx={20} ry={12} fill="#ff7a6b" opacity={0.28} />
      <ellipse cx={254} cy={228} rx={20} ry={12} fill="#ff7a6b" opacity={0.28} />
      {/* brows */}
      <path d={`M146,${178 - brow} Q164,${168 - brow} 182,${176 - brow}`} stroke={dark} strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d={`M218,${176 - brow} Q236,${168 - brow} 254,${178 - brow}`} stroke={dark} strokeWidth={7} fill="none" strokeLinecap="round" />
      {/* eyes */}
      {[164, 236].map((x) => (
        <g key={x}>
          <ellipse cx={x + lx} cy={196} rx={11} ry={14 * b + 0.8} fill={dark} />
          {b > 0.4 ? <circle cx={x + lx + 4} cy={191} r={4} fill="#fff" /> : null}
        </g>
      ))}
      {look.glasses ? (
        <g stroke="#232028" strokeWidth={6} fill="rgba(255,255,255,0.14)">
          <rect x={132} y={168} width={62} height={52} rx={18} />
          <rect x={206} y={168} width={62} height={52} rx={18} />
          <path d="M194,190 L206,190" fill="none" />
        </g>
      ) : null}
      {/* nose */}
      <path d="M194,212 Q200,228 210,220" stroke={shade(look.skin, 0.72)} strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* beard and moustache */}
      {look.beard ? (
        <path
          d="M110,206 C112,276 160,300 200,300 C240,300 288,276 290,206 C280,246 256,262 200,262 C144,262 120,246 110,206 Z"
          fill={look.style === "grey" ? "#d9d6d0" : look.hair}
        />
      ) : null}
      {look.style === "grey" ? <path d="M170,240 Q200,226 230,240 Q200,236 170,240 Z" fill="#d9d6d0" stroke="#d9d6d0" strokeWidth={8} strokeLinejoin="round" /> : null}
      {/* mouth: a smile that opens with the voice */}
      {m < 0.06 ? (
        <path d="M178,246 Q200,262 222,246" stroke={lip} strokeWidth={7} fill="none" strokeLinecap="round" />
      ) : (
        <g>
          <path d={`M176,244 Q200,${250 - m * 2} 224,244 Q${222 - m * 4},${252 + m * 30} 200,${254 + m * 32} Q${178 + m * 4},${252 + m * 30} 176,244 Z`} fill="#5a1d24" stroke={lip} strokeWidth={4} strokeLinejoin="round" />
          {m > 0.35 ? <ellipse cx={200} cy={250 + m * 26} rx={12} ry={5 + m * 4} fill="#e06b7a" /> : null}
          <path d="M184,247 Q200,251 216,247" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.9} />
        </g>
      )}
    </g>
  );
};

const Arm = ({ x, side, look, raise }: { x: number; side: -1 | 1; look: Look; raise: number }) => {
  // side -1 is the character's right arm (screen left); it does the waving.
  const angle = side === -1 ? 12 + raise * 138 : -12;
  const sleeve = look.outfit === "tee" ? 70 : look.outfit === "wrapper" ? 96 : 190;
  return (
    <g transform={`rotate(${side * -1 * angle} ${x} 350)`}>
      <rect x={x - 24} y={340} width={48} height={210} rx={24} fill={look.skin} />
      <rect x={x - 27} y={334} width={54} height={sleeve} rx={26} fill={look.outfit === "suit" || look.outfit === "blazer" ? look.top : look.top} />
      <circle cx={x} cy={560} r={27} fill={look.skin} />
    </g>
  );
};

const Body = ({ look }: { look: Look }) => {
  const torso = "M108,340 C120,312 160,300 200,300 C240,300 280,312 292,340 L310,610 C250,630 150,630 90,610 Z";
  return (
    <g>
      {/* legs and shoes */}
      <rect x={124} y={590} width={68} height={190} rx={26} fill={look.bottom} />
      <rect x={208} y={590} width={68} height={190} rx={26} fill={look.bottom} />
      <ellipse cx={152} cy={784} rx={46} ry={20} fill={look.shoes} />
      <ellipse cx={248} cy={784} rx={46} ry={20} fill={look.shoes} />
      {/* neck */}
      <rect x={174} y={262} width={52} height={60} rx={18} fill={shade(look.skin, 0.88)} />
      <path d={torso} fill={look.top} />
      {look.outfit === "wrapper" ? (
        <g>
          {/* ankara pattern and a wrapper skirt */}
          {[0, 1, 2, 3, 4, 5].map((r) =>
            [0, 1, 2, 3].map((c) => <circle key={`${r}-${c}`} cx={132 + c * 46 + (r % 2) * 23} cy={360 + r * 44} r={11} fill={look.trim} opacity={0.9} />),
          )}
          <path d="M92,520 L308,520 L322,770 C250,790 150,790 78,770 Z" fill={shade(look.top, 0.82)} />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${96 + i * 4},${560 + i * 50} L${304 - i * 4 + 10},${560 + i * 50}`} stroke={look.trim} strokeWidth={10} strokeLinecap="round" />
          ))}
        </g>
      ) : null}
      {look.outfit === "hoodie" ? (
        <g>
          <path d="M140,310 C150,350 250,350 260,310" stroke={shade(look.top, 0.8)} strokeWidth={22} fill="none" strokeLinecap="round" />
          <path d="M178,340 L174,410 M222,340 L226,410" stroke={look.trim} strokeWidth={6} strokeLinecap="round" />
          <rect x={140} y={480} width={120} height={70} rx={20} fill={shade(look.top, 0.88)} />
          <path d="M120,330 L132,600 M280,330 L268,600" stroke={look.trim} strokeWidth={16} strokeLinecap="round" opacity={0.85} />
        </g>
      ) : null}
      {look.outfit === "apron" ? (
        <g>
          <path d="M150,330 L250,330 L262,600 C220,612 180,612 138,600 Z" fill="#fff" />
          <path d="M150,330 C150,300 170,296 176,300 M250,330 C250,300 230,296 224,300" stroke="#fff" strokeWidth={8} fill="none" />
          <rect x={170} y={470} width={60} height={46} rx={10} fill="none" stroke={look.trim} strokeWidth={5} />
          <path d="M120,440 L150,440 M250,440 L280,440" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
          <circle cx={200} cy={390} r={16} fill={look.trim} opacity={0.9} />
        </g>
      ) : null}
      {look.outfit === "tee" ? <path d="M160,306 Q200,336 240,306" stroke={look.trim} strokeWidth={10} fill="none" strokeLinecap="round" /> : null}
      {look.outfit === "shirt" ? (
        <g>
          <path d="M160,302 L200,350 L240,302 L226,296 L200,326 L174,296 Z" fill={look.trim} />
          <path d="M200,350 L200,600" stroke={shade(look.top, 0.8)} strokeWidth={4} />
          {[380, 440, 500, 560].map((y) => (
            <circle key={y} cx={200} cy={y} r={5} fill={look.trim} />
          ))}
          <rect x={226} y={380} width={46} height={40} rx={8} fill={shade(look.top, 0.9)} />
        </g>
      ) : null}
      {look.outfit === "blazer" || look.outfit === "suit" ? (
        <g>
          <path d="M170,300 L200,420 L230,300 Z" fill={look.outfit === "suit" ? "#fff" : look.trim} />
          {look.outfit === "suit" ? <path d="M192,316 L208,316 L214,420 L200,440 L186,420 Z" fill="#d63a3a" /> : null}
          <path d="M160,304 L200,440 L150,420 L128,340 Z" fill={shade(look.top, 0.82)} />
          <path d="M240,304 L200,440 L250,420 L272,340 Z" fill={shade(look.top, 0.82)} />
          <circle cx={200} cy={480} r={7} fill={shade(look.top, 0.6)} />
          <circle cx={200} cy={530} r={7} fill={shade(look.top, 0.6)} />
        </g>
      ) : null}
      {look.headphones ? (
        <path d="M128,300 C130,350 270,350 272,300" stroke="#26232d" strokeWidth={22} fill="none" strokeLinecap="round" />
      ) : null}
    </g>
  );
};

/** One character; `height` sets the drawn size (the canvas is 400x800). */
export const Character = ({ look, pose = {}, height, children }: { look: Look; pose?: Pose; height: number; children?: ReactNode }) => {
  const breath = pose.breath ?? 0;
  return (
    <svg viewBox="0 0 400 800" width={(height * 400) / 800} height={height} style={{ overflow: "visible", display: "block" }}>
      <ellipse cx={200} cy={796} rx={150} ry={20} fill="rgba(20,16,40,0.16)" />
      <g transform={`translate(0 ${-breath * 4}) scale(1 ${1 + breath * 0.006})`} style={{ transformOrigin: "200px 790px" }}>
        <Arm x={292} side={1} look={look} raise={0} />
        <Body look={look} />
        <Arm x={108} side={-1} look={look} raise={pose.wave ?? 0} />
        <g transform={`rotate(${pose.tilt ?? 0} 200 290)`}>
          <HairBack look={look} />
          <Face look={look} pose={pose} />
          <HairFront look={look} />
        </g>
        {children}
      </g>
    </svg>
  );
};

/** The cast, in story order. */
export const CAST = {
  amaka: {
    name: "Amaka",
    role: "Market vendor",
    look: { skin: "#8a5432", hair: "#1c1310", style: "gele", top: "#f06a25", trim: "#ffd23f", bottom: "#a8441a", shoes: "#5b2a14", outfit: "wrapper", earrings: "#ffd23f" },
  },
  tunde: {
    name: "Tunde",
    role: "Student",
    look: { skin: "#6e4128", hair: "#17100d", style: "afro", top: "#2f6bff", trim: "#dfe8ff", bottom: "#27324d", shoes: "#f4f4f4", outfit: "hoodie" },
  },
  zara: {
    name: "Zara",
    role: "Software developer",
    look: { skin: "#a8714a", hair: "#2a1a12", style: "bun", top: "#7a4dff", trim: "#cbb8ff", bottom: "#23202e", shoes: "#ff6b8b", outfit: "tee", glasses: true, headphones: true },
  },
  kwame: {
    name: "Kwame",
    role: "SEO expert",
    look: { skin: "#5c3520", hair: "#120c0a", style: "fade", top: "#10a36b", trim: "#e9fff4", bottom: "#2b2f38", shoes: "#3a2a20", outfit: "shirt", beard: true },
  },
  ife: {
    name: "Ife",
    role: "Freelance web agency",
    look: { skin: "#93603c", hair: "#1a110d", style: "braids", top: "#ff5f8f", trim: "#fff1f5", bottom: "#2c2a3a", shoes: "#ffcf5a", outfit: "blazer", earrings: "#ffcf5a" },
  },
  mensah: {
    name: "Dr. Mensah",
    role: "School principal",
    look: { skin: "#6a3f27", hair: "#d9d6d0", style: "grey", top: "#1f2a52", trim: "#ffffff", bottom: "#1a2244", shoes: "#1b1b1f", outfit: "suit", glasses: true, beard: false },
  },
} satisfies Record<string, { name: string; role: string; look: Look }>;

export type Who = keyof typeof CAST;
export const ORDER: Who[] = ["amaka", "tunde", "zara", "kwame", "ife", "mensah"];
