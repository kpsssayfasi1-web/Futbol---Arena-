"""KAAN videosunun sesi: müzik, kalp atışı ve her parçanın vuruşu koddan. python3 kaan/ses.py -> cikti/kaan-ses.wav
120 vuruş/dk, 60 vuruş. Kalp bütün ritmin köküdür; son kapak oturunca her şey susar, ateşle birlikte geri patlar."""
import json, os, sys, wave
import numpy as np
BURASI = os.path.dirname(os.path.abspath(__file__)); KOK = os.path.dirname(BURASI); sys.path.insert(0, os.path.join(KOK, '..', 'muzik'))
import calgi as C
SR, V, SURE = C.SR, 0.5, 30.0
N, KUYRUK = int(SR * SURE), 3 * SR
K = {k: np.zeros((2, N + KUYRUK)) for k in ('ritim', 'muzik', 'parca', 'yanki')}
rng = np.random.default_rng(8)

def koy(x, b, g=1.0, pan=0.0, oda=0.2, yol='parca'):
    x = np.atleast_2d(np.asarray(x, float)); x = x if x.shape[0] == 2 else (x.T if x.shape[1] == 2 else np.vstack([x[0], x[0]]))
    i = int(round(b * V * SR))
    if i < 0: i += N
    n = min(x.shape[1], N + KUYRUK - i)
    if n <= 0: return
    y = x[:, :n] * g * np.array([[np.sqrt(0.5 * (1 - pan))], [np.sqrt(0.5 * (1 + pan))]]) * 1.414
    K[yol][:, i:i + n] += y; K['yanki'][:, i:i + n] += y * oda

def metal(f, sec=0.5, sert=1.0, parlak=1.0):
    t = np.arange(int(sec * SR)) / SR; x = np.zeros_like(t)
    for k, (o, g, s) in enumerate([(1, 1, 1), (2.76, .5, .55), (5.4, .3, .35), (8.93, .15 * parlak, .2)]):
        if f * o < 17000: x += g * np.sin(2 * np.pi * f * o * t + k) * np.exp(-t / (sec * 0.25 * s))
    return (x * 0.45 + C.band(rng.standard_normal(len(t)), 2200, 11000) * np.exp(-t / 0.005) * 0.5 * sert) * np.minimum(1, t / 0.0006)

def tok(f=80, sec=0.35, gur=0.5):
    t = np.arange(int(sec * SR)) / SR
    return np.sin(2 * np.pi * (f * t + f * 0.06 * (1 - np.exp(-t / 0.03)))) * np.exp(-t / 0.08) + gur * C.band(rng.standard_normal(len(t)), 180, 1800) * np.exp(-t / 0.02)

def kalp(ikinci=False):
    t = np.arange(int(0.4 * SR)) / SR; f = 62 if ikinci else 52
    x = np.sin(2 * np.pi * (f * t + 1.1 * (1 - np.exp(-t / 0.022)))) * np.exp(-t / 0.1) * np.minimum(1, t / 0.003)
    return np.tanh(2.2 * x) * 0.8 + 0.25 * C.band(rng.standard_normal(len(t)), 90, 420) * np.exp(-t / 0.04)

