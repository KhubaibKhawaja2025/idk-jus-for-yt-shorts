#!/bin/bash
# One-time setup in a fresh session: Node deps (three.js 0.128 + fonts), Python deps (Kokoro TTS, Playwright).
set -e; cd "$(dirname "$0")/.."
npm ci --silent 2>/dev/null || npm install --silent
python3 -c "import kokoro_onnx, soundfile" 2>/dev/null || pip install --break-system-packages -q kokoro-onnx soundfile
python3 -c "import playwright" 2>/dev/null || pip install --break-system-packages -q playwright
[ -x /usr/bin/google-chrome ] || python3 -m playwright install chromium
which ffmpeg >/dev/null && echo "setup ok"
