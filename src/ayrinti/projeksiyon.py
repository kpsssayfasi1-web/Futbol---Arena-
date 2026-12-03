"""Mercator dışındaki görünümler: dönen küre (ortografik), portakal dilimleri
(küre dilimleri / gores), Gall–Peters eşit alan haritası ve aralarındaki dönüşümler.

Hepsi aynı fikirle çalışır: dünya halkaları bir kez (sadeleştirilmiş) okunur,
her karede numpy ile iki projeksiyon arasında nokta nokta ara değer alınır.
Kürenin arka yüzündeki noktalar kenar çemberine itilir; böylece dolgu bozulmaz
ve düz haritadan küreye "kıvrılma" kendiliğinden doğar.
"""
from __future__ import annotations

import functools
import math

import numpy as np
import skia
from shapely.geometry import box, shape

from . import harita as hr
from .stil import CIZGI, DENIZ, KARA, METIN, SINIR, renk


# ---------------------------------------------------------------- veri


@functools.lru_cache(maxsize=None)
def dunya_halkalari(tol: float = 0.18, kaydir: bool = True) -> tuple:
    """Her ülkenin lon/lat halkaları (derece), sadeleştirilmiş. kaydir: dikiş kaydırmalı."""
    sonuc = []
    for f in hr._ozellikler():
        g = shape(f["geometry"]).buffer(0)
        if kaydir:
            g = hr._dikis_kaydir(g)
        g = g.simplify(tol, preserve_topology=False)
        for r in hr._halkalar(g):
            if len(r) >= 4:
                sonuc.append(np.asarray(r, dtype=np.float64))
    return tuple(sonuc)


def _xyz(lon, lat):
    lo, la = np.radians(lon), np.radians(lat)
    return np.stack([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)], -1)


def _dondur(lon0: float, lat0: float) -> np.ndarray:
    """(lon0, lat0) bakış yönünü +x eksenine getiren dönüş matrisi."""
    a, b = math.radians(lon0), math.radians(lat0)
    rz = np.array([[math.cos(a), math.sin(a), 0], [-math.sin(a), math.cos(a), 0], [0, 0, 1]])
    ry = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]])
    return ry @ rz


def orto(lon, lat, lon0: float, lat0: float, cx: float, cy: float, r: float):
    """Ortografik izdüşüm. Arka yüzdeki noktalar kenar çemberine itilir.
    Döner: (x, y, görünür_mü)"""
    v = _xyz(np.asarray(lon), np.asarray(lat)) @ _dondur(lon0, lat0).T
    gor = v[..., 0] > 0
    y, z = v[..., 1], v[..., 2]
    n = np.hypot(y, z) + 1e-12
    y = np.where(gor, y, y / n)
    z = np.where(gor, z, z / n)
    return cx + r * y, cy - r * z, gor


def _yol(xs: list[np.ndarray], ys: list[np.ndarray], kapali: bool = True) -> skia.Path:
    p = skia.Path()
    p.setFillType(skia.PathFillType.kEvenOdd)
    for x, y in zip(xs, ys):
        if len(x) < 2:
            continue
        p.addPoly([skia.Point(float(a), float(b)) for a, b in zip(x, y)], kapali)
    return p


# ---------------------------------------------------------------- küre


def _kure_izgara(lon0, lat0, cx, cy, r, adim=30):
    xs, ys = [], []
    for lon in range(-180, 180, adim):
        la = np.linspace(-90, 90, 61)
        x, y, g = orto(np.full_like(la, lon), la, lon0, lat0, cx, cy, r)
        xs += [x[g]] if g.any() else []
        ys += [y[g]] if g.any() else []
    for lat in range(-60, 61, adim):
        lo = np.linspace(-180, 180, 121)
        x, y, g = orto(lo, np.full_like(lo, lat), lon0, lat0, cx, cy, r)
        # görünen ardışık parçalara böl
        i = 0
        while i < len(g):
            if not g[i]:
                i += 1
                continue
            j = i
            while j < len(g) and g[j]:
                j += 1
            xs.append(x[i:j])
            ys.append(y[i:j])
            i = j
    return _yol(xs, ys, False)


