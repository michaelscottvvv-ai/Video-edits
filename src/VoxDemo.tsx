import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, random} from 'remotion';
import timing from '../public/vo/timing.json';

const PAPER = '#efe6d2', INK = '#1b1a17', RED = '#d6342c', BLUE = '#2b5fd9', YELLOW = '#f4c51d';
const SERIF = '"Bitstream Charter","DejaVu Serif",Georgia,serif';
const SANS = '"Inter","DejaVu Sans",sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Stop-motion: hold each pose for `step` frames (≈8fps feel on a 30fps timeline).
const useStop = (step = 4) => Math.floor(useCurrentFrame() / step) * step;

const Paper: React.FC<{tint?: string}> = ({tint = PAPER}) => (
  <AbsoluteFill style={{background: tint}}>
    <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(0,0,0,.09) 1px, transparent 1.4px)', backgroundSize: '7px 7px', opacity: .5}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(60,40,10,.35) 100%)'}} />
  </AbsoluteFill>
);

// ---------- Scene 1: newspaper headline + kinetic typography (voice-synced) ----------
const Headline: React.FC = () => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig(); const sf = useStop(3);
  const words = timing[0].words; const voStart = 10;
  const mast = spring({frame, fps, config: {damping: 14}});
  return (
    <AbsoluteFill>
      <Paper />
      <div style={{position: 'absolute', top: 36, left: 60, right: 60, borderBottom: `4px double ${INK}`, paddingBottom: 8, transform: `scale(${0.9 + mast * 0.1})`, opacity: mast}}>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 64, letterSpacing: 4, textAlign: 'center', color: INK}}>THE DAILY FRAME</div>
        <div style={{fontFamily: SERIF, fontSize: 18, display: 'flex', justifyContent: 'space-between', color: INK}}><span>VOL. CXII</span><span>SATURDAY, DECEMBER 12, 2026</span><span>FREE EDITION</span></div>
      </div>
      <div style={{position: 'absolute', top: 190, left: 70, right: 70, display: 'flex', flexWrap: 'wrap', gap: '6px 16px'}}>
        {words.map((w, i) => {
          const t = frame - (voStart + w.start * fps); const s = spring({frame: t, fps, config: {damping: 9, stiffness: 180}});
          const rot = (random('r' + i) - .5) * 8 * (t < 0 ? 0 : 1) + (sf % 8 === 0 ? (random('j' + i + sf) - .5) * 1.5 : 0);
          const alt = i % 3;
          return (
            <span key={i} style={{display: 'inline-block', opacity: t < 0 ? 0 : 1, transform: `scale(${0.3 + s * 0.7}) rotate(${rot}deg) translateY(${(1 - s) * 40}px)`,
              fontFamily: alt === 1 ? SANS : SERIF, fontWeight: 900, fontSize: alt === 1 ? 92 : 104, lineHeight: 1.05, padding: '0 10px',
              color: alt === 2 ? PAPER : INK, background: alt === 2 ? INK : alt === 1 ? YELLOW : 'transparent', boxShadow: alt === 1 ? '4px 4px 0 rgba(0,0,0,.35)' : undefined}}>{w.w.replace('.', '')}</span>
          );
        })}
      </div>
      <div style={{position: 'absolute', bottom: 70, left: 70, right: 70, height: 6, background: INK, transformOrigin: 'left', transform: `scaleX(${interpolate(frame, [20, 100], [0, 1], clamp)})`}} />
      <div style={{position: 'absolute', right: 80, bottom: 110, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: RED, border: `6px solid ${RED}`, padding: '4px 18px', transform: `rotate(-9deg) scale(${spring({frame: frame - 70, fps, config: {damping: 8}})})`, opacity: frame > 70 ? 1 : 0}}>EXCLUSIVE</div>
    </AbsoluteFill>
  );
};

