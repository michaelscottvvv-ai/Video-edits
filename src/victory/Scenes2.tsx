import React from 'react';
import {C, SERIF, SANS, Paper, Grain, Vignette, Halftone, Cam, Layer, SceneBox, TornPhoto, Marker, useT, prog, ease, cue, T, tornPoints} from './lib';
import {FlagCollage, BigTitle, WavingFlag} from './parts';

const img = (k: string) => `victory/img/${k}.jpg`;

export const Scene5: React.FC = () => {
  const [a, b] = T.scenes.s5; const t = useT(); const exitT: [number, number] = [45.2, 46.0];
  const red = prog(t, 38.3, 38.9, ease.back), green = prog(t, 38.0, 38.7, ease.out);
  const gone = prog(t, exitT[0], exitT[1], ease.in);
  return <SceneBox a={a} b={b + 0.6} reveal={{dur: 0.9, kind: 'tear-right', rim: '#d9cfb8'}}>
    <Paper dark />
    <Cam t0={a} t1={b} from={{s: 1.0, y: 0}} to={{s: 1.07, y: -30, r: 0.4}}>
      <Layer depth={0.7}>
        <div style={{position: 'absolute', left: -60, top: 280, width: 330, height: 1150, background: C.green, transform: `translateX(${(1 - green) * -400}px) rotate(3deg)`, clipPath: tornPoints('g5', 330, 1150, 10, 36), opacity: 0.92 * (1 - gone)}} />
        <div style={{position: 'absolute', left: 610, top: 150, width: 400, height: 400, borderRadius: '50%', background: C.red, transform: `scale(${red})`, opacity: 0.9 * (1 - gone)}} />
      </Layer>
      <Layer depth={1.2}><TornPhoto src={img('surrender')} x={110} y={330} w={880} h={850} rot={-2} t0={cue('photoSurr')} zoom={[1, 1.1]} t1={46} pos="50% 40%" fadeOut={exitT} /></Layer>
      <Layer depth={1.6}>
        <TornPhoto src={img('doc')} x={380} y={760} w={640} h={784} rot={3.2} t0={cue('doc')} dx={500} dy={0} fadeOut={exitT} tint={0.05}
          overlay={<>
            <Marker x={185} y={46} w={200} h={34} t0={cue('hi1')} />
            <Marker x={100} y={588} w={430} h={70} t0={cue('hi2')} dur={0.9} />
            <Marker x={90} y={690} w={440} h={22} t0={cue('hi2') + 0.7} dur={0.6} color="rgba(11,93,59,.5)" />
          </>} />
      </Layer>
      <Layer depth={1.3}><TornPhoto src={img('celebr')} x={40} y={360} w={1000} h={680} rot={-1.6} t0={cue('celebr')} zoom={[1.0, 1.08]} t1={48.5} dy={140} /></Layer>
      {t > cue('vijay') && <Layer depth={1.8}>
        <div style={{position: 'absolute', left: 560, top: 1010, width: 380, height: 380, borderRadius: '50%', background: C.red, opacity: 0.92, transform: `scale(${prog(t, cue('vijay'), cue('vijay') + 0.45, ease.back)})`, filter: 'drop-shadow(0 12px 16px rgba(0,0,0,.5))'}} />
        <BigTitle text="বিজয়" t0={cue('vijay')} size={250} x={110} y={1090} w={560} rot={-4} bg={C.green} seed="vj" />
      </Layer>}
    </Cam>
    <BigTitle text="১৬ ডিসেম্বর, ১৯৭১" t0={38.2} size={88} x={70} y={110} w={900} type cps={10} rot={-1.6} bg={C.red} seed="d5" />
    <Halftone opacity={0.09} /><Grain opacity={0.2} /><Vignette a={0.55} />
  </SceneBox>;
};

