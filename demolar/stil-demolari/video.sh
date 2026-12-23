#!/bin/sh
# ./video.sh <stil> -> uretim/<stil>.mp4 (1080x1920, 30 fps)
set -eu
cd "$(dirname "$0")"
s=$1; hiz=30; [ "$s" = canli ] && hiz=15
ffmpeg -v error -y -framerate $hiz -i "uretim/kare-$s/%05d.jpg" -i "uretim/$s.wav" \
  -vf "scale=1080:1920:flags=lanczos:in_color_matrix=bt601:out_color_matrix=bt709:in_range=full:out_range=tv,fps=30,format=yuv420p" -c:v libx264 -preset medium -crf 18 -maxrate 14M -bufsize 28M \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -shortest -movflags +faststart "uretim/$s.mp4"
