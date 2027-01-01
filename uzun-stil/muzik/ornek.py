"""Müzik örneklerini tek videoda sunar: her parça önce tek başına, sonra hazır bir anlatımın altında gerçek düzeyinde.
python muzik/ornek.py <seslendirme klasörü: 01.mp3…> <söz.json: ["…"]> [saniye: tek kare dener]"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from cal import SR, _wav, yaz

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); C = f'{K}/cikti'; FPS, W, H = 30, 1920, 1080
TEK, ARA, SON, KONUSMA = 12.0, 0.28, 1.6, 10 ** (-20 / 20); KONUSMA_ALTI, ARADA = 24, 18          # dB: muzik/README.md (main) düzeyi
LAC, KREM, PIR = '#14264a', '#fffaf0', '#b98a3e'
OR = [('kurnaz', 'Kurnaz', 'Caz · kontrbas, fırça davul, vibrafon, trompet', 6.8), ('cay_molasi', 'Çay Molası', 'Lo-fi · elektrikli piyano, yumuşak davul, gitar', 9.0), ('kivrak', 'Kıvrak', 'Anadolu funk · çift telli gitar, bas, el davulu', 7.2), ('hesap', 'Hesap', 'Zekâ oyunu · marimba, tıkırdayan gitar, piyano', 14.7)]
yazi = lambda k, b: ImageFont.truetype(f'{K}/yazi/Poppins-{k}.ttf', b)
rms = lambda x: float(np.sqrt((x[np.abs(x) > 0.004] ** 2).mean()))


def ses_oku(f): r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout; return np.frombuffer(r, np.float32)


def anlatim(d, n):
    p = []; an = []; t = TEK + 0.4
    for i in range(n): x = ses_oku(f'{d}/{i + 1:02d}.mp3'); an.append((t, t + len(x) / SR)); p.append(x); t += len(x) / SR + ARA
    L = t - ARA + SON; y = np.zeros(int(L * SR), np.float32)
    for (a, _), x in zip(an, p): i = int(a * SR); y[i:i + len(x)] += x
    return y * KONUSMA / rms(y), an, L


def karis(ad, bas, ses, an, L):
    """Tek başına -20 dBFS; konuşma başlayınca konuşmanın KONUSMA_ALTI dB altına, aralarda ARADA dB altına iner."""
    i = int(bas * SR); m = _wav(f'{C}/muzik/{ad}.wav')[i:i + int(L * SR)]; m = m * 0.1 / rms(m); t = np.arange(len(m)) / SR
    alt, ara = (KONUSMA * 10 ** (-d / 20) / 0.1 for d in (KONUSMA_ALTI, ARADA)); g = np.where(t < TEK, 1.0, ara)
    for a, b in an: g[(t > a - 0.12) & (t < b + 0.08)] = alt
    k = int(0.18 * SR); g = np.convolve(np.pad(g, (k // 2, k - k // 2 - 1), 'edge'), np.hanning(k) / np.hanning(k).sum(), 'valid'); f = np.minimum(1, t / 0.15) * np.minimum(1, (L - t) / 0.9); return (m * (g * f)[:, None] + ses[:len(m), None]).astype(np.float32), m


def levha(no, soz, dalga):
    g = Image.new('RGB', (W, H), '#dfd5c6'); d = ImageDraw.Draw(g); ad = OR[no]
    for j, o in enumerate(OR): x = 120 + j * 425; ac = j == no; d.rounded_rectangle((x, 96, x + 405, 172), 38, fill=LAC if ac else '#efe7da', outline=PIR, width=3); d.text((x + 202, 135), f'{j + 1} · {o[1]}', font=yazi('ExtraBold', 32), fill=KREM if ac else LAC, anchor='mm')
    d.text((W / 2, 330), ad[1].replace('i', 'İ').upper(), font=yazi('ExtraBold', 120), fill=LAC, anchor='mm'); d.text((W / 2, 436), ad[2], font=yazi('Bold', 38), fill=PIR, anchor='mm')
    d.text((W / 2, 800), 'TEK BAŞINA' if soz is None else 'ANLATIMIN ALTINDA, VİDEODAKİ GERÇEK DÜZEYİ', font=yazi('Bold', 30), fill='#6c6a68', anchor='mm')
    if soz:
        b = 46; f = yazi('ExtraBold', b)
        while d.textlength(soz, font=f) > W - 260: b -= 1; f = yazi('ExtraBold', b)
        w = d.textlength(soz, font=f) / 2 + 44; d.rounded_rectangle((W / 2 - w, 860, W / 2 + w, 956), 48, fill=LAC); d.text((W / 2, 909), soz, font=f, fill=KREM, anchor='mm')
    a, b = g.copy(), g; N = len(dalga)
    for q, renk in ((a, LAC), (b, '#bdb2a2')):
        e = ImageDraw.Draw(q)
        for i, v in enumerate(dalga): x = 120 + i * 1680 / N; h = 8 + 92 * v; e.rounded_rectangle((x, 620 - h, x + 1680 / N - 5, 620 + h), 4, fill=renk)
    return np.asarray(a), np.asarray(b)


def main():
    soz = json.load(open(sys.argv[2])); ses, an, L = anlatim(sys.argv[1], len(soz)); parca = []; kar = []; n = int(L * FPS)
    for o in OR: x, m = karis(o[0], o[3], ses, an, L); parca.append(x[:int(n / FPS * SR)]); u = len(m) // 120; r = np.sqrt((m[:u * 120].reshape(120, -1) ** 2).mean(1)); kar.append(r / r.max())
    def kare(f):
        no, t = f // n, f % n / FPS; i = next((j for j, (a, b) in enumerate(an) if a - 0.1 <= t < b + ARA - 0.1), None) if t >= TEK else None; key = (no, t >= TEK, i)
        if kare.son[0] != key: kare.son = (key, levha(no, None if t < TEK else '' if i is None else soz[i], kar[no]))
        a, b = kare.son[1]; x = int(120 + 1680 * t / L); g = b.copy(); g[500:740, :x] = a[500:740, :x]; return g
    kare.son = (None,)
    if len(sys.argv) > 3: [Image.fromarray(kare(int(float(t) * FPS))).save(f'{C}/muzik/kare-{t}.png') for t in sys.argv[3].split(',')]; print('uzunluk', L * len(OR)); return
    yaz(f'{C}/muzik/ornek-ses.wav', np.concatenate(parca)); p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', f'{C}/muzik/ornek-ses.wav', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', f'{C}/muzik-ornekleri.mp4'], stdin=subprocess.PIPE)
    for f in range(n * len(OR)): p.stdin.write(kare(f).tobytes())
    p.stdin.close(); p.wait()
    for o, x in zip(OR, parca): a = int(0.3 * SR); print(o[1], 'tek başına', round(20 * np.log10(rms(x[a:int(TEK * SR) - a])), 1), 'dB, anlatımla', round(20 * np.log10(rms(x[int((TEK + 1) * SR):])), 1), 'dB, tepe', round(float(np.abs(x).max()), 2))


if __name__ == '__main__': main()
