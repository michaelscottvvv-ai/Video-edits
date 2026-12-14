import {Composition} from 'remotion';
import {VoxDemo} from './VoxDemo';
import {VictoryDay} from './victory/VictoryDay';
import {TitleBehind} from './cutout/TitleBehind';
export const Root = () => (
  <>
  <Composition id="VictoryDay2026" component={VictoryDay} durationInFrames={1800} fps={30} width={1080} height={1920} />
  <Composition id="TitleBehind" component={TitleBehind} durationInFrames={315} fps={30} width={1080} height={1920} />
  <Composition id="VoxDemo" component={VoxDemo} durationInFrames={360} fps={30} width={1280} height={720} />
  </>
);
