---
name: animated-infographics-timelines
description: Animated infographics (bars, counters, donuts, icon grids) and timelines (growing line, milestone nodes) in Remotion SVG, editorial paper style. Use for "the numbers" and "how we got here" beats.
---
# Animated infographics & timelines
Reference: `TimelineInfo` in `src/VoxDemo.tsx`.

**Timeline:** line `x2 = x0 + width*interpolate(frame,[5,60],[0,1],{easing:Easing.out(Easing.cubic)})`; nodes at even spacing (or proportional to year); node `spring({frame:frame-10-i*14, damping:9})` scale; year above (serif 900), label below (sans 700); SFX `pop.wav` per node, sync node i to the narrated word for that date.
**Bars:** growth `g = interpolate(frame,[30+i*10,80+i*10],[0,1],{easing:Easing.out(Easing.cubic)})`; width `value*scale*g`; counter `Math.round(value*g)+'%'`; 4px ink stroke + hard offset shadow; one accent color per series (`#d6342c`, `#2b5fd9`, `#2e8b57`).
**Donut/ring:** `strokeDasharray = circumference`, `strokeDashoffset = circumference*(1-p*g)`, rotate −90°.
**Icon grid (1 icon = N people):** stagger reveal 1 frame per icon, highlight subset in accent color.
**Rules:** one number = one message; label units; start axes at 0; keep ≥ 1s hold after the last tween; round counters to integers; use free icons (Lucide/Tabler SVG, MIT) or hand-drawn SVG. For chart color systems also see the `dataviz` skill.
