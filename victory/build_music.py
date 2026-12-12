#!/usr/bin/env python3
"""Original 60 s score (soft piano, ambient strings, subtle percussion) synthesised with numpy. D minor -> D major resolution.
Output: victory/audio/music.wav (44.1 kHz stereo float->16bit). No samples, no third-party material."""
import numpy as np, wave, os
SR = 44100; DUR = 60.0; N = int(SR * DUR); BPM = 66; BAR = 4 * 60 / BPM
rng = np.random.default_rng(7)
L = np.zeros(N, np.float32); R = np.zeros(N, np.float32)
def midi(m): return 440 * 2 ** ((m - 69) / 12)
def add(sig, t0, pan=0.5, g=1.0):
    i = int(t0 * SR); 
    if i >= N: return
    s = sig[: N - i] * g; L[i:i+len(s)] += s * (1 - pan) * 1.4; R[i:i+len(s)] += s * pan * 1.4
def piano(m, dur=3.0, vel=0.5):
    f = midi(m); t = np.arange(int(SR * dur)) / SR; y = np.zeros_like(t)
    for k in range(1, 9):
        B = 0.0004 * k * k; y += (1 / k ** 1.15) * np.sin(2 * np.pi * f * k * (1 + B) * t + k) * np.exp(-t * (1.1 + 0.55 * k + f / 500))
    y *= np.minimum(t / 0.004, 1) * vel
    y += rng.normal(0, 1, len(t)) * np.exp(-t * 90) * 0.02 * vel          # hammer
    return y.astype(np.float32)
def strings(ms, dur, vel=0.3, att=1.6, rel=2.0):
    t = np.arange(int(SR * dur)) / SR; y = np.zeros_like(t)
    for m in ms:
        for det in (-0.07, 0.0, 0.08):                                      # ensemble detune
            f = midi(m) * 2 ** (det / 12); ph = rng.uniform(0, 6.28)
            for k in range(1, 7): y += (1 / k ** 1.4) * np.sin(2 * np.pi * f * k * t + ph * k + 0.15 * np.sin(2 * np.pi * 5.1 * t))
    env = np.minimum(t / att, 1) * np.minimum((dur - t) / rel, 1).clip(0)
    y = y * env * vel / (len(ms) * 2)
    from numpy.fft import rfft, irfft                                      # soft low-pass ~2.2k
    S = rfft(y); fr = np.fft.rfftfreq(len(y), 1 / SR); S *= 1 / (1 + (fr / 2200) ** 4); return irfft(S, len(y)).astype(np.float32)
def kick(vel=0.5, f0=70):
    t = np.arange(int(SR * 0.9)) / SR; f = 38 + (f0 - 38) * np.exp(-t * 14)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5.5) * vel).astype(np.float32)
def brush(vel=0.1):
    t = np.arange(int(SR * 0.35)) / SR; n = rng.normal(0, 1, len(t)); n = np.diff(n, prepend=0)
    return (n * np.exp(-t * 14) * vel).astype(np.float32)
# chord tones (MIDI): bass root, triad voicings
C = {"Dm": (38, [50, 53, 57, 62]), "Bb": (34, [46, 50, 53, 58]), "Gm": (31, [43, 50, 55, 58]), "A": (33, [45, 49, 52, 57]), "A7": (33, [45, 49, 55, 57]),
     "F": (29, [45, 48, 53, 57]), "D": (38, [50, 54, 57, 62]), "G": (31, [43, 50, 55, 59]), "Asus": (33, [45, 50, 52, 57])}
prog = ["Dm","Bb","Gm","A", "Dm","Bb","Gm","A", "Dm","F","Gm","A7", "D","G","Asus","D"]
for b, ch in enumerate(prog):
    t0 = b * BAR; root, tones = C[ch]; beat = BAR / 4
    sect = 0 if b < 4 else (1 if b < 10 else (2 if b < 12 else 3))
    # piano: bar 0-3 sparse; 4-9 eighth arpeggio; 10-11 fuller; 12-15 slow, major
    if sect == 0:
        for j, n in enumerate([tones[1], tones[3], tones[2]]): add(piano(n + 12 * (j == 1), 3.5, 0.32), t0 + j * beat * 1.5, 0.35 + 0.1 * j)
    elif sect in (1, 2):
        seq = [tones[0], tones[1], tones[2], tones[3], tones[2], tones[1], tones[2], tones[3]]
        for j, n in enumerate(seq): add(piano(n + 12 * (j % 4 == 3), 2.2, 0.28 + 0.1 * (sect == 2) + 0.03 * (j % 2 == 0)), t0 + j * beat / 2, 0.3 + 0.4 * (j % 3) / 2)
    else:
        for j, n in enumerate(tones): add(piano(n, 4.0, 0.34), t0 + j * beat * 0.5, 0.35 + 0.1 * j)
        add(piano(tones[3] + 12, 3.5, 0.3), t0 + 2 * beat, 0.6)
    add(piano(root, 4.5, 0.4), t0, 0.5)
    # strings enter at bar 3.0, swell through bar 11, then sustain
    if b >= 3: add(strings([root + 12] + tones[1:], BAR + 1.2, 0.20 + 0.10 * min((b - 3) / 8, 1) + (0.05 if sect >= 2 else 0)), t0, 0.5)
    # subtle percussion: soft heartbeat from bar 5, brush from bar 7, none in the resolution after bar 12
    if 5 <= b < 12:
        for k in (0, 1.5): add(kick(0.30 + 0.05 * (b > 8)), t0 + k * beat, 0.5)
    if 7 <= b < 12:
        for k in range(8): add(brush(0.05), t0 + k * beat / 2, 0.3 + 0.4 * (k % 2))
# final sustained D major with high piano octave
add(piano(74, 6.0, 0.28), 15.4 * BAR, 0.6); add(piano(62, 6.0, 0.3), 15.4 * BAR, 0.45)
add(strings([38, 50, 54, 57, 62, 66], 7.0, 0.32, att=1.0, rel=3.5), 15.2 * BAR, 0.5)
# gentle reverb: 3 feedback taps + short pre-delay
def verb(x):
    out = x.copy()
    for d, g in ((0.043, .35), (0.087, .28), (0.151, .22), (0.263, .16), (0.41, .10)):
        k = int(d * SR); out[k:] += x[:-k] * g
    return out
L = verb(L); R = verb(R[::-1].copy())[::-1] * 1.0
# fades
fi = np.minimum(np.arange(N) / (2 * SR), 1); fo = np.minimum((N - np.arange(N)) / (2.5 * SR), 1)
L *= fi * fo; R *= fi * fo
pk = max(np.abs(L).max(), np.abs(R).max()); L, R = L / pk * 0.8, R / pk * 0.8
os.makedirs(os.path.dirname(os.path.abspath(__file__)) + "/audio", exist_ok=True)
with wave.open(os.path.dirname(os.path.abspath(__file__)) + "/audio/music.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.stack([L, R], 1) * 32767).astype("<i2").tobytes())
print("music.wav ok")
