#!/bin/sh
# Rebuild the studio's dependencies on a fresh machine/session (free tools only).
set -e
cd "$(dirname "$0")/.."
export HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1
command -v ffmpeg >/dev/null || { echo "Install ffmpeg (apt-get install -y ffmpeg)"; exit 1; }
npm install
(cd .claude/skills/collage/tools && npm install --no-audit --no-fund)
[ -d .venv ] || python3 -m venv .venv
./.venv/bin/pip install -q kokoro-onnx soundfile numpy pillow pydub edge-tts
command -v espeak-ng >/dev/null || (apt-get install -y -q espeak-ng 2>/dev/null || echo "espeak-ng optional fallback not installed")
mkdir -p .models
BASE=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -f .models/kokoro-v1.0.onnx ] || curl -sSL --retry 3 -o .models/kokoro-v1.0.onnx $BASE/kokoro-v1.0.onnx
[ -f .models/voices-v1.0.bin ] || curl -sSL --retry 3 -o .models/voices-v1.0.bin $BASE/voices-v1.0.bin
[ -d public/sfx ] || sh .claude/skills/collage/tools/sfx.sh public/sfx
echo "setup complete. Try: npm run render:demo"
