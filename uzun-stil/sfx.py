"""Chess Lab hamle sesi (KİLİTLİ: 'Ses C - kısa ve sert tok').
Her taş inişinde yalnızca bu tok ses çalar; başka efekt, müzik, tık veya çıt yoktur.
Kullanım: python3 audio/sfx.py olaylar.json cikti.wav
olaylar.json: {"dur": saniye, "events": [{"t": saniye, "v": 1.0, "heavy": 0..1, "pan": -1..1}]}
heavy: alma hamlesi 0.6, mat hamlesi 0.8, normal 0.
"""
import sys, json, wave
import numpy as np
SR = 48000
rng = np.random.default_rng(11)

def lp(x, fc):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    F *= 1 / np.sqrt(1 + (f / fc) ** 4)
    return np.fft.irfft(F, len(x))

def thud_c(vol=1.0, heavy=0.0):
    """Kalın tahta 'tok': 110 Hz tahta gövdesi + 210/420/780 Hz taş modları, tık yok."""
    n = int(SR * 0.5); t = np.arange(n) / SR; j = rng.uniform(0.97, 1.03)
    f0, a0, d0 = 110, 0.9, 0.045 * (1 + heavy * 0.6)
    ph = 2 * np.pi * np.cumsum(f0 * j * (1 + 0.25 * np.exp(-t / 0.015))) / SR
    s = a0 * (1 + heavy * 0.4) * np.sin(ph) * np.exp(-t / d0)
    for f, a, d in [(210, .8, .032), (420, .5, .018), (780, .3, .009)]:
        s += a * np.sin(2 * np.pi * f * j * t + rng.uniform(0, 6)) * np.exp(-t / d)
    s += lp(rng.standard_normal(n), 1600) * np.exp(-t / 0.004) * 0.45 * 3
    s *= np.minimum(1, t / 0.001)                       # yumuşak atak: tık sesi yok
    ir = lp(rng.standard_normal(int(SR * .3)), 3000) * np.exp(-np.arange(int(SR * .3)) / SR / .06)
    s = s + np.convolve(s, ir)[:n] * 0.004               # çok hafif oda
    s = lp(s, 6000)
    return s / np.max(np.abs(s)) * vol

def main(evf, out):
    cfg = json.load(open(evf)); n = int(SR * cfg["dur"]); L = np.zeros(n); R = np.zeros(n)
    for e in cfg["events"]:
        s = thud_c(e.get("v", 1.0), e.get("heavy", 0.0)); i = int(e["t"] * SR); s = s[:max(0, n - i)]
        pan = max(-1, min(1, e.get("pan", 0)))
        L[i:i + len(s)] += s * np.sqrt(.5 * (1 - pan)); R[i:i + len(s)] += s * np.sqrt(.5 * (1 + pan))
    st = np.stack([L, R], 1); pk = np.max(np.abs(st)) or 1; st = st / pk * 0.89
    with wave.open(out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
    print('ses yazıldı:', out)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
