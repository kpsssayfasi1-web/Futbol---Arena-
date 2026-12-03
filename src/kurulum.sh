#!/usr/bin/env bash
# Ayrıntı üretim ortamı kurulumu (Ubuntu). Tekrar çalıştırmak zararsızdır.
set -e
apt-get install -y -q fluidsynth fluid-soundfont-gm libegl1 libgl1 ffmpeg >/dev/null 2>&1 || \
  (apt-get update -q >/dev/null && apt-get install -y -q fluidsynth fluid-soundfont-gm libegl1 libgl1 ffmpeg >/dev/null)
pip install -q -r "$(dirname "$0")/requirements.txt"
echo "kurulum tamam"
