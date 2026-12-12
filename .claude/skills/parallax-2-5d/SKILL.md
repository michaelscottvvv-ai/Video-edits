---
name: parallax-2-5d
description: 2.5D parallax camera moves from flat layers (paper cutouts, mountains, photos) in Remotion — depth-scaled translation, slow push-in, layer shadows. Use for Vox-style "photo comes alive" moves.
---
# 2.5D parallax
Reference: `ParallaxMap` in `src/VoxDemo.tsx`.

1. Split the image into 3–6 layers (background, mid, subject, foreground). Cutouts: `vox-editorial/references/lift_cutouts.py` or `collage/tools/cutout.mjs`.
2. Assign `depth` 0 (far) → 1 (near). Camera value `cam = interpolate(frame,[0,dur],[-60,60],{easing:Easing.inOut(Easing.cubic)})`.
3. Each layer: `translateX(-cam*depth)` (and small `translateY`), plus `scale(1 + progress*0.04*depth)` for a push-in. Far layers move least.
4. Oversize far layers by `maxCam*depth` on each side so edges never show (e.g. 1500px wide in a 1280 frame).
5. Add depth cues: soft `drop-shadow(8px 10px 0 rgba(0,0,0,.25))` on nearer paper, slightly desaturated/lighter far layers.
6. Optional rotation ±1.5° on foreground, and a 1–2px hand jitter in 4-frame steps for a collage feel.
**Never** move all layers equally; **never** exceed ~8% scale push over a shot; keep moves ≥ 3s to feel cinematic. SFX: soft `paper-slide.wav` at the start of the move.
