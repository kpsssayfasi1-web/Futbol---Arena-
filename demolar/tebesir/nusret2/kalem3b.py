"""3B modelden çıkan çizgileri (cizgiler/*.npz) krem tahtanın kalem hamlelerine çevirir."""
import os, sys, functools
BURA = os.path.dirname(os.path.abspath(__file__)); sys.path.append(os.path.join(BURA, '..', 'nusret'))
import cv2, numpy as np
from kalemler import *
from kalemler import _hamle, _cizgiler
from shapely.geometry import box, Point

RENK.update({k: np.asarray(v, np.float32) / 255 for k, v in dict(sumavi=(190, 214, 226), derinmavi=(172, 204, 226), hafiftoprak=(214, 180, 122), yosun=(116, 148, 112), kumrengi=(224, 200, 152), geceacik=(178, 184, 206), beyaz=(255, 253, 248)).items()})


class Ak:
    def __init__(s, **k): s.__dict__.update(k)
def ak(P, k=1.0, yum=0):
    """Beyaz boya kalemi: alanı açar, üstündeki çizgilere dokunmaz."""
    out = []
    for g in _poli(P if hasattr(P, 'geom_type') else make_valid(Polygon(P))):
        P_ = np.array(g.exterior.coords); out.append(Ak(x=P_[:, 0], y=P_[:, 1], w=4.0, w0=np.full(len(P_), 4.0), top=0.0, ad='ak', ad_dolgu=True, seed=1, guc=k, yum=yum, ic=[np.array(q.coords) for q in g.interiors]))
    return out
def silk(g, pay=0):
    """Biçimin altını temizler (öndeki nesne arkadakini kapatır)."""
    return [h for q in _poli(g.buffer(pay)) for h in sil(np.array(q.exterior.coords))]
def _poli(g): return [g] if g.geom_type == 'Polygon' else [x for q in getattr(g, 'geoms', []) for x in _poli(q)]


def kirp(L, g):
    """Hamlelerin g alanına giren kısımlarını atar (öndeki nesne arkadakini kapatır)."""
    out = []; g = make_valid(g); b = box(*g.bounds)
    for h in L:
        if h.ad in ('sil', 'ak') or len(h.x) < 2: out.append(h); continue
        q = LineString(np.c_[h.x, h.y])
        if not q.intersects(b): out.append(h); continue
        for m in _cizgiler(q.difference(g)):
            if m.length > h.w * .4:
                n = _hamle(np.array(m.coords), h.w, 'gri', h.ad_dolgu, h.ad, tohum=int(h.seed) if np.ndim(h.seed) == 0 else 1, kume=h.kume); n.renk = h.renk; out.append(n)
    return out


MAL = ['gri', 'koyu', 'pas', 'ahsap', 'kirmizi', 'beyaz', 'siyah', 'cam', 'sari', 'alev', 'duman', 'kagit', 'tas', 'kum', 'pirinc', 'kopuk']
BOYA = dict(gri=('acikgri', None, 'gri', 'koyugri'), koyu=('gri', None, 'koyugri', 'koyugri'), pas=('pas', None, None, None), ahsap=('toprak', None, 'koyutoprak', 'kahve'), kirmizi=('kirmizi', None, None, None),
            beyaz=(None, None, 'acikgri', 'gri'), siyah=('siyah', None, None, None), cam=('acikmavi', None, None, None), sari=('altin', None, None, None),
            alev=('turuncu', None, None, None), duman=('gri', None, 'koyugri', 'koyugri'), kagit=(None, None, None, None), tas=('gri', None, 'koyugri', 'koyugri'), kum=('toprak', None, 'koyutoprak', None), pirinc=('altin', None, 'koyutoprak', None), kopuk=(None, None, 'acikmavi', 'acikmavi'))


