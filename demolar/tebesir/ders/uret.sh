#!/bin/bash
# Bütün videoyu üretir: DERS=ders2 ./uret.sh cikti/video.mp4
set -e; export DERS=${DERS:-ders2}; 
export NUMBA_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1; N=$(python3 -c "import importlib,os;print(int(importlib.import_module(os.environ['DERS']).SURE*30))"); rm -f cikti/p-*.mp4 cikti/liste.txt; P=()
for i in 0 1 2 3; do a=$((N*i/4)); python3 video.py parca $a $((N*(i+1)/4)) & P+=($!); printf "file 'p-%04d.mp4'\n" $a >> cikti/liste.txt; done; python3 video.py olay; python3 ses.py; for p in "${P[@]}"; do wait $p; done
ffmpeg -loglevel error -y -f concat -safe 0 -i cikti/liste.txt -i cikti/ses.wav -c:v libx264 -crf 21 -preset medium -c:a aac -b:a 192k -shortest -movflags +faststart "$1"; ffprobe -v error -show_entries stream=codec_name,nb_frames:format=duration,size -of csv "$1"
