# Victory Day 2026 — status: PARTIAL (incomplete archival coverage)
Deliverables: `victory_day_2026.mp4`, `victory_day_2026.srt`, `sources.md`. Editable source: `src/victory/` (Remotion), `victory/` (timeline, narration, audio/timing/map builders), `scripts/gen_vo_bangla.py`.
Re-render: `sh scripts/setup.sh` (+ Bengali TTS venv, see `.claude/skills/bangla-documentary`), then `npx remotion render src/index.ts VictoryDay2026 out/victory_day_2026.mp4`.