def kure_ciz(c: skia.Canvas, cx: float, cy: float, r: float, lon0: float, lat0: float = 15.0,
             alfa: float = 1.0, golge: bool = True, kara_renk: str = KARA,
             deniz_renk: str = DENIZ, kontur: str = CIZGI, vurgu: dict | None = None) -> None:
    """Dönen dünya küresi. vurgu: {ülke_kodu: renk} — o ülkeler renkli dolar."""
    if alfa <= 0:
        return
    c.saveLayerAlpha(skia.Rect(cx - r - 60, cy - r - 60, cx + r + 60, cy + r + 60), int(255 * alfa))
    if golge:
        p = skia.Paint(AntiAlias=True, Color=renk("#000000", 0.16))
        if (r * 0.06) > 0:
            p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, r * 0.06))
        c.drawCircle(cx + r * 0.05, cy + r * 0.08, r, p)
    c.drawCircle(cx, cy, r, skia.Paint(AntiAlias=True, Color=renk(deniz_renk)))
    c.save()
    yol = skia.Path()
    yol.addCircle(cx, cy, r)
    c.clipPath(yol, doAntiAlias=True)
    c.drawPath(_kure_izgara(lon0, lat0, cx, cy, r),
               skia.Paint(AntiAlias=True, Color=renk(METIN, 0.10), Style=skia.Paint.kStroke_Style,
                          StrokeWidth=1.2))
    tol = 0.35 if r < 260 else 0.18
    xs, ys = [], []
    for h in dunya_halkalari(tol):
        x, y, _ = orto(h[:, 0], h[:, 1], lon0, lat0, cx, cy, r)
        xs.append(x)
        ys.append(y)
    kara = _yol(xs, ys)
    c.drawPath(kara, skia.Paint(AntiAlias=True, Color=renk(kara_renk)))
    c.drawPath(kara, skia.Paint(AntiAlias=True, Color=renk(SINIR, 0.55),
                                Style=skia.Paint.kStroke_Style, StrokeWidth=0.8))
    for kod, hex_ in (vurgu or {}).items():
        g = hr.geometri(kod)
        vx, vy = [], []
        for h in hr._halkalar(g):
            x, y, _ = orto(h[:, 0], h[:, 1], lon0, lat0, cx, cy, r)
            vx.append(x)
            vy.append(y)
        c.drawPath(_yol(vx, vy), skia.Paint(AntiAlias=True, Color=renk(hex_)))
    # hacim: sol üstten ışık, kenara doğru gölge
    isik = skia.Paint(AntiAlias=True)
    isik.setShader(skia.GradientShader.MakeRadial(
        skia.Point(cx - r * 0.35, cy - r * 0.4), r * 1.45,
        [renk("#FFFFFF", 0.22), renk("#FFFFFF", 0.0), renk("#000000", 0.16)], [0.0, 0.55, 1.0]))
    c.drawCircle(cx, cy, r, isik)
    c.restore()
    c.drawCircle(cx, cy, r, skia.Paint(AntiAlias=True, Color=renk(kontur), Style=skia.Paint.kStroke_Style,
                                       StrokeWidth=3.0))
    c.restore()


# ---------------------------------------------------------------- düz harita ⇄ küre


def duz_kure_donusumu(c: skia.Canvas, a: float, cerceve: skia.Rect, cx: float, cy: float, r: float,
                      lon0: float = 11.0, lat0: float = 15.0, lat_ust: float = 84.0,
                      lat_alt: float = -60.0) -> None:
    """a=0: çerçeveye oturan düz Mercator haritası; a=1: (cx, cy, r) küresi.
    Aradaki her nokta iki konum arasında kayar: harita kıvrılıp küreye sarılır."""
    a = max(0.0, min(1.0, a))
    if a >= 1:
        kure_ciz(c, cx, cy, r, lon0, lat0)
        return
    x0, x1 = math.radians(lon0 - 180), math.radians(lon0 + 180)
    y_ust, y_alt = float(hr.merc_y(lat_ust)), float(hr.merc_y(lat_alt))
    s = min(cerceve.width() / (x1 - x0), cerceve.height() / (y_ust - y_alt))
    mx = cerceve.centerX() - (x0 + x1) / 2 * s
    my = cerceve.centerY() + (y_ust + y_alt) / 2 * s

    def duz(lon, lat):
        return mx + np.radians(lon) * s, my - hr.merc_y(lat) * s

    # deniz: dikdörtgen → daire
    gx = (x1 - x0) * s
    gy = (y_ust - y_alt) * s
    gen = gx + (2 * r - gx) * a
    yuk = gy + (2 * r - gy) * a
    ox = cerceve.centerX() + (cx - cerceve.centerX()) * a
    oy = cerceve.centerY() + (cy - cerceve.centerY()) * a
    yar = min(gen, yuk) / 2 * a ** 0.7
    deniz = skia.RRect.MakeRectXY(skia.Rect(ox - gen / 2, oy - yuk / 2, ox + gen / 2, oy + yuk / 2), yar, yar)
    c.drawRRect(deniz, skia.Paint(AntiAlias=True, Color=renk(DENIZ)))
    c.save()
    c.clipRRect(deniz, True)
    xs, ys = [], []
    for h in dunya_halkalari(0.25):
        lat = np.clip(h[:, 1], lat_alt - 6, lat_ust)
        dx, dy = duz(h[:, 0], lat)
        kx, ky, _ = orto(h[:, 0], h[:, 1], lon0, lat0, cx, cy, r)
        xs.append(dx + (kx - dx) * a)
        ys.append(dy + (ky - dy) * a)
    kara = _yol(xs, ys)
    c.drawPath(kara, skia.Paint(AntiAlias=True, Color=renk(KARA)))
    c.drawPath(kara, skia.Paint(AntiAlias=True, Color=renk(SINIR, 0.55), Style=skia.Paint.kStroke_Style,
                                StrokeWidth=0.8))
    if a > 0.3:
        isik = skia.Paint(AntiAlias=True)
        isik.setShader(skia.GradientShader.MakeRadial(
            skia.Point(ox - r * 0.35, oy - r * 0.4), r * 1.45,
            [renk("#FFFFFF", 0.22), renk("#FFFFFF", 0.0), renk("#000000", 0.16)], [0.0, 0.55, 1.0]))
        isik.setAlphaf((a - 0.3) / 0.7)
        c.drawRRect(deniz, isik)
    c.restore()
    c.drawRRect(deniz, skia.Paint(AntiAlias=True, Color=renk(CIZGI), Style=skia.Paint.kStroke_Style,
                                  StrokeWidth=2.0 + a))


