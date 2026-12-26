#!/bin/bash
# bash tara.sh ad "zamanlar" [ölçek] [n] [sütun]: zamanları iki süreçte çizer, tek sayfada toplar
cd "$(dirname "$0")"; IFS=, read -ra Z <<< "$2"; a=(); b=(); for i in "${!Z[@]}"; do ((i%2)) && b+=("${Z[$i]}") || a+=("${Z[$i]}"); done; j(){ local IFS=,; echo "$*"; }
rm -f cikti/k*.jpg; node ciz.cjs --kare "$(j "${a[@]}")" --o ${3:-.4} --n ${4:-4} & [ ${#b[@]} -gt 0 ] && node ciz.cjs --kare "$(j "${b[@]}")" --o ${3:-.4} --n ${4:-4}; wait
montage -label '%t' $(ls cikti/k*.jpg | sort) -tile ${5:-8}x -geometry +4+4 -background '#222' -fill white cikti/$1.jpg
