"""Olta Tuzağı'nın sesi: anlatım kesitleri + sentezlenmiş stüdyo sesleri (hazır ses dosyası kullanılmaz).
python3 ses.py → cikti/ses.wav (-14 LUFS, stereo) ve cikti/zarf.json (maskotun dudak senkronu). Gerek: numpy, ffmpeg, node"""
import json, os, re, subprocess, wave
import numpy as np
SR, KOK = 48000, os.path.dirname(os.path.abspath(__file__)); CIKTI = os.path.join(KOK, 'cikti'); os.makedirs(CIKTI, exist_ok=True)
Y = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "const s=await import('./hikaye.mjs');console.log(JSON.stringify({T:s.T,KANCA:s.KANCA,MOVES:s.MOVES,LINES:s.LINES,CEKIM:s.CEKIM,HATLAR:s.HATLAR,IGNELER:s.IGNELER,SOZLER:s.SOZLER,ETIKET:s.ETIKET,AMAC:s.AMAC,TEPKI:s.TEPKI,KAPALI:s.KAPALI}))"], cwd=KOK))
T, N, r = Y['T'], int(round(Y['T'] * SR)), np.random.default_rng(12)
sn = lambda d: np.arange(int(d * SR)) / SR
gurultu = lambda d: r.standard_normal(int(d * SR))
def alt(x, fc): f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(np.fft.rfft(x) / np.sqrt(1 + (f / fc) ** 6), len(x))
def bant(x, a, b): return alt(x, b) - alt(x, a)
def yumusat(x, a=0.004, b=0.03):
    n, m = max(1, int(a * SR)), max(1, int(b * SR)); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def ir(d, fc, tohum): q = np.random.default_rng(tohum).standard_normal(int(d * SR)); q = alt(q, fc) * np.exp(-sn(d) * 6.9 / d); return q / np.sqrt((q ** 2).sum())
IR = [ir(1.5, 5200, 1), ir(1.5, 5200, 2)]  # stüdyo, sol ve sağ
def yanki(x, g):  # tek kanal → stereo yankı
    n = len(x) + len(IR[0]); X = np.fft.rfft(x, n); y = np.stack([np.fft.irfft(X * np.fft.rfft(k, n), n) * g for k in IR]); y[:, :len(x)] += x; return y
def ekle(hedef, x, at, g=1.0, pan=0.0):
    x = np.stack([x, x]) if x.ndim == 1 else x; i = int(at * SR); a, b = max(0, i), min(N, i + x.shape[1])
    if b > a: hedef[:, a:b] += x[:, a - i:b - i] * g * np.array([[min(1, 1 - pan)], [min(1, 1 + pan)]])
def darbe(g, f0=95, f1=38, d=1.0): t = sn(d); return yumusat(np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * 16)) / SR) * np.exp(-t * 4.6) * g, 0.002, 0.1)
def tas(g=1.0, p=1.0):  # ağır taşın lake tahtaya inişi
    t = sn(0.6); x = sum(a * np.sin(2 * np.pi * f * p * t) * np.exp(-t * k) for f, a, k in [(118, 0.8, 15), (243, 0.55, 26), (611, 0.34, 44), (1370, 0.16, 75), (2210, 0.07, 110)])
    return yumusat((x + bant(gurultu(0.6), 400, 4200) * np.exp(-t * 190) * 1.1) * g, 0.0006)
def kirilma(g=1.0):  # porselen ve lake kırılması: çatırtı + tahtada seken parçalar
    d = 1.5; t = sn(d); x = bant(gurultu(d), 500, 6500) * (np.exp(-t * 34) * 1.6 + 0.22 * np.exp(-t * 7))
    for _ in range(46):
        at, f = 0.004 + 1.0 * r.random() ** 2.2, 700 + 3600 * r.random(); q = sn(0.13); i = int(at * SR); k = (np.sin(2 * np.pi * f * q) + 0.5 * np.sin(2 * np.pi * f * 2.71 * q)) * np.exp(-q * (38 + 60 * r.random())); x[i:i + len(k)] += yumusat(k, 0.0006) * 0.42 * r.random() * np.exp(-at * 1.6)
    return yumusat(alt(x, 9000) * g, 0.0006, 0.2)