# ---------------------------------------------------------------- Mercator ⇄ Peters


def peters_y(lat):
    """Gall–Peters (eşit alan, standart paralel 45°), x = boylam (radyan) ölçeğinde."""
    return 2.0 * np.sin(np.radians(np.clip(lat, -90, 90)))


class SilindirikHarita:
    """Mercator (a=0) ile Gall–Peters (a=1) arasında dönüşen dünya haritası."""

    def __init__(self, cerceve: skia.Rect, lat_sinir: float = 80.0):
        self.r = cerceve
        self.lat_sinir = lat_sinir

    def _yf(self, lat, a):
        m = hr.merc_y(np.clip(lat, -self.lat_sinir, self.lat_sinir))
        return m + (peters_y(lat) - m) * a

    def olcu(self, a: float):
        ust = float(self._yf(90.0, a))
        alt = float(self._yf(-90.0, a))
        x0, x1 = math.radians(hr.DIKIS), math.radians(hr.DIKIS + 360)
        s = min(self.r.width() / (x1 - x0), self.r.height() / (ust - alt))
        mx = self.r.centerX() - (x0 + x1) / 2 * s
        my = self.r.centerY() + (ust + alt) / 2 * s
        return s, mx, my, (x0, x1, ust, alt)

    def nokta(self, lon, lat, a: float):
        s, mx, my, _ = self.olcu(a)
        lon = np.where(np.asarray(lon) < hr.DIKIS, np.asarray(lon) + 360, lon)
        return mx + np.radians(lon) * s, my - self._yf(np.asarray(lat), a) * s

    def yol(self, geom, a: float) -> skia.Path:
        xs, ys = [], []
        for h in hr._halkalar(hr._dikis_kaydir(geom)):
            x, y = self.nokta(h[:, 0], h[:, 1], a)
            xs.append(x)
            ys.append(y)
        return _yol(xs, ys)

    def ciz(self, c: skia.Canvas, a: float, vurgu: list | None = None) -> skia.Rect:
        """vurgu: [(geom, renk, alfa)] ülke/kıta dolguları. Haritanın ekran dikdörtgenini döner."""
        s, mx, my, (x0, x1, ust, alt) = self.olcu(a)
        dikd = skia.Rect(mx + x0 * s, my - ust * s, mx + x1 * s, my - alt * s)
        c.drawRect(dikd, skia.Paint(AntiAlias=True, Color=renk(DENIZ)))
        c.save()
        c.clipRect(dikd, True)
        izgara = skia.Paint(AntiAlias=True, Color=renk(METIN, 0.08), Style=skia.Paint.kStroke_Style,
                            StrokeWidth=1.0)
        for lat in range(-75, 76, 15):
            yy = float(my - self._yf(lat, a) * s)
            c.drawLine(dikd.left(), yy, dikd.right(), yy, izgara)
        for lon in range(-165, 195, 15):
            xx = float(mx + math.radians(lon) * s)
            c.drawLine(xx, dikd.top(), xx, dikd.bottom(), izgara)
        xs, ys = [], []
        for h in dunya_halkalari(0.15):
            x, y = self.nokta(h[:, 0], h[:, 1], a)
            xs.append(x)
            ys.append(y)
        kara = _yol(xs, ys)
        c.drawPath(kara, skia.Paint(AntiAlias=True, Color=renk(KARA)))
        for geom, hex_, alfa in vurgu or []:
            if alfa > 0:
                c.drawPath(self.yol(geom, a), skia.Paint(AntiAlias=True, Color=renk(hex_, alfa)))
        c.drawPath(kara, skia.Paint(AntiAlias=True, Color=renk(SINIR, 0.6), Style=skia.Paint.kStroke_Style,
                                    StrokeWidth=0.8))
        c.restore()
        c.drawRect(dikd, skia.Paint(AntiAlias=True, Color=renk(CIZGI, 0.9), Style=skia.Paint.kStroke_Style,
                                    StrokeWidth=2.0))
        return dikd


