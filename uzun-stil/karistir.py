"""Filmin sesi: seslendirme (kurgu.py'nin istediği susmalar eklenmiş) + taş sesi + abone kartının tıkı + müzik -> cikti/karisim.wav (-14 LUFS)
python karistir.py   (önce kurgu.py; müzik yoksa muzik/parcalar.py çalar)"""
import os, re, subprocess, wave
import numpy as np
import abone_ses, hikaye as H, sfx
from sahne_renk import yer

SR = 48000; K, C = H.K, H.CIKTI
TAS, MAT_TAS = 0.20, 0.34           # taş sesinin tepesi (konuşmanın tepesi yaklaşık 0,8)
KISIK, ARA = -24.0, -18.0           # müziğin konuşmaya göre düzeyi: konuşurken ve aralarda (muzik/README.md)
OLCU = dict(baskin=4 * 60 / 134, meydan=4 * 60 / 144, intikam=4 * 60 / 142)          # bir ölçünün süresi (sn)
DONGU = 24, 8                       # 24. ölçüden sonra yeniden 8. ölçüye döner (uzun bölüm)
SON_VURUS = 32                      # parçanın kapanış vuruşunun ölçüsü


def oku(yol, kanal=1):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', yol, '-f', 'f32le', '-ac', str(kanal), '-ar', str(SR), '-'], capture_output=True, check=True).stdout; x = np.frombuffer(r, np.float32).astype(np.float64); return x if kanal == 1 else x.reshape(-1, kanal)


