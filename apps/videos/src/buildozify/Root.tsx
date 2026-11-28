import "../index.css";
import { Composition, Folder } from "remotion";
import { BuildozifyHype } from "./Hype";
import { DURATION, FPS } from "./timeline";
import { BuildozifyStory } from "./Story";
import { DURATION as STORY_DURATION } from "./story";
import { BuildozifyPremium } from "./Premium";
import { DURATION as PREMIUM_DURATION } from "./premium";
import { BuildozifyEveryone } from "./Everyone";
import { DURATION as EVERYONE_DURATION } from "./everyone";
import { BuildozifyCrew } from "./Crew";
import { DURATION as CREW_DURATION } from "./crew";
import { BuildozifyAd } from "./Ad";
import { DURATION as AD_DURATION } from "./ad";
import { BuildozifyAfrica } from "./Africa";
import { BuildozifyPromo } from "./Promo";
import { BuildozifyUi } from "./Ui";
import { BuildozifyExplainer } from "./Explainer";
import { BuildozifyWalkthrough, WALK_DURATION, WALK_FPS } from "./Walkthrough";
import { BuildozifyStoryFull } from "./StoryFull";
import { BuildozifyTutorial, TUT_DURATION, TUT_FPS } from "./Tutorial";
import { BuildozifyDocs, DOCS, DOCS_FPS, docsDuration } from "./Docs";
import { DURATION as STORYFULL_DURATION, FPS as STORYFULL_FPS } from "./storyfull";
import { DURATION as EXPLAINER_DURATION, FPS as EXPLAINER_FPS } from "./explainer";
import { DURATION as UI_DURATION, FPS as UI_FPS } from "./ui";
import { BuildozifyDemo, BuildozifyDemoVoice } from "./Demo";
import { DURATION as DEMO_DURATION, DURATION_VOICE as DEMO_VOICE_DURATION, FPS as DEMO_FPS } from "./demo";
import { DURATION as PROMO_DURATION } from "./promo";
import { DURATION as AFRICA_DURATION } from "./africa";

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
    <Composition id="BuildozifyPremium" component={BuildozifyPremium} durationInFrames={PREMIUM_DURATION} fps={FPS} width={1920} height={1080} />
    <Composition
      id="BuildozifyPremiumVertical"
      component={BuildozifyPremium}
      durationInFrames={PREMIUM_DURATION}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition id="BuildozifyEveryone" component={BuildozifyEveryone} durationInFrames={EVERYONE_DURATION} fps={FPS} width={1920} height={1080} />
    <Composition
      id="BuildozifyEveryoneVertical"
      component={BuildozifyEveryone}
      durationInFrames={EVERYONE_DURATION}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition id="BuildozifyCrew" component={BuildozifyCrew} durationInFrames={CREW_DURATION} fps={FPS} width={1920} height={1080} />
    <Composition id="BuildozifyCrewVertical" component={BuildozifyCrew} durationInFrames={CREW_DURATION} fps={FPS} width={1080} height={1920} />
    <Composition id="BuildozifyAd" component={BuildozifyAd} durationInFrames={AD_DURATION} fps={FPS} width={1920} height={1080} />
    <Composition id="BuildozifyAdVertical" component={BuildozifyAd} durationInFrames={AD_DURATION} fps={FPS} width={1080} height={1920} />
    <Composition id="BuildozifyAfrica" component={BuildozifyAfrica} durationInFrames={AFRICA_DURATION} fps={FPS} width={1920} height={1080} />
    <Composition id="BuildozifyAfricaVertical" component={BuildozifyAfrica} durationInFrames={AFRICA_DURATION} fps={FPS} width={1080} height={1920} />
    <Composition id="BuildozifyPromo" component={BuildozifyPromo} durationInFrames={PROMO_DURATION} fps={FPS} width={1920} height={1080} />
    <Composition id="BuildozifyPromoVertical" component={BuildozifyPromo} durationInFrames={PROMO_DURATION} fps={FPS} width={1080} height={1920} />
    <Composition id="BuildozifyDemo" component={BuildozifyDemo} durationInFrames={DEMO_DURATION} fps={DEMO_FPS} width={1920} height={1080} />
    <Composition id="BuildozifyDemoVertical" component={BuildozifyDemo} durationInFrames={DEMO_DURATION} fps={DEMO_FPS} width={1080} height={1920} />
    <Composition id="BuildozifyDemoVoice" component={BuildozifyDemoVoice} durationInFrames={DEMO_VOICE_DURATION} fps={DEMO_FPS} width={1920} height={1080} />
    <Composition id="BuildozifyDemoVoiceVertical" component={BuildozifyDemoVoice} durationInFrames={DEMO_VOICE_DURATION} fps={DEMO_FPS} width={1080} height={1920} />
    <Composition id="BuildozifyUi" component={BuildozifyUi} durationInFrames={UI_DURATION} fps={UI_FPS} width={1920} height={1080} />
    <Composition id="BuildozifyUiVertical" component={BuildozifyUi} durationInFrames={UI_DURATION} fps={UI_FPS} width={1080} height={1920} />
    <Composition id="BuildozifyExplainer" component={BuildozifyExplainer} durationInFrames={EXPLAINER_DURATION} fps={EXPLAINER_FPS} width={1920} height={1080} />
    <Composition id="BuildozifyExplainerVertical" component={BuildozifyExplainer} durationInFrames={EXPLAINER_DURATION} fps={EXPLAINER_FPS} width={1080} height={1920} />
    <Composition id="BuildozifyWalkthrough" component={BuildozifyWalkthrough} durationInFrames={WALK_DURATION} fps={WALK_FPS} width={1920} height={1080} />
    <Composition id="BuildozifyWalkthroughVertical" component={BuildozifyWalkthrough} durationInFrames={WALK_DURATION} fps={WALK_FPS} width={1080} height={1920} />
    <Composition id="BuildozifyStoryFull" component={BuildozifyStoryFull} durationInFrames={STORYFULL_DURATION} fps={STORYFULL_FPS} width={1920} height={1080} />
    <Composition id="BuildozifyStoryFullVertical" component={BuildozifyStoryFull} durationInFrames={STORYFULL_DURATION} fps={STORYFULL_FPS} width={1080} height={1920} />
    <Composition id="BuildozifyTutorial" component={BuildozifyTutorial} durationInFrames={TUT_DURATION} fps={TUT_FPS} width={1920} height={1080} />
    <Composition id="BuildozifyTutorialVertical" component={BuildozifyTutorial} durationInFrames={TUT_DURATION} fps={TUT_FPS} width={1080} height={1920} />
    {DOCS.map((d) => {
      const id = `BuildozifyDocs${String(d.n).padStart(2, "0")}`;
      return [
        <Composition key={id} id={id} component={BuildozifyDocs} defaultProps={{ lesson: d.n }} durationInFrames={docsDuration(d.n)} fps={DOCS_FPS} width={1920} height={1080} />,
        <Composition key={`${id}V`} id={`${id}Vertical`} component={BuildozifyDocs} defaultProps={{ lesson: d.n }} durationInFrames={docsDuration(d.n)} fps={DOCS_FPS} width={1080} height={1920} />,
      ];
    })}
  </Folder>
);
