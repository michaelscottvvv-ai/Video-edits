import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {TimeProvider, useFonts, Subtitles, C, clamp} from './lib';
import {Scene1, Scene4} from './Scenes1';
import {Scene2, Scene3, Scene5, Scene6} from './Scenes2';

export const VictoryDay: React.FC = () => {
  useFonts(); const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const fade = interpolate(t, [58.7, 60], [0, 1], clamp);
  return <TimeProvider><AbsoluteFill style={{background: C.ink}}>
    <Audio src={staticFile('victory/audio/mix.wav')} />
    <Scene1 /><Scene2 /><Scene3 /><Scene4 /><Scene5 /><Scene6 />
    <Subtitles />
    <AbsoluteFill style={{background: '#000', opacity: fade}} />
  </AbsoluteFill></TimeProvider>;
};
