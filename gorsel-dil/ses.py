"""Demo sesi: hamle tokları (onaylı "Ses C") + kendi müziğimiz. Seslendirme yoktur.
Kullanım: python3 ses.py cikti/ses.wav   (hamle anları demo.mjs'ten okunur)"""
import json, runpy, subprocess, sys, wave
from pathlib import Path

import numpy as np

KOK = Path(__file__).resolve().parent
SR = 48000
MUZIK_DB = -27.0   # müziğin ortalama düzeyi; hamle sesinin çok altında
SUSMA = 0.5        # mat hamlesinden önce müzik bu kadar susar


def oku(yol):
    with wave.open(str(yol)) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()) / 32768
        sr = w.getframerate()
    x = np.repeat(x, 2, 1) if x.shape[1] == 1 else x
    if sr == SR:
        return x
    t = np.arange(int(len(x) * SR / sr)) * sr / SR
    return np.stack([np.interp(t, np.arange(len(x)), x[:, k]) for k in (0, 1)], 1)


def hizli_katla(x, y):
    """np.convolve ile aynı sonuç, FFT ile (sfx.py'deki yankı bu ortamda dakikalar sürüyor)."""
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


def main(cikti):
    kod = "import('./demo.mjs').then(d=>console.log(JSON.stringify({sure:d.SURE,inis:d.HAMLE_SURESI,mat:d.MAT,hamle:d.HAMLE.map(h=>[h.t,h.alinan,h.nereye])})))"
    d = json.loads(subprocess.run(["node", "-e", kod], cwd=KOK, check=True, capture_output=True, text=True).stdout)
    olay = [{"t": t + d["inis"] * 0.9, "v": 1.0 if a else 0.85, "heavy": 0.8 if i == len(d["hamle"]) - 1 else 0.6 if a else 0.0,
             "pan": ("abcdefgh".index(k[0]) - 3.5) / 12} for i, (t, a, k) in enumerate(d["hamle"])]
    ara = KOK / "cikti"
    (ara / "olay.json").write_text(json.dumps({"dur": d["sure"], "events": olay}))
    tok_uret(ara / "olay.json", ara / "tok.wav")
    subprocess.run([sys.executable, str(KOK / "../muzik/bestele.py"), "--ruh", "sinsi", "--ad", "kopyaci-rakip", "--sure", str(d["sure"]),
                    "--anlar", f"{d['mat']:.3f}", "--cikti", str(ara / "muzik.wav")], check=True)
    n = int(d["sure"] * SR)
    tok, muzik = (np.pad(x[:n], ((0, max(0, n - len(x))), (0, 0))) for x in (oku(ara / "tok.wav"), oku(ara / "muzik.wav")))
    t = np.arange(n) / SR
    muzik = muzik * 10 ** (MUZIK_DB / 20) / np.sqrt(np.mean(muzik ** 2))
    a, b = d["hamle"][-1][0] - SUSMA, d["mat"]
    kazanc = np.maximum(np.clip((a - t) / 0.15, 0, 1), np.clip((t - b) / 0.05, 0, 1)) * np.clip((d["sure"] - t) / 1.2, 0, 1)
    x = np.clip(tok * 0.7 + muzik * kazanc[:, None], -1, 1)
    with wave.open(cikti, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())
    print("ses:", cikti, "tepe", round(float(np.abs(x).max()), 2))


if __name__ == "__main__":
    main(sys.argv[1])
