#!/usr/bin/env python3
"""Procedural paper / grain / halftone textures (original work)."""
import numpy as np, os
from PIL import Image
from scipy.ndimage import gaussian_filter
out = os.path.dirname(os.path.abspath(__file__)) + "/../public/victory/tex"; rng = np.random.default_rng(11)
def fractal(h, w, scales=(2, 6, 18, 60)):
    a = np.zeros((h, w), np.float32)
    for i, s in enumerate(scales): a += gaussian_filter(rng.normal(0, 1, (h, w)).astype(np.float32), s) * (s ** 0.5) / (1 + i * 0.3)
    return (a - a.mean()) / a.std()
def paper(base, amp, name, creases=6, fibres=True):
    h, w = 1920, 1080; n = fractal(h, w); img = np.zeros((h, w, 3), np.float32) + np.array(base, np.float32)
    img += n[..., None] * amp
    if fibres:
        f = gaussian_filter(rng.normal(0, 1, (h, w)).astype(np.float32), (0.6, 5)); img += f[..., None] * amp * 0.9
    for _ in range(creases):                     # soft creases
        x0, y0 = rng.uniform(0, w), rng.uniform(0, h); ang = rng.uniform(0, np.pi); L = rng.uniform(500, 1800)
        t = np.linspace(0, L, 2000); xs = (x0 + t * np.cos(ang)).astype(int); ys = (y0 + t * np.sin(ang)).astype(int); m = (xs >= 0) & (xs < w) & (ys >= 0) & (ys < h)
        c = np.zeros((h, w), np.float32); c[ys[m], xs[m]] = 1; c = gaussian_filter(c, 1.6) * 40; img -= c[..., None] * amp * 3
    yy, xx = np.mgrid[0:h, 0:w]; v = 1 - 0.35 * (((xx - w / 2) / (w * .75)) ** 2 + ((yy - h / 2) / (h * .75)) ** 2)   # vignette
    Image.fromarray(np.clip(img * v[..., None], 0, 255).astype(np.uint8)).save(f"{out}/{name}.png")
paper((236, 226, 204), 5.0, "paper_ivory")
paper((30, 31, 29), 3.5, "paper_dark", creases=10)
g = (rng.normal(0, 1, (540, 540)) * 60 + 128).clip(0, 255).astype(np.uint8); Image.fromarray(g).save(f"{out}/grain.png")
# halftone dot screen @45deg, 9px pitch, tileable 72x72 -> RGBA black dots
S = 72; yy, xx = np.mgrid[0:S, 0:S].astype(np.float32); u = (xx + yy) / np.sqrt(2); v = (xx - yy) / np.sqrt(2); p = 9.0
d = np.sqrt((((u % p) - p / 2) ** 2) + (((v % p) - p / 2) ** 2)); a = (d < 2.1).astype(np.uint8) * 255
Image.fromarray(np.dstack([np.zeros((S, S, 3), np.uint8), a])).save(f"{out}/halftone.png")
print("textures ok")
