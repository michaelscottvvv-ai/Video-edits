import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Easing, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame, useVideoConfig, Img} from 'remotion';
import timeline from '../../victory/timeline.json';
import subs from '../../victory/subtitles.json';

// ---------- palette ----------
export const C = {green: '#0b5d3b', greenDeep: '#063b27', red: '#b3322b', redBright: '#c8372d', ivory: '#efe6d2', charcoal: '#1c1c1a', ink: '#121211', grey: '#8d8a82'};
export const SERIF = '"Noto Serif Bengali","Tiro Bangla",serif';
export const SANS = '"Noto Sans Bengali",sans-serif';
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const T = timeline as any;
export const cue = (n: string): number => T.cues[n].t;

// ---------- fonts (VarendraAP is not freely available -> Noto Serif/Sans Bengali, Tiro Bangla) ----------
const FONTS: [string, string, string][] = [
  ['Noto Serif Bengali', 'noto-serif-bengali-bengali-400-normal.woff2', '400'], ['Noto Serif Bengali', 'noto-serif-bengali-bengali-700-normal.woff2', '700'],
  ['Noto Serif Bengali', 'noto-serif-bengali-bengali-900-normal.woff2', '900'], ['Noto Sans Bengali', 'noto-sans-bengali-bengali-400-normal.woff2', '400'],
  ['Noto Sans Bengali', 'noto-sans-bengali-bengali-700-normal.woff2', '700'], ['Tiro Bangla', 'tiro-bangla-bengali-400-normal.woff2', '400'],
];
export const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(FONTS.map(async ([fam, file, w]) => { const f = new FontFace(fam, `url(${staticFile('fonts/' + file)})`, {weight: w}); await f.load(); document.fonts.add(f); }))
      .then(() => document.fonts.ready).then(() => continueRender(h)).catch((e) => { console.error(e); continueRender(h); });
  }, [h]);
};

// ---------- global time ----------
const TimeCtx = createContext(0);
export const TimeProvider: React.FC<{children: React.ReactNode}> = ({children}) => { const f = useCurrentFrame(); const {fps} = useVideoConfig(); return <TimeCtx.Provider value={f / fps}>{children}</TimeCtx.Provider>; };
export const useT = () => useContext(TimeCtx);
export const ease = {io: Easing.inOut(Easing.cubic), out: Easing.out(Easing.cubic), in: Easing.in(Easing.cubic), back: Easing.out(Easing.back(1.6))};
export const prog = (t: number, a: number, b: number, e: (x: number) => number = ease.out) => interpolate(t, [a, b], [0, 1], {easing: e, ...clamp});
export const stepT = (t: number, fps = 10) => Math.floor(t * fps) / fps; // stop-motion hold

// ---------- torn paper geometry ----------
export const tornPoints = (seed: string, w: number, h: number, jag = 7, step = 26, inset = 0): string => {
  const pts: string[] = []; const j = (k: string) => (random(seed + k) - 0.5) * 2 * jag;
  for (let x = 0; x <= w; x += step) pts.push(`${x + (x > 0 && x < w ? j('tx' + x) : 0) + inset * 0}px ${inset + Math.abs(j('ty' + x))}px`);
  for (let y = step; y <= h; y += step) pts.push(`${w - inset - Math.abs(j('ry' + y))}px ${y + (y < h ? j('rx' + y) : 0)}px`);
  for (let x = w - step; x >= 0; x -= step) pts.push(`${x + (x > 0 ? j('bx' + x) : 0)}px ${h - inset - Math.abs(j('by' + x))}px`);
  for (let y = h - step; y > 0; y -= step) pts.push(`${inset + Math.abs(j('ly' + y))}px ${y + j('lx' + y)}px`);
  return `polygon(${pts.join(',')})`;
};

// ---------- textures ----------
export const Paper: React.FC<{dark?: boolean; style?: React.CSSProperties}> = ({dark, style}) =>
  <AbsoluteFill style={{backgroundImage: `url(${staticFile(dark ? 'victory/tex/paper_dark.png' : 'victory/tex/paper_ivory.png')})`, backgroundSize: 'cover', ...style}} />;
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.16}) => {
  const t = useT(); const k = Math.floor(t * 12); const ox = (random('gx' + k) * 540) | 0; const oy = (random('gy' + k) * 540) | 0;
  return <AbsoluteFill style={{backgroundImage: `url(${staticFile('victory/tex/grain.png')})`, backgroundPosition: `${ox}px ${oy}px`, mixBlendMode: 'overlay', opacity, pointerEvents: 'none'}} />;
};
export const Halftone: React.FC<{opacity?: number; style?: React.CSSProperties}> = ({opacity = 0.28, style}) =>
  <AbsoluteFill style={{backgroundImage: `url(${staticFile('victory/tex/halftone.png')})`, backgroundSize: '72px 72px', mixBlendMode: 'multiply', opacity, ...style}} />;
export const Vignette: React.FC<{a?: number}> = ({a = 0.55}) => <AbsoluteFill style={{background: `radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,${a}) 100%)`, pointerEvents: 'none'}} />;

