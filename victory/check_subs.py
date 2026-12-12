#!/usr/bin/env python3
"""Verify subtitles reproduce the narration exactly (word-for-word, in order)."""
import json, re, os
here = os.path.dirname(os.path.abspath(__file__)); n = " ".join(l["text"] for l in json.load(open(f"{here}/narration.json"))["lines"]).split()
s = " ".join(c["t"] for c in json.load(open(f"{here}/subtitles.json"))).split()
print("narration words:", len(n), "subtitle words:", len(s), "IDENTICAL" if n == s else "MISMATCH")
srt = open(f"{here}/victory_day_2026.srt", encoding="utf-8").read(); blocks = [b for b in srt.strip().split("\n\n")]
tt = lambda x: sum(float(v) * m for v, m in zip(re.split("[:,]", x), (3600, 60, 1, .001)))
prev = 0; ok = True
for b in blocks:
    l = b.split("\n"); a, e = [tt(x.strip()) for x in l[1].split("-->")]
    if a < prev - 1e-6 or e <= a or e > 60.0: ok = False; print("BAD", l[:2])
    prev = a
print("cues:", len(blocks), "monotonic/valid timing:", ok)
