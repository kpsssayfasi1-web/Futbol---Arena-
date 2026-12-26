"""Seslendirmedeki kelime zamanları: python3 yaziya_cevir.py anlatim.mp3 kelime.json [medium]   (pip install faster-whisper)"""
import json, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel


def dinle(ses, model='medium'):
    ham = subprocess.run(['ffmpeg', '-v', 'error', '-i', ses, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    parca, _ = WhisperModel(model, device='cpu', compute_type='int8', cpu_threads=4).transcribe(np.frombuffer(ham, '<i2').astype(np.float32) / 32768, language='tr', word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    return [(w.word.strip(), round(w.start, 2), round(w.end, 2), round(w.probability, 2)) for p in parca for w in p.words]


if __name__ == '__main__':
    W = dinle(sys.argv[1], *sys.argv[3:4])
    with open(sys.argv[2], 'w') as f: json.dump(W, f, ensure_ascii=False)
    print(len(W), 'kelime:', ' '.join(f'{k}@{a}' for k, a, *_ in W))
