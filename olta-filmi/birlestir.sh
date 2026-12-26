#!/bin/bash
# Parçaları sırayla birleştirir, sesi ekler: bash birlestir.sh -> cikti/olta-tuzagi.mp4
set -e; cd "$(dirname "$0")"; ls cikti/p_*.mp4 | sort | sed "s|cikti/|file '|;s|$|'|" > cikti/liste.txt
ffmpeg -v error -y -f concat -safe 0 -i cikti/liste.txt -i cikti/ses.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 17 -maxrate 24M -bufsize 48M -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -r 60 -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart cikti/olta-tuzagi.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of csv=p=0 cikti/olta-tuzagi.mp4
