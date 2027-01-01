"""Filmin sesi: anlatım kesitleri + sentezlenmiş stüdyo sesleri (hazır ses dosyası kullanılmaz).
VIDEO=<ad> python3 ses.py → cikti/<ad>/ses.wav (-14 LUFS, stereo) ve cikti/<ad>/zarf.json (maskotun dudak senkronu). Gerek: numpy, ffmpeg, node"""
import json, os, re, subprocess, sys, wave
import numpy as np
SR, KOK, AD = 48000, os.path.dirname(os.path.abspath(__file__)), os.environ['VIDEO']; CIKTI = os.path.join(KOK, 'cikti', AD); os.makedirs(CIKTI, exist_ok=True)
Y = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "const s=await import('./hikaye.mjs'),n=await import('./not.mjs'),b=await import('./boya.mjs');console.log(JSON.stringify({OK_CIZ:b.OK_CIZ,NOTLAR:n.NOTLAR,T:s.T,MOVES:s.MOVES,LINES:s.LINES,HATLAR:s.HATLAR,SIMGELER:s.SIMGELER,SIMGE:s.SIMGE,ABONE:s.ABONE,MUZIK:s.MUZIK,SEN:s.SEN,x:Object.fromEntries(s.SQUARES.map((q)=>[q,s.XZ(q).x])),SOZLER:s.SOZLER,ISTEK:s.ISTEK,RENKLER:s.RENKLER}))"], cwd=KOK))
DEPO = os.path.join(KOK, '..', '..'); sys.path[:0] = [os.path.join(DEPO, 'muzik'), os.path.join(DEPO, 'chesslab-video', 'audio')]
from bestele import bestele  # eski havalar
from shorts.kur import kur  # Shorts'un dört parçası (muzik/README.md)
from sfx import thud_c  # kanalın onaylı hamle sesi (Ses C)
DENEME = os.environ.get('PARCA', '')  # PARCA=saat: videonun sesini başka parçayla ses-saat.wav olarak dener, asıl sese dokunmaz; PARCA=yok müziksiz
T, N, r = Y['T'], int(round(Y['T'] * SR)), np.random.default_rng(12)
sn = lambda d: np.arange(int(d * SR)) / SR
gurultu = lambda d: r.standard_normal(int(d * SR))
def alt(x, fc): f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(np.fft.rfft(x) / np.sqrt(1 + (f / fc) ** 6), len(x))
def ortalama(x, w): c = np.concatenate([np.zeros(w), np.cumsum(x), np.full(w, x.sum())]); i = np.arange(len(x)) + w + (w - 1) // 2; return (c[i] - c[i - w]) / w  # np.convolve(..., 'same') ile aynı, çok daha hızlı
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
def toz(g=1.0):  # taşın toza dönüşüp akması: kısa kuru hışırtı, seyrelen ince taneler
    d = 1.1; t = sn(d); x = bant(gurultu(d), 1800, 7500) * np.minimum(1, t / 0.05) * np.exp(-t * 5.5) * 0.55 + bant(gurultu(d), 250, 1100) * np.minimum(1, t / 0.03) * np.exp(-t * 9) * 0.8
    for _ in range(260): at = 0.02 + 0.95 * r.random() ** 1.8; i = int(at * SR); n = 220; k = r.standard_normal(n) * np.exp(-np.arange(n) / 26) * (0.25 + 0.5 * r.random()) * (1 - at); x[i:i + n] += k[:len(x) - i]
    return yumusat(alt(x, 8000) * g, 0.004, 0.3)
def akis(d, a, b, g, tepe=0.6):  # hava akışı
    x = gurultu(d); k = np.linspace(0, 1, len(x)); zarf = np.where(k < tepe, (k / tepe) ** 1.8, ((1 - k) / (1 - tepe)) ** 1.3); return yumusat((bant(x, a * 0.4, a) * (1 - k) + bant(x, a, b) * k) * zarf * g, 0.01, 0.04)
def tel(f, d, g):  # gerilen misina: çekilmiş tel
    n = int(d * SR); p = int(SR / f); y = np.zeros(n + p); y[:p] = alt(r.standard_normal(p), 5000)
    for i in range(p, n, p): b = min(p, n - i); q = y[i - p:i]; y[i:i + b] = (0.5 * (q + np.roll(q, 1)) * 0.994)[:b]
    return yumusat(y[:n] * g, 0.0005, 0.1)
def tini(notalar, d, sonum, g, atak=0.004): t = sn(d); return yumusat(sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * sonum * (1 + f / 2500)) for f, a in notalar) * g, atak, 0.2)

