"""Kanal sahibinin logo ve banner'ını YouTube ölçülerine getirir.   python gorsel.py  →  logo-800.png, banner-2560x1440.png, onizleme.png"""
import os
import cv2, numpy as np
YER = os.path.dirname(os.path.abspath(__file__)); oku = lambda f: cv2.imread(os.path.join(YER, 'kaynak', f)).astype(np.float32); yazdir = lambda f, I: cv2.imwrite(os.path.join(YER, f), np.clip(np.round(I), 0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 9])
EN, BOY, GUVENLI = 2560, 1440, (1544, 422)   # YouTube: 2048x1152'de 1235x338
DAIRE = .93                                  # logonun en uzak noktası, daire yarıçapına oranı
# banner yazısı, kaynak pikseliyle: (x0, y0, x1, y1), ölçek, yeni üst kenar
PARCA = (((464, 276, 1196, 464), .86, 334), ((494, 459, 1182, 522), .80, 494), ((652, 525, 1016, 621), .66, 544))


def keskin(I, s=1.1, g=.40): return I + g * (I - cv2.GaussianBlur(I, (0, 0), s))
def yumusak_maske(h, w, k): m = np.zeros((h, w), np.float32); m[k:-k, k:-k] = 1; return cv2.GaussianBlur(m, (0, 0), k / 2.5)[..., None]


def logo(n=800):
    I = oku('logo.png'); h = I.shape[0]; bg = np.median(I[:, :60].reshape(-1, 3), 0); y, x = np.where(np.abs(I - bg).max(2) > 60); r = np.hypot(x - h / 2, y - h / 2).max(); N = int(np.ceil(2 * r / DAIRE)); d = (N - h) // 2
    serit = I[:, 10:220]; serit = np.hstack([serit, serit[:, ::-1]] * 5)[:, :N]; Z = np.vstack([serit, serit[::-1]])[:N]; Z = Z - cv2.GaussianBlur(Z, (0, 0), 40) + bg   # aynı tahta dokusu
    m = yumusak_maske(h, h, 12); Z[d:d + h, d:d + h] = Z[d:d + h, d:d + h] * (1 - m) + I * m; return cv2.resize(Z, (n, n), interpolation=cv2.INTER_AREA)


def zemin(I, m):
    """Krem zeminin yumuşak renk yüzeyi: yalnız temiz piksellerden, ikinci derece."""
    y, x = np.where(m); X = lambda x, y: np.stack([np.ones_like(x), x, y, x * x, x * y, y * y], -1); s = np.random.default_rng(1).choice(len(x), 40000); f = lambda a, k: a.astype(np.float64) / k; K = np.linalg.lstsq(X(f(x[s], 1670), f(y[s], 941)), I[y[s], x[s]], rcond=None)[0]
    yy, xx = np.mgrid[0:I.shape[0], 0:I.shape[1]]; return (X(f(xx, 1670), f(yy, 941)) @ K).astype(np.float32)


def banner():
    I = oku('banner.png'); h, w = I.shape[:2]; k = EN / w; P = np.zeros((h, w), bool); P[270:622, 474:1196] = True; P[526:, :650] = P[526:, 1018:] = False; P[270:462, 464:474] = True; krem = np.median(I[270:618, 1080:1190].reshape(-1, 3), 0); T = P & (cv2.dilate((np.abs(I - krem).max(2) > 14).astype(np.uint8), np.ones((9, 9))) == 0); F = zemin(I, T)
    doku = I[20:60, 60:640] - cv2.GaussianBlur(I[20:60, 60:640], (0, 0), 6); doku = np.tile(np.vstack([np.hstack([doku, doku[:, ::-1]]), np.hstack([doku, doku[:, ::-1]])[::-1]]), (12, 2, 1))[:h, :w]; temiz = I.copy()
    m = cv2.GaussianBlur(cv2.erode(P.astype(np.float32), np.ones((5, 5))), (0, 0), 1.2)[..., None]; temiz = temiz * (1 - m) + (F + doku) * m; B = keskin(cv2.resize(temiz, (EN, round(h * k)), interpolation=cv2.INTER_LANCZOS4)); o = (B.shape[0] - BOY) // 2; B = B[o:o + BOY]
    for (x0, y0, x1, y1), s, ust in PARCA:
        fark = (I - F)[y0:y1, x0:x1]; e, b = round((x1 - x0) * s * k), round((y1 - y0) * s * k); q = keskin(cv2.resize(fark, (e, b), interpolation=cv2.INTER_LANCZOS4), 1.0, .45); X, Y = (EN - e) // 2, round(ust * k) - o; g = yumusak_maske(b, e, 5); B[Y:Y + b, X:X + e] += q * g - (cv2.resize(doku[:b, :e], (e, b)) * g)
    return B


def onizleme(L, B):
    """Telefon, bilgisayar ve yuvarlak profil görünümü."""
    y0, x0 = (BOY - GUVENLI[1]) // 2, (EN - GUVENLI[0]) // 2; S = np.full((1090, 1600, 3), 255, np.float32); S[20:20 + 264] = cv2.resize(B[y0:y0 + 422], (1600, 264), interpolation=cv2.INTER_AREA); S[320:320 + 246, 350:1250] = cv2.resize(B[y0:y0 + 422, x0:x0 + 1544], (900, 246), interpolation=cv2.INTER_AREA); x = 330
    for b in (440, 176, 98, 48): m = np.zeros((b * 4, b * 4), np.uint8); cv2.circle(m, (b * 2, b * 2), b * 2, 255, -1); m = cv2.resize(m, (b, b), interpolation=cv2.INTER_AREA)[..., None] / 255.; S[610:610 + b, x:x + b] = cv2.resize(L, (b, b), interpolation=cv2.INTER_AREA) * m + 255 * (1 - m); x += b + 50
    return S


if __name__ == '__main__': L, B = logo(), banner(); assert B.shape == (BOY, EN, 3); yazdir('logo-800.png', L); yazdir('banner-2560x1440.png', B); yazdir('onizleme.png', onizleme(L, B))
