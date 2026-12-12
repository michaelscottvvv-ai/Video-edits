#!/usr/bin/env python3
"""Subtitle/word timing from narration audio: split text into clauses (at , and ।), snap clause boundaries to the largest
detected silences in the TTS audio, distribute words inside a clause by character count. -> timing.words.json, victory_day_2026.srt"""
import json, re, subprocess, os
here = os.path.dirname(os.path.abspath(__file__)); T = json.load(open(f"{here}/timeline.json")); narr = json.load(open(f"{here}/narration.json"))["lines"]
def dur(p): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))
def silences(p):
    o = subprocess.run(["ffmpeg", "-i", p, "-af", "silencedetect=n=-38dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", o)]; en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", o)]
    return list(zip(st, en))
out = []
for ln in narr:
    k = ln["id"]; p = f"{here}/vo_trim/{k}.wav"; D = dur(p); t0 = T["vo"][k]
    clauses = [c.strip() for c in re.findall(r"[^,।]+[,।]?", ln["text"]) if c.strip()]
    sil = [s for s in silences(p) if 0.15 < (s[0] + s[1]) / 2 < D - 0.15]
    nb = len(clauses) - 1
    # pick the nb longest inner silences, in time order
    pick = sorted(sorted(sil, key=lambda s: s[1] - s[0], reverse=True)[:nb])
    cuts = [0.0] + [(a + b) / 2 for a, b in pick] + [D]
    if len(cuts) != len(clauses) + 1:       # fallback: proportional split
        tot = sum(len(c) for c in clauses); acc = 0; cuts = [0.0]
        for c in clauses: acc += len(c); cuts.append(D * acc / tot)
    words = []
    for ci, c in enumerate(clauses):
        ws = c.split(); a, b = cuts[ci], cuts[ci + 1]; tot = sum(len(w) + 1 for w in ws); acc = 0
        for w in ws:
            s0 = a + (b - a) * acc / tot; acc += len(w) + 1; s1 = a + (b - a) * acc / tot
            words.append({"w": w, "s": round(t0 + s0, 3), "e": round(t0 + s1, 3), "clause": ci})
    out.append({"id": k, "start": t0, "end": round(t0 + D, 3), "clauses": clauses, "cuts": [round(t0 + c, 3) for c in cuts], "words": words})
json.dump(out, open(f"{here}/timing.words.json", "w"), ensure_ascii=False, indent=1)
# SRT: chunks of <= 6 words / ~34 chars within a clause
def ts(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}"
cues = []
import math
for L in out:
    for ci in range(len(L["clauses"])):
        ws = [w for w in L["words"] if w["clause"] == ci]; txt = " ".join(w["w"] for w in ws)
        n = max(1, math.ceil(len(txt) / 36), math.ceil(len(ws) / 7)); per = math.ceil(len(ws) / n)   # balanced chunks
        for k in range(0, len(ws), per):
            ch = ws[k:k + per]; cues.append((ch[0]["s"], ch[-1]["e"], " ".join(w["w"] for w in ch)))
# make cues contiguous-ish: extend end to next start if gap < 0.25s; hold min 0.7s
fixed = []
for i, (s, e, t) in enumerate(cues):
    nxt = cues[i + 1][0] if i + 1 < len(cues) else 60.0
    if nxt - e < 0.25: e = nxt - 0.02
    e = max(e, s + 0.7) if (i + 1 == len(cues) or cues[i + 1][0] > s + 0.72) else e
    fixed.append((s, e, t))
open(f"{here}/victory_day_2026.srt", "w", encoding="utf-8").write("\n".join(f"{i+1}\n{ts(s)} --> {ts(e)}\n{t}\n" for i, (s, e, t) in enumerate(fixed)))
json.dump([{"s": s, "e": e, "t": t} for s, e, t in fixed], open(f"{here}/subtitles.json", "w"), ensure_ascii=False, indent=1)
print(len(fixed), "cues"); 
for L in out: print(L["id"], [round(c, 2) for c in L["cuts"]], len(L["clauses"]))