export const Scene6: React.FC = () => {
  const [a, b] = T.scenes.s6; const t = useT();
  return <SceneBox a={a} b={b} reveal={{dur: 1.0, kind: 'tear-down', rim: '#d9cfb8'}}>
    <Paper dark />
    <Cam t0={a} t1={b} from={{s: 1.0, y: 0}} to={{s: 1.06, y: -24}}>
      <Layer depth={0.8}><div style={{position: 'absolute', left: 90, top: 200, width: 900, height: 760, background: C.green, clipPath: tornPoints('s6g', 900, 760, 10, 40), opacity: .9}} /><div style={{position: 'absolute', left: 540, top: 330, width: 460, height: 460, borderRadius: '50%', background: C.red, opacity: .9, transform: `scale(${prog(useT(), cue('memorial'), cue('memorial') + .6, ease.back)})`}} /></Layer>
      <Layer depth={1.4}><WavingFlag w={760} x={180} y={600} t0={cue('flagReveal')} /></Layer>
      <Layer depth={1.7}>
        <BigTitle text="মহান বিজয় দিবস" t0={cue('title6')} size={112} x={80} y={1290} w={900} rot={-1.2} bg={C.green} seed="t6" />
        <BigTitle text="১৬ ডিসেম্বর ২০২৬" t0={cue('date6')} size={64} x={300} y={1480} w={640} type cps={8} rot={-1} bg={C.red} seed="d6" />
      </Layer>
    </Cam>
    <Halftone opacity={0.08} /><Grain opacity={0.2} /><Vignette a={0.6} />
  </SceneBox>;
};

// ---- Scene 2 & 3 (graphics-only versions: archival photos for these scenes could not be downloaded) ----
import {BDMap} from './parts';
import {Typewriter, stepT} from './lib';
const MONTHS = ['মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

export const Scene2: React.FC = () => {
  const [a, b] = T.scenes.s2; const t = useT();
  return <SceneBox a={a} b={b + 0.6} reveal={{dur: 1.0, kind: 'tear-down', rim: '#d9cfb8'}}>
    <Paper />
    <Cam t0={a} t1={b} from={{s: 1.0}} to={{s: 1.12, y: -30}}>
      <Layer depth={0.8}><div style={{position: 'absolute', left: -80, top: 520, width: 700, height: 1000, background: C.charcoal, transform: 'rotate(-6deg)', clipPath: tornPoints('s2a', 700, 1000, 10, 40), opacity: .92}} /></Layer>
      <Layer depth={1}>
        <div style={{position: 'absolute', left: 0, top: 380, transform: 'scale(.86)', transformOrigin: '0 0', filter: 'grayscale(.9) contrast(1.1)'}}><BDMap x={150} y={60} scale={0.95} dhakaT={cue('clip1')} fill="#3b3a36" shadowRed /></div>
      </Layer>
    </Cam>
    <BigTitle text="২৫ মার্চ, ১৯৭১" t0={cue('date2')} size={112} x={70} y={130} w={900} type cps={9} rot={-1.6} bg={C.charcoal} seed="d2" />
    <Halftone opacity={0.1} /><Grain opacity={0.2} /><Vignette a={0.45} />
  </SceneBox>;
};

export const Scene3: React.FC = () => {
  const [a, b] = T.scenes.s3; const t = useT(); const p = prog(t, 23.6, 28.6, ease.io); const x0 = 100, x1 = 980, ty = 1330;
  return <SceneBox a={a} b={b + 0.6} reveal={{dur: 1.0, kind: 'tear-up', rim: '#d9cfb8'}}>
    <Paper dark />
    <Cam t0={a} t1={b} from={{s: 1.0}} to={{s: 1.08, y: -20, r: -0.4}}>
      <Layer depth={1.2}><TornPhoto src="victory/img/celebr.jpg" x={50} y={400} w={980} h={640} rot={-1.8} t0={cue('photoB')} zoom={[1.0, 1.12]} t1={29.5} pos="40% 50%" /></Layer>
      <Layer depth={1}>
        <svg width="1080" height="1920" style={{position: 'absolute'}}>
          <line x1={x0} x2={x1} y1={ty} y2={ty} stroke="#efe6d2" strokeWidth={6} opacity={.5} strokeLinecap="round" />
          <line x1={x0} x2={x0 + (x1 - x0) * p} y1={ty} y2={ty} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
          {MONTHS.map((m, i) => { const x = x0 + (x1 - x0) * i / 9; const on = p >= i / 9 - 0.001; const s = prog(t, 22.6 + i * 0.12, 23.1 + i * 0.12, ease.back);
            return <g key={i} transform={`translate(${x} ${ty}) scale(${s})`}><circle r={on ? 17 : 11} fill={on ? C.red : '#8d8a82'} stroke="#efe6d2" strokeWidth={4} />
              <text y={i % 2 ? 64 : -34} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={31} fill={on ? '#efe6d2' : '#8d8a82'}>{m}</text></g>; })}
        </svg>
      </Layer>
    </Cam>
    <BigTitle text="নয় মাসের মুক্তিযুদ্ধ" t0={cue('title3')} size={94} x={60} y={150} w={960} rot={-1.4} bg={C.red} seed="t3" />
    <Halftone opacity={0.1} /><Grain opacity={0.22} /><Vignette a={0.55} />
  </SceneBox>;
};
