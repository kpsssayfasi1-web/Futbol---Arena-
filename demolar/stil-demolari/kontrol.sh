#!/bin/sh
# ./kontrol.sh <stil> -> videoyu birleştirir, 1 sn aralıklı kontrol sayfasını ve döngü ek yerini uretim/k-<stil>.jpg içine koyar
set -eu
cd "$(dirname "$0")"; s=$1; ./video.sh "$s"
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,nb_frames -of csv "uretim/$s.mp4"
n=$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 "uretim/$s.mp4" | tr -d ,); r=$(( (n + 299) / 300 ))
ffmpeg -v error -y -i "uretim/$s.mp4" -vf "select='not(mod(n\,30))+gte(n\,$((n - 1)))',scale=216:-1,tile=10x$((r + 1))" -fps_mode vfr -frames:v 1 "uretim/k-$s.jpg"
