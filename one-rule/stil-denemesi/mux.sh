#!/usr/bin/env bash
# bash mux.sh <exr klasörü> <çıktı.mp4> <W> <H>: kareleri boyar, sesi -14 LUFS'e getirir, mp4 yapar
set -euo pipefail
SRC=$1; OUT=$2; W=$3; H=$4; JPG=$(mktemp -d); WAV=$(mktemp --suffix=.wav)
trap 'rm -rf "$JPG" "$WAV"' EXIT
python3 film_post.py "$SRC" "$JPG" "$W" "$H" & python3 sound.py "$WAV" & wait %1; wait %2
I=$(ffmpeg -hide_banner -nostats -i "$WAV" -af ebur128 -f null - 2>&1 | awk '/I:.*LUFS/{v=$(NF-1)} END{print v}')
ffmpeg -y -loglevel error -framerate 24 -i "$JPG/%04d.jpg" -i "$WAV" -af "volume=$(python3 -c "print(-14-($I))")dB" \
  -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest "$OUT"
