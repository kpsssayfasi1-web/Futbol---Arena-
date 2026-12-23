#!/usr/bin/env bash
# bash birlestir.sh <exr klasörü> <çıktı.mp4> <G> <Y>: kareleri boyar, sesi -14 LUFS'e getirir, mp4 yapar
set -euo pipefail
JPG=$(mktemp -d); WAV=$(mktemp --suffix=.wav); trap 'rm -rf "$JPG" "$WAV"' EXIT
python3 boya.py "$1" "$JPG" "$3" "$4" & A=$!; python3 ses.py "$WAV" & B=$!; wait $A; wait $B
I=$(ffmpeg -hide_banner -nostats -i "$WAV" -af ebur128 -f null - 2>&1 | awk '/I:.*LUFS/{v=$(NF-1)} END{print v}')
ffmpeg -y -loglevel error -framerate 24 -i "$JPG/%04d.jpg" -i "$WAV" -af "volume=$(python3 -c "print(-14-($I))")dB,alimiter=limit=0.84:level=false" \
  -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest "$2"
