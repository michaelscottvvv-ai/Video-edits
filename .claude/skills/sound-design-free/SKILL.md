---
name: sound-design-free
description: Professional sound design using only free, offline tools — ffmpeg-synthesized foley (paper, marker, whoosh, riser, pop, key press), ambient bed, ducking under voice, loudness normalization. Use for any video needing SFX/music beds without paid libraries.
---
# Free sound design
**SFX pack:** `sh .claude/skills/collage/tools/sfx.sh public/sfx` → paper-slide, paper-flick, paper-tap, marker, riser, whoosh, pop, key-press (pure ffmpeg synthesis, no licensing).
**Bed:** `ffmpeg -f lavfi -i "sine=f=110:d=12" -f lavfi -i "sine=f=165:d=12" -f lavfi -i "anoisesrc=color=pink:d=12:a=0.03" -filter_complex "[0:a]volume=.05[a];[1:a]volume=.03[b];[2:a]lowpass=f=1200[c];[a][b][c]amix=inputs=3:normalize=0,afade=t=in:d=1,afade=t=out:st=10.5:d=1.5" bed.wav`.
**Music:** only CC0/public-domain (e.g. Openverse/Freesound CC0, Kevin MacLeod CC-BY with credit). Log every file in `CREDITS.md`. Never commit unlicensed tracks.
**Cue map (Remotion):** `<Sequence from={f}><Audio src={staticFile('sfx/pop.wav')} volume={.6}/></Sequence>`. Pattern: element appears → `pop`/`paper-tap`; slide in → `paper-slide`; transition → `riser` (−8f) + `whoosh` (0f); typed text → `key-press`; highlight → `marker`; stamp → `paper-tap` louder.
**Mix levels:** voice 1.0 (peaks ≈ −4 dB), SFX 0.4–0.8, bed 0.3–0.5. Duck the bed under speech with `volume={(f)=>…}` or HyperFrames `media-use/scripts/audio-duck.mjs`.
**Loudness:** social/YouTube target −14 LUFS: `ffmpeg -i in.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:v copy out.mp4`.
**Check:** `ffmpeg -i out.mp4 -af volumedetect -vn -f null -`, `silencedetect`; ensure no clipping (max_volume < −1 dB).
