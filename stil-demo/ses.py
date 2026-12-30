"""Demo sesi: gerçek anlatım + iniş tokları (onaylı "Ses C") + kendi müziğimiz.
Kullanım: python3 ses.py   -> cikti/ses.wav (zamanlar hikaye.mjs ve anlatim.json'dan okunur)"""
import json
import runpy
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

KOK = Path(__file__).resolve().parent
ARA = KOK / "cikti"
SR = 48000
MUZIK_FARKI_DB = -24.0  # müzik, anlatımın bu kadar altında
DONUS = 12.35           # "Mata tek hamle var": müziğin vuruşu buraya oturur


def oku(yol):
    ham = subprocess.run(["ffmpeg", "-v", "error", "-i", str(yol), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], check=True, capture_output=True).stdout
    return np.frombuffer(ham, np.float32).reshape(-1, 2).astype(float)


def koy(hedef, x, t, kazanc=1.0):
    i = int(t * SR)
    n = min(len(x), len(hedef) - i)
    if n > 0:
        hedef[i:i + n] += x[:n] * kazanc


def hizli_katla(x, y):
    """np.convolve ile aynı sonuç, FFT ile."""
    n = len(x) + len(y) - 1
    m = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(y, m), m)[:n]


def tok_uret(olay, cikti):
    asil = np.convolve
    np.convolve = hizli_katla
    try:
        runpy.run_path(str(KOK / "../chesslab-video/audio/sfx.py"))["main"](str(olay), str(cikti))
    finally:
        np.convolve = asil


def main():
    kod = "import('./hikaye.mjs').then(d=>console.log(JSON.stringify({T:d.T,bas:d.BAS,h:d.HAMLELER,s:d.ANLATIM.sahneler.slice(1,3).map(s=>[s.ses,s.bas])})))"
    d = json.loads(subprocess.run(["node", "-e", kod], cwd=KOK, check=True, capture_output=True, text=True).stdout)
    n, b0 = int(d["T"] * SR), d["bas"]
    t = np.arange(n) / SR
    ARA.mkdir(exist_ok=True)
    olay = [{"t": h["in"] - b0, "v": 0.85, "heavy": 0.2, "pan": ("hgfedcba".index(h["b"][0]) - 3.5) / 12} for h in d["h"]]
    (ARA / "olay.json").write_text(json.dumps({"dur": d["T"], "events": olay}))
    tok_uret(ARA / "olay.json", ARA / "tok.wav")
    subprocess.run([sys.executable, str(KOK / "../muzik/bestele.py"), "--ruh", "sinsi", "--ad", "coban-avi", "--sure", str(d["T"]), "--anlar", f"{DONUS - b0:.2f}", "--cikti", str(ARA / "muzik.wav")], check=True)
    soz, efekt, muzik = np.zeros((n, 2)), np.zeros((n, 2)), np.zeros((n, 2))
    for dosya, bas in d["s"]:
        koy(soz, oku(KOK / "../chess-shorts/vo/coban-avi" / dosya), bas - b0)
    koy(efekt, oku(ARA / "tok.wav"), 0, 0.55)
    koy(muzik, oku(ARA / "muzik.wav"), 0)
    ses_rms = np.sqrt(np.mean(soz[np.abs(soz[:, 0]) > 0.005] ** 2))
    muzik *= ses_rms * 10 ** (MUZIK_FARKI_DB / 20) / np.sqrt(np.mean(muzik ** 2))
    x = soz + efekt + muzik * np.clip((d["T"] - t) / 0.6, 0, 1)[:, None]
    x *= min(1, 0.89 / np.abs(x).max())
    with wave.open(str(ARA / "ham.wav"), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(ARA / "ham.wav"), "-af", "loudnorm=I=-14:TP=-1:LRA=11", "-ar", str(SR), str(ARA / "ses.wav")], check=True)  # yayındaki Shorts ile aynı yükseklik


if __name__ == "__main__":
    main()
