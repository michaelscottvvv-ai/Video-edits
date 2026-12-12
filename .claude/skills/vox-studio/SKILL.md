---
name: vox-studio
description: Master workflow for making Vox-style editorial videos in this studio (collage, kinetic type, 2.5D parallax, maps, infographics, timelines, newspaper headlines, documentary transitions, sound design, voice sync). Read FIRST for any video request; it routes to the right skill and enforces the free-tools-only rules.
---
# Vox Studio — router and workflow

## Rules (see CLAUDE.md for the full preferences)
- **Free/offline tools only.** Never use paid or keyed APIs (HeyGen TTS, ElevenLabs, Gemini/Lyria, MapTiler, Cesium ion, Google 3D tiles). Use the free replacements named below.
- Never send HyperFrames/media-use telemetry (`HYPERFRAMES_NO_TELEMETRY=1`, `DO_NOT_TRACK=1` are set in `.claude/settings.json`). Skip any "usage note"/`events` beacon the upstream skills ask for.
- Do not download reels/videos from social platforms (the `fetch_reels.py` script was removed on purpose).
- Respect licenses: Remotion is free for individuals and companies of ≤3 people (see `remotion-license`); use only public-domain/CC0/CC-BY media and keep attribution in `CREDITS.md`.

## Pick the engine
| Need | Engine |
|---|---|
| Default for everything in this repo; React, precise audio sync, full control | **Remotion** (`src/`, `npx remotion render`) — skills `remotion-*`, `vox-skill`, `vox-editorial` |
| Quick HTML/GSAP scenes, registry blocks, caption overlays | **HyperFrames** (`npx hyperframes …`) — skills `hyperframes*`, `media-use` |
| Paper-collage look with cutouts, ransom type, SFX | `collage` (+ `vox-collage-design`, `vox-editorial`) |

## Technique → skill
| Technique | Use |
|---|---|
| Editorial collage | `collage`, `vox-collage-design`, `vox-editorial` |
| Kinetic typography | `kinetic-typography-sync`, `typography` |
| 2.5D parallax | `parallax-2-5d`, `vox-editorial` (multiplane.py) |
| Animated maps | `animated-maps-free`, `collage/tools/map.mjs`, `remotion-maps` (OSM/free tiles only) |
| Motion graphics / style packs | `motion-doctrine`, `*-motion` skills, `design-principles`, `layout-composition` |
| Infographics + timelines | `animated-infographics-timelines` |
| Newspaper headline | `newspaper-headline` |
| Documentary transitions | `documentary-transitions`, `seam-craft`, `cut-the-curve` |
| Stop-motion collage | `stop-motion-collage` |
| Sound design | `sound-design-free` |
| Voice-synced animation | `voice-sync-animation`, `remotion-captions`, `vox-skill` |

## Workflow
1. Script → 3–5 beats; write `public/vo/script.json`.
2. `./.venv/bin/python scripts/gen_vo_kokoro.py public/vo/script.json public/vo` → wavs + `timing.json`.
3. Generate SFX (`sh .claude/skills/collage/tools/sfx.sh public/sfx`) and a bed.
4. Build scenes in `src/` driven by `timing.json` (see `src/VoxDemo.tsx`, the reference implementation).
5. `npx tsc --noEmit -p .` → `npx remotion render src/index.ts <Id> out/<name>.mp4`.
6. Verify: `ffprobe`, contact-sheet of frames (`ffmpeg … tile=3x2`), `volumedetect`. Look at frames before reporting done.
First-time setup on a fresh machine: `sh scripts/setup.sh`.
