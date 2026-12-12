---
name: bangla-documentary
description: End-to-end recipe for a narrated Bengali Vox-style historical documentary (9:16) with free tools - offline Bengali TTS, clause-synced subtitles, verified archival photos from Wikimedia Commons, procedural score/SFX, Remotion render. Use for any Bengali-language or history-with-archival-photos video.
---
# Bengali archival documentary (reference: Victory Day 2026, `victory/`)
1. **Facts first.** Read the user's sources directly with `curl` (not a subagent fetcher - its network can differ). Never edit the user's narration; table claim → source quote → verdict in `sources.md`.
2. **Voice (free, offline).** Kokoro has no Bengali. Use Coqui VITS `bn` (GitHub release zips, Apache-2.0) in `.venv-tts` (`pip install coqui-tts[codec] bnunicodenormalizer bangla six torch`): `victory/../scripts/gen_vo_bangla.py narration.json out female`. Trim silences + `loudnorm`; measure total BEFORE designing scenes. Natural pace was ~55 s of speech for ~110 words; lay lines on `timeline.json` with ≥0.6 s gaps and let scene boundaries follow the speech, not round numbers.
3. **Sync.** `build_timing.py`: split narration at `,`/`।`, snap clause boundaries to the largest silences (ffmpeg `silencedetect`), distribute words by character count. Produces SRT + `subtitles.json`. `check_subs.py` proves subtitles == narration.
4. **Archive.** Only Commons files with an explicit PD/CC licence; record licence+author+page URL in `assets/manifest.json`. Keep originals in `raw/`; never use colourised/AI-enhanced versions (check visually). Wikimedia rate-limits shared IPs (HTTP 429): use a descriptive User-Agent, honour `Retry-After`, serialise requests, never spoof a browser UA or parallelise.
5. **Fonts.** Bengali needs `Intl.Segmenter('bn')` for typewriter (grapheme clusters) and woff2 from `@fontsource/noto-serif-bengali`, `tiro-bangla`, `noto-sans-bengali`. Load via FontFace + `delayRender`.
6. **Audio.** `build_music.py` (numpy piano/strings/percussion, D minor→D major) + `build_audio.py` (voice, ducked score, foley on named cues from `timeline.json`, -16 LUFS). Visuals read the same cue names (`cue('x')`) so sound and picture stay locked.
7. **Look.** `src/victory/lib.tsx`: torn-paper photo frames, halftone/grain, mask-reveal transitions (`SceneBox reveal`), parallax `Cam`/`Layer`, typewriter, marker highlights; `parts.tsx`: flag, waving flag, map.
8. **Verify** with ffprobe (size/fps/duration/streams), contact sheet, loudnorm, subtitle overlap, and report limits honestly (font substitutions, unlistenable TTS quality caveat).
