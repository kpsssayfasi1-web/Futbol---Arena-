#!/bin/bash
# birlestir.sh A|B|C cikti.mp4  (CHESSLAB ve PY ortam değişkenleri gerekir)
cd "$(dirname "$0")"; D=$1; PY=${PY:-python3}
for a in 0 1 2; do $PY post.py $D $a/3 & done; wait
printf "file part0.mp4\nfile part1.mp4\nfile part2.mp4\n" > $D/l.txt
ffmpeg -v error -y -f concat -safe 0 -i $D/l.txt -i $D/ses.wav -c:v copy -c:a aac -b:a 192k -af loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.80:level=false -ar 48000 -shortest -movflags +faststart $2
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of csv $2; ls -la $2
