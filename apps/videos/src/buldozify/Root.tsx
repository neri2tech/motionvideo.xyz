import "../index.css";
import { Composition, Folder } from "remotion";
import { BuldozifyHype } from "./Hype";
import { DURATION, FPS } from "./timeline";

export const BuldozifyRoot = () => (
  <Folder name="buldozify">
    <Composition id="BuldozifyHype" component={BuldozifyHype} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} />
    <Composition
      id="BuldozifyHypeVertical"
      component={BuldozifyHype}
      durationInFrames={DURATION}
      fps={FPS}
      width={1080}
      height={1920}
    />
  </Folder>
);