def yaz(yol, x):
    with wave.open(yol, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


def lufs(yol): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', yol, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])


def kes_yeri(x, a, b):
    """İki kelime arasındaki en sessiz 20 ms'nin ortası."""
    i, j = int((a - 0.03) * SR), int((b + 0.03) * SR); w = int(0.02 * SR); e = np.convolve(x[i:j] ** 2, np.ones(w), 'valid'); return i + int(e.argmin()) + w // 2


def konusma(f, n, bas=0.25):
    """Seslendirme, film zamanında: istenen yerlere sessizlik eklenir, kesimin iki yanı 6 ms'de yumuşar."""
    x = oku(f"{K}/ses/{f['ad']}.mp3"); c = [np.zeros(int(bas * SR))]; once = 0; y = int(0.006 * SR); r = np.linspace(0, 1, y)
    for a, b, ek in f['ses_ara']: k = kes_yeri(x, a, b); p = x[once:k].copy(); p[-y:] *= r[::-1]; p[:y] *= r; c += [p, np.zeros(round(ek * SR))]; once = k
    p = x[once:].copy(); p[:y] *= r; s = np.concatenate([*c, p]); return np.pad(s, (0, max(0, n - len(s))))[:n]


def taslar(f, n):
    s = np.zeros((n, 2))
    for h in f['hamle']:
        x = sfx.thud_c(1.0, 0.8 if h['mat'] else 0.6 if h['alma'] else 0.0) * (MAT_TAS if h['mat'] else TAS); i = int((h['t1'] - 0.02) * SR); x = x[:max(0, n - i)]; pan = -yer(h['nereye'])[0] / 3.5 * 0.35 * (1 if f['taraf'] == 'b' else -1)
        s[i:i + len(x)] += x[:, None] * np.sqrt([0.5 * (1 - pan), 0.5 * (1 + pan)]) * 1.414
    return s


def tiklar(f, n):
    s = np.zeros((n, 2)); A = abone_ses
    for _, b, *_ in f['abone']:
        for x, g, t in ((A.tik(), A.TIK, b), (A.tik(6), A.TIK * 0.45, b + 0.09), (A.nota(880), A.ZIL, b + 0.06), (A.nota(1318.5), A.ZIL, b + 0.18)): i = int(t * SR); x = x[:max(0, n - i)]; s[i:i + len(x)] += (g * x)[:, None]
    return s


def parca(ad, sure, ilk=0.0):
    """Parçanın ilk. saniyesinden sure kadarı; yetmezse ölçü başından geri dönülerek uzar."""
    yol = f'{C}/muzik/{ad}.wav'
    if not os.path.exists(yol): subprocess.run([os.sys.executable, f'{K}/muzik/parcalar.py', ad], check=True)
    x = oku(yol, 2); o = OLCU[ad]; a, b = (int(q * o * SR) for q in DONGU); i = int(ilk * SR); n = int(sure * SR); y = int(0.03 * SR); r = np.linspace(0, 1, y)[:, None]
    if i + n <= len(x): return x[i:i + n].copy()
    c = x[i:a].copy()
    while len(c) < n: p = x[b:a].copy(); c[-y:] = c[-y:] * (1 - r) + x[b - y:b] * r; c = np.concatenate([c, p])
    return c[:n]


def muzik(f, n, baslar=(0, 0, 12, 8, 0, 12, 16, 16)):
    """Her bölüme bir parça (f['muzik']); bölüm değişince çapraz geçer. baslar: parçanın girdiği ölçü. Son bölümde kapanış vuruşu mata denk gelir."""
    s = np.zeros((n, 2)); B = [b['t0'] for b in f['bolum']] + [n / SR]; g = 1.0
    for i, ad in enumerate(f['muzik']):
        a, b = max(0, B[i] - g / 2), min(n / SR, B[i + 1] + g / 2)
        if i == len(f['muzik']) - 1: mat = max(h['t1'] for h in f['hamle'] if h['mat']); ilk = SON_VURUS * OLCU[ad] - (mat - a); k = max(0, -ilk); a += k; p = parca(ad, min(b - a, SON_VURUS * OLCU[ad] - max(0, ilk) + 4.5), max(0, ilk))
        else: p = parca(ad, b - a, baslar[i] * OLCU[ad])
        p /= np.sqrt((p ** 2).mean()); y = int(g * SR); r = np.sin(np.linspace(0, np.pi / 2, y))[:, None]; p[:y] *= r; p[-y:] *= r[::-1]; j = int(a * SR); p = p[:n - j]; s[j:j + len(p)] += p
    return s


def zarf(x, tut=0.28):
    """Konuşma var mı (0-1, yumuşak)."""
    h = SR // 100; e = np.sqrt(np.add.reduceat(x ** 2, np.arange(0, len(x), h)) / h); v = (e > 0.012).astype(float); t = int(tut * 100); v = np.array([v[max(0, i - t):i + 12].max() for i in range(len(v))]); k = np.hanning(31); v = np.convolve(np.pad(v, 15, 'edge'), k / k.sum(), 'valid'); return np.interp(np.arange(len(x)) / h, np.arange(len(v)), v)


def susma(f, n):
    """Mat eden taş inmeden hemen önce müzik susar, vuruşla geri gelir."""
    t = np.arange(n) / SR; g = np.ones(n)
    for h in f['hamle']:
        if h['mat']: g *= 1 - np.clip((t - h['t1'] + 0.95) / 0.35, 0, 1) * np.clip((h['t1'] + 0.05 - t) / 0.05, 0, 1)
    return g


def main():
    f = H.film(); n = int(f['kare'] / H.FPS * SR); ham = f'{C}/ham.wav'; x = konusma(f, n); var = zarf(x); duz = np.sqrt((x[var > 0.9] ** 2).mean()); g = 10 ** ((ARA + (KISIK - ARA) * var) / 20) * susma(f, n)
    m = muzik(f, n) * duz * g[:, None]; son = np.minimum(1, (n - np.arange(n)) / (0.5 * SR))[:, None]; k = 0.16 / duz; s = (x[:, None] * k + taslar(f, n) + tiklar(f, n) + m * k) * son; yaz(ham, s * 0.7); db = -14 - lufs(ham)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', ham, '-af', f'volume={db}dB,alimiter=limit=0.84:level=false:latency=true', '-ar', str(SR), '-c:a', 'pcm_s16le', f'{C}/karisim.wav'], check=True); os.remove(ham)
    print('LUFS', lufs(f'{C}/karisim.wav'), 'süre', round(n / SR, 2), 'kazanç', round(db, 1))


if __name__ == '__main__': main()
