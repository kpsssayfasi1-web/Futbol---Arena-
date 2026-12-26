#!/usr/bin/env python3
"""Whisper ile seslendirme dosyalarındaki kelimelerin gerçek zamanlarını bulur.

Kullanım (src/align.js çağırır):
    .venv/bin/python -I src/align.py [--model medium] ses1.mp3 ses2.mp3 ...

Her ses dosyası için yanına NN.words.json yazar: [{"w": "kelime", "s": 0.12, "e": 0.48}, ...]
Model bir kez yüklenir. Ses ffmpeg ile 16 kHz tek kanala çevrilip doğrudan modele verilir
(faster-whisper'ın kendi ses okuyucusu bu ortamda çalışmıyor).
"""
import json
import os
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel


def load_audio(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def main():
    args = sys.argv[1:]
    model_name = "medium"
    if args and args[0] == "--model":
        model_name, args = args[1], args[2:]
    os.environ.setdefault("HF_HUB_DISABLE_XET", "1")  # xethub alan adı ortam ağında kapalı
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    for path in args:
        segments, _ = model.transcribe(load_audio(path), language="tr", word_timestamps=True, beam_size=5)
        words = [
            {"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)}
            for seg in segments for w in (seg.words or []) if w.word.strip()
        ]
        out = os.path.splitext(path)[0] + ".words.json"
        with open(out, "w", encoding="utf-8") as f:
            json.dump(words, f, ensure_ascii=False)
        print(f"{os.path.basename(path)}: {len(words)} kelime", flush=True)


if __name__ == "__main__":
    main()