def kesik(g=1.0):  # bıçak gibi kesiş: ince metal şırıltısı, ardından düşen ağır parçalar
    d = 1.4; t = sn(d); x = bant(gurultu(d), 2600, 11000) * np.exp(-t * 26) * 1.5 + sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in [(2210, 0.30, 9), (3370, 0.24, 11), (5130, 0.16, 14), (7450, 0.08, 18)])
    for at, v in [(0.46, 0.75), (0.63, 0.5), (0.80, 0.3), (0.93, 0.2)]: i = int(at * SR); k = tas(v, 1.5 + 0.5 * r.random())[: len(x) - i]; x[i:i + len(k)] += k
    return yumusat(x * g, 0.0006, 0.2)
def akis(d, a, b, g, tepe=0.6):  # hava akışı
    x = gurultu(d); k = np.linspace(0, 1, len(x)); zarf = np.where(k < tepe, (k / tepe) ** 1.8, ((1 - k) / (1 - tepe)) ** 1.3); return yumusat((bant(x, a * 0.4, a) * (1 - k) + bant(x, a, b) * k) * zarf * g, 0.01, 0.04)
def tel(f, d, g):  # gerilen misina: çekilmiş tel
    n = int(d * SR); p = int(SR / f); y = np.zeros(n + p); y[:p] = alt(r.standard_normal(p), 5000)
    for i in range(p, n, p): b = min(p, n - i); q = y[i - p:i]; y[i:i + b] = (0.5 * (q + np.roll(q, 1)) * 0.994)[:b]
    return yumusat(y[:n] * g, 0.0005, 0.1)
def tini(notalar, d, sonum, g, atak=0.004): t = sn(d); return yumusat(sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * sonum * (1 + f / 2500)) for f, a in notalar) * g, atak, 0.2)
def koro(notalar, d, g):  # ağır ağır büyüyen akor
    t, x = sn(d), 0
    for f in notalar:
        for det in (-0.004, 0, 0.0047): ph = 2 * np.pi * f * (1 + det) * t + 3 * np.sin(2 * np.pi * 0.21 * t + f); x = x + sum(np.sin(ph * h) / h ** 1.7 for h in range(1, 6))
    return alt(x * np.sin(np.pi * np.clip(t / d, 0, 1) ** 0.75) * g / len(notalar), 2400)

def salter(g): t = sn(0.4); return yumusat((np.sin(2 * np.pi * 74 * t) * np.exp(-t * 18) + 0.5 * bant(gurultu(0.4), 900, 5200) * np.exp(-t * 120)) * g, 0.0006)  # stüdyo ışığının şalteri
def makara(d, g):  # misina makarasının tıkırtısı
    x, i = np.zeros(int(d * SR)), 0
    while i < len(x) - 600: k = r.standard_normal(260) * np.exp(-np.arange(260) / 38); x[i:i + 260] += k * (0.6 + 0.4 * r.random()); i += int(SR * (0.012 + 0.030 * (i / len(x)) ** 2))
    return yumusat(bant(x, 1800, 9000) * g, 0.004, 0.02)

ses, fx, dip = np.zeros((2, N)), np.zeros((2, N)), np.zeros((2, N))
for l in Y['LINES']:
    f, a, d = l['src']; x = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', str(d), '-i', os.path.join(KOK, 'ses', f), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']), np.float32).astype(float); ekle(ses, yumusat(x, 0.012, 0.04), l['at'])
def hamle(m, at, havada):
    g, pan = 0.7 + 0.5 * m['amp'], -0.2 if m['to'][0] in 'gh' else 0.1; ekle(fx, akis(havada, 350, 2600, 0.42, 0.8), at - havada, 1, pan); ekle(fx, yanki(tas(g), 0.2), at, 1, pan); ekle(fx, darbe(0.8 * g), at)
    if not m.get('takes'): return
    te = at - m.get('temas', 0); ekle(fx, yanki(kesik(1.1 * g), 0.28) if m.get('dilim') else yanki(kirilma(1.15 * g), 0.25), te, 1, pan); ekle(fx, darbe(0.8, 66, 30, 1.3), te)  # alınan taş, iki gövde değdiği anda gider
    for k, v in ((0.52, 0.16), (0.60, 0.10)): ekle(fx, yanki(tas(v, 1.35), 0.15), te + k, 1, -pan)  # yanındaki taşlar yerine oturur
