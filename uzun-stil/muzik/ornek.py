"""Her parçayı seslendirmesiz, ayrı bir tanıtım videosuna koyar: cikti/muzik-<sıra>-<ad>.mp4
python muzik/ornek.py <ad> [saniye: tek kare dener]"""
import os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from cal import SR, _wav

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); C = f'{K}/cikti'; FPS, W, H = 30, 1920, 1080
ZEM, KREM, PIR, KIR = '#14264a', '#fffaf0', '#d9ab57', '#d8432b'
OR = dict(meydan=('MEYDAN', 'MÜCADELE', 'Ağır gitar riffi, sert davul'), intikam=('İNTİKAM', 'İNTİKAM', 'Karanlık piyano, derin bas, sonra gitar'), baskin=('BASKIN', 'HEYECAN', 'Koşan davul, hiç durmayan bas, kovalamaca'), akin=('AKIN', 'KAVGA, BİZDEN', 'Saz, davul ve bozuk tonlu gitar'))
yazi = lambda k, b: ImageFont.truetype(f'{K}/yazi/Poppins-{k}.ttf', b)


def main(ad):
    sira = list(OR).index(ad) + 1; b = OR[ad]; f = f'{C}/muzik/{ad}.wav'; x = _wav(f); sn = len(x) / SR; u = len(x) // 140; r = np.sqrt((x[:u * 140].reshape(140, -1) ** 2).mean(1)); r = (r / r.max()) ** 1.3
    v = [np.sqrt((x[int(i * SR / FPS):int(i * SR / FPS) + 2400] ** 2).mean()) for i in range(int(sn * FPS))]; v = np.array(v) / max(v)          # anlık vuruş
    g = Image.new('RGB', (W, H), ZEM); d = ImageDraw.Draw(g); d.text((W / 2, 150), f'{sira} / {len(OR)}', font=yazi('Bold', 40), fill=PIR, anchor='mm'); d.text((W / 2, 320), b[0], font=yazi('ExtraBold', 190), fill=KREM, anchor='mm'); d.text((W / 2, 478), b[1], font=yazi('ExtraBold', 46), fill=PIR, anchor='mm'); d.text((W / 2, 930), b[2], font=yazi('Bold', 40), fill='#aab6cf', anchor='mm'); zemin = g

    def kare(i):
        g = zemin.copy(); d = ImageDraw.Draw(g); s = i / FPS / sn * 140; n = int(s)
        for j, q in enumerate(r): h = 6 + 112 * q * (1 + (0.22 * v[min(i, len(v) - 1)] if j == n else 0)); px = 120 + j * 12; d.rounded_rectangle((px, 710 - h, px + 7, 710 + h), 3, fill=KIR if j == n else PIR if j < n else '#31456f')
        return g
    if len(sys.argv) > 2: kare(int(float(sys.argv[2]) * FPS)).save(f'{C}/muzik/kare-{ad}.png'); return
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', f, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart', f'{C}/muzik-{sira}-{ad}.mp4'], stdin=subprocess.PIPE)
    for i in range(int(sn * FPS)): p.stdin.write(kare(i).tobytes())
    p.stdin.close()
    if p.wait(): raise RuntimeError('ffmpeg')
    print(ad, round(sn, 1), 'sn', flush=True)


if __name__ == '__main__': main(sys.argv[1])
