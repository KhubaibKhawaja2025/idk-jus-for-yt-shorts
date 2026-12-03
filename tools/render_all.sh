#!/bin/bash
# Full render + mux: tools/render_all.sh work/SLUG OUT_NAME   (reads page.html, voiceover.wav; writes work/SLUG/OUT_NAME.mp4)
set -e; D=$1; NAME=$2; ROOT=$(cd "$(dirname "$0")/.." && pwd)
DUR=$(python3 -c "import json;print(json.load(open('$D/config.json'))['duration'])"); N=$(python3 -c "import math;print(math.ceil($DUR*30))")
rm -rf "$D/frames"; J=3; S=$(( (N + J - 1) / J ))
for k in $(seq 0 $((J-1))); do a=$((k*S)); b=$(( (k+1)*S < N ? (k+1)*S : N )); python3 "$ROOT/tools/render.py" "$D/page.html" frames $a $b "$D/frames" > "$D/render_$k.log" 2>&1 & done
python3 "$ROOT/tools/render.py" "$D/page.html" audio true "$D/sfx.f32"
wait; ls "$D/frames" | wc -l
ffmpeg -y -loglevel error -framerate 30 -i "$D/frames/f_%05d.jpg" -f f32le -ar 48000 -ac 2 -i "$D/sfx.f32" -i "$D/voiceover.wav" \
  -filter_complex "[1:a]volume=0.8[fx];[2:a]aresample=48000,pan=stereo|c0=c0|c1=c0[vo];[fx][vo]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" \
  -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 21 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "$D/$NAME.mp4"
ffprobe -v error -show_entries format=duration,size -of compact "$D/$NAME.mp4"
ffmpeg -y -loglevel error -i "$D/$NAME.mp4" -vf "fps=16/$DUR,scale=130:-1,tile=16x1" -frames:v 1 "$D/review.jpg"
