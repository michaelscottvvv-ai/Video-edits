#!/usr/bin/env python3
"""Free offline voiceover (Kokoro ONNX). Usage: gen_vo_kokoro.py script.json out_dir
script.json: {"voice":"af_heart","lines":[{"id":"l1","text":"..."}]}
Writes out_dir/<id>.wav and out_dir/timing.json (duration per line + per-word estimated timings
proportional to character count — good enough for kinetic text sync)."""
import json, sys, os, soundfile as sf
from kokoro_onnx import Kokoro
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
k = Kokoro(os.path.join(root, ".models/kokoro-v1.0.onnx"), os.path.join(root, ".models/voices-v1.0.bin"))
cfg = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
timing = []
for ln in cfg["lines"]:
    samples, sr = k.create(ln["text"], voice=cfg.get("voice", "af_heart"), speed=cfg.get("speed", 1.0), lang="en-us")
    sf.write(os.path.join(out, ln["id"] + ".wav"), samples, sr)
    dur = len(samples) / sr
    words = ln["text"].split(); tot = sum(len(w) for w in words) or 1; t = 0.0; ws = []
    for w in words:
        d = dur * len(w) / tot; ws.append({"w": w, "start": round(t, 3), "end": round(t + d, 3)}); t += d
    timing.append({"id": ln["id"], "text": ln["text"], "duration": round(dur, 3), "words": ws})
json.dump(timing, open(os.path.join(out, "timing.json"), "w"), indent=1)
print("ok", [(t["id"], t["duration"]) for t in timing])