@functools.lru_cache(None)
def _oku(ad):
    d = np.load(os.path.join(BURA, 'cizgiler', ad + '.npz')); K = {}
    for k in ('dis', 'ic'):
        o, L = 0, []
        for n in d[k + 'n']: L.append(d[k][o:o + n].astype(float)); o += n
        K[k] = L
    g = cv2.imread(os.path.join(BURA, 'cizgiler', ad + '-g.png'), -1).astype(np.float32) / 255; m = cv2.imread(os.path.join(BURA, 'cizgiler', ad + '-m.png'), -1); a = g[..., 3] > .5
    no = np.where(a, np.round(m[..., 0] / (255 / (int(d['bol']) if 'bol' in d else 10))), 0).astype(np.uint8); P = np.argwhere(a); 
    A = cv2.GaussianBlur(cv2.resize(a.astype(np.float32), None, fx=2, fy=2, interpolation=cv2.INTER_LINEAR), (0, 0), 1.5); C, H = cv2.findContours((A > .42).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); K['dish'] = []
    uz = cv2.distanceTransform((~cv2.morphologyEx(a.astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)).astype(bool)).astype(np.uint8), cv2.DIST_L2, 5)
    ic = cv2.dilate(cv2.distanceTransform(a.astype(np.uint8), cv2.DIST_L2, 5), np.ones((15, 15), np.uint8)); K['ince'] = []
    def kol(q):  # direk, namlu gibi ince parçaların hattı ince kalemle çizilir
        for p in koseler(q, 32):
            I = np.clip(np.round(p).astype(int), 0, a.shape[0] - 1); K['ince' if np.median(ic[I[:, 1], I[:, 0]]) < 6.5 else 'dish'].append(p)
    for c in C:
        if cv2.contourArea(c) > 160: q = cv2.approxPolyDP(c, 1.1, True)[:, 0] / 2.0; kol(np.vstack([q, q[:1]]))
    def icte(L):  # siluetle çakışan çizgi ikinci kez çizilmez
        out = []
        for p in L:
            boy = np.hypot(*np.diff(p, axis=0).T).sum(); n = max(2, int(boy / 1.5)); u = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; t = np.linspace(0, u[-1], n); q = np.stack([np.interp(t, u, p[:, i]) for i in (0, 1)], 1); I = np.clip(np.round(q).astype(int), 0, a.shape[0] - 1); iyi = uz[I[:, 1], I[:, 0]] > 2.6; b = None
            for i in range(n + 1):
                if i < n and iyi[i]: b = i if b is None else b
                elif b is not None: out.append(q[b:i]) if i - b > 3 else None; b = None
        return out
    K['dis'], K['ic'] = icte(K['dis']), icte(K['ic'])
    if (no == 3).sum() > .10 * a.sum():  # su kesimi çizgisi
        sut = [(x, y) for x in range(a.shape[1]) for y in np.flatnonzero((no[1:, x] == 3) & np.isin(no[:-1, x], (1, 2)))[-1:] if (no[y + 1:y + 6, x] == 3).all()]
        if len(sut) > 40: q = np.array(sut, float); f = np.polyfit(q[:, 0], q[:, 1], 1); K['dis'].append(np.array([(x, np.polyval(f, x)) for x in np.linspace(q[0, 0], q[-1, 0], 30)]))
    return K, cv2.GaussianBlur(g[..., 0], (0, 0), 2.2), no, (P[:, 1].min(), P[:, 0].min(), P[:, 1].max(), P[:, 0].max()), d['nokta']


def _alanlar(M, enaz):
    """İkili haritayı çokgenlere çevirir."""
    M = cv2.morphologyEx(M.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); C, H = cv2.findContours(M, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_TC89_L1); L = []
    for i, c in enumerate(C):
        if H[0][i][3] >= 0 or len(c) < 3: continue
        ic = []; j = H[0][i][2]
        while j >= 0:
            if len(C[j]) >= 3: ic.append(C[j][:, 0])
            j = H[0][j][0]
        p = make_valid(Polygon(c[:, 0], ic))
        if p.area > enaz: L.append(p)
    return L


