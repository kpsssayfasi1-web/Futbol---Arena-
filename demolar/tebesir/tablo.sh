#!/bin/bash
# tablo.sh <klasör> <çıktı.jpg> <kare adları...>
d=$1; o=$2; shift 2; t=$(mktemp -d); i=0; for k in "$@"; do ffmpeg -loglevel error -y -i "$d/$k.jpg" -vf scale=390:-2 "$t/$(printf %03d $i).png"; i=$((i+1)); done
ffmpeg -loglevel error -y -threads 1 -i "$t/%03d.png" -vf "tile=5x$(((i+4)/5))" -frames:v 1 "$o"; rm -r "$t"
