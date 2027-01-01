"""Saat videosunun sesi: müzik ve bütün vuruşlar koddan. python3 saat/ses.py -> cikti/ses.wav
Fikir: saatin parçaları ritmi kurar; çapa yokken müzik hızlanıp dağılır; çapa oturunca tik-tak ritmin kendisi olur."""
import json, os, sys, wave
import numpy as np
BURASI = os.path.dirname(os.path.abspath(__file__)); KOK = os.path.dirname(BURASI)
sys.path.insert(0, os.path.join(KOK, '..', 'muzik'))
import calgi as C
SR, V, SURE = C.SR, 60 / 128, 15.0
N = int(SR * SURE); KUYRUK = 3 * SR
kuru, yankili = np.zeros((2, N + KUYRUK)), np.zeros((2, N + KUYRUK))
rng = np.random.default_rng(5)

def koy(x, b, g=1.0, pan=0.0, oda=0.2):
    x = np.atleast_2d(np.asarray(x, float)); x = x if x.shape[0] == 2 else np.vstack([x[0], x[0]])
    i = int(b * V * SR)
    if i < 0: x, i = x[:, -i:], 0
    n = min(x.shape[1], kuru.shape[1] - i)
    if n <= 0: return
    y = x[:, :n] * g * np.array([[np.sqrt(0.5 * (1 - pan))], [np.sqrt(0.5 * (1 + pan))]]) * 1.414
    kuru[:, i:i + n] += y; yankili[:, i:i + n] += y * oda

def metal(f, sec=0.6, parlak=1.0, sert=1.0):
    """Küçük metal parçanın sesi: uyumsuz titreşimler ve kısa temas gürültüsü."""
    t = np.arange(int(sec * SR)) / SR; x = np.zeros_like(t)
    for k, (o, g, s) in enumerate([(1, 1, 1), (2.76, .55, .6), (5.4, .32, .38), (8.93, .16 * parlak, .22), (13.3, .08 * parlak, .14)]):
        if f * o < 18000: x += g * np.sin(2 * np.pi * f * o * t + k) * np.exp(-t / (sec * 0.28 * s))
    h = C.band(rng.standard_normal(len(t)), 2500, 11000) * np.exp(-t / 0.004)
    return (x * 0.5 + h * 0.5 * sert) * np.minimum(1, t / 0.0006)

def tok(f=90, sec=0.3, tahta=0.5):
    t = np.arange(int(sec * SR)) / SR
    return np.sin(2 * np.pi * (f * t + f * 0.05 * (1 - np.exp(-t / 0.03)))) * np.exp(-t / 0.07) + tahta * C.band(rng.standard_normal(len(t)), 200, 1600) * np.exp(-t / 0.018)

def saat_tik(tek):
    """Tik ve tak: çapanın iki ucu ayrı ses verir, ardından tahta gövde çınlar."""
    n = int(0.25 * SR); t = np.arange(n) / SR; f = 2350 if tek else 1780
    x = np.zeros(n)
    for d, g in ((0, 1.0), (0.011, 0.45)):
        i = int(d * SR); u = t[:n - i]
        x[i:] += g * (np.sin(2 * np.pi * f * u) * np.exp(-u / 0.008) + 0.6 * np.sin(2 * np.pi * f * 2.31 * u) * np.exp(-u / 0.005) + 0.5 * C.band(rng.standard_normal(n), 1500, 9000)[:n - i] * np.exp(-u / 0.003))
    return x + 0.55 * np.sin(2 * np.pi * (310 if tek else 250) * t) * np.exp(-t / 0.03)

