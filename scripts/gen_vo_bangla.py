#!/usr/bin/env python3
"""Free offline Bengali TTS (Coqui VITS bn, Apache-2.0). 
Usage: gen_vo_bangla.py script.json out_dir [male|female]
script.json: {"lines":[{"id":"s1","text":"..."}]}  -> out_dir/<id>.wav (22.05kHz) + durations.json"""
import json, os, sys, re, soundfile as sf
from bnunicodenormalizer import Normalizer
from TTS.api import TTS
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
voice = sys.argv[3] if len(sys.argv) > 3 else "female"
d = f"{root}/.models/bn/{voice}/tts_models--bn--custom--vits_{voice}"
tts = TTS(model_path=f"{d}/model_file.pth", config_path=f"{d}/config.json", progress_bar=False)
norm = Normalizer()
def clean(t):
    out = []
    for w in t.split():
        core = re.sub(r"[।,.!?]+$", "", w); tail = w[len(core):]
        n = norm(core)["normalized"] or core
        out.append(n + tail)
    return " ".join(out).replace("।", " । ").replace(",", " , ")
cfg = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True); durs = {}
for ln in cfg["lines"]:
    wav = tts.tts(clean(ln["text"]))
    sr = tts.synthesizer.output_sample_rate
    sf.write(f"{out}/{ln['id']}.wav", wav, sr); durs[ln["id"]] = round(len(wav) / sr, 3)
    print(ln["id"], durs[ln["id"]], flush=True)
json.dump(durs, open(f"{out}/durations.json", "w"), indent=1)
