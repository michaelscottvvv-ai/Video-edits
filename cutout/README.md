# TitleBehind: person cutout with the title behind the head

Composition `TitleBehind` (`src/cutout/TitleBehind.tsx`), 1080×1920, 30 fps, 315 frames (10.5 s).
Layers, bottom to top: background video → two-line title → cut-out person (VP9 with alpha) → voice audio.

## Title spec
Font Geist Pixel Square, 150 px, `#F4F4F2`. The line centres sit at 20 % and 27 % of the frame height (y = 384 and y = 518).
Each line fades up over 12 frames with ease-out cubic easing and rises 2 % of the frame height (38.4 px). Line 2 starts 4 frames after line 1.
The previous phrase fades out over the 5 frames before the next phrase starts. The phrases and their start frames are in `PHRASES`.

## Rebuild from a new clip
```sh
mkdir -p cutout/work && cp <clip>.mp4 cutout/work/source.mp4 && cd cutout/work
# 1. crop the picture band (no black bars), 30 fps. Adjust crop to centre the face.
ffmpeg -i source.mp4 -vf "fps=30,crop=518:920:190:500" -start_number 0 band/%04d.png
# 2. person masks: BiRefNet (best hair, ~12 s/frame on 4 CPUs) or u2net (0.3 s/frame)
../../.venv/bin/python ../../scripts/seg_birefnet.py ../../.models/seg/BiRefNet-portrait-epoch_150.onnx band masks
#    or: ../../.venv/bin/python ../../scripts/seg_frames.py band masks u2net_human_seg
# 3. clean masks (largest blob, 1-2-1 temporal smoothing) + build bg.mp4 / fg.webm
../../.venv/bin/python ../../scripts/build_cutout_layers.py band masks ../../public/cutout
# 4. audio normalised to -14 LUFS (plain gain; measure first with loudnorm print_format=json)
ffmpeg -i source.mp4 -vn -af volume=9.6dB -c:a aac -b:a 192k -ar 48000 ../../public/cutout/voice.m4a
# 5. timing: silence dips + offline Whisper (scripts/asr_whisper.py), then edit PHRASES
cd ../.. && npx remotion render src/index.ts TitleBehind out/title-behind.mp4
```
Models live in `.models/seg/` and `.models/asr/` (gitignored). The footage and the generated layers are not committed.