def ruzgar(sec, f0, f1):
    n = int(sec * SR); t = np.arange(n) / n; x = rng.standard_normal(n); y = np.zeros(n); B = 2048
    w = np.hanning(B)
    for i in range(0, n - B, B // 2):
        m = f0 + (f1 - f0) * i / n; y[i:i + B] += C.band(x[i:i + B], m * 0.7, m * 1.5) * w
    return y * t ** 2

# Re minör: Dm | Bb | F | C (her ölçü 4 vuruş)
AKOR = {0: (38, [62, 65, 69]), 4: (34, [62, 65, 70]), 8: (41, [60, 65, 69]), 12: (36, [60, 64, 67])}
DIZI = [62, 65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89]

def vurus(ad, b, g, pan=0.0, oda=0.1): koy(C.vurus(ad, int(b * 4)), b, g, pan, oda)

def muzik():
    for b in range(0, 16):
        if b >= 1: vurus('kick', b, 0.62)
        if b >= 4 and b % 2 == 1: vurus('clap', b, 0.3, oda=0.3)
        if b >= 3:
            for k in (0.5,) if b < 7 else (0.25, 0.5, 0.75): vurus('hat', b + k, 0.16 if k == 0.5 else 0.08, 0.25)
    for b0, (kok, ak) in AKOR.items():
        for k in (0.5, 1.5, 2.25, 2.5, 3.5) if b0 >= 4 else (2.5, 3.5): koy(C.sub(kok, V * 0.55, dec=3), b0 + k, 0.32, oda=0)
        for j in range(16):
            if b0 == 0 and j < 8: continue
            m = ak[[0, 2, 1, 2][j % 4]] + (12 if j % 8 in (3, 6) else 0)
            koy(C.pluck(m, 0.9), b0 + j / 4, 0.17, (-1) ** j * 0.35, 0.5)
    # boşalma: dişli tıkırtısı ve yükselen ses, 20. vuruşta çat diye kesilir
    t = np.arange(int(4 * V * SR)) / SR; u = t / t[-1]
    faz = np.cumsum(9 + 150 * u ** 2.2) / SR; tir = np.diff(np.floor(faz), prepend=0) > 0; x = np.zeros_like(t)
    tk = metal(2600, 0.05, sert=1.4)
    for i in np.flatnonzero(tir):
        n = min(len(tk), len(x) - i); x[i:i + n] += tk[:n] * (0.5 + 0.5 * rng.random())
    koy(x * (0.35 + 0.65 * u), 16, 0.34, oda=0.25)
    f = 73.4 * 2 ** (2.6 * u ** 1.6); ph = 2 * np.pi * np.cumsum(f) / SR
    koy(np.tanh(1.5 * (np.sin(ph) + 0.5 * np.sin(2.01 * ph) + 0.35 * np.sin(3.02 * ph))) * u ** 1.3, 16, 0.26, oda=0.3)
    koy(ruzgar(4 * V, 300, 6000), 16, 0.5, oda=0.2)
    b = 16.0
    while b < 19.9: vurus('kick', b, 0.55); b += max(0.125, 1 - (b - 16) * 0.25)
    koy(tok(58, 0.9, 1.0), 20, 1.0, oda=0.7); koy(metal(196, 1.6), 20, 0.5, oda=0.8)
    for k in range(3): koy(tok(52, 0.3, 0.1), 21 + k * 0.5 + 0.02, 0.3, oda=0.2)  # kalp atışı gibi bekleyiş
    koy(ruzgar(1.9 * V, 500, 3800), 21.1, 0.28, oda=0.4)
    # çapa: klik, sonra tik-tak müziğe dönüşür
    koy(metal(1174.7, 1.6), 23, 0.5, oda=0.7); koy(tok(110, 0.25, 1), 23, 0.6, oda=0.3)
    for b in range(24, 31): koy(saat_tik(b % 2 == 0), b, 0.62 if b < 26 else 0.42, 0.12 * (-1) ** b, 0.35)
    for b in range(26, 31):
        vurus('kick', b, 0.62)
        if b % 2: vurus('clap', b, 0.32, oda=0.3)
        for k in (0.25, 0.5, 0.75): vurus('hat', b + k, 0.15 if k == 0.5 else 0.08, 0.25)
    for b0, kok, ak in ((26, 34, [62, 65, 70]), (28, 41, [60, 65, 69]), (30, 36, [60, 64, 67])):
        for k in (0, 0.75, 1.5) if b0 < 30 else (0,): koy(C.sub(kok, V * 0.6, dec=3), b0 + k, 0.34, oda=0)
        for j in range(8 if b0 < 30 else 2): koy(C.pluck(ak[[0, 2, 1, 2][j % 4]] + (12 if j in (3, 6) else 0), 0.9), b0 + j / 4, 0.2, (-1) ** j * 0.35, 0.5)
    for m in (74, 77, 81): koy(C.bell(m, 2.4), 28, 0.24, oda=0.8)  # çalışan saatin çanı
    koy(ruzgar(1.4 * V, 700, 7000), 30.6, 0.5, oda=0.3)

def parcalar():
    P = json.load(open(os.path.join(KOK, 'cikti', 'parcalar.json')))
    for i, p in enumerate(P):
        ad, b, pan = p['ad'], p['B'], float(np.clip(p['x'] / 4, -0.6, 0.6))
        if ad == 'ÇAPA': continue
        if 'kaide' in ad or 'tabla' in ad: koy(tok(74, 0.45, 0.9), b, 0.75, pan, 0.35)
        elif 'plaka' in ad or ad == 'kadran': koy(tok(64, 0.5, 0.5), b, 0.8, 0, 0.4); koy(metal(293.7, 1.1), b, 0.34, 0, 0.5)
        elif 'çark' in ad or 'kovan' in ad or ad == 'zemberek': koy(metal(587.3 if 'çark' in ad else 440, 0.8), b, 0.34, pan, 0.4); koy(tok(120, 0.15, 0.6), b, 0.3, pan)
        elif ad == 'rakam': koy(C.bell(DIZI[round((b - 8.25) * 4)], 1.1), b, 0.3, pan, 0.5); koy(metal(3000, 0.06), b, 0.12, pan)
        elif ad == 'dakika': koy(metal(4200 + 160 * (i % 9), 0.05, sert=0.5), b, 0.035, pan, 0.2)
        elif ad == 'çan': koy(C.bell(86, 2.2), b, 0.34, 0, 0.8); koy(metal(1174.7, 2.0), b, 0.2, 0, 0.8)
        elif 'topuz' in ad: koy(tok(98, 0.3, 0.3), b, 0.5, 0, 0.3); koy(metal(392, 0.9), b, 0.2, 0, 0.4)
        else: koy(metal([880, 1174.7, 1046.5, 1396.9][i % 4], 0.3), b, 0.17, pan, 0.3)
    for k in (14, 14.5, 15):  # kurma: cırcır
        for j in range(5): koy(metal(1900 + 90 * j, 0.06, sert=1.3), k + j * 0.055, 0.26, 0, 0.25)

def main():
    muzik(); parcalar()
    islak = C.reverb(yankili.T.astype(np.float32), 1.5).T
    x = kuru + 0.55 * islak / (np.abs(islak).max() + 1e-9) * np.abs(yankili).max()
    x[:, :KUYRUK] += x[:, N:] * 0.6  # kuyruk başa taşınır: döngüde kesinti olmaz
    x = x[:, :N]; x = np.tanh(x / (np.percentile(np.abs(x), 99.7) * 1.05)) * 0.84
    with wave.open(os.path.join(KOK, 'cikti', 'ses.wav'), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x.T * 32767).astype('<i2').tobytes())
    print('ses', x.shape[1] / SR, 'sn, tepe', round(float(np.abs(x).max()), 2), 'RMS/sn', [round(float(20 * np.log10(np.sqrt((x[:, int(i * SR):int((i + 1) * SR)] ** 2).mean()) + 1e-9)), 1) for i in range(15)])
main()
