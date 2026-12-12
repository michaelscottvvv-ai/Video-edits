import React from 'react';
import {AbsoluteFill, interpolate, random} from 'remotion';
import map from '../../victory/map.json';
import {C, SERIF, SANS, clamp, ease, prog, tornPoints, useT, cue, Typewriter} from './lib';

export const MAP = map as any;

/** Bangladesh flag (10:6, disc centre at 9/20 of length, radius 1/5 of length). Torn-paper layered: green sheet + red disc cut separately. */
export const FlagCollage: React.FC<{w: number; x: number; y: number; rot?: number; tGreen: number; tRed: number; green?: string; red?: string}> = ({w, x, y, rot = -3, tGreen, tRed, green = '#0a5c3c', red = '#c0302a'}) => {
  const t = useT(); const h = w * 0.6; const pg = prog(t, tGreen, tGreen + 0.6, ease.out); const pr = prog(t, tRed, tRed + 0.55, ease.back);
  if (t < tGreen) return null; const r = w * 0.2;
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `translateY(${(1 - pg) * -260}px) rotate(${rot + (1 - pg) * 6}deg)`, opacity: Math.min(1, pg * 2), filter: 'drop-shadow(0 18px 22px rgba(0,0,0,.55))'}}>
    <div style={{position: 'absolute', inset: 0, background: '#e9e0cc', clipPath: tornPoints('fl-a', w, h, 8, 28)}} />
    <div style={{position: 'absolute', inset: 12, background: green, clipPath: tornPoints('fl-b', w - 24, h - 24, 5, 34)}}>
      <div style={{position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(0,0,0,.18) 1px, transparent 1.6px)', backgroundSize: '6px 6px', opacity: .6}} />
    </div>
    <div style={{position: 'absolute', left: w * 0.45 - r, top: h / 2 - r, width: 2 * r, height: 2 * r, transform: `scale(${pr}) rotate(${(1 - pr) * 40}deg)`, filter: 'drop-shadow(0 8px 10px rgba(0,0,0,.45))'}}>
      <div style={{position: 'absolute', inset: -7, background: '#e9e0cc', borderRadius: '50%', clipPath: tornPoints('fl-c', 2 * r + 14, 2 * r + 14, 6, 24).replace(/polygon/, 'polygon')}} />
      <div style={{position: 'absolute', inset: 0, background: red, borderRadius: '50%'}} />
    </div>
  </div>;
};

/** Flag that waves (vertical strips with phase-shifted sine), for the closing reveal. */
export const WavingFlag: React.FC<{w: number; x: number; y: number; t0: number; green?: string; red?: string; reveal?: number}> = ({w, x, y, t0, green = '#0b6a45', red = '#c8372d', reveal = 1.6}) => {
  const t = useT(); if (t < t0) return null; const h = w * 0.6; const n = 40; const sw = w / n; const r = w * 0.2;
  const grow = prog(t, t0, t0 + reveal, ease.io); const amp = 14 * Math.min(1, grow * 1.5);
  const strips = Array.from({length: n}, (_, i) => {
    const k = i / n; const vis = k <= grow; const dy = Math.sin(t * 3.2 - k * 7) * amp * k; const sh = Math.cos(t * 3.2 - k * 7) * 0.16 * (k * 0.9 + 0.1);
    return vis ? <div key={i} style={{position: 'absolute', left: i * sw, top: dy, width: sw + 1, height: h, overflow: 'hidden'}}>
      <svg width={w} height={h} style={{position: 'absolute', left: -i * sw}}><rect width={w} height={h} fill={green} /><circle cx={w * 0.45} cy={h / 2} r={r} fill={red} /></svg>
      <div style={{position: 'absolute', inset: 0, background: sh > 0 ? `rgba(255,255,255,${sh})` : `rgba(0,0,0,${-sh * 1.4})`}} /></div> : null;
  });
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: h + 40, filter: 'drop-shadow(0 16px 20px rgba(0,0,0,.5))'}}>
    <div style={{position: 'absolute', left: -14, top: -20, width: 12, height: h * 1.9, background: 'linear-gradient(90deg,#cfc7b4,#6d6757)', borderRadius: 6}} />{strips}</div>;
};

