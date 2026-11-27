import "../index.css";
import { Composition, Folder } from "remotion";
import { BuildozifyHype } from "./Hype";
import { DURATION, FPS } from "./timeline";
import { BuildozifyStory } from "./Story";
import { DURATION as STORY_DURATION } from "./story";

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
    <Composition id="BuildozifyStory" component={BuildozifyStory} durationInFrames={STORY_DURATION} fps={FPS} width={1920} height={1080} />
    <Composition
      id="BuildozifyStoryVertical"
      component={BuildozifyStory}
      durationInFrames={STORY_DURATION}
      fps={FPS}
      width={1080}
      height={1920}
    />
  </Folder>
);