MV, YAZI = Y['MOVES'], {q['soz']: q['at'] for q in Y['SOZLER']}
for m in MV:  # önce kare ışığı yanar, sonra taş iner
    hamle(m, m['land'], m['land'] - m['launch'] + 0.05); ekle(fx, yanki(salter(0.34), 0.15), m['launch'] - 0.26)
    if m.get('rok'): ekle(fx, yanki(tas(0.8), 0.2), m['land'] + m['rok'][3], 1, 0.1)
hamle(next(m for m in MV if m.get('takes')), 0.33, 0.3); hamle(MV[-1], 1.9 + (MV[-1]['land'] - MV[-1]['launch'] - 0.1) / 0.94, 0.3)  # kanca
KANCA_AL, KANCA_MAT = 0.33 - next(m for m in MV if m.get('takes'))['temas'], 1.9 + (MV[-1]['land'] - MV[-1]['launch'] - 0.1) / 0.94
SUS0, MAT = Y['LINES'][-2]['at'] + Y['LINES'][-2]['words'][-1][2], MV[-1]['land']  # "Artık çok geç." biter; vezir inene kadar zemin susar
for o, c in zip(Y['CEKIM'], Y['CEKIM'][1:]):  # kesmeler sakin, vuruşlar öne çıksın; kamera kesmeden sürüyorsa yalnız ışık değişir
    at = c['at']
    if c.get('iz') and c['iz'] == o.get('iz'): ekle(fx, yanki(salter(0.4), 0.2), at)
    elif not SUS0 < at < MAT: ekle(fx, akis(0.22, 700, 6000, 0.15, 0.92), at - 0.2); ekle(fx, darbe(0.32, 110, 46, 0.36), at)
ekle(fx, darbe(2.1, 62, 27, 1.9), MAT); ekle(fx, yanki(tas(1.5, 0.8), 0.4), MAT)
for q in Y['ETIKET'] + Y['AMAC']:  # etiket açılırken küçük, tahta bir tık
    if q['at'] not in [c['at'] for c in Y['CEKIM']]: ekle(fx, yanki(yumusat((np.sin(2 * np.pi * 880 * sn(0.09)) * 0.5 + np.sin(2 * np.pi * 1320 * sn(0.09)) * 0.3) * np.exp(-sn(0.09) * 60), 0.001) * 0.3, 0.12), q['at'] + 0.05)
for q in Y['TEPKI']:  # taş yatar, sonra yerine oturur: kısık bir tahta sesi; şah başını eğerken ağır bir iç çekiş
    if q['tur'] == 'egil': ekle(fx, akis(1.1, 120, 420, 0.5, 0.45), q['at']); ekle(fx, darbe(0.6, 58, 34, 1.0), q['at'] + 0.55)
    else: ekle(fx, yanki(tas(0.17, 1.3), 0.15), q['at'] + 0.88)
for q in Y['KAPALI']: ekle(fx, yanki(salter(0.9), 0.35), q['at']); ekle(fx, darbe(0.7, 70, 36, 0.5), q['at'])  # kaçış karesinin ışığı söner
for q in Y['IGNELER']: ekle(fx, makara(q['var_'] - q['at'], 0.5), q['at']); ekle(fx, yanki(tini([(1318.5, 0.5), (2637, 0.35), (4186, 0.2), (5919, 0.08)], 1.4, 3.4, 0.2), 0.3), q['var_'] - 0.05)
for ad in ('HATA ??', '2. HATA ??'): ekle(fx, tel(110, 1.0, 0.5), YAZI[ad])
for h in Y['HATLAR']:  # h hattı kare kare aydınlanır
    ekle(fx, yanki(salter(1.0), 0.3), h['at']); ekle(fx, yanki(koro([146.8, 220, 293.7, 440], min(1.9, h['bit'] - h['git'] + 0.4), 0.30), 0.3), h['git'] - 0.2); n = round((h['z'] + 4.4))
    for i in range(n): ekle(fx, yanki(salter(0.28 + 0.03 * i), 0.15), h['git'] + (h['son'] - h['git']) * (i + 0.5) / n)