def _birlestir(L, esik=2.5):
    """Uç uca gelen kısa zincirleri tek hamlede toplar: el titrek değil, kararlı çizer."""
    L = [p for p in L if len(p) > 1]; yon = lambda p: (lambda v: v / (np.hypot(*v) + 1e-9))(p[min(3, len(p) - 1)] - p[0]); bos = set(range(len(L))); out = []
    U = {}; anah = lambda q: (int(q[0] // esik), int(q[1] // esik))
    for i, p in enumerate(L):
        for u in (0, 1): U.setdefault(anah(p[-u]), []).append((i, u))
    def ara(q, d):
        a, b = anah(q)
        for dx in (0, -1, 1):
            for dy in (0, -1, 1):
                for i, u in U.get((a + dx, b + dy), ()):
                    if i in bos: r = L[i][::-1] if u else L[i]; 
                    else: continue
                    if np.hypot(*(r[0] - q)) < esik and yon(r) @ d > .8: return i, r
    for i in sorted(range(len(L)), key=lambda i: -np.hypot(*np.diff(L[i], axis=0).T).sum()):
        if i not in bos: continue
        bos.discard(i); p = L[i]
        for _ in (0, 1):
            while (b := ara(p[-1], -yon(p[::-1]))): bos.discard(b[0]); p = np.vstack([p, b[1][1:]])
            p = p[::-1]
        out.append(p)
    return out


def cizim(ad, x, y, en, kal=13, orta=6, ince=3.6, bkal=22, ayna=False, yat=0.0, demir='orta', tohum=1, enaz=9, boyali=True, renk=None, aci=0, golgeli=True, olc=None):
    """Çizimi tahtaya koyar. en: çizimin genişliği; (x, y): alt orta (demir='alt') ya da merkez. Döner: dict(dis, ic, boya, golge, kutu, T)"""
    K, g, no, (a0, b0, a1, b1), nk = _oku(ad); s = en / (a1 - a0) if olc is None else olc / np.hypot(*(nk[1] - nk[0])); ox, oy = nk[0] if demir == 'sifir' else ((a0 + a1) / 2, (b0 + b1) / 2 if demir == 'orta' else b1); r = np.radians(yat); c, d = np.cos(r), np.sin(r)
    def T(P): P = (np.asarray(P, float) - (ox, oy)) * s * ((-1 if ayna else 1), 1); return np.stack([x + P[:, 0] * c - P[:, 1] * d, y + P[:, 0] * d + P[:, 1] * c], 1)
    kop = cv2.dilate((no == MAL.index('kopuk') + 1).astype(np.uint8), np.ones((5, 5), np.uint8)) if (no == MAL.index('kopuk') + 1).any() else None
    def hamle(L, w, birim, t0):
        out = []; L = sorted(_birlestir(L), key=lambda p: -np.hypot(*np.diff(p, axis=0).T).sum())
        for i, p in enumerate(L):
            q = T(p); I = np.clip(np.round(p).astype(int), 0, no.shape[0] - 1); su_ = kop is not None and kop[I[:, 1], I[:, 0]].mean() > .5; boy = np.hypot(*np.diff(q, axis=0).T).sum()
            if boy > birim: out += ciz(q, w * (1 if boy > 60 else .82) * (.62 if su_ else 1), 'mavi' if su_ else 'siyah', t0 + i, .55)
        return out
    tam = lambda M, en_az: [make_valid(affinity.affine_transform(p, [s * c * (-1 if ayna else 1), -s * d, s * d * (-1 if ayna else 1), s * c, x - s * (ox * c * (-1 if ayna else 1) - oy * d), y - s * (ox * d * (-1 if ayna else 1) + oy * c)])) for p in _alanlar(M, en_az / s ** 2)]
    R = dict(k=unary_union(tam(no > 0, 20)), dis=hamle(K['dish'], kal, enaz, tohum) + hamle(K['ince'], orta, enaz, tohum + 1500), ic=hamle(K['dis'], orta, enaz, tohum + 3000) + hamle(K['ic'], ince, enaz * 1.5, tohum + 6000), boya=[], golge=[], T=T)
    if boyali:
        for i, m in enumerate(MAL, 1):
            t, _, g1, g2 = BOYA[m]; t = renk.get(m, t) if renk else t; M = no == i
            if not M.any(): continue
            if m in ('kagit', 'beyaz', 'kopuk'): R['boya'] += [h for p in tam(M, 20) for h in ak(p, .95)]
            if m == 'duman': R['boya'] += [h for p in tam(M & (g > .86), 60) for h in ak(p, .7)]
            if m == 'duman': g = cv2.GaussianBlur(np.where(M, g, .7).astype(np.float32), (0, 0), 16)  # topak gölgesi: lekesiz, geniş hilaller
            for ton, mask, hedef, k, se in ((t, M, 'boya', 1, .80), (g1, M & (g < .60), 'golge', .8, .95), (g2, M & (g < .40), 'golge', .8, .98)):
                if ton is None or (hedef == 'golge' and not golgeli): continue
                for j, p in enumerate(_alanlar(mask, 40 / s ** 2)):
                    q = make_valid(type(p)(T(np.array(p.exterior.coords)), [T(np.array(h.coords)) for h in p.interiors]) if p.geom_type == 'Polygon' else affinity.affine_transform(p, [s * c * (-1 if ayna else 1), -s * d, s * d * (-1 if ayna else 1), s * c, x - s * (ox * c * (-1 if ayna else 1) - oy * d), y - s * (ox * d * (-1 if ayna else 1) + oy * c)])); w = min(bkal * k * (.62 if hedef == 'golge' else 1), max(5, np.sqrt(q.area) * .30)); R[hedef] += boya(q, ton, w, aci + yat + (8 if hedef == 'golge' else 0), se, tohum + i * 31 + j)
    X = T([(a0, b0), (a1, b0), (a1, b1), (a0, b1)]); R['kutu'] = (*X.min(0), *X.max(0)); n0, n1, n2 = R['nokta'] = T(nk); R['yer'] = lambda px, pz: tuple(n0 + px * (n1 - n0) + pz * (n2 - n0)); return R


def sira(R): return R['dis'] + R['ic'] + R['boya'] + R['golge']
