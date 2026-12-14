#!/usr/bin/env python3
"""Person segmentation per frame with rembg (local ONNX models only).
Usage: seg_frames.py <in_dir> <out_mask_dir> <model: birefnet-portrait|u2net_human_seg> [limit]"""
import sys, os, time, glob
os.environ.setdefault("U2NET_HOME", os.path.join(os.path.dirname(__file__), "..", ".models", "seg"))
from rembg import new_session, remove
from PIL import Image
src, dst, model = sys.argv[1], sys.argv[2], sys.argv[3]
lim = int(sys.argv[4]) if len(sys.argv) > 4 else None
os.makedirs(dst, exist_ok=True)
sess = new_session(model)
files = sorted(glob.glob(os.path.join(src, "*.png")))[:lim]
t0 = time.time()
for i, f in enumerate(files):
    out = os.path.join(dst, os.path.basename(f))
    if os.path.exists(out): continue
    m = remove(Image.open(f).convert("RGB"), session=sess, only_mask=True)
    m.save(out)
    if i % 20 == 0: print(i, f"{time.time()-t0:.1f}s", flush=True)
print("done", len(files), f"{time.time()-t0:.1f}s")