// ---------- camera with parallax ----------
const CamCtx = createContext({x: 0, y: 0, s: 1});
export const Cam: React.FC<{t0: number; t1: number; from: {x?: number; y?: number; s?: number; r?: number}; to: {x?: number; y?: number; s?: number; r?: number}; children: React.ReactNode}> = ({t0, t1, from, to, children}) => {
  const t = useT(); const p = prog(t, t0, t1, Easing.inOut(Easing.sin));
  const v = (k: 'x' | 'y' | 's' | 'r', d: number) => (from[k] ?? d) + ((to[k] ?? d) - (from[k] ?? d)) * p;
  const cam = {x: v('x', 0), y: v('y', 0), s: v('s', 1)};
  return <CamCtx.Provider value={cam}><AbsoluteFill style={{transform: `translate(${cam.x}px,${cam.y}px) scale(${cam.s}) rotate(${v('r', 0)}deg)`, transformOrigin: '50% 50%'}}>{children}</AbsoluteFill></CamCtx.Provider>;
};
/** depth: 0 = locked to frame, 1 = moves with camera; >1 = foreground that moves faster (parallax) */
export const Layer: React.FC<{depth?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({depth = 1, style, children}) => {
  const cam = useContext(CamCtx); const k = depth - 1;
  return <AbsoluteFill style={{transform: `translate(${cam.x * k * 0.6}px,${cam.y * k * 0.6}px) scale(${1 + (cam.s - 1) * k * 0.5})`, ...style}}>{children}</AbsoluteFill>;
};

// ---------- archival photo on torn paper (original image untouched; treatment is CSS only) ----------
export const TornPhoto: React.FC<{src: string; x: number; y: number; w: number; h: number; rot?: number; t0: number; seed?: string; mode?: 'bw' | 'color'; pos?: string; scale?: number; shadow?: boolean; border?: number; tint?: number; enter?: 'slide' | 'pop' | 'none'; dx?: number; dy?: number; zoom?: [number, number]; t1?: number; overlay?: React.ReactNode; fadeOut?: [number, number]}> =
({src, x, y, w, h, rot = 0, t0, seed = src, mode = 'bw', pos = '50% 50%', scale = 1, shadow = true, border = 10, tint = 0.18, enter = 'slide', dx = 0, dy = 80, zoom, t1, overlay, fadeOut}) => {
  const t = useT(); const stp = stepT(t, 12);
  const p = enter === 'none' ? 1 : prog(t, t0, t0 + 0.55, ease.out); if (t < t0 - 0.01) return null; const fo = fadeOut ? prog(t, fadeOut[0], fadeOut[1], ease.in) : 0; if (fo >= 1) return null;
  const jx = (random(seed + 'jx' + Math.floor(t * 8)) - 0.5) * (p < 1 ? 0 : 1.6), jr = (random(seed + 'jr' + Math.floor(t * 8)) - 0.5) * 0.35;
  const z = zoom ? zoom[0] + (zoom[1] - zoom[0]) * prog(t, t0, t1 ?? t0 + 6, Easing.inOut(Easing.sin)) : 1;
  const tr = enter === 'pop' ? `scale(${0.82 + 0.18 * p}) rotate(${rot + (1 - p) * -3}deg)` : `translate(${(1 - p) * dx + jx}px,${(1 - p) * dy}px) rotate(${rot + jr + (1 - p) * 2}deg)`;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: Math.min(1, p * 1.6) * (1 - fo), transform: tr + (fo ? ` translateY(${fo * 120}px)` : ''), filter: shadow ? 'drop-shadow(0 14px 18px rgba(0,0,0,.45))' : undefined}}>
      <div style={{position: 'absolute', inset: 0, background: '#e9e0cc', clipPath: tornPoints(seed + 'a', w, h, 9, 30)}} />
      <div style={{position: 'absolute', left: border, top: border, right: border, bottom: border, overflow: 'hidden', clipPath: tornPoints(seed + 'b', w - 2 * border, h - 2 * border, 4, 34)}}>
        <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${scale * z})`, filter: mode === 'bw' ? 'grayscale(1) contrast(1.18) brightness(.97)' : 'saturate(.8) contrast(1.05)'}} />
        <div style={{position: 'absolute', inset: 0, background: `rgba(239,230,210,${tint})`, mixBlendMode: 'multiply'}} />
        <Halftone opacity={0.16} />
        {overlay}
      </div>
    </div>
  );
};

// ---------- text ----------
const seg = (s: string): string[] => { try { return Array.from(new (Intl as any).Segmenter('bn', {granularity: 'grapheme'}).segment(s), (x: any) => x.segment); } catch { return Array.from(s); } };
export const Typewriter: React.FC<{text: string; t0: number; cps?: number; style?: React.CSSProperties; caret?: boolean}> = ({text, t0, cps = 14, style, caret = true}) => {
  const t = useT(); const g = useMemo(() => seg(text), [text]); const n = Math.max(0, Math.min(g.length, Math.floor((t - t0) * cps)));
  if (t < t0) return null; const blink = Math.floor(t * 2.4) % 2 === 0;
  return <div style={{whiteSpace: 'pre', ...style}}>{g.slice(0, n).join('')}{caret && (n < g.length || blink) ? <span style={{display: 'inline-block', width: '0.08em', height: '0.9em', background: 'currentColor', marginLeft: 6, verticalAlign: '-0.08em'}} /> : null}</div>;
};
/** marker highlight sweeping behind/over a box (document highlight animation) */
export const Marker: React.FC<{x: number; y: number; w: number; h: number; t0: number; dur?: number; color?: string; rot?: number; blend?: string}> = ({x, y, w, h, t0, dur = 0.6, color = 'rgba(214,52,44,.55)', rot = -0.6, blend = 'multiply'}) => {
  const t = useT(); const p = prog(t, t0, t0 + dur, Easing.inOut(Easing.quad)); if (p <= 0) return null;
  return <div style={{position: 'absolute', left: x, top: y, width: w * p, height: h, background: color, mixBlendMode: blend as any, transform: `rotate(${rot}deg)`, borderRadius: 4, clipPath: tornPoints('mk' + x + y, w * p, h, 3, 14)}} />;
};

// ---------- mask-reveal transition: returns clip-path for the INCOMING scene ----------
export const tearEdge = (p: number, seed: string, W = 1080, H = 1920, dir: 'down' | 'up' | 'right' = 'down', grow = 0): string => {
  const pts: string[] = []; const n = 36;
  if (dir === 'right') { const edge = p * (W + 200) - 100 + grow; pts.push('0px 0px'); for (let i = 0; i <= n; i++) pts.push(`${edge + (random(seed + i) - 0.5) * 90}px ${(i / n) * H}px`); pts.push(`0px ${H}px`); return `polygon(${pts.join(',')})`; }
  const edge = (dir === 'down' ? p * (H + 240) - 120 : H - (p * (H + 240) - 120)) + (dir === 'down' ? grow : -grow);
  const jy = (i: number) => (random(seed + i) - 0.5) * 120 + Math.sin(i * 0.9) * 26;
  if (dir === 'down') { pts.push('0px 0px'); pts.push(`${W}px 0px`); for (let i = n; i >= 0; i--) pts.push(`${(i / n) * W}px ${edge + jy(i)}px`); }
  else { pts.push(`0px ${H}px`); pts.push(`${W}px ${H}px`); for (let i = n; i >= 0; i--) pts.push(`${(i / n) * W}px ${edge + jy(i)}px`); }
  return `polygon(${pts.join(',')})`;
};
export const irisClip = (p: number, cx: number, cy: number) => `circle(${p * 2300}px at ${cx}px ${cy}px)`;

/** Wrap a scene: visible in [a,b]; optional incoming reveal over [a, a+dur] */
export const SceneBox: React.FC<{a: number; b: number; reveal?: {dur: number; kind: 'tear-down' | 'tear-up' | 'tear-right' | 'iris'; at?: [number, number]; rim?: string}; children: React.ReactNode}> = ({a, b, reveal, children}) => {
  const t = useT(); if (t < a - 0.02 || t > b + 0.02) return null; let clip: string | undefined, rim: string | undefined;
  if (reveal && t < a + reveal.dur) {
    const p = prog(t, a, a + reveal.dur, ease.io);
    if (reveal.kind === 'iris') { const [cx, cy] = reveal.at ?? [540, 960]; clip = irisClip(p, cx, cy); rim = irisClip(p, cx, cy).replace(/\(\d+(\.\d+)?px/, `(${p * 2300 + 14}px`); }
    else { const d = reveal.kind === 'tear-down' ? 'down' : reveal.kind === 'tear-up' ? 'up' : 'right'; clip = tearEdge(p, 'rv' + a, 1080, 1920, d); rim = tearEdge(p, 'rv' + a, 1080, 1920, d, 22); }
  }
  return <>{rim && <AbsoluteFill style={{clipPath: rim, background: reveal?.rim ?? '#efe6d2', filter: 'drop-shadow(0 0 14px rgba(0,0,0,.55))'}} />}<AbsoluteFill style={{clipPath: clip}}>{children}</AbsoluteFill></>;
};

// ---------- subtitles (burned in; same cues as victory_day_2026.srt) ----------
export const Subtitles: React.FC = () => {
  const t = useT(); const c = (subs as any[]).find((x) => t >= x.s && t <= x.e + 0.02); if (!c) return null;
  const a = Math.min(1, (t - c.s) / 0.12, (c.e - t) / 0.12 + 0.2);
  return <div style={{position: 'absolute', left: 60, right: 60, bottom: 150, display: 'flex', justifyContent: 'center', opacity: Math.max(0, a)}}>
    <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 50, lineHeight: 1.35, color: '#f6efe0', background: 'rgba(18,18,17,.78)', padding: '10px 28px 14px', borderRadius: 10, textAlign: 'center', borderBottom: `4px solid ${C.red}`}}>{c.t}</div></div>;
};
