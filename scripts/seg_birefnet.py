#!/usr/bin/env python3
"""BiRefNet person matting via onnxruntime on a local model file (resumable).
Usage: seg_birefnet.py <model.onnx> <in_dir> <out_mask_dir> [start] [end]"""
import sys, os, glob, time
import numpy as np, onnxruntime as ort
from PIL import Image
model, src, dst = sys.argv[1:4]
files = sorted(glob.glob(os.path.join(src, "*.png")))
a = int(sys.argv[4]) if len(sys.argv) > 4 else 0
b = int(sys.argv[5]) if len(sys.argv) > 5 else len(files)
os.makedirs(dst, exist_ok=True)
so = ort.SessionOptions(); so.intra_op_num_threads = 4; so.enable_mem_pattern = False
sess = ort.InferenceSession(model, so, providers=["CPUExecutionProvider"])
inp = sess.get_inputs()[0].name
mean = np.array([0.485, 0.456, 0.406], np.float32); std = np.array([0.229, 0.224, 0.225], np.float32)
t0 = time.time()
for f in files[a:b]:
    out = os.path.join(dst, os.path.basename(f))
    if os.path.exists(out): continue
    im = Image.open(f).convert("RGB"); W, H = im.size
    x = (np.asarray(im.resize((1024, 1024), Image.BICUBIC), np.float32) / 255 - mean) / std
    y = sess.run(None, {inp: x.transpose(2, 0, 1)[None]})[-1][0, 0]
    m = 1 / (1 + np.exp(-y))
    m = (m - m.min()) / max(m.max() - m.min(), 1e-6)
    Image.fromarray((m * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC).save(out)
    print(os.path.basename(f), f"{time.time()-t0:.1f}s", flush=True)
