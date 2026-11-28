import { loadFont } from "@remotion/fonts";
import { createContext, type CSSProperties, type ReactNode, useContext } from "react";
import { AbsoluteFill, Html5Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { asset, BLUE, FONT, MARK, ORANGE, PEACH } from "./brand";
import { EASE, useLayout } from "./kit";
import data from "./docs.json";

/**
 * BuilDozify docs lessons: one short video per section of buildozify.com/docs
 * (14 lessons), each a title card, three or four steps and an end card, in
 * the Story voice (public/buildozify/vo-docs). It is the Tutorial engine with
 * the cut passed in: docs.json holds every lesson, and <BuildozifyDocs
 * lesson={n} /> plays one. Shots play a file from public/buildozify (a
 * segment of a screen recording in docs/, or a capture in tut/) sped up to
 * fit: playbackRate = span / len.
 */

type Shot = { file: string; span: number; len: number; zoom: number[]; px: number; label?: string };
type Scene = { kind: string; at: number; len: number; kicker?: string; text?: string; hi?: string[]; lines?: string[]; shots?: Shot[] };
type Cut = { n: number; slug: string; name: string; done: number; music: string; voAt: number[]; voSeconds: number[]; voFiles: string[]; scenes: Scene[] };

export const DOCS_FPS = 30;
const s = (sec: number) => Math.round(sec * DOCS_FPS);
export const DOCS = data.lessons as unknown as Cut[];
export const docsDuration = (lesson: number) => s(DOCS[lesson - 1].done);
const CutCtx = createContext<Cut>(DOCS[0]);
const useCut = () => useContext(CutCtx);

const DISPLAY = "Anton";
loadFont({ family: DISPLAY, url: staticFile("buildozify/fonts/Anton-Regular.woff2"), weight: "400", display: "block" });

const WARM: CSSProperties = { backgroundImage: `linear-gradient(90deg, ${PEACH} 0%, ${ORANGE} 100%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" };
/** Recording frame size; all three recordings are about 1364x648. */
const REC_W = 1364;
const REC_H = 648;

const useT = () => useCurrentFrame() / DOCS_FPS;
const pr = (t: number, a: number, d: number) => interpolate(t, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });
const pop = (t: number, a: number) => interpolate(t, [a, a + 0.16, a + 0.28], [0, 1.08, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export const BuildozifyDocs = ({ lesson }: { lesson: number }) => {
  const cut = DOCS[lesson - 1];
  return (
    <CutCtx.Provider value={cut}>
      <AbsoluteFill style={{ fontFamily: FONT, color: "#fff", overflow: "hidden" }}>
        <Stage />
        {cut.scenes.map((sc) => (
          <Sequence key={sc.at} from={s(sc.at)} durationInFrames={s(sc.at + sc.len) - s(sc.at)}>
            <Fade len={sc.len}>{sc.kind === "title" ? <Title lines={sc.lines ?? []} kicker={sc.kicker ?? ""} /> : sc.kind === "end" ? <End /> : <Clips scene={sc} />}</Fade>
          </Sequence>
        ))}
        <Progress />
        <Soundtrack />
      </AbsoluteFill>
    </CutCtx.Provider>
  );
};

/** How far through the steps we are, as a thin orange bar along the top. */
const Progress = () => {
  const SCENES = useCut().scenes;
  const f = useCurrentFrame();
  const t = f / DOCS_FPS;
  const first = SCENES[1].at;
  const last = SCENES[SCENES.length - 1].at;
  const p = interpolate(t, [first, last], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const o = interpolate(t, [first - 0.3, first, last - 0.3, last], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: o, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 10, background: "rgba(255,255,255,0.18)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: `${p * 100}%`, height: 10, background: `linear-gradient(90deg, ${PEACH}, ${ORANGE})`, boxShadow: `0 0 18px ${ORANGE}` }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ kit */

const Fade = ({ len, children }: { len: number; children: ReactNode }) => {
  const t = useT();
  const o = interpolate(t, [0, 0.15, len - 0.15, len], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

/** Deep brand blue, with orange and peach light drifting through it. */
const Stage = () => {
  const f = useCurrentFrame();
  const d = (k: number) => Math.sin(f / 80 + k) * 6;
  return (
    <AbsoluteFill
      style={{
        background: [
          `radial-gradient(circle at ${8 + d(1)}% ${104 + d(2)}%, ${ORANGE}cc 0%, ${ORANGE}00 38%)`,
          `radial-gradient(circle at ${96 + d(3)}% ${-4 + d(4)}%, ${PEACH}88 0%, ${PEACH}00 34%)`,
          `radial-gradient(circle at ${70 + d(5)}% ${60 + d(6)}%, #3a52ff 0%, #3a52ff00 45%)`,
          `linear-gradient(160deg, #0b25f0 0%, ${BLUE} 45%, #0412a8 100%)`,
        ].join(","),
      }}
    >
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.13) 1.4px, transparent 1.6px)", backgroundSize: "34px 34px", maskImage: "linear-gradient(180deg, #000 0%, transparent 70%)" }} />
    </AbsoluteFill>
  );
};

