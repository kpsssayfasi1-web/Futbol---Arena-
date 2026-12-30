#!/bin/sh
# yan.sh cikis.png a.png b.png … : kareleri yan yana koyar
o=$1; shift; n=$#; a=""; f=""; l=""; i=0
for x in "$@"; do a="$a -i $x"; f="$f[$i]scale=-2:1100[s$i];"; l="$l[s$i]"; i=$((i+1)); done
ffmpeg -v error -y $a -filter_complex "$f${l}hstack=inputs=$n" "$o"
