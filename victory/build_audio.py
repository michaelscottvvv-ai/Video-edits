#!/usr/bin/env python3
"""Mix narration + original score (ducked under voice) + synthesised foley on timeline.json cues -> audio/mix.wav (44.1k stereo)."""
import json, numpy as np, wave, os, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); SR = 44100
T = json.load(open(f"{here}/timeline.json")); N = int(SR * T["duration"]); rng = np.random.default_rng(3)
def rd(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
def lp(x, fc):  # one-pole lowpass
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x)
    from scipy.signal import lfilter; return lfilter([1 - a], [1, -a], x)
def hp(x, fc): return x - lp(x, fc)
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(t / a, 1) * np.exp(-t / d)
def noise(n): return rng.normal(0, 1, n)
def S(kind, cue):
    if kind == "rustle":   n = int(1.4 * SR); m = noise(n) * (0.5 + 0.5 * np.abs(np.sin(np.arange(n) / SR * 23))) * env(n, .08, .5); return hp(lp(m, 7000), 800) * 0.25
    if kind == "tear":     n = int(1.1 * SR); am = (rng.random(n // 400 + 2) ** 2); am = np.interp(np.arange(n), np.arange(len(am)) * 400, am); return hp(lp(noise(n) * am * env(n, .02, .45), 6500), 1200) * 0.5
    if kind == "flick":    n = int(.45 * SR); return hp(lp(noise(n) * env(n, .004, .07), 8000), 1500) * 0.7 + lp(noise(n), 300) * env(n, .003, .05) * 0.35
    if kind == "tap":      n = int(.5 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 110 * t) * np.exp(-t * 22) * 0.8 + lp(noise(n), 900) * env(n, .001, .03) * 0.5)
    if kind == "stamp":    n = int(1.2 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * (55 + 40 * np.exp(-t * 18)) * t) * np.exp(-t * 7) * 1.0 + lp(noise(n), 1500) * env(n, .001, .05) * 0.6)
    if kind == "marker":   n = int(.7 * SR); return hp(lp(noise(n) * env(n, .03, .35) * (0.6 + 0.4 * np.sin(np.arange(n) / SR * 70)), 5200), 1400) * 0.45
    if kind == "whoosh":   n = int(1.0 * SR); t = np.arange(n) / SR; e = np.sin(np.pi * np.clip(t / 0.9, 0, 1)) ** 2; return hp(lp(noise(n), 3500), 300) * e * 0.35
    if kind == "riser":    n = int(1.3 * SR); t = np.arange(n) / SR; return hp(lp(noise(n), 2500), 400) * (t / 1.3) ** 2.2 * 0.3
    if kind == "type":
        n = int((cue["n"] * 0.075 + 0.5) * SR); y = np.zeros(n); 
        for i in range(cue["n"]):
            k = int((i * 0.075 + rng.uniform(0, .02)) * SR); c = hp(lp(noise(int(.06 * SR)), 5500), 900) * env(int(.06 * SR), .0008, .012) * (0.5 + rng.uniform(0, .3)); y[k:k + len(c)] += c[: n - k]
        k = int(cue["n"] * 0.075 * SR); b = np.sin(2 * np.pi * 2300 * np.arange(int(.25 * SR)) / SR) * env(int(.25 * SR), .001, .09) * .12; y[k:k + len(b)] += b[: max(0, n - k)]   # carriage bell
        return y
    raise KeyError(kind)
def place(buf, mono, t, g, pan=0.5):
    i = int(t * SR)
    if i >= N: return
    m = mono[: N - i] * g; buf[i:i + len(m), 0] += m * (1 - pan) * 1.4; buf[i:i + len(m), 1] += m * pan * 1.4
vo = np.zeros((N, 2), np.float32); voice_mask = np.zeros(N, np.float32)
for k, t0 in T["vo"].items():
    x = rd(f"{here}/vo_trim/{k}.wav"); i = int(t0 * SR); vo[i:i + len(x)] += x[: N - i]; voice_mask[i:i + len(x)] = 1
mus = rd(f"{here}/audio/music.wav")[:N]
w = int(.35 * SR); k = np.hanning(2 * w); k /= k.sum(); duck = 1 - 0.55 * np.clip(np.convolve(voice_mask, k, "same"), 0, 1)     # sidechain-style duck
mus = mus * duck[:, None] * 0.62
fx = np.zeros((N, 2), np.float32)
for name, c in T["cues"].items(): place(fx, S(c["sfx"], c).astype(np.float32), c["t"], c.get("g", 0.8), 0.5 + rng.uniform(-.15, .15))
room = lp(noise(N), 500).astype(np.float32) * 0.004; mix = vo * 1.0 + mus + fx * 0.55 + room[:, None]
fo = np.minimum((N - np.arange(N)) / (1.4 * SR), 1)[:, None]; mix *= fo
os.makedirs(f"{here}/audio", exist_ok=True)
with wave.open(f"{here}/audio/mix_raw.wav", "wb") as wv:
    wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((np.clip(mix / max(1, np.abs(mix).max() / 0.95), -1, 1) * 32767).astype("<i2").tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{here}/audio/mix_raw.wav", "-af", "loudnorm=I=-16:TP=-1.5:LRA=9", "-ar", str(SR), f"{here}/audio/mix.wav"], check=True)
print("mix.wav ok")