// ---------- Scene 2: 2.5D parallax + animated map ----------
const bez = (p: number[][], t: number) => { const u = 1 - t; return [0, 1].map(k => u*u*u*p[0][k] + 3*u*u*t*p[1][k] + 3*u*t*t*p[2][k] + t*t*t*p[3][k]); };
const ParallaxMap: React.FC = () => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig(); const sf = useStop(2);
  const cam = interpolate(frame, [0, 120], [-60, 60], {easing: Easing.inOut(Easing.cubic), ...clamp});
  const layers = [
    {depth: .2, el: <svg width="1500" height="720" style={{position: 'absolute', left: -110}}><path d="M0 460 L180 330 L330 440 L520 280 L720 450 L900 320 L1100 450 L1300 340 L1500 470 V720 H0Z" fill="#b9a98a" /></svg>},
    {depth: .5, el: <svg width="1600" height="720" style={{position: 'absolute', left: -160}}><path d="M0 540 L200 440 L380 520 L600 410 L820 540 L1040 430 L1260 540 L1600 450 V720 H0Z" fill="#8c7b5a" /></svg>},
  ];
  const route = [[260, 420], [420, 250], [640, 520], [900, 330]];
  const prog = interpolate(frame, [20, 100], [0, 1], {easing: Easing.inOut(Easing.quad), ...clamp});
  const pts = Array.from({length: 41}, (_, i) => bez(route, i / 40));
  const d = 'M' + pts.map(p => p.join(' ')).join(' L');
  const plane = bez(route, prog); const ahead = bez(route, Math.min(1, prog + .02));
  const ang = Math.atan2(ahead[1] - plane[1], ahead[0] - plane[0]) * 180 / Math.PI;
  const pins = [{p: route[0], n: 'START'}, {p: bez(route, .5), n: 'MIDPOINT'}, {p: route[3], n: 'DESTINATION'}];
  return (
    <AbsoluteFill>
      <Paper tint="#e8dcc0" />
      {layers.map((l, i) => <AbsoluteFill key={i} style={{transform: `translateX(${cam * l.depth * -1}px)`}}>{l.el}</AbsoluteFill>)}
      <AbsoluteFill style={{transform: `translateX(${cam * -0.9}px) scale(${1 + (frame / 120) * 0.04})`}}>
        <svg width="1280" height="720">
          <path d="M120 360 Q200 160 420 190 Q620 120 820 210 Q1060 190 1160 360 Q1100 600 860 620 Q640 700 420 620 Q180 600 120 360Z" fill="#f6efe0" stroke={INK} strokeWidth="4" style={{filter: 'drop-shadow(8px 10px 0 rgba(0,0,0,.25))'}} />
          <path d={d} fill="none" stroke={RED} strokeWidth="6" strokeDasharray="14 10" pathLength={1} />
          <path d={'M' + pts.slice(0, Math.max(2, Math.round(prog * 40) + 1)).map(p => p.join(' ')).join(' L')} fill="none" stroke={RED} strokeWidth="8" strokeLinecap="round" />
          {pins.map((p, i) => { const s = spring({frame: frame - 14 - i * 30, fps, config: {damping: 8}}); return (
            <g key={i} transform={`translate(${p.p[0]} ${p.p[1]}) scale(${s})`}><circle r="14" fill={BLUE} stroke={INK} strokeWidth="4" /><text y="-26" textAnchor="middle" fontFamily={SANS} fontWeight="900" fontSize="20" fill={INK}>{p.n}</text></g>); })}
          <g transform={`translate(${plane[0]} ${plane[1]}) rotate(${ang})`}><path d="M-20 0 L20 0 L8 -10 M20 0 L8 10 M-20 0 L-28 -12 M-20 0 L-28 12" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" /></g>
        </svg>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 60, top: 40, fontFamily: SANS, fontWeight: 900, fontSize: 54, color: INK, background: YELLOW, padding: '2px 16px', transform: `rotate(${-2 + (sf % 8 === 0 ? .8 : 0)}deg)`, boxShadow: '6px 6px 0 rgba(0,0,0,.35)'}}>THE JOURNEY</div>
    </AbsoluteFill>
  );
};

