#!/usr/bin/env python3
"""Offline Whisper (sherpa-onnx) transcription. Usage: asr_whisper.py audio16k.wav <model_dir> <prefix> [language or ''] [task]"""
import sys, wave, numpy as np, sherpa_onnx
wav, d, pre = sys.argv[1], sys.argv[2], sys.argv[3]; lang = sys.argv[4] if len(sys.argv) > 4 else ""; task = sys.argv[5] if len(sys.argv) > 5 else "transcribe"
rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f"{d}/{pre}-encoder.int8.onnx", decoder=f"{d}/{pre}-decoder.int8.onnx", tokens=f"{d}/{pre}-tokens.txt", language=lang, task=task, num_threads=4)
w = wave.open(wav); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
s = rec.create_stream()
for k, v in (("max_tokens_per_second", "60"), ("max_context_tokens", "440")):
    try: s.set_option(k, v)
    except Exception as e: print('opt', k, e)
s.accept_waveform(16000, x); rec.decode_stream(s); r = s.result
print("LANG:", getattr(r, "lang", "?")); print("TEXT:", r.text)
pass

