---
name: documentary-transitions
description: Documentary-style transitions in Remotion — torn-paper wipe, whip/slide, cross-dissolve, match-cut on shape, ink-bleed fade, dip-to-black — each with a matching sound. Use between scenes of editorial videos.
---
# Documentary transitions
Reference: `Torn` in `src/VoxDemo.tsx`; also `seam-craft` and `cut-the-curve` (HyperFrames) for cut theory.

**Torn-paper wipe (implemented):** overlay `<Sequence from={cut-8} durationInFrames={16}>` containing an ink-colored `AbsoluteFill` with `clipPath: polygon(0 0,100% 0, <jagged bottom edge>)`. Edge points: `x=i/24*100%`, `y = p*130-15 + (random('t'+i)-.5)*14 %` where `p` eases 0→1. The next scene is already mounted underneath, so cut the scene `Sequence`s to overlap by 8–16 frames.
**Slide/whip:** `@remotion/transitions` `<TransitionSeries>` with `slide()` / `wipe()` / `fade()` and `springTiming`.
**Dip to black/paper:** opacity ramp over 10 frames up/down; use for chapter changes.
**Match cut:** end scene A and start scene B on the same shape/position (circle → sun, pin → pin); hold the shape for 6 frames then swap.
**Sound:** `riser.wav` starting 8 frames before the cut, `whoosh.wav` on the cut, 1–2 frame room-tone dip for punch. See `sound-design-free`.
**Rules:** transitions ≤ 0.6s; one transition style per video (+ dip for chapters); cut on motion; never transition during a spoken key word.
