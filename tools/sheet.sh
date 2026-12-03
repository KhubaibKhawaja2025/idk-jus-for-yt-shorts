#!/bin/bash
# Contact sheet of stills: tools/sheet.sh STILLS_DIR OUT.jpg [width_per_frame]
ins=""; n=0; for f in "$1"/s_*.jpg; do ins="$ins -i $f"; n=$((n+1)); done
ffmpeg -y -loglevel error $ins -filter_complex "concat=n=$n:v=1:a=0,scale=${3:-180}:-1,tile=${n}x1" -frames:v 1 "$2"
