---
name: newspaper-headline
description: Animated newspaper headline sequences (masthead, ransom-note headline words, stamps, column rules, date line, clippings). Use for Vox-style "the story starts here" openers and news-reveal beats.
---
# Newspaper headline animation
Reference: `Headline` in `src/VoxDemo.tsx`.

**Anatomy:** masthead (serif 900, letter-spacing 4, double rule) → date/vol line → headline words → thick rule that draws on → stamp ("EXCLUSIVE", "BREAKING") slammed late.
**Fonts (free, local):** `Bitstream Charter`/`DejaVu Serif` bold for headline, `Inter` Black for sans accents. Any Google Fonts must be bundled in `public/` first (the render sandbox may block fonts.googleapis.com).
**Ransom-note words:** cycle style by `i % 3` — plain serif, sans on yellow `#f4c51d` with hard shadow `4px 4px 0 rgba(0,0,0,.35)`, paper-colored text on ink background. Per-word rotation = `(random('r'+i)-.5)*8` (deterministic `random` from remotion, never `Math.random`).
**Timing:** each word enters at `voStart + word.start*fps` (from `timing.json`) with `spring({damping:9, stiffness:180})` scale 0.3→1 and 40px rise.
**Stamp:** `spring({damping:8})` scale, rotate −9°, 6px border, color `#d6342c`, SFX `paper-tap.wav` on the hit frame.
**Paper:** cream `#efe6d2`, halftone dots `radial-gradient(rgba(0,0,0,.09) 1px, transparent 1.4px)` at 7px, vignette radial gradient.
**Variants:** newspaper clipping slide-in (translateX + 2° rotate + drop-shadow), highlight-marker underline on a key phrase (scaleX 0→1, `mix-blend-mode:multiply`, `marker.wav`), headline swap (crossfade with a torn wipe, see `documentary-transitions`).
