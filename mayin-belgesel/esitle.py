"""python esitle.py <kareler> <çıktı> [baş son]
Cycles, ilk geçişte çizilen kareleri (f % 6 == 0) komşularından ~%1 farklı tonda verir; saniyede 5 kez hafif nabız olur.
Komşu kareler optik akışla bu kareye hizalanır, yalnız geniş ölçekli ton farkı çıkarılır; ayrıntıya dokunulmaz."""
import sys, os, math, cv2, numpy as np
from multiprocessing import Pool
import timeline as T
from shots import SHOTS
SRC, OUT = sys.argv[1:3]; N = int(round(T.CARD * T.FPS)); A, B = map(int, sys.argv[3:5]) if len(sys.argv) > 4 else (0, N)
CUTS = {math.ceil(s[1] * T.FPS - 1e-6) for s in SHOTS}; SIGMA, LIMIT = 10, 7.
P = lambda d, f: f'{d}/{f:05d}.png'
def warp(g, src):
    small = [cv2.cvtColor(cv2.resize(x, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY) for x in (g, src)]
    fl = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM).calc(*small, None); fl = cv2.resize(fl, (g.shape[1], g.shape[0])) * 2
    y, x = np.mgrid[:g.shape[0], :g.shape[1]].astype(np.float32); return cv2.remap(src, x + fl[..., 0], y + fl[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
def fix(f):
    g = cv2.imread(P(SRC, f)); near = [f + d for d in (-1, 1) if 0 <= f + d < N and (f if d < 0 else f + 1) not in CUTS]
    if not near: return f, 0., 0.
    d = sum(warp(g, cv2.imread(P(SRC, n))) for n in near) / len(near) - g
    w = (np.abs(d).max(2) < 14).astype(np.float32)                 # hizalanamayan yerler (örtülme, kıvılcım) hesaba girmez
    b = lambda x: cv2.GaussianBlur(x, (0, 0), SIGMA); k = b(w); low = np.dstack([b(d[..., c] * w) for c in range(3)]) / np.maximum(k, .05)[..., None] * np.clip(k * 1.6 - .3, 0, 1)[..., None]
    low = np.clip(low, -LIMIT, LIMIT); rng = np.random.default_rng(f); cv2.imwrite(P(OUT, f), np.clip(g + low + rng.uniform(-.5, .5, g.shape), 0, 255).round().astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
    return f, float(low.mean()), float(low.std())
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); F = [f for f in range(A, B) if f % 6 == 0]; cv2.setNumThreads(1)
    with Pool(4) as p: R = p.map(fix, F, chunksize=2)
    done = {r[0] for r in R if r[1] or r[2]}
    for f in range(A, B):
        if f not in done and not os.path.lexists(P(OUT, f)): os.symlink(os.path.abspath(P(SRC, f)), P(OUT, f))
    print(len(done), 'kare eşitlendi; ort. düzeltme', round(float(np.mean([r[1] for r in R])), 3), 'en büyük', round(max(abs(r[1]) for r in R), 2))