def makara(d, g):  # misina makarasının tıkırtısı
    x, i = np.zeros(int(d * SR)), 0
    while i < len(x) - 600: k = r.standard_normal(260) * np.exp(-np.arange(260) / 38); x[i:i + 260] += k * (0.6 + 0.4 * r.random()); i += int(SR * (0.012 + 0.030 * (i / len(x)) ** 2))
    return yumusat(bant(x, 1800, 9000) * g, 0.004, 0.02)

ses, fx, tok = np.zeros((2, N)), np.zeros((2, N)), np.zeros((2, N))  # tok: taşın tahtaya inişi; öbür efektlerden ayrı ayarlanır
for l in Y['LINES']:
    f, a, d = l['src']; x = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', str(d), '-i', os.path.join(KOK, f), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']), np.float32).astype(float); ekle(ses, yumusat(x, 0.012, 0.06), l['at'])
MV = Y['MOVES']; SON = MV[-1]['land']; ILK = next((m for m in MV if m.get('takes')), None)
yan = lambda kare: -0.2 if Y['x'][kare] < -2 else 0.15  # taşın sesi ekrandaki yerinden gelir
for m in MV:
    pan = yan(m['to']); ekle(tok, thud_c(1.0, 0.8 if m.get('mate') else 0.6 if m.get('takes') else 0.0), m['land'], 1.9, pan)  # Ses C: taş inince tek vuruş
    if m.get('takes'): te = m['land'] - m['temas']; ekle(fx, yanki(toz(0.7), 0.15), te, 1, pan); ekle(fx, darbe(0.7, 66, 32, 0.9), te)
if MV[-1].get('mate'): ekle(fx, darbe(1.9, 62, 27, 1.9), SON)
for q in Y['RENKLER'][1:]: ekle(fx, akis(0.55, 180, 1500, 0.30, 0.35), q['at'])  # renk yayılırken kısık hava
for q in [i for i in Y['ISTEK'] if i['tur'] in ('tehdit', 'koruma')]:  # ok: kısık bir hışırtıyla uzanır, hedefe değince karesi dolar (tehdit pes, koruma tok ve yumuşak)
    ekle(fx, akis(Y['OK_CIZ'], 500, 2600, 0.20, 0.7), q['at']); notalar = [(196, 0.5), (207.7, 0.4), (392, 0.12)] if q['tur'] == 'tehdit' else [(293.7, 0.5), (440, 0.35), (587.3, 0.15)]
    ekle(fx, yanki(tini(notalar, 0.7, 6, 0.26, 0.006), 0.25), q['at'] + Y['OK_CIZ'] * 0.72)
# değer ikonu: madalyon dönerek gelir (ince metal), sonra değerini söyler: iyi hamle yükselir, hata yarım ses iner, mat pes çan
SES_NOT = {'!!': [587.3, 880, 1174.7], '!': [587.3, 880], '!?': [622.3, 830.6], '?!': [440, 415.3], '?': [349.2, 329.6], '??': [311.1, 220], '#': [146.8, 220]}
for q in Y['NOTLAR']:
    ekle(fx, yanki(bant(gurultu(0.3), 3500, 9000) * np.hanning(int(0.3 * SR)) * 0.10, 0.1), q['at'], 1, 0.4 * q['yan'])
    for i, f in enumerate(SES_NOT[q['not']]): ekle(fx, yanki(tini([(f, 0.6), (2 * f, 0.2), (3.01 * f, 0.07)], 1.0, 4.2, 0.24, 0.004), 0.3), q['at'] + 0.16 + 0.11 * i)
# görsel işaretin sesi (senaryoda SIMGE.ses): 'misina' makara tıkırtısıyla iner, 'metal' kısık bir hava sesiyle; ikisi de yerine oturunca ince metal çınlar
INIS = {'misina': lambda d: makara(d, 0.4), 'metal': lambda d: akis(d, 300, 1800, 0.22, 0.8)}
for q in Y['SIMGELER']: ekle(fx, INIS[Y['SIMGE']['ses']](q['in_'] - q['at']), q['at']); ekle(fx, yanki(tini([(1318.5, 0.5), (2637, 0.35), (4186, 0.2), (5919, 0.08)], 1.4, 3.4, 0.2), 0.3), q['in_'] - 0.05)
for q in Y['ABONE']:  # ABONE OL: kısık bir hava sesiyle açılır, basılınca tık, ardından iki notalı zil
    ekle(fx, akis(0.4, 300, 1800, 0.22, 0.7), q['at']); ekle(fx, yumusat(bant(gurultu(0.05), 900, 4200) * np.exp(-sn(0.05) * 90) * 0.8, 0.001, 0.01), q['bas']); ekle(fx, yumusat(bant(gurultu(0.04), 1400, 5200) * np.exp(-sn(0.04) * 120) * 0.35, 0.001, 0.01), q['bas'] + 0.09)
    for i, f in enumerate((880, 1318.5)): ekle(fx, yanki(tini([(f, 0.6), (2 * f, 0.25), (3.01 * f, 0.1)], 1.0, 4.5, 0.22), 0.3), q['bas'] + 0.06 + 0.12 * i)
