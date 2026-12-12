import {Composition} from 'remotion';
import {VoxDemo} from './VoxDemo';
export const Root = () => (
  <Composition id="VoxDemo" component={VoxDemo} durationInFrames={360} fps={30} width={1280} height={720} />
);
