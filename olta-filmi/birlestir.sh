#!/bin/bash
# Parçaları sırayla birleştirir, sesi ekler: bash birlestir.sh -> cikti/olta-tuzagi.mp4
set -e; cd "$(dirname "$0")"; BAS=3177; SON=3456 # sonradan yeniden çizilen aralık (kare); cikti/r_* yoksa kullanılmaz
liste() { ls cikti/$1_*.mp4 | sort | sed "s|cikti/|file '|;s|$|'|" > cikti/liste_$1.txt; }; liste p
if ls cikti/r_*.mp4 >/dev/null 2>&1; then liste r; G="-f concat -safe 0 -i cikti/liste_r.txt"; F="[0:v]split[a][b];[a]trim=end_frame=$BAS,setpts=PTS-STARTPTS[x];[b]trim=start_frame=$SON,setpts=PTS-STARTPTS[z];[2:v]setpts=PTS-STARTPTS[y];[x][y][z]concat=n=3:v=1[v]"; else G=""; F="[0:v]null[v]"; fi
ffmpeg -v error -y -f concat -safe 0 -i cikti/liste_p.txt -i cikti/ses.wav $G -filter_complex "$F" -map '[v]' -map 1:a -c:v libx264 -preset medium -crf 19 -maxrate 24M -bufsize 48M -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -r 60 -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart cikti/olta-tuzagi.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of csv=p=0 cikti/olta-tuzagi.mp4
