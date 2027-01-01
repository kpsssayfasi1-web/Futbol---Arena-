#!/bin/sh
# Bütün kapak parçalarını son kalitede çizer, sonra iki kapağı birleştirir. PY=<python> (bpy, numpy, pillow, scipy)
set -e; cd "$(dirname "$0")"; PY=${PY:-python3}; mkdir -p ../cikti/kapak
K="--boy 100 --ornek 160 --uzak 17 --egim 21 --yan -28 --ky 0.163 --kx -0.18 --f 0.5 --std --spot 600 --parla 1.5"
$PY tahta.py --hal a $K --poz -0.55 --duvar 22000
$PY tahta.py --hal b $K --poz -0.6
$PY tahta.py --hal piyon --boy 200 --ornek 200
$PY sapka.py --ornek 128 --tel 170000
$PY baslik.py 96 125
$PY birlestir.py a; $PY birlestir.py b
