import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/**
 * BuilDozify brand: the four-piece mark (blue leaf, orange code brackets,
 * orange and peach leaves), ink on white, and the app's own face, Geist.
 */
export const BLUE = "#051FE5";
export const ORANGE = "#FC661E";
export const PEACH = "#FCBAA0";
export const INK = "#0B0B12";
export const MUTED = "#5B5E6E";
export const PAPER = "#FBFBFD";

/** Geist (SIL OFL 1.1), bundled in public/buildozify/fonts so renders never hit the network. */
export const FONT = "Geist";
loadFont({
  family: FONT,
  url: staticFile("buildozify/fonts/Geist-Variable.woff2"),
  weight: "100 900",
  display: "block",
});

export const asset = (p: string) => staticFile(`buildozify/${p}`);

/** The mark split into its four pieces (public/buildozify/brand/*.png). */
export const MARK = {
  /** Source mark is 1334x1193; pieces are its quadrants, split at (667, 597). */
  width: 1334,
  height: 1193,
  pieces: [
    { src: "brand/blue.png", x: 0, y: 0, w: 667, h: 597, from: [-1, -1] },
    { src: "brand/code.png", x: 667, y: 0, w: 667, h: 597, from: [1, -1] },
    { src: "brand/orange.png", x: 0, y: 597, w: 667, h: 596, from: [-1, 1] },
    { src: "brand/peach.png", x: 667, y: 597, w: 667, h: 596, from: [1, 1] },
  ],
} as const;

/** The prompt typed in the composer (must match scripts/buildozify-capture.mjs). */
export const PROMPT =
  "Build a booking app for my salon with payments and SMS reminders";
/** Number of composer stills in public/buildozify/type. */
export const TYPE_STILLS = 33;

/** Apps built with BuilDozify, in montage order (public/buildozify/apps). */
export const APPS = [
  { name: "afriwi", label: "Client portal" },
  { name: "nexo-landing", label: "SaaS landing page" },
  { name: "orbit-card", label: "Fintech app" },
  { name: "nexo-portfolio", label: "Portfolio" },
  { name: "reed-chat", label: "Chat app" },
] as const;
