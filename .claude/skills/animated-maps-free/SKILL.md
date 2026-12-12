---
name: animated-maps-free
description: Animated maps with free data only — offline Natural Earth/world-atlas SVG maps, drawn routes, pins, moving vehicle, zoom/pan, highlighted countries. Replaces MapTiler/Cesium/Google tiles from remotion-maps when no paid key is available.
---
# Animated maps (free)
**Base map (offline, public domain):** `node .claude/skills/collage/tools/map.mjs <lonMin> <latMin> <lonMax> <latMax> <W> <H> out.svg [Name=lon,lat …] [--borders] [--highlight Country]` → SVG + JSON of pin pixel positions (needs `npm install` in `collage/tools`, already done by `scripts/setup.sh`). Place the SVG in `public/` and render with `<Img src={staticFile(...)}/>`.
**Route draw:** cubic Bézier through pins; sample 40 points; draw dashed full path (`strokeDasharray="14 10"`) and a solid path of `pts.slice(0, round(prog*40)+1)`. `prog = interpolate(frame,[20,100],[0,1],{easing:Easing.inOut(Easing.quad)})`.
**Vehicle:** position = Bézier(prog); heading = `atan2` of point at `prog+.02` minus current. Reference: `ParallaxMap` in `src/VoxDemo.tsx`.
**Pins:** `spring({frame: frame-14-i*30, damping:8})` scale; label in Inter 900; SFX `pop.wav`.
**Camera:** wrap map in `<g>`/div with `scale(1→1.04)` + parallax from `parallax-2-5d`; for a zoom-to-region animate the SVG `viewBox` with `interpolate`.
**Real tiles:** only if free & permitted — OpenStreetMap tile servers forbid bulk/automated use, so prefer the offline SVG. `*.cartocdn.com`/`arcgisonline` basemaps in HyperFrames `bake-basemap.mjs` are third-party: check their terms and add attribution in `CREDITS.md`.
**Style:** paper-cut look: cream land `#f6efe0`, 4px ink outline, offset shadow, red route `#d6342c`.
