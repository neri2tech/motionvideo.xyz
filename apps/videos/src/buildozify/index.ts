import { registerRoot } from "remotion";
import { BuildozifyRoot } from "./Root";

// A separate entry point, so the BuilDozify films bundle and render without the
// MotionVideo brand font (Timeless Sans is gitignored and licensed).
//   pnpm exec remotion studio src/buildozify/index.ts
registerRoot(BuildozifyRoot);
