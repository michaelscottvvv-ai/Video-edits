# Video Editing Studio — Preferences

Start every video task by reading `.claude/skills/vox-studio/SKILL.md` (router + workflow).

## Style: professional Vox-style editorial video
- Look: paper collage, halftone texture, ransom-note/serif+sans kinetic type, hard offset shadows, cream `#efe6d2` / ink `#1b1a17` / red `#d6342c` / blue `#2b5fd9` / yellow `#f4c51d`.
- Techniques in scope: editorial collage, kinetic typography, 2.5D parallax, animated maps, motion graphics, animated infographics, newspaper headlines, documentary transitions, stop-motion collage, animated timelines, sound design, voice-synchronized animation.
- Pacing: one idea per beat (3–5 s), transitions ≤ 0.6 s, a SFX on every visible action, hold final frames ≥ 0.4 s.
- Default format 1920×1080 @ 30 fps (1280×720 for drafts/demos); vertical 1080×1920 only when asked. H.264 + AAC, `-14 LUFS`.

## Tools policy: FREE ONLY
- Engine: Remotion (default) or HyperFrames; ffmpeg; Chromium; Python venv `.venv`; Node 22.
- Voiceover: Kokoro ONNX offline (`scripts/gen_vo_kokoro.py`); fallback espeak-ng. No ElevenLabs/HeyGen/Gemini/Lyria/MapTiler/Cesium/Google tiles or any keyed/paid API.
- Media: CC0 / public domain / CC-BY only (Wikimedia Commons, Openverse). Record sources in `CREDITS.md`.
- Never scrape or download from Instagram/TikTok/YouTube. Never commit secrets, models (`.models/`), `node_modules`, `.venv`, or `out/`.
- Telemetry is disabled (`HYPERFRAMES_NO_TELEMETRY=1`, `DO_NOT_TRACK=1` in `.claude/settings.json`); skip upstream "usage note" beacons.
- Remotion license: free for individuals / companies ≤ 3 people; larger companies need a paid license (`remotion-license` skill).

## Commands
- Setup on a fresh machine: `sh scripts/setup.sh`
- Studio preview: `npm run studio` · Demo render: `npm run render:demo` → `out/vox-demo.mp4`
- Typecheck: `npx tsc --noEmit -p .`
- VO: `./.venv/bin/python scripts/gen_vo_kokoro.py public/vo/script.json public/vo`
- SFX: `sh .claude/skills/collage/tools/sfx.sh public/sfx`
- HyperFrames: `npx hyperframes lint|check|render` (in a project dir)
- Chromium for sandboxes: `remotion.config.ts` uses `/opt/pw-browsers/chromium` (override with `CHROMIUM_PATH`); HyperFrames: `PUPPETEER_EXECUTABLE_PATH=/opt/pw-browsers/chromium`.

## Quality gate before saying "done"
Typecheck passes → render completes → `ffprobe` shows expected size/duration/audio → look at a contact sheet of frames from every scene → `volumedetect` shows audible, non-clipping audio. Report failures plainly; never mark something complete that was not verified.

## Skills installed (`.claude/skills/`) — provenance in `SKILLS-INSTALLED.md`
heygen-com/hyperframes (14 skills), remotion-dev/skills (14), prakhar2603/collage-skill (`collage`), AmeerBashaK/claude-skills (25), jaredcassoutt/vox-editorial (2), plus 10 custom skills (vox-studio, newspaper-headline, kinetic-typography-sync, parallax-2-5d, animated-maps-free, animated-infographics-timelines, documentary-transitions, stop-motion-collage, sound-design-free, voice-sync-animation).