/** Bangladesh map: neighbours (paper grey), country fill, optional outline draw, Dhaka marker. */
export const BDMap: React.FC<{x: number; y: number; scale: number; fillP?: number; draw?: number; neighbours?: boolean; dhakaT?: number; fill?: string; paper?: string; stroke?: string; shadowRed?: boolean}> = ({x, y, scale, fillP = 1, draw, neighbours = true, dhakaT, fill = C.green, paper = '#d9cfb8', stroke = C.charcoal, shadowRed = true}) => {
  const t = useT(); const [dx, dy] = MAP.dhaka;
  return <div style={{position: 'absolute', left: x, top: y, width: MAP.W * scale, height: MAP.H * scale}}>
    <svg viewBox={`0 0 ${MAP.W} ${MAP.H}`} width={MAP.W * scale} height={MAP.H * scale} style={{overflow: 'visible'}}>
      <defs><clipPath id="fillclip"><rect x="0" y={MAP.H * (1 - fillP)} width={MAP.W} height={MAP.H} /></clipPath></defs>
      {neighbours && MAP.neighbours.map((d: string, i: number) => <path key={i} d={d} fill={paper} stroke={stroke} strokeWidth={2.2 / scale * 0.5} opacity={0.5} />)}
      {shadowRed && <path d={MAP.bangladesh} fill={C.red} transform="translate(12,14)" opacity={0.9} />}
      <path d={MAP.bangladesh} fill={paper} stroke={stroke} strokeWidth={3} />
      <g clipPath="url(#fillclip)"><path d={MAP.bangladesh} fill={fill} stroke="#efe6d2" strokeWidth={3} />
        <path d={MAP.bangladesh} fill="url(#ht)" opacity={0} /></g>
      {draw !== undefined && <path d={MAP.bangladesh} fill="none" stroke="#efe6d2" strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />}
      {dhakaT !== undefined && (() => { const p = prog(t, dhakaT, dhakaT + 0.5, ease.back); const ring = ((t - dhakaT) * 0.9) % 1; return <g transform={`translate(${dx} ${dy})`}>
        {t > dhakaT && [0, 0.5].map((o) => { const q = (ring + o) % 1; return <circle key={o} r={20 + q * 90} fill="none" stroke={C.red} strokeWidth={5 * (1 - q)} opacity={1 - q} />; })}
        <circle r={20 * p} fill={C.red} stroke="#efe6d2" strokeWidth={6} /></g>; })()}
    </svg></div>;
};

export const BigTitle: React.FC<{text: string; t0: number; size?: number; color?: string; bg?: string; rot?: number; x: number; y: number; w?: number; type?: boolean; cps?: number; seed?: string}> = ({text, t0, size = 150, color = '#efe6d2', bg = C.red, rot = -2, x, y, w, type, cps = 9, seed = 'bt'}) => {
  const t = useT(); if (t < t0) return null; const p = prog(t, t0, t0 + 0.4, ease.back);
  return <div style={{position: 'absolute', left: x, top: y, width: w, transform: `rotate(${rot}deg) scale(${0.85 + 0.15 * p})`, opacity: Math.min(1, p * 2), transformOrigin: '0 50%', filter: 'drop-shadow(0 10px 14px rgba(0,0,0,.45))'}}>
    <div style={{position: 'absolute', inset: -18, background: bg, clipPath: tornPoints(seed, (w ?? 800) + 36, size * 1.45 + 36, 6, 26)}} />
    <div style={{position: 'relative', fontFamily: SERIF, fontWeight: 900, fontSize: size, lineHeight: 1.25, color, padding: '0 6px', textAlign: 'left'}}>
      {type ? <Typewriter text={text} t0={t0} cps={cps} /> : text}</div></div>;
};
