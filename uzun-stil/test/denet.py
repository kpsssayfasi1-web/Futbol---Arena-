"""Kalite denetimi: bir hamlenin bir karesini ve sonrasını, filmin yönteminden bağımsız olarak baştan ve bütünüyle çizip filmdekiyle karşılaştırır.
python test/denet.py <hamle no> [kare]  -> cikti/denet-<no>.png (solda film, sağda tam çizim, altta fark x10)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); N, K = int(sys.argv[1]), int((sys.argv + [12])[2]); sys.argv = sys.argv[:1]
import numpy as np
from PIL import Image
import birlestir as B, hikaye as H, uret as U
from renk import ekrana, ham_kare
from sahne import Sahne


def main():
    h = H.film()['hamle'][N]; s = Sahne(ornek=16); s.bak(**H.GENIS); F = B.Film(); C = []; d = H.CIKTI
    U.ornek(s, 40); s.diz(h['once']); o = s.taslar[h['nereden']]; assert not h['alma'], 'almasız bir hamle seçin'; U.bulanik(s, [o], K, lambda q: setattr(o, 'location', U.konum(h, h['t0'] + q / H.FPS))); s.ciz(f'{d}/denet-a.exr'); U.temizle(s, [o])
    U.ornek(s, 40); s.diz(h['sonra']); s.ciz(f'{d}/denet-b.exr')
    for ad, film, tam in (('havada', F.hamle_karesi(h, K)[0][0], 'denet-a'), ('sonra', F.levha(h['sahne'], h['sira'] + 1)[0][0], 'denet-b')):
        a, b = (ekrana(q).astype(np.float32) for q in (film, ham_kare(f'{d}/{tam}.exr')[0])); f = np.abs(a - b).max(-1); print(f"{h['san']} {ad}: fark ortalama {f.mean():.2f}, %99,9 {np.percentile(f, 99.9):.1f}, 12 üstü {int((f > 12).sum())} piksel, 30 üstü {int((f > 30).sum())} (0-255)")
        C.append(np.vstack([np.hstack([a, b]), np.hstack([np.repeat((f * 10)[..., None], 3, 2)] * 2)]))
    Image.fromarray(np.clip(np.hstack(C), 0, 255).astype(np.uint8)).resize((3840, 1080)).save(f'{d}/denet-{N}.png')


if __name__ == '__main__': main()
