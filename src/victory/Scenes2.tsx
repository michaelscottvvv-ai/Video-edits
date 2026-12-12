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
      <Layer depth={1}><TornPhoto src={img('mem1')} x={40} y={110} w={1000} h={820} rot={0} t0={cue('memorial')} zoom={[1.04, 1.18]} t1={59} pos="50% 60%" tint={0.1} /></Layer>
      <Layer depth={1.4}><WavingFlag w={620} x={230} y={1000} t0={cue('flagReveal')} /></Layer>
      <Layer depth={1.7}>
        <BigTitle text="মহান বিজয় দিবস" t0={cue('title6')} size={112} x={80} y={1400} w={900} rot={-1.2} bg={C.green} seed="t6" />
        <BigTitle text="১৬ ডিসেম্বর ২০২৬" t0={cue('date6')} size={64} x={300} y={1580} w={640} type cps={8} rot={-1} bg={C.red} seed="d6" />
      </Layer>
    </Cam>
    <Halftone opacity={0.08} /><Grain opacity={0.2} /><Vignette a={0.6} />
  </SceneBox>;
};
