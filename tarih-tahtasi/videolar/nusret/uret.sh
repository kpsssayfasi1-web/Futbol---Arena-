#!/bin/bash
# Bütün videoyu üretir: PY=python3 ./uret.sh cikti/nusret.mp4
set -e; cd "$(dirname "$0")"; PY=${PY:-python3}; mkdir -p cikti; export NUMBA_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
$PY denetim.py; $PY ses.py ses/anlatim.mp3 muzik ../../efekt & P=($!); N=$($PY -c "import ders;print(int(round(ders.SURE*30)))"); : > cikti/liste.txt
for i in 0 1 2 3; do a=$((N*i/4)); $PY video.py parca $a $((N*(i+1)/4)) & P+=($!); printf "file 'p-%04d.mp4'\n" $a >> cikti/liste.txt; done; for p in "${P[@]}"; do wait $p; done
ffmpeg -loglevel error -y -f concat -safe 0 -i cikti/liste.txt -i cikti/ses.wav -c:v libx264 -crf 17 -preset medium -profile:v high -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -shortest -movflags +faststart "$1"
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames:format=duration,size -of csv "$1"