def supur(sec, f0, f1, us=2.0, ters=False):
    n = int(sec * SR); x = rng.standard_normal(n + 4096); y = np.zeros(n + 4096); B = 2048; w = np.hanning(B)
    for i in range(0, n, B // 2):
        m = f0 * (f1 / f0) ** (i / n); y[i:i + B] += C.band(x[i:i + B], m * 0.65, m * 1.6) * w
    u = np.arange(n) / n; return y[:n] * ((1 - u) if ters else u) ** us

def motor(sec):
    """Art yakıcı: alçak gürleme, orta çatırtı, üstte hava sesi."""
    n = int(sec * SR); t = np.arange(n) / SR; a, b, c = (rng.standard_normal(n) for _ in range(3))
    dal = 1 + 0.35 * C.band(rng.standard_normal(n), 3, 16) / 0.03 * 0.05
    x = C.band(a, 35, 140) * 5 + C.band(b, 200, 900) * (1.1 + 0.6 * np.abs(C.band(c, 20, 60)) * 8) + C.band(c, 2000, 7000) * 0.3
    return np.tanh(x * dal * 0.7) * np.minimum(1, t / 0.05) * np.minimum(1, (sec - t) / 1.6).clip(0)

# Mi minör: Em | C | G | D, her ölçü 4 vuruş
TUR = [(40, [64, 67, 71]), (36, [64, 67, 72]), (43, [62, 67, 71]), (38, [62, 66, 69])]
DIZI = [64, 67, 69, 71, 74, 76, 79, 81, 83, 86, 88, 91]
def vurus(ad, b, g, pan=0.0, oda=0.1): koy(C.vurus(ad, int(b * 4)), b, g, pan, oda, 'ritim')

def muzik():
    for b in range(60):  # kalp: 46. vuruşta yalnız kalır, 47'de durur
        if b == 47: continue
        g = 0.95 if b < 8 or b in (45, 46) or b >= 58 else 0.5
        koy(kalp(), b, g, 0, 0.12, 'ritim'); koy(kalp(True), b + 0.3, g * 0.6, 0, 0.12, 'ritim')
    for b in range(4, 58):
        if 44.5 < b < 48: continue
        guc = 0.5 if b < 13 else 0.62 if b < 48 else 0.8
        vurus('kick', b, guc)
        if b >= 9 and b % 2 == 1 and b < 57: vurus('clap', b, 0.24 if b < 28 else 0.34, oda=0.3)
        if b >= 6: 
            for k in ((0.5,) if b < 13 else (0.25, 0.5, 0.75)): vurus('hat', b + k, 0.15 if k == 0.5 else 0.075, 0.28)
    for o in range(15):
        b0 = o * 4; kok, ak = TUR[o % 4]
        if 44 <= b0 < 48: continue
        if b0 >= 4 and b0 < 57:
            for k in (0, 0.75, 1.5, 2.5, 3.25): koy(C.sub(kok, V * 0.5, dec=3), b0 + k, 0.30 if b0 < 48 else 0.42, 0, 0, 'muzik')
        for j in range(16):
            if b0 < 8 and j % 2: continue
            m = ak[[0, 2, 1, 2][j % 4]] + (12 if j % 8 in (3, 6) else 0); koy(C.pluck(m, 0.9), b0 + j / 4, 0.14 if b0 < 28 else 0.19, (-1) ** j * 0.4, 0.45, 'muzik')
        if b0 >= 28 or b0 == 24:  # kalın, yavaş açılan yatak
            s = np.asarray(C.saw(kok + 24, 2.0, 500, 1500 if b0 < 48 else 3200, sweep=1.5, voices=3, spread=0.12, a=0.06, r=0.3)); koy(s, b0, 0.10 if b0 < 48 else 0.19, 0, 0.4, 'muzik')
            for m in ak: koy(C.saw(m, 2.0, 400, 1200 if b0 < 48 else 2600, sweep=1.5, voices=3, spread=0.15, a=0.08, r=0.3, seed=m), b0, 0.045 if b0 < 48 else 0.085, 0, 0.5, 'muzik')
    for b, m in ((48, 76), (49.5, 79), (51, 78), (52, 76), (53.5, 74), (55, 71), (56, 74)): koy(C.saw(m, 0.75, 900, 2800, sweep=0.4, voices=2, spread=0.1, a=0.01, r=0.25, seed=m), b, 0.13, 0, 0.6, 'muzik')
    for b, s in ((2.0, 1.0), (11, 1.0), (26, 1.0), (30, 1.0), (42, 1.6)): koy(supur(s, 400, 5000), b, 0.16, 0, 0.3, 'muzik')
    # kapak: çat, sessizlik, ışık yayılır, ateş
    koy(tok(44, 1.2, 1.0), 46, 1.15, 0, 0.9); koy(metal(164.8, 1.8), 46, 0.5, 0, 0.9)
    koy(supur(0.56, 250, 7500, 2.6), 46.88, 0.75, 0, 0.4)
    koy(np.asarray(C.braam(28, 3.0)), 48, 0.42, 0, 0.5, 'muzik'); koy(tok(38, 1.4, 1.2), 48, 1.25, 0, 0.8)
    koy(motor(5.3), 48, 0.5, 0, 0.15, 'muzik'); koy(supur(1.6, 5200, 300, 1.4, True), 48, 0.4, 0, 0.5)
    koy(supur(1.0, 300, 6500, 1.2), 57.3, 0.22, 0, 0.4, 'muzik')

def parcalar():
    P = json.load(open(os.path.join(KOK, 'cikti', 'kaan-parcalar.json'))); son = {}
    for i, p in enumerate(P):
        ad, b, pan = p['ad'], p['B'], float(np.clip(p['x'] / 5, -0.6, 0.6))
        if ad in ('damar', 'bayrak', 'forsa', 'cam çerçevesi', 'KALBİN KAPAĞI'): continue
        q = round(b * 8) / 8
        if son.get((ad, q)): continue  # aynı anda oturan eşler tek ses
        son[(ad, q)] = 1; nota = C.hz(DIZI[i % 12] + 12)
        if 'çerçeve' in ad: koy(metal(C.hz(DIZI[int(b * 8) % 12]), 0.5), b, 0.2, pan, 0.35); koy(tok(95, 0.14, 0.7), b, 0.28, 0, 0.1)
        elif 'kiriş' in ad or 'mil' in ad or 'yay' in ad: koy(metal(C.hz(52 + 12 * (i % 2)), 0.9), b, 0.22, pan, 0.4); koy(supur(0.3, 900, 4500), b - 0.6, 0.08, pan, 0.2)
        elif 'kalp' in ad or 'iç halka' in ad: koy(C.bell(DIZI[i % 12] + 12, 1.4), b, 0.24, pan, 0.6); koy(metal(1318, 0.5), b, 0.14, pan, 0.4)
        elif 'disk' in ad or ad == 'fan' or 'halka' in ad: koy(metal(C.hz(64 + int((b - 13) * 2)), 0.55, 1.2), b, 0.24, pan, 0.35); koy(tok(130, 0.1, 0.8), b, 0.22, pan, 0.1)
        elif 'yaprak' in ad or 'eleman' in ad or 'meme' in ad: koy(metal(3000 + 190 * (i % 11), 0.06, 0.8), b, 0.085, pan, 0.2)
        elif 'boru' in ad or 'kutu' in ad or 'yatağı' in ad: koy(metal(nota, 0.16, 1.1), b, 0.13, pan, 0.25)
        elif 'kaplama' in ad or 'flap' in ad or 'kanat' in ad or 'yatay' in ad or 'dümen' in ad: koy(tok(150, 0.12, 1.0), b, 0.24, pan, 0.25); koy(metal(C.hz(DIZI[int(b * 6) % 12]), 0.3, 0.6), b, 0.1, pan, 0.35)
        elif ad in ('burun konisi', 'kabin camı', 'radar', 'lastik', 'motor arka perdesi', 'kokpit küveti'): koy(tok(66, 0.5, 0.8), b, 0.7, pan, 0.5); koy(metal(330, 0.9), b, 0.2, pan, 0.5)
        else: koy(metal(nota / 2, 0.3), b, 0.15, pan, 0.3); koy(tok(120, 0.12, 0.7), b, 0.16, pan, 0.1)

def main():
    muzik(); parcalar(); t = np.arange(N + KUYRUK) / SR / V; x0 = np.mod(t, 1)
    kis = 1 - 0.42 * np.exp(-x0 * 5) * ((t > 4) & (t < 57))  # vuruşta müzik hafif çekilir
    islak = C.reverb(K['yanki'].T.astype(np.float32), 1.6).T; islak = islak / (np.abs(islak).max() + 1e-9) * np.abs(K['yanki']).max()
    x = K['ritim'] + K['muzik'] * kis + K['parca'] * 0.9 + 0.5 * islak
    sus = np.where((t > 46.5) & (t < 47.95), np.clip(1 - (t - 46.5) / 0.25, 0.0, 1), 1.0); temiz = x * np.maximum(sus, 0.0)
    temiz += sus.__rsub__(1.0) * x * 0.55 * (t > 46.88)
    x = temiz; x[:, :KUYRUK] += x[:, N:] * 0.6; x = x[:, :N]
    olcu = np.percentile(np.abs(x), 99.6); x = np.tanh(x / (olcu * 1.15)) * 0.84
    with wave.open(os.path.join(KOK, 'cikti', 'kaan-ses.wav'), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x.T * 32767).astype('<i2').tobytes())
    print('RMS/sn', [round(float(20 * np.log10(np.sqrt((x[:, int(i * SR):int((i + 1) * SR)] ** 2).mean()) + 1e-9)), 1) for i in range(30)])
main()
