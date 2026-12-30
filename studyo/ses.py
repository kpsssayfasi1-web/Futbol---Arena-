"""Renkli stüdyo demosunun sesi: gerçek anlatım + iniş tokları (onaylı "Ses C") + salon efektleri + kendi müziğimiz.
Kullanım: python3 ses.py   -> cikti/ses.wav (zamanlar hikaye.mjs ve anlatim.json'dan okunur; iki kadraj aynı sesi kullanır)"""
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
MUZIK_FARKI_DB = -22.0  # müzik, anlatımın bu kadar altında
ANLAR = (6.9, 12.34)    # yeni sahne ve "Mata tek hamle var": müziğin vuruşu buraya oturur
SUSKU = ((6.3, 6.88), (11.85, 12.32))  # vuruştan önceki sessizlik


def oku(yol):
    ham = subprocess.run(["ffmpeg", "-v", "error", "-i", str(yol), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], check=True, capture_output=True).stdout
    return np.frombuffer(ham, np.float32).reshape(-1, 2).astype(float)


def koy(hedef, x, t, kazanc=1.0):
    i = max(0, int(t * SR))
    n = min(len(x), len(hedef) - i)
    if n > 0:
        hedef[i:i + n] += x[:n] * kazanc


def hizli_katla(x, y):
    """np.convolve ile aynı sonuç, FFT ile."""
    n = len(x) + len(y) - 1
    m = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(y, m), m)[:n]


def suz(x, alt, ust):
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(np.fft.rfft(x) / np.sqrt((1 + (f / ust) ** 4) * (1 + (alt / np.maximum(f, 1)) ** 4)), len(x))


def salon(x, rng, sure=1.6):
    """Büyük taş salonun kısa, koyu yankısı."""
    n = int(sure * SR)
    t = np.arange(n) / SR
    out = []
    for k in range(2):
        ir = suz(rng.standard_normal(n) * np.exp(-t * 4.2), 180, 2600) * np.minimum(1, t / 0.012)
        ir /= np.sqrt((ir ** 2).sum())
        out.append(hizli_katla(x[:, k], ir)[:len(x)])
    return np.stack(out, 1)


def esinti(rng, sure, tepe):
    """Taş ya da kamera havada süzülürken çok hafif hava sesi."""
    n = int(sure * SR)
    u = np.arange(n) / n
    zarf = np.where(u < tepe, (u / tepe) ** 2, ((1 - u) / (1 - tepe)) ** 1.6)
    y = np.stack([suz(rng.standard_normal(n), 220, 1500) for _ in range(2)], 1)
    return y / np.abs(y).max() * zarf[:, None]


def derin(sure=1.3, f0=62.0, f1=40.0):
    """Sahne ışığı değişirken derinden gelen yumuşak vuruş."""
    t = np.arange(int(sure * SR)) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 9)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.4) * np.minimum(1, t / 0.006)
    y = np.tanh(1.8 * y) * 0.6
    return np.stack([y, y], 1)


def kirilma(rng):
    """Alınan taşın porselen gibi kırılması: kısa çatırtı ve sekip duran birkaç parça."""
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    y = suz(rng.standard_normal(n), 900, 5200) * np.exp(-t * 60) * 0.7
    for k in range(16):
        a, f = 0.004 + 0.62 * rng.random() ** 1.7, rng.uniform(1300, 4200)
        q = np.clip(t - a, 0, None)
        y += (t >= a) * np.sin(2 * np.pi * f * q) * np.exp(-q * rng.uniform(45, 110)) * rng.uniform(0.05, 0.22) * np.exp(-a * 2.2)
    y = suz(y, 300, 5000)
    y /= np.abs(y).max()
    return np.stack([y, np.roll(y, 14)], 1)


def tok_uret(olay, cikti):
    asil = np.convolve
    np.convolve = hizli_katla
    try:
        runpy.run_path(str(KOK / "../chesslab-video/audio/sfx.py"))["main"](str(olay), str(cikti))
    finally:
        np.convolve = asil