// ---------- Scene 3: animated timeline + infographic ----------
const TimelineInfo: React.FC = () => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig();
  const ev = [{y: '1998', t: 'Idea'}, {y: '2008', t: 'Launch'}, {y: '2018', t: 'Scale'}, {y: '2026', t: 'Today'}];
  const line = interpolate(frame, [5, 60], [0, 1], {easing: Easing.out(Easing.cubic), ...clamp});
  const bars = [{l: 'Reach', v: 82, c: RED}, {l: 'Growth', v: 64, c: BLUE}, {l: 'Impact', v: 93, c: '#2e8b57'}];
  return (
    <AbsoluteFill>
      <Paper tint="#ece3cc" />
      <div style={{position: 'absolute', left: 60, top: 36, fontFamily: SANS, fontWeight: 900, fontSize: 54, color: PAPER, background: INK, padding: '2px 16px'}}>THE NUMBERS</div>
      <svg width="1280" height="720" style={{position: 'absolute'}}>
        <line x1="120" y1="200" x2={120 + 1040 * line} y2="200" stroke={INK} strokeWidth="8" strokeLinecap="round" />
        {ev.map((e, i) => { const x = 120 + i * (1040 / 3); const s = spring({frame: frame - 10 - i * 14, fps, config: {damping: 9}}); return (
          <g key={i} transform={`translate(${x} 200) scale(${s})`}><circle r="18" fill={YELLOW} stroke={INK} strokeWidth="5" /><text y="-34" textAnchor="middle" fontFamily={SERIF} fontWeight="900" fontSize="34" fill={INK}>{e.y}</text><text y="58" textAnchor="middle" fontFamily={SANS} fontWeight="700" fontSize="24" fill={INK}>{e.t}</text></g>); })}
        {bars.map((b, i) => { const g = interpolate(frame, [30 + i * 10, 80 + i * 10], [0, 1], {easing: Easing.out(Easing.cubic), ...clamp}); const w = b.v * 9 * g; const y = 340 + i * 100; return (
          <g key={i}><text x="120" y={y + 38} fontFamily={SANS} fontWeight="900" fontSize="30" fill={INK}>{b.l}</text>
            <rect x="320" y={y} width={w} height="56" fill={b.c} stroke={INK} strokeWidth="4" style={{filter: 'drop-shadow(5px 6px 0 rgba(0,0,0,.28))'}} />
            <text x={330 + w} y={y + 40} fontFamily={SERIF} fontWeight="900" fontSize="38" fill={INK}>{Math.round(b.v * g)}%</text></g>); })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- Torn-paper documentary transition ----------
const Torn: React.FC<{tint?: string}> = ({tint = PAPER}) => {
  const frame = useCurrentFrame(); const p = interpolate(frame, [0, 16], [0, 1], {easing: Easing.inOut(Easing.cubic), ...clamp});
  const n = 24; const pts = Array.from({length: n + 1}, (_, i) => `${(i / n) * 100}% ${p * 130 - 15 + (random('t' + i) - .5) * 14}%`);
  return <AbsoluteFill style={{background: INK, clipPath: `polygon(0 0, 100% 0, ${pts.reverse().join(',')})`}}><AbsoluteFill style={{background: tint, opacity: .12}} /></AbsoluteFill>;
};

const S = (f: number, file: string, vol = 0.8) => <Sequence from={f}><Audio src={staticFile('sfx/' + file)} volume={vol} /></Sequence>;

export const VoxDemo: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: INK}}>
      <Audio src={staticFile('sfx/bed.wav')} volume={0.5} />
      <Sequence from={10}><Audio src={staticFile('vo/l1.wav')} volume={1} /></Sequence>
      <Sequence from={125}><Audio src={staticFile('vo/l2.wav')} volume={1} /></Sequence>
      <Sequence from={245}><Audio src={staticFile('vo/l3.wav')} volume={1} /></Sequence>
      {/* SFX cues: paper movements, stamp, transitions, pops */}
      {S(0, 'paper-slide.wav')}{S(10, 'key-press.wav', .5)}{S(72, 'paper-tap.wav', 1)}{S(104, 'riser.wav', .6)}{S(112, 'whoosh.wav')}
      {S(130, 'pop.wav', .6)}{S(160, 'pop.wav', .6)}{S(190, 'pop.wav', .6)}{S(22 + 120, 'marker.wav', .5)}{S(224, 'riser.wav', .6)}{S(232, 'whoosh.wav')}
      {S(250, 'pop.wav', .5)}{S(264, 'pop.wav', .5)}{S(278, 'pop.wav', .5)}{S(292, 'pop.wav', .5)}{S(270, 'marker.wav', .5)}
      <Sequence from={0} durationInFrames={128}><Headline /></Sequence>
      <Sequence from={120} durationInFrames={128}><ParallaxMap /></Sequence>
      <Sequence from={240} durationInFrames={120}><TimelineInfo /></Sequence>
      <Sequence from={112} durationInFrames={16}><Torn /></Sequence>
      <Sequence from={232} durationInFrames={16}><Torn tint="#e8dcc0" /></Sequence>
      <AbsoluteFill style={{opacity: interpolate(frame, [340, 360], [0, 1], clamp), background: INK}} />
    </AbsoluteFill>
  );
};
