#!/usr/bin/env python3
"""Seslendirmeden kelime zamanlarını çıkarır (faster-whisper).

Kullanım: HF_HUB_DISABLE_XET=1 python3 src/kelime_cikar.py 01
Sonuç: videolar/NN-…/kelimeler.json  ([{"w": kelime, "s": başlangıç, "e": bitiş}, …])
"""
import glob
import json
import os
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
klasor = glob.glob(os.path.join(KOK, "videolar", f"{sys.argv[1]}-*"))[0]
ses = os.path.join(klasor, "sesler", "tam.mp3")
ham = subprocess.run(["ffmpeg", "-v", "error", "-i", ses, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
                     capture_output=True, check=True).stdout
model = WhisperModel("medium", device="cpu", compute_type="int8", cpu_threads=os.cpu_count() or 4)
parcalar, _ = model.transcribe(np.frombuffer(ham, np.float32), language="tr", word_timestamps=True,
                               beam_size=5)
kelimeler = []
for p in parcalar:
    print(f"{p.end:7.1f}  {p.text}", flush=True)
    kelimeler += [{"w": w.word, "s": round(w.start, 3), "e": round(w.end, 3)} for w in p.words]
json.dump(kelimeler, open(os.path.join(klasor, "kelimeler.json"), "w"), ensure_ascii=False, indent=0)
