---
name: stop-motion-collage
description: Stop-motion paper-collage feel in Remotion — low-fps held poses, hand jitter, cutouts that pop and wobble, scrapbook layering. Use to make flat motion graphics look hand-animated.
---
# Stop-motion collage
Reference: `useStop` in `src/VoxDemo.tsx`.

**Hold frames:** `const sf = Math.floor(useCurrentFrame()/4)*4` (≈7.5fps on 30fps). Drive *jitter* from `sf`, drive *audio and main motion* from the real `frame`.
**Jitter:** `rot = (random('j'+i+sf)-.5)*1.5`°, `dx,dy = (random(...)-.5)*3`px — re-roll every 2–4 frames only, never every frame. Use `random()` from remotion with seed strings (deterministic).
**Pop-in:** items appear on a hold frame with scale overshoot 1.12→1 over 3 held frames (no smooth spring) + `paper-tap.wav`.
**Paper edges:** `filter: drop-shadow(3px 4px 0 rgba(0,0,0,.3))`; cutout white border 6px (sticker look); `vox-editorial/references/sticker.py` automates the border.
**Sprite/sheet animation:** `vox-editorial/references/sprite_sheets.py`, `chroma_sprites.py`; step through frames with `Math.floor(sf/4)%n`.
**Scrapbook layering:** background paper → torn strips → photo (halftone via `vox-skill/scripts/halftone.py`) → tape → type. Rotate each 1–4°.
**Rules:** consistent step size across the whole video; keep text readable (don't jitter body copy >1°); pair with `paper-flick/paper-slide` SFX on each pose change.