# ---------------------------------------------------------------- portakal dilimleri (gores)


DILIM = 12


def dilim_merkezleri(n: int = DILIM) -> list[float]:
    w = 360 / n
    return [-180 + w / 2 + k * w for k in range(n)]


@functools.lru_cache(maxsize=None)
def dilim_halkalari(n: int = DILIM, tol: float = 0.3) -> tuple:
    """Her dilim için içine düşen kara halkaları: ((merkez_lon, [halkalar]), ...)."""
    w = 360 / n
    geomler = [shape(f["geometry"]).buffer(0).simplify(tol, preserve_topology=False)
               for f in hr._ozellikler()]
    sonuc = []
    for lc in dilim_merkezleri(n):
        kutu = box(lc - w / 2, -89.5, lc + w / 2, 89.5)
        halkalar = []
        for g in geomler:
            if not g.intersects(kutu):
                continue
            k = g.intersection(kutu)
            for r in hr._halkalar(k):
                if len(r) >= 4:
                    # kenarları yoğunlaştır (dilimde eğri kalsın)
                    halkalar.append(_yogunlastir(np.asarray(r)))
        sonuc.append((lc, halkalar))
    return tuple(sonuc)


def _yogunlastir(r: np.ndarray, adim: float = 2.0) -> np.ndarray:
    out = [r[0]]
    for p, q in zip(r[:-1], r[1:]):
        d = max(abs(q[0] - p[0]), abs(q[1] - p[1]))
        k = int(d // adim)
        for i in range(1, k + 1):
            out.append(p + (q - p) * i / (k + 1))
        out.append(q)
    return np.asarray(out)


def dilim_kenari(lc: float, w: float, adim: int = 48) -> np.ndarray:
    """Dilimin dış çizgisi (lon/lat): bir kenardan kutba, öbür kenardan geri."""
    la = np.linspace(-90, 90, adim)
    sol = np.column_stack([np.full_like(la, lc - w / 2), la])
    sag = np.column_stack([np.full_like(la, lc + w / 2), la[::-1]])
    return np.vstack([sol, sag])


class Dilimler:
    """Küre (a=0) ⇄ yan yana açılmış dilimler (a=1).

    Düz konumda her dilim sinüzoidal: x = merkez + (λ − merkez)·cos φ, y = φ."""

    def __init__(self, cx: float, cy: float, r: float, duz: skia.Rect, n: int = DILIM,
                 lon0: float = 20.0, lat0: float = 12.0, aralik: float = 0.0):
        self.cx, self.cy, self.r, self.duz, self.n = cx, cy, r, duz, n
        self.lon0, self.lat0 = lon0, lat0
        self.aralik = aralik
        self.w = 360 / n
        self.s = duz.width() / math.radians(360 + aralik * n)

    def duz_nokta(self, lon, lat, lc: float, k: int, yay: float = 0.0):
        """yay: dilimlerin birbirinden ayrılması (derece)."""
        off = (k - (self.n - 1) / 2) * (self.w + self.aralik + yay)
        x = self.duz.centerX() + math.radians(off) * self.s \
            + np.radians(lon - lc) * np.cos(np.radians(lat)) * self.s
        y = self.duz.centerY() - np.radians(lat) * self.s
        return x, y

    def nokta(self, lon, lat, lc, k, a, yay=0.0):
        dx, dy = self.duz_nokta(lon, lat, lc, k, yay)
        if a >= 1:
            return dx, dy
        kx, ky, _ = orto(lon, lat, self.lon0, self.lat0, self.cx, self.cy, self.r)
        return kx + (dx - kx) * a, ky + (dy - ky) * a

    def kenar_yollari(self, a: float, yay: float = 0.0) -> list[skia.Path]:
        out = []
        for k, lc in enumerate(dilim_merkezleri(self.n)):
            h = dilim_kenari(lc, self.w)
            x, y = self.nokta(h[:, 0], h[:, 1], lc, k, a, yay)
            out.append(_yol([x], [y]))
        return out

    def kara_yolu(self, a: float, yay: float = 0.0) -> skia.Path:
        xs, ys = [], []
        for k, (lc, halkalar) in enumerate(dilim_halkalari(self.n)):
            for h in halkalar:
                x, y = self.nokta(h[:, 0], h[:, 1], lc, k, a, yay)
                xs.append(x)
                ys.append(y)
        return _yol(xs, ys)


_ = (CIZGI,)