/** The mark on a white tile, its four pieces flying together. */
const Mark = ({ h, at = 0 }: { h: number; at?: number }) => {
  const t = useT();
  const k = (h * 0.62) / MARK.height;
  const p = pop(t, at);
  return (
    <div style={{ width: h, height: h, borderRadius: h * 0.24, background: "#fff", boxShadow: "0 24px 60px rgba(0,0,30,0.35)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})` }}>
      <div style={{ position: "relative", width: MARK.width * k, height: MARK.height * k }}>
        {MARK.pieces.map((pc, i) => {
          const sp = pr(t, at + 0.1 + i * 0.06, 0.5);
          return <Img key={pc.src} src={asset(pc.src)} style={{ position: "absolute", left: pc.x * k + pc.from[0] * h * 0.4 * (1 - sp), top: pc.y * k + pc.from[1] * h * 0.4 * (1 - sp), width: pc.w * k, height: pc.h * k, opacity: sp }} />;
        })}
      </div>
    </div>
  );
};

const Wordmark = ({ size, style }: { size: number; style?: CSSProperties }) => (
  <div style={{ fontSize: size, fontWeight: 800, letterSpacing: "-0.05em", ...style }}>
    BuilDozify<span style={{ color: ORANGE }}>.</span>
  </div>
);

/** A heavy white caption, words rising in; the `hi` words are warm. */
const Caption = ({ text, hi, size, align }: { text: string; hi: string[]; size: number; align: "left" | "center" }) => {
  const t = useT();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: align === "left" ? "flex-start" : "center", columnGap: "0.24em", fontSize: size, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1.02 }}>
      {text.split(" ").map((w, i) => {
        const p = pr(t, 0.12 + i * 0.07, 0.45);
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed words
          <span key={i} style={{ display: "inline-block", paddingBottom: "0.08em", opacity: p, transform: `translateY(${(1 - p) * 0.45 * size}px)`, filter: `blur(${(1 - p) * 10}px)`, ...(hi.includes(w) ? WARM : null) }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Kicker = ({ text, size }: { text: string; size: number }) => {
  const t = useT();
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: `${size * 0.35}px ${size * 0.8}px`, borderRadius: 999, background: ORANGE, color: "#fff", fontSize: size, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", transform: `scale(${pop(t, 0)})`, transformOrigin: "0 50%" }}>
      {text}
    </div>
  );
};

/** Where the camera looks inside a recording, eased in over the shot. */
const camera = (t: number, shot: Shot, portrait: boolean) => {
  const [fx, fy, zz] = shot.zoom;
  const p = pr(t, 0.1, Math.min(1.1, shot.len * 0.55));
  if (portrait) return { z: 1 + (zz - 1) * 0.5 * p + t * 0.01, fx: shot.px, fy: 0.5 + (fy - 0.5) * p };
  return { z: 1 + (zz - 1) * p + t * 0.008, fx: 0.5 + (fx - 0.5) * p, fy: 0.5 + (fy - 0.5) * p };
};

/** One recording clip inside the window, framed by the camera. */
const Footage = ({ src, shot, w, h, portrait }: { src: string; shot: Shot; w: number; h: number; portrait: boolean }) => {
  const t = useT();
  // The video at its base size: fills the window's width (16:9) or height (9:16).
  const base = portrait ? h / REC_H : w / REC_W;
  const vw = REC_W * base;
  const vh = REC_H * base;
  const { z, fx, fy } = camera(t, shot, portrait);
  const cx = clamp(fx * vw, w / (2 * z), vw - w / (2 * z));
  const cy = clamp(fy * vh, h / (2 * z), vh - h / (2 * z));
  return (
    <div style={{ position: "absolute", left: w / 2 - cx * z, top: h / 2 - cy * z, width: vw, height: vh, transform: `scale(${z})`, transformOrigin: "0 0" }}>
      <OffthreadVideo src={src} muted playbackRate={shot.span / shot.len} style={{ width: vw, height: vh, objectFit: "fill" }} />
    </div>
  );
};

/** A white browser window holding the scene's shots, tilting up into place. */
const Window = ({ scene, x, y, w, h, portrait }: { scene: Scene; x: number; y: number; w: number; h: number; portrait: boolean }) => {
  const t = useT();
  const enter = pr(t, 0, 0.7);
  const bar = portrait ? 46 : 40;
  let at = 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, perspective: 2000 }}>
      <div style={{ width: w, height: h + bar, borderRadius: 22, overflow: "hidden", background: "#fff", boxShadow: "0 50px 120px rgba(0,0,40,0.5), 0 0 0 1px rgba(255,255,255,0.4)", transform: `translateY(${(1 - enter) * 120}px) rotateX(${(1 - enter) * 16}deg) scale(${0.93 + enter * 0.07})`, transformOrigin: "50% 100%" }}>
        <div style={{ height: bar, display: "flex", alignItems: "center", gap: 9, padding: "0 18px", background: "#f2f3f8", borderBottom: "1px solid #e3e5ee" }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <div key={c} style={{ width: 13, height: 13, borderRadius: 99, background: c }} />
          ))}
          <div style={{ marginLeft: 18, flex: 1, maxWidth: 420, height: bar * 0.6, borderRadius: 99, background: "#fff", border: "1px solid #e3e5ee", display: "flex", alignItems: "center", paddingLeft: 16, fontSize: bar * 0.38, color: "#6b6f85", fontWeight: 600 }}>buildozify.com</div>
        </div>
        <div style={{ position: "relative", width: w, height: h, overflow: "hidden", background: "#fff" }}>
          {(scene.shots ?? []).map((shot, k) => {
            const from = at;
            at += shot.len;
            return (
              <Sequence key={`${shot.file}${k}`} from={s(from)} durationInFrames={s(at) - s(from)} layout="none">
                <ShotFade first={k === 0}>
                  <Footage src={staticFile(`buildozify/${shot.file}`)} shot={shot} w={w} h={h} portrait={portrait} />
                </ShotFade>
              </Sequence>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const ShotFade = ({ first, children }: { first: boolean; children: ReactNode }) => {
  const t = useT();
  const p = first ? 1 : pr(t, 0, 0.18);
  return <div style={{ position: "absolute", inset: 0, opacity: p, transform: `scale(${1.04 - p * 0.04})` }}>{children}</div>;
};

/** The shot's label, popping in over the window's corner. */
const Labels = ({ scene, x, y, portrait }: { scene: Scene; x: number; y: number; portrait: boolean }) => {
  let at = 0;
  return (
    <>
      {(scene.shots ?? []).map((shot, k) => {
        const from = at;
        at += shot.len;
        return shot.label ? (
          <Sequence key={`${shot.file}${k}`} from={s(from)} durationInFrames={s(at) - s(from)} layout="none">
            <Label text={shot.label} x={x} y={y} size={portrait ? 40 : 34} />
          </Sequence>
        ) : null;
      })}
    </>
  );
};

const Label = ({ text, x, y, size }: { text: string; x: number; y: number; size: number }) => {
  const t = useT();
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 14, padding: `${size * 0.42}px ${size * 0.8}px`, borderRadius: 999, background: "#fff", color: "#0B0B12", fontSize: size, fontWeight: 800, letterSpacing: "-0.02em", boxShadow: "0 20px 50px rgba(0,0,40,0.35)", transform: `scale(${pop(t, 0.12)})`, transformOrigin: "0 50%" }}>
      <div style={{ width: size * 0.5, height: size * 0.5, borderRadius: 99, background: ORANGE }} />
      {text}
    </div>
  );
};

const Bug = () => {
  const { portrait } = useLayout();
  return (
    <div style={{ position: "absolute", top: portrait ? 70 : 52, right: portrait ? 60 : 64, display: "flex", alignItems: "center", gap: 14, opacity: 0.95 }}>
      <Mark h={portrait ? 64 : 54} at={-1} />
      <Wordmark size={portrait ? 40 : 34} />
    </div>
  );
};

/* --------------------------------------------------------------- scenes */

const Clips = ({ scene }: { scene: Scene }) => {
  const { width, height, portrait } = useLayout();
  const w = portrait ? width - 80 : 1560;
  const h = portrait ? 1080 : (w * REC_H) / REC_W;
  const x = (width - w) / 2;
  const y = portrait ? height - h - 46 - 150 : height - h - 40 - 44;
  return (
    <AbsoluteFill>
      <Bug />
      <div style={{ position: "absolute", left: portrait ? 60 : x, top: portrait ? 190 : 46, width: portrait ? width - 120 : 1180 }}>
        <Kicker text={scene.kicker ?? ""} size={portrait ? 30 : 24} />
        <div style={{ marginTop: portrait ? 26 : 16 }}>
          <Caption text={scene.text ?? ""} hi={scene.hi ?? []} size={portrait ? 112 : 84} align="left" />
        </div>
      </div>
      <Window scene={scene} x={x} y={y} w={w} h={h} portrait={portrait} />
      <Labels scene={scene} x={x + (portrait ? 30 : 40)} y={y + h + (portrait ? 46 : 40) - (portrait ? 130 : 100)} portrait={portrait} />
    </AbsoluteFill>
  );
};

/** Giant capitals, slammed in one line at a time. */
const Slam = ({ text, at, size, warm }: { text: string; at: number; size: number; warm?: boolean }) => {
  const t = useT();
  const p = pr(t, at, 0.4);
  return (
    <div style={{ fontFamily: DISPLAY, fontSize: size, lineHeight: 0.98, textTransform: "uppercase", letterSpacing: "0.005em", opacity: p, transform: `scale(${1.35 - p * 0.35})`, filter: `blur(${(1 - p) * 14}px)`, ...(warm ? WARM : null) }}>
      {text}
    </div>
  );
};

const Title = ({ lines, kicker }: { lines: string[]; kicker: string }) => {
  const { width, portrait } = useLayout();
  const longest = Math.max(...lines.map((l) => l.length));
  // Anton capitals are about 0.48em wide; keep the longest line inside the frame.
  const size = Math.min(portrait ? 180 : 190, ((portrait ? width - 100 : 1700) / (0.48 * longest)) | 0);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", gap: portrait ? 40 : 30 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <Mark h={portrait ? 130 : 110} at={0.1} />
        <Wordmark size={portrait ? 84 : 76} />
      </div>
      <div style={{ marginTop: portrait ? 30 : 10 }}>
        <Kicker text={kicker} size={portrait ? 34 : 28} />
      </div>
      <div style={{ marginTop: portrait ? 30 : 10 }}>
        {lines.map((l, i) => (
          <Slam key={l} text={l} at={1.2 + i * 0.5} size={size} warm={i === lines.length - 1} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Pointer = ({ x, y, size, down }: { x: number; y: number; size: number; down: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y, transform: `scale(${down ? 0.82 : 1})`, transformOrigin: "0 0", filter: "drop-shadow(0 6px 10px rgba(0,0,0,.35))", overflow: "visible" }} aria-hidden="true">
    <path d="M3 2 L3 19.5 L7.8 15.2 L11 22 L14 20.7 L10.9 14.1 L17.4 13.8 Z" fill="#0B0B12" stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" />
  </svg>
);

const End = () => {
  const t = useT();
  const { width, height, portrait } = useLayout();
  const click = 3.0;
  const down = t > click && t < click + 0.15;
  const btnW = portrait ? 640 : 560;
  const btnH = portrait ? 110 : 96;
  const btnY = height * (portrait ? 0.64 : 0.7);
  const move = (a: number, b: number) => interpolate(t, [1.8, click - 0.05], [a, b], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: height * (portrait ? 0.2 : 0.12), width, display: "flex", flexDirection: "column", alignItems: "center", gap: portrait ? 36 : 26 }}>
        <Mark h={portrait ? 200 : 150} at={0.05} />
        <div style={{ opacity: pr(t, 0.5, 0.4) }}>
          <Wordmark size={portrait ? 130 : 120} />
        </div>
        <div style={{ textAlign: "center" }}>
          <Slam text="Build it today." at={0.9} size={portrait ? 120 : 110} warm />
        </div>
      </div>
      <div style={{ position: "absolute", left: (width - btnW) / 2, top: btnY - btnH / 2, width: btnW, height: btnH, borderRadius: 999, background: "#fff", color: BLUE, display: "flex", alignItems: "center", justifyContent: "center", fontSize: portrait ? 44 : 38, fontWeight: 800, boxShadow: "0 24px 60px rgba(0,0,40,0.45)", opacity: pr(t, 1.3, 0.4), transform: `scale(${(down ? 0.95 : 1) * (0.9 + pr(t, 1.3, 0.4) * 0.1)})` }}>
        Start building free
      </div>
      <div style={{ position: "absolute", top: btnY + btnH / 2 + 28, width, textAlign: "center", fontSize: portrait ? 42 : 34, fontWeight: 700, color: PEACH, opacity: pr(t, 1.6, 0.4) }}>buildozify.com/docs</div>
      {t > 1.8 ? <Pointer x={move(width * 0.85, width / 2 + 80)} y={move(height * 0.98, btnY + 10)} size={portrait ? 64 : 54} down={down} /> : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ soundtrack */

const Sfx = ({ at, src, volume }: { at: number; src: string; volume: number }) => (
  <Sequence from={Math.max(0, s(at))} durationInFrames={s(1.6)} layout="none">
    <Html5Audio src={asset(`sfx/${src}`)} volume={volume} />
  </Sequence>
);

const Soundtrack = () => {
  const cut = useCut();
  const SCENES = cut.scenes;
  const speaking = (f: number) => cut.voAt.some((at, i) => f >= s(at) - 4 && f <= s(at + cut.voSeconds[i]) + 4);
  const music = (f: number) => {
    let sum = 0;
    for (let k = -4; k <= 4; k++) sum += speaking(f + k) ? 0.2 : 0.42;
    return sum / 9;
  };
  const labels: number[] = [];
  for (const sc of SCENES) {
    let at = sc.at;
    for (const sh of sc.shots ?? []) {
      if (sh.label) labels.push(at + 0.12);
      at += sh.len;
    }
  }
  return (
    <>
      <Html5Audio src={asset(cut.music)} volume={music} />
      {cut.voAt.map((at, i) => (
        <Sequence key={at} from={s(at)} layout="none">
          <Html5Audio src={asset(cut.voFiles[i])} volume={1} />
        </Sequence>
      ))}
      {SCENES.slice(1).map((sc) => (
        <Sfx key={`w${sc.at}`} at={sc.at - 0.12} src="whoosh_01.wav" volume={0.16} />
      ))}
      {labels.map((at) => (
        <Sfx key={`p${at}`} at={at} src="pop_01.wav" volume={0.16} />
      ))}
      <Sfx at={1.2} src="impact.wav" volume={0.3} />
      <Sfx at={1.7} src="impact.wav" volume={0.3} />
      <Sfx at={SCENES[SCENES.length - 1].at + 3.0} src="click_02.wav" volume={0.4} />
    </>
  );
};
