import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, SERIF, SANS, Paper, Grain, Vignette, Halftone, Cam, Layer, SceneBox, TornPhoto, Typewriter, Marker, useT, prog, ease, cue, T, clamp, tearEdge} from './lib';
import {FlagCollage, BDMap, BigTitle, MAP} from './parts';

export const Scene1: React.FC = () => {
  const [a, b] = T.scenes.s1; const t = useT();
  const tear = prog(t, cue('mapTear'), cue('mapTear') + 1.4, ease.io);
  const fillP = prog(t, cue('mapFill'), cue('mapFill') + 1.2, ease.io);
  return <SceneBox a={a} b={b}>
    <Paper dark />
    <Cam t0={0} t1={9.2} from={{s: 1.0, y: 10, r: 0.4}} to={{s: 1.1, y: -40, r: -0.6}}>
      <Layer depth={1}>
        <div style={{position: 'absolute', inset: 0, clipPath: tearEdge(tear, 'm1', 1080, 1920, 'down')}}>
          <BDMap x={50} y={640} scale={0.98} fillP={fillP} dhakaT={cue('mapFill') + 0.9} />
        </div>
      </Layer>
      <Layer depth={1.5}><FlagCollage w={820} x={130} y={170} rot={-3.5} tGreen={cue('flagGreen')} tRed={cue('flagRed')} /></Layer>
      <Layer depth={1.8}><BigTitle text="১৬ ডিসেম্বর" t0={cue('date1')} size={150} x={80} y={1020} w={920} type cps={9} rot={-2.2} seed="d1" /></Layer>
    </Cam>
    <Halftone opacity={0.1} /><Grain opacity={0.2} /><Vignette a={0.6} />
  </SceneBox>;
};

export const Scene4: React.FC = () => {
  const [a, b] = T.scenes.s4; const t = useT(); const draw = prog(t, a + 0.4, a + 2.4, ease.io); const fillP = prog(t, a + 2.2, a + 3.4, ease.io);
  const [dx, dy] = MAP.dhaka; const S = 0.96, mx = 60, my = 330; const px = mx + dx * S, py = my + dy * S;
  const pulse = 1 + 0.015 * Math.sin(t * 2);
  return <SceneBox a={a} b={b + 0.6} reveal={{dur: 0.9, kind: 'tear-up', rim: '#d9cfb8'}}>
    <Paper />
    <Cam t0={a} t1={b} from={{s: 1.0, x: 0, y: 0}} to={{s: 1.5, x: -(px - 540) * 0.5 - 20, y: -(py - 900) * 0.5}}>
      <Layer depth={0.8}>
        <svg width="1080" height="1920" style={{position: 'absolute', opacity: 0.22}}>
          {Array.from({length: 14}, (_, i) => <line key={'h' + i} x1={0} x2={1080} y1={260 + i * 110} y2={260 + i * 110 - 18} stroke={C.charcoal} strokeWidth={1.2} />)}
          {Array.from({length: 11}, (_, i) => <line key={'v' + i} y1={0} y2={1920} x1={i * 110} x2={i * 110 + 22} stroke={C.charcoal} strokeWidth={1.2} />)}
        </svg>
      </Layer>
      <Layer depth={1}><div style={{transform: `scale(${pulse})`, transformOrigin: `${px}px ${py}px`}}><BDMap x={mx} y={my} scale={S} draw={draw} fillP={fillP} dhakaT={cue('dhaka')} /></div></Layer>
      <Layer depth={1.6}>
        {t > cue('dhaka') && <div style={{position: 'absolute', left: px + 40, top: py - 120, transform: `rotate(-4deg) scale(${prog(t, cue('dhaka'), cue('dhaka') + 0.4, ease.back)})`, transformOrigin: '0 100%'}}>
          <div style={{background: C.charcoal, color: '#efe6d2', fontFamily: SERIF, fontWeight: 900, fontSize: 84, padding: '4px 26px 12px', boxShadow: '8px 8px 0 rgba(179,50,43,.9)'}}>ঢাকা</div></div>}
      </Layer>
    </Cam>
    <BigTitle text="ডিসেম্বর, ১৯৭১" t0={a + 0.6} size={92} x={70} y={110} w={860} type cps={10} rot={-1.8} bg={C.charcoal} color="#efe6d2" seed="d4" />
    <Halftone opacity={0.08} /><Grain opacity={0.18} /><Vignette a={0.4} />
  </SceneBox>;
};
