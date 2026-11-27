import "../index.css";
import { Composition, Folder } from "remotion";
import { BuildozifyHype } from "./Hype";
import { DURATION, FPS } from "./timeline";

export const BuildozifyRoot = () => (
  <Folder name="buildozify">
    <Composition id="BuildozifyHype" component={BuildozifyHype} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} />
    <Composition
      id="BuildozifyHypeVertical"
      component={BuildozifyHype}
      durationInFrames={DURATION}
      fps={FPS}
      width={1080}
      height={1920}
    />
  </Folder>
);
