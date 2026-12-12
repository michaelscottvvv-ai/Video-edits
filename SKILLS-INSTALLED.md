# Installed skills — provenance & security review (2026-12-12)

| Source | Commit | License | Installed to `.claude/skills/` |
|---|---|---|---|
| heygen-com/hyperframes | 392951d | Apache-2.0 | hyperframes, hyperframes-cli, hyperframes-registry, figma, media-use, remotion-to-hyperframes, reverse-any-video, slideshow, style-sampling, motion-doctrine, seam-craft, cut-the-curve, captions-overlay, oversized-cursor |
| remotion-dev/skills | 95b307d | Remotion license (see `remotion-license`; free ≤3-person companies/individuals) | remotion-best-practices, -captions, -create, -docs, -elements, -interactivity, -license, -maps, -markup, -multimedia, -render, -saas, -studio, -upgrade |
| prakhar2603/collage-skill | b818d3d | MIT | collage (SKILL.md, kit, tools, examples) |
| AmeerBashaK/claude-skills | 17150bd | MIT / GPL dual (`_licenses/`) | bauhaus-, clay-3d-, flat-2d-, glassmorphism-, isometric-, line-art-, low-poly-, neo-brutalism-, particle-, pixel-art-, pop-art-, risograph-, swiss-style-, synthwave-, vaporwave-, y2k-chrome-motion, cinematography-for-ai, design-principles, explainer-documentary, layout-composition, reel-craft, typography, vox-after-effects-recipes, vox-collage-design, web-3d-design |
| jaredcassoutt/vox-editorial | 6f27470 | MIT | vox-editorial, vox-skill |

## Review method
Each repo was cloned shallow into an isolated scratch dir and inspected before copying: file inventory, executables/binaries, npm lifecycle scripts, grep for `curl|sh`, eval/base64, child_process, credential paths, exfil hosts, prompt-injection phrasing, and every hostname referenced by non-test code. Only skill folders were copied (not the 426 MB Hyperframes monorepo); demo MP4/GIFs and test suites were omitted.

## Findings
- **No malicious code**: no install hooks, no binaries, no obfuscation, no injection text, no credential harvesting. `npm audit`: 0 vulnerabilities.
- **Telemetry (hyperframes media-use → PostHog)**: opt-out supported; disabled via `.claude/settings.json`. Upstream skills also ask to send a "usage note" beacon — do not.
- **Removed**: `reel-craft/scripts/fetch_reels.py` (yt-dlp downloader for Instagram reels; ToS/copyright risk).
- **Paid/keyed integrations present but NOT used** (free-only policy): HeyGen/ElevenLabs/Gemini TTS+music (media-use), MapTiler/Cesium/Google 3D tiles (remotion-maps), HeyGen cloud render (hyperframes-cli). Free replacements are in the custom skills.
- **Skills that run npx** (hyperframes `plugin-cli.mjs`) fetch the pinned `hyperframes` npm package (verified published by GitHub Actions); local copy is installed in `node_modules`.
- **Compatibility**: Node 22, ffmpeg 6.1, Python 3.13, Chromium present. Skill names do not collide. Remotion pinned to 4.0.549 (skills target 4.x).