for ad in ('MAT TEHDİDİ', 'SON ÇARE', 'ŞAH MAT'): ekle(fx, darbe(1.2, 74, 30, 1.2), YAZI[ad]); ekle(fx, yanki(tini([(73.4, 0.6), (110, 0.5), (155.6, 0.3), (415.3, 0.1)], 1.6 if ad == 'ŞAH MAT' else 0.8, 1.4, 0.4), 0.3), YAZI[ad])
# zemin: temiz, alçak bir uğultu ve kalp gibi vuran bas; tuzak ilerledikçe sıklaşır, matta susar
t = np.arange(N) / SR
for c in range(2): dip[c] = sum(a * np.sin(2 * np.pi * f * t + c * 0.8 + f) * (0.75 + 0.25 * np.sin(2 * np.pi * h * t + f)) for f, a, h in [(36.7, 0.5, 0.13), (73.4, 0.4, 0.19), (110, 0.16, 0.27)])
at = Y['KANCA']
while at < MAT - 0.5: ekle(dip, darbe(1.3, 60, 42, 0.32), at); at += 0.72 - 0.26 * (at - Y['KANCA']) / (MAT - Y['KANCA'])
kisik = np.ones(N)
for v in [KANCA_AL, KANCA_MAT] + [m['land'] - m.get('temas', 0) for m in MV if m.get('takes') or m.get('mate')]: kisik = np.minimum(kisik, np.interp(t, [v - 0.09, v - 0.01, v + 0.16], [1, 0.3, 1]))  # vuruştan hemen önce kısa sessizlik
k = np.clip((t - Y['KANCA']) / (MAT - Y['KANCA']), 0, 1); lfo = 0.6 + 0.4 * np.sin(2 * np.pi * np.cumsum(0.25 + 1.1 * k) / SR)
for c in range(2): dip[c] += k ** 1.4 * lfo * (0.55 * np.sin(2 * np.pi * 55.0 * t + c) + 0.45 * np.sin(2 * np.pi * 58.3 * t) + 0.16 * bant(gurultu(T + 0.01)[:N], 90, 420) / 0.12 * 0.3)  # gerilim: yarım ses arayla sürtüşen iki kalın ses, giderek hızlanan nabız; ezgi yok
dip *= np.interp(t, [0, Y['KANCA'], MAT - 0.01, MAT, T], [0.8, 0.7, 1.5, 1.0, 0.7]) * np.interp(t, [SUS0 - 0.1, SUS0 + 0.2, MAT - 0.01, MAT + 0.02], [1, 0.1, 0.1, 1])
dip *= kisik
e = np.sqrt((ses[0][: N // 800 * 800].reshape(-1, 800) ** 2).mean(1)); e /= np.percentile(e, 97); json.dump([round(float(min(1, v)), 3) for v in e], open(os.path.join(CIKTI, 'zarf.json'), 'w'))
w = SR // 5; kis = 1 - 0.5 * np.clip(np.convolve(np.abs(ses[0]), np.ones(w) / w, 'same') / 0.05, 0, 1); rms = lambda x: np.sqrt((x[np.abs(x) > 0.01] ** 2).mean())
mix = ses / rms(ses) * 0.17 + fx * 0.29 * (0.5 + 0.5 * kis) + dip * 0.07 * (0.4 + 0.6 * kis); mix[:, -int(0.12 * SR):] *= np.linspace(1, 0, int(0.12 * SR))
def yaz(p, x):
    with wave.open(p, 'wb') as d_: d_.setnchannels(2); d_.setsampwidth(2); d_.setframerate(SR); d_.writeframes((np.clip(x.T, -1, 1) * 32767).astype('<i2').tobytes())
ham, son = os.path.join(CIKTI, 'ham.wav'), os.path.join(CIKTI, 'ses.wav'); yaz(ham, mix * min(1, 0.95 / np.abs(mix).max()))
olc = lambda p: float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
db = -14 - olc(ham)
for _ in range(3): subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', ham, '-af', f'volume={db}dB,alimiter=limit=0.8:level=false:latency=true', '-ar', str(SR), son]); db += -14 - olc(son)
os.remove(ham); print('LUFS', olc(son), 'süre', N / SR, 'anlatım/efekt payı (dB)', round(20 * np.log10(rms(ses / rms(ses) * 0.17) / rms(fx * 0.29)), 1))
