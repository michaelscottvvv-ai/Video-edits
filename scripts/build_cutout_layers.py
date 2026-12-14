#!/usr/bin/env python3
"""Clean per-frame person masks and build Remotion layers.
- keeps the largest connected person blob (drops stray blobs such as the mug)
- 1-2-1 temporal smoothing to stop edge flicker
- bg.mp4: upscaled band (H.264), fg.webm: upscaled band with alpha (VP9 yuva420p)
Usage: build_cutout_layers.py <band_dir> <mask_dir> <out_dir> [W H]"""
import sys, os, glob, subprocess, shutil
import numpy as np
from PIL import Image
from scipy import ndimage
band, mdir, out = sys.argv[1:4]
W, H = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (1080, 1920)
files = sorted(glob.glob(os.path.join(band, "*.png")))
names = [os.path.basename(f) for f in files]
missing = [n for n in names if not os.path.exists(os.path.join(mdir, n))]
if missing: sys.exit(f"{len(missing)} masks missing, first {missing[0]}")
def clean(m):
    lab, n = ndimage.label(m > 0.5)
    if n > 1:
        sizes = ndimage.sum(np.ones_like(m), lab, range(1, n + 1))
        keep = ndimage.binary_dilation(lab == (1 + int(np.argmax(sizes))), iterations=6)
        m = m * keep
    return m
M = [clean(np.asarray(Image.open(os.path.join(mdir, n)).convert("L"), np.float32) / 255) for n in names]
tmp = mdir.rstrip("/") + "_smoothed"; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
for i, n in enumerate(names):
    a, b = M[max(i - 1, 0)], M[min(i + 1, len(M) - 1)]
    s = 0.25 * a + 0.5 * M[i] + 0.25 * b
    Image.fromarray((np.clip(s, 0, 1) * 255).astype(np.uint8)).save(os.path.join(tmp, n))
up = f"scale={W}:{H}:flags=lanczos"
ff = ["ffmpeg", "-v", "error", "-y", "-framerate", "30"]
subprocess.run(ff + ["-i", f"{band}/%04d.png", "-vf", f"{up},unsharp=5:5:0.6,format=yuv420p",
                "-c:v", "libx264", "-crf", "14", "-preset", "slow", f"{out}/bg.mp4"], check=True)
subprocess.run(ff + ["-i", f"{band}/%04d.png", "-framerate", "30", "-i", f"{tmp}/%04d.png", "-filter_complex",
                f"[0]{up},unsharp=5:5:0.6[c];[1]{up},format=gray[m];[c][m]alphamerge,format=yuva420p",
                "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "18", "-row-mt", "1",
                "-auto-alt-ref", "0", f"{out}/fg.webm"], check=True)
print("ok", len(names), "frames ->", out)