def main():
    kod = "import('./hikaye.mjs').then(d=>console.log(JSON.stringify({T:d.T,perde:d.PERDE,dizil:d.DIZIL,h:d.HAMLELER,s:d.ANLATIM.sahneler.slice(0,3).map(s=>[s.ses,s.bas])})))"
    d = json.loads(subprocess.run(["node", "-e", kod], cwd=KOK, check=True, capture_output=True, text=True).stdout)
    n, rng = int(d["T"] * SR), np.random.default_rng(7)
    t = np.arange(n) / SR
    ARA.mkdir(exist_ok=True)
    olay = [{"t": h["in"], "v": 1.0 if i == 0 else 0.85, "heavy": 0.35 if i == 0 else 0.2, "pan": ("hgfedcba".index(h["b"][0]) - 3.5) / 12} for i, h in enumerate(d["h"])]
    olay += [{"t": d["perde"] + d["dizil"] - 0.12 + 0.13 * k / 7, "v": 0.16 + 0.1 * float(rng.random()), "heavy": 0.0, "pan": (k - 3.5) / 9} for k in range(8)]  # başa dönüşte taşlar yerine oturur
    (ARA / "olay.json").write_text(json.dumps({"dur": d["T"], "events": olay}))
    tok_uret(ARA / "olay.json", ARA / "tok.wav")
    subprocess.run([sys.executable, str(KOK / "../muzik/bestele.py"), "--ruh", "gerilim", "--ad", "studyo", "--sure", str(d["T"]), "--anlar", ",".join(map(str, ANLAR)), "--cikti", str(ARA / "muzik.wav")], check=True)
    soz, efekt, muzik = np.zeros((n, 2)), np.zeros((n, 2)), np.zeros((n, 2))
    for dosya, bas in d["s"]:
        koy(soz, oku(KOK / "../chess-shorts/vo/coban-avi" / dosya), bas)
    ses_rms = np.sqrt(np.mean(soz[np.abs(soz[:, 0]) > 0.005] ** 2))
    koy(efekt, oku(ARA / "tok.wav"), 0, 0.55)
    for h in d["h"]:
        koy(efekt, esinti(rng, h["in"] - h["kalk"], 0.62), h["kalk"], ses_rms * 0.16)
    koy(efekt, kirilma(rng), d["h"][0]["in"] - 0.07, ses_rms * 1.5)
    koy(efekt, esinti(rng, 1.7, 0.45), 1.0, ses_rms * 0.14)   # kamera yükselir
    koy(efekt, esinti(rng, d["dizil"], 0.5), d["perde"], ses_rms * 0.3)
    koy(efekt, esinti(rng, 1.9, 0.5), 7.6, ses_rms * 0.12)
    for a, g in ((9.16, 0.8), (12.34, 1.0), (14.92, 0.6)):
        koy(efekt, derin(), a, ses_rms * 1.1 * g)
    efekt += salon(efekt, rng) * 0.32
    koy(muzik, oku(ARA / "muzik.wav"), 0)
    muzik *= ses_rms * 10 ** (MUZIK_FARKI_DB / 20) / np.sqrt(np.mean(muzik ** 2))
    zarf = np.ones(n)
    for a, b in SUSKU:
        zarf *= 1 - 0.94 * np.clip((t - a) / 0.35, 0, 1) * np.clip((b - t) / 0.03, 0, 1)
    x = soz + efekt + muzik * (zarf * np.clip((d["T"] - t) / 0.8, 0, 1))[:, None]
    x *= min(1, 0.89 / np.abs(x).max())
    with wave.open(str(ARA / "ham.wav"), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(ARA / "ham.wav"), "-af", "loudnorm=I=-14:TP=-1:LRA=11", "-ar", str(SR), str(ARA / "ses.wav")], check=True)  # yayındaki Shorts ile aynı yükseklik
    db = lambda q: 20 * np.log10(max(1e-9, np.sqrt(np.mean(q ** 2))) / ses_rms)
    print(f"müzik {db(muzik):.1f} dB, efekt {db(efekt):.1f} dB (sese göre), tepe {np.abs(x).max():.2f}")


if __name__ == "__main__":
    main()
