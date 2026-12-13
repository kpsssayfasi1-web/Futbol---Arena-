# Thumbnails from the user's own thumbnail images (generated in their app): bold title added here.
import sys, numpy as np, cv2
sys.path.insert(0, '.')
import ikon
from kapak import grade, big_text, save, W, H, GOLD, CREAM
def load(p): return cv2.resize(cv2.imread(p), (W, H), interpolation=cv2.INTER_LANCZOS4)

# H: hush (text on the rock ceiling between soldiers and family)
f = grade(load('../kapak/ham/sessiz.png'), sat=1.06, con=1.05, vig=0.4, warm=0)
t = big_text(['SESİNİ ÇIKARMA!'], 160, accent={0: GOLD}, align='center')
ikon.blit(f, t, W / 2 - t.shape[1] / 2 + 8, 318 - t.shape[0] / 2)
save(f, 'kapak_H')

# I: 1963, the wall breaks open
f = grade(load('../kapak/ham/1963.png'), sat=1.06, con=1.05, vig=0.4, warm=0)
t = big_text(['EVİNİN ALTINDAN', 'ŞEHİR ÇIKTI!'], 116, accent={1: GOLD}, align='center', lh=0.9)
ikon.blit(f, t, 1915 - t.shape[1], 1098 - t.shape[0])
save(f, 'kapak_I')
