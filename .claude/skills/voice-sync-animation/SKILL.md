---
name: voice-sync-animation
description: Free offline voiceover (Kokoro ONNX, espeak-ng fallback) plus word-level timing that drives Remotion animation, so visuals land exactly on spoken words. Use whenever a video has narration.
---
# Voice-synchronized animation
**Generate VO (free, offline):**
1. Write `public/vo/script.json`: `{"voice":"af_heart","lines":[{"id":"l1","text":"…"}]}` (voices: `af_heart`, `af_bella`, `am_adam`, `bf_emma`, `bm_george`, …).
2. `./.venv/bin/python scripts/gen_vo_kokoro.py public/vo/script.json public/vo` → `l1.wav…` and `timing.json` (`duration`, per-word `start/end` seconds).
Models live in `.models/` (gitignored; `sh scripts/setup.sh` re-downloads ~350MB from the kokoro-onnx GitHub release). Fallbacks: `espeak-ng -w out.wav "text"` (robotic) or `edge-tts` (free but needs internet to Microsoft; not available in the cloud sandbox).
**Wire up:** `import timing from '../public/vo/timing.json'`; place each line with `<Sequence from={startFrame}><Audio src={staticFile('vo/l1.wav')}/></Sequence>`; scene length = `ceil((startFrame/fps + duration + 0.6)*fps)`. Animate word i at `startFrame + words[i].start*fps` (see `kinetic-typography-sync`).
**Accurate alignment:** for exact word times run `remotion-captions` (whisper.cpp) on the wav; the char-proportional estimate drifts on long lines — keep lines ≤ 12 words.
**Pacing:** leave 0.3–0.6s of air between lines for SFX/transition hits; cut visuals to land ≈ 3 frames *before* the stressed word.
**Captions:** burn in with `remotion-captions` or HyperFrames `captions-overlay`.
**Existing recorded VO:** use `vox-skill/scripts/sync_timing.py`.
