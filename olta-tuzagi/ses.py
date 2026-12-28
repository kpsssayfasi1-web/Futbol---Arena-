"""Olta Tuzağı'nın sesi: anlatım kesitleri + sentezlenmiş stüdyo sesleri (hazır ses dosyası kullanılmaz).
python3 ses.py → cikti/ses.wav (-14 LUFS, stereo) ve cikti/zarf.json (maskotun dudak senkronu). Gerek: numpy, ffmpeg, node"""
import json, os, re, subprocess, wave
import numpy as np
from ses_c import thud_c  # kanalın onaylı hamle sesi (main: chesslab-video/audio/sfx.py)
SR, KOK = 48000, os.path.dirname(os.path.abspath(__file__)); CIKTI = os.path.join(KOK, 'cikti'); os.makedirs(CIKTI, exist_ok=True)
Y = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "const s=await import('./hikaye.mjs');console.log(JSON.stringify({T:s.T,KANCA:s.KANCA,MOVES:s.MOVES,LINES:s.LINES,CEKIM:s.CEKIM,IGNELER:s.IGNELER,SOZLER:s.SOZLER,TEPKI:s.TEPKI,ISTEK:s.ISTEK,YAKIN:s.YAKIN,RENKLER:s.RENKLER}))"], cwd=KOK))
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
def kirilma(g=1.0):  # porselen ve lake kırılması: çatırtı + tahtada seken parçalar
    d = 1.5; t = sn(d); x = bant(gurultu(d), 500, 6500) * (np.exp(-t * 34) * 1.6 + 0.22 * np.exp(-t * 7))
    for _ in range(46):
        at, f = 0.004 + 1.0 * r.random() ** 2.2, 700 + 3600 * r.random(); q = sn(0.13); i = int(at * SR); k = (np.sin(2 * np.pi * f * q) + 0.5 * np.sin(2 * np.pi * f * 2.71 * q)) * np.exp(-q * (38 + 60 * r.random())); x[i:i + len(k)] += yumusat(k, 0.0006) * 0.42 * r.random() * np.exp(-at * 1.6)
    return yumusat(alt(x, 9000) * g, 0.0006, 0.2)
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

ses, fx, dip = np.zeros((2, N)), np.zeros((2, N)), np.zeros((2, N))
for l in Y['LINES']:
    f, a, d = l['src']; x = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', str(d), '-i', os.path.join(KOK, 'ses', f), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']), np.float32).astype(float); ekle(ses, yumusat(x, 0.012, 0.04), l['at'])
def tok(m, at, pan): ekle(fx, thud_c(1.0, 0.8 if m.get('mate') else 0.6 if m.get('takes') else 0.0), at, 1.9, pan)  # Ses C: konuş karesinin tam başında, tek vuruş
def hamle(m, at):
    pan = -0.2 if m['to'][0] in 'gh' else 0.1; tok(m, at, pan)
    if m.get('kir'): te = at - m['temas']; ekle(fx, yanki(kirilma(0.8), 0.2)[:, :int(0.75 * SR)] * np.linspace(1, 0, int(0.75 * SR)) ** 0.7, te, 1, pan)  # yalnız oltadaki at kırılır
MV, YAZI = Y['MOVES'], {q['soz']: q['at'] for q in Y['SOZLER']}
for m in MV: hamle(m, m['land'])
hamle(next(m for m in MV if m.get('takes')), 0.33); hamle(MV[-1], 1.9 + (MV[-1]['land'] - MV[-1]['launch'] - 0.1) / 0.94)  # kanca
KANCA_AL, KANCA_MAT = 0.33 - next(m for m in MV if m.get('takes'))['temas'], 1.9 + (MV[-1]['land'] - MV[-1]['launch'] - 0.1) / 0.94
SUS0, MAT = Y['LINES'][-2]['at'] + Y['LINES'][-2]['words'][-1][2], MV[-1]['land']  # "Artık çok geç." biter; vezir inene kadar zemin susar
for c in Y['CEKIM'][1:]: ekle(fx, akis(0.22, 700, 6000, 0.15, 0.92), c['at'] - 0.2); ekle(fx, darbe(0.32, 110, 46, 0.36), c['at'])
for y in Y['YAKIN']:  # yakın plana süzülüş ve çıkış: kısık hava
    ekle(fx, akis(0.5, 160, 900, 0.22, 0.5), y['at'])
    if y['son'] < T: ekle(fx, akis(0.5, 160, 700, 0.15, 0.5), y['son'] - y['gir'])
for q in Y['TEPKI']: ekle(fx, akis(1.1, 120, 420, 0.5, 0.45), q['at'])  # şah başını eğer
for q in Y['ISTEK']: ekle(fx, yanki(bant(gurultu(0.16), 900, 3800) * np.hanning(int(0.16 * SR)) * 0.16, 0.1), q['at'])  # işaret çizilirken kısık bir kalem sesi
for q in Y['IGNELER']: ekle(fx, makara(q['in_'] - q['at'], 0.4), q['at']); ekle(fx, yanki(tini([(1318.5, 0.5), (2637, 0.35), (4186, 0.2), (5919, 0.08)], 1.4, 3.4, 0.2), 0.3), q['in_'] - 0.05)
for ad in ('HATA ??', '2. HATA ??'): ekle(fx, tel(110, 1.0, 0.5), YAZI[ad])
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
for _ in range(3): subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', ham, '-af', f'volume={db}dB,alimiter=limit=0.794:level=false:latency=true', '-ar', str(SR), son]); db += -14 - olc(son)
os.remove(ham); print('LUFS', olc(son), 'süre', N / SR, 'anlatım/efekt payı (dB)', round(20 * np.log10(rms(ses / rms(ses) * 0.17) / rms(fx * 0.29)), 1))
