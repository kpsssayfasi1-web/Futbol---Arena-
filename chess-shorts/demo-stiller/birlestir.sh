#!/bin/sh
# birlestir.sh <kare klasörü> <ses.wav> <çıktı.mp4>
set -e
ffmpeg -y -loglevel error -framerate 30 -pattern_type glob -i "$1/*.jpg" -i "$2" -t 23.2 -vf "scale=1080:1920:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -preset medium -crf 17 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af volume=-2dB -acodec aac -b:a 256k -movflags +faststart "$3"
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of csv=p=0 "$3"