for h in Y['HATLAR']:  # hat kare kare aydınlanır: kısık, giderek yükselen cam sesi
    for i in range(8): ekle(fx, yanki(tini([(440 * 2 ** (i * 2 / 12), 0.4), (880 * 2 ** (i * 2 / 12), 0.15)], 0.5, 7, 0.16), 0.3), h['git'] + (h['son'] - h['git']) * (i + 0.5) / 8, 1, float(np.clip(h['x'] * 0.057, -0.2, 0.2)))
if Y['SIMGE']['ses'] == 'misina':
    for q in [q for q in Y['SOZLER'] if q['soz'] == 'HATA'][:1]: ekle(fx, tel(110, 1.0, 0.5), q['at'])  # yem yutulunca misina gerilir
t = np.arange(N) / SR
e = np.sqrt((ses[0][: N // 800 * 800].reshape(-1, 800) ** 2).mean(1)); e /= max(np.percentile(e, 97), 1e-9); json.dump([round(float(min(1, v)), 3) for v in e], open(os.path.join(CIKTI, 'zarf.json'), 'w'))
rms = lambda x: np.sqrt((x[np.abs(x) > 0.01] ** 2).mean()); w = SR // 4; konus = np.clip(ortalama(np.abs(ses[0]), w) / 0.03, 0, 1)
# Düzeyler, konuşmanın düzeyine göre (LU): müzik her yerde aynı düzeyde ve çok geride, efektler onun önünde, taş sesi en önde. İlk alıştan ve son hamleden hemen önce müzik susar
VUR = sorted({*([ILK['land'] - ILK['temas']] if ILK else []), SON}); mz = np.zeros((2, N)); M = {**Y['MUZIK'], **({'parca': DENEME} if DENEME and DENEME != 'yok' else {})}; x = (kur(M['parca'], T, M.get('ad', AD), VUR, kontrast=0.5) if 'parca' in M else bestele(M['hava'], T, M.get('ad', AD), VUR)).T[:, :N]; mz[:, :x.shape[1]] = x; mz /= np.sqrt((mz ** 2).mean())
for v in VUR: mz *= np.interp(t, [v - 0.55, v - 0.35, v - 0.02, v], [1, 0.04, 0.04, 1])
def yaz(p, x):
    with wave.open(p, 'wb') as d_: d_.setnchannels(2); d_.setsampwidth(2); d_.setframerate(SR); d_.writeframes((np.clip(x.T, -1, 1) * 32767).astype('<i2').tobytes())
DENEME_EKI = f'-{DENEME}' if DENEME else ''; ham, son = os.path.join(CIKTI, f'ham{DENEME_EKI}.wav'), os.path.join(CIKTI, f'ses{DENEME_EKI}.wav')
olc = lambda p: float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
def duzey(x, lufs):  # katmanı istenen ses yüksekliğine getirir
    yaz(ham, x / np.abs(x).max() * 0.5); return x / np.abs(x).max() * 0.5 * 10 ** ((lufs - olc(ham)) / 20)
KONUSMA, MUZIK, EFEKT, TAS = -20, -24 if 'parca' in M else -27, -17, -13
mix = (duzey(ses, KONUSMA) if Y['LINES'] else ses) + duzey(mz, KONUSMA + MUZIK) * (DENEME != 'yok') + duzey(fx, KONUSMA + EFEKT) * (1 - 0.3 * konus) + duzey(tok, KONUSMA + TAS); mix[:, -int(0.12 * SR):] *= np.linspace(1, 0, int(0.12 * SR))
yaz(ham, mix * min(1, 0.95 / np.abs(mix).max()))
db = -14 - olc(ham)
for _ in range(3): subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', ham, '-af', f'volume={db}dB,alimiter=limit=0.8:level=false:latency=true', '-ar', str(SR), son]); db += -14 - olc(son)
os.remove(ham); print('LUFS', olc(son), 'süre', N / SR)
