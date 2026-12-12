#!/usr/bin/env python3
"""raw/ (untouched originals) -> ../public/victory/img/<short>.jpg  (format conversion + downscale to <=1920px only; no retouching/colourising)."""
import json, os; from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); M = json.load(open(f"{here}/assets/manifest.json")); U = json.load(open(f"{here}/assets/use.json"))
out = f"{here}/../public/victory/img"; os.makedirs(out, exist_ok=True); done = {}
for short, frag in U.items():
    ks = [k for k in M if frag in k]
    if not ks or os.path.getsize(f"{here}/assets/{M[ks[0]]['file']}") < 1000: print("MISSING", short); continue
    im = Image.open(f"{here}/assets/{M[ks[0]]['file']}").convert("RGB"); im.thumbnail((1920, 1920)); im.save(f"{out}/{short}.jpg", quality=92); done[short] = ks[0]; print("ok", short, im.size)
json.dump(done, open(f"{here}/assets/used.json", "w"), indent=1, ensure_ascii=False)
