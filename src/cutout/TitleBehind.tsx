import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Easing, OffthreadVideo, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// Two-line titles that follow the speech (English translation of the Bengali voice).
// start = frame the phrase begins (from loudness dips + Whisper, see cutout/README.md).
export const PHRASES: {start: number; lines: [string, string]}[] = [
  {start: 6, lines: ["This isn't", 'even a loan,']},
  {start: 52, lines: ["it's a grant,", 'no strings']},
  {start: 118, lines: ["But here's", 'the question:']},
  {start: 152, lines: ['can we really', 'be completely']},
  {start: 193, lines: ['happy with', 'this news?']},
  {start: 235, lines: ['Or, hidden', 'behind this,']},
  {start: 280, lines: ['is there', 'another story?']},
];

const FONT = 'GeistPixelSquare';
const SIZE = 150; // px
const COLOR = '#F4F4F2';
const LINE_Y = [0.2, 0.27]; // line centres, fraction of frame height
const FADE_IN = 12; // frames, ease-out cubic
const STAGGER = 4; // second line starts 4 frames after the first
const RISE = 0.02; // fraction of frame height
const FADE_OUT = 5; // previous phrase clears just before the next arrives

const useFont = () => {
  const [h] = useState(() => delayRender('Geist Pixel Square'));
  useEffect(() => {
    const f = new FontFace(FONT, `url(${staticFile('fonts/GeistPixel-Square.woff2')})`);
    f.load().then(() => { document.fonts.add(f); continueRender(h); });
  }, [h]);
};

const easeOutCubic = Easing.out(Easing.cubic);

const Line: React.FC<{text: string; y: number; start: number; end: number}> = ({text, y, start, end}) => {
  const frame = useCurrentFrame();
  const {height} = useVideoConfig();
  const p = interpolate(frame, [start, start + FADE_IN], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeOutCubic});
  const out = interpolate(frame, [end - FADE_OUT, end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const opacity = p * out;
  if (opacity <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y * height, height: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
      transform: `translateY(${(1 - p) * RISE * height}px)`, opacity}}>
      <span style={{fontFamily: FONT, fontSize: SIZE, lineHeight: 1, color: COLOR, whiteSpace: 'nowrap'}}>{text}</span>
    </div>
  );
};

export const TitleBehind: React.FC = () => {
  useFont();
  const {durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <OffthreadVideo src={staticFile('cutout/bg.mp4')} muted />
      <AbsoluteFill>
        {PHRASES.map((ph, i) => {
          const end = i + 1 < PHRASES.length ? PHRASES[i + 1].start : durationInFrames + FADE_OUT;
          return (
            <React.Fragment key={i}>
              <Line text={ph.lines[0]} y={LINE_Y[0]} start={ph.start} end={end} />
              <Line text={ph.lines[1]} y={LINE_Y[1]} start={ph.start + STAGGER} end={end} />
            </React.Fragment>
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill><OffthreadVideo src={staticFile('cutout/fg.webm')} transparent muted /></AbsoluteFill>
      <Audio src={staticFile('cutout/voice.m4a')} />
    </AbsoluteFill>
  );
};
