import sys, json
from faster_whisper import WhisperModel
src, out, size = sys.argv[1], sys.argv[2], sys.argv[3]
m = WhisperModel(size, device="cpu", compute_type="int8", cpu_threads=4)
import subprocess, numpy as np
raw = subprocess.run(["ffmpeg","-v","error","-i",src,"-f","s16le","-ac","1","-ar","16000","-"],capture_output=True).stdout
audio = np.frombuffer(raw,np.int16).astype(np.float32)/32768
segs, info = m.transcribe(audio, language="tr", word_timestamps=True, beam_size=5, vad_filter=False)
words = []
for s in segs:
    for w in s.words:
        words.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)})
    print(round(s.end,1), s.text, flush=True)
json.dump(words, open(out, "w"), ensure_ascii=False)
