---
name: kinetic-typography-sync
description: Kinetic typography in Remotion with deterministic, word-level timing from the voiceover (slam-in, ransom-note, scale/rotate, highlight, typewriter, per-letter stagger). Use whenever text must animate on the beat of speech.
---
# Kinetic typography
Reference: `Headline` in `src/VoxDemo.tsx`; style packs in `typography`, `*-motion` skills.

**Per-word entry:** `t = frame - (lineStartFrame + word.start*fps)`; `s = spring({frame:t, fps, config:{damping:9, stiffness:180}})`; render `opacity: t<0?0:1`, `transform: scale(.3+.7*s) rotate(r) translateY((1-s)*40px)`.
**Per-letter stagger:** split word into letters, delay `i*2` frames, `translateY` 30→0 with `Easing.out(Easing.cubic)`.
**Emphasis:** the key word gets 1.15× scale overshoot + highlight block (yellow/ink) + `pop.wav`.
**Typewriter:** `text.slice(0, Math.floor(interpolate(frame,[a,b],[0,len],clamp)))` + blinking caret; SFX `key-press.wav` every 2nd char.
**Rules:** max ~8 words on screen; one idea per beat; sizes 90–120px headline, never below 28px; keep safe margins 60px; hold final layout ≥ 0.4s; use `Math.floor(frame/4)*4` for a hand-jitter (see `stop-motion-collage`). No `Date.now()`/`Math.random()` — renders must be deterministic.
**Word timing source:** `public/vo/timing.json` from `scripts/gen_vo_kokoro.py` (char-proportional estimates). For exact alignment use `remotion-captions` (whisper.cpp, free) on the wav.
