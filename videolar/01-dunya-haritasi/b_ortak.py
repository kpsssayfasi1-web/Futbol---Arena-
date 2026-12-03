"""#01 için bölümler arası ortak yardımcılar: geometriler, kameralar, "gerçek boy"
karşılaştırma sahnesi, bölüm kartı ve tek cümle sahneleri."""
from __future__ import annotations

import math
import os

import skia
from shapely.geometry import box
from shapely.ops import unary_union

from ayrinti import cizim as cz
from ayrinti import harita as hr
from ayrinti.stil import H, METIN, METIN_ACIK, VURGU, W, font

KLASOR = os.path.dirname(os.path.abspath(__file__))
GORSEL = os.path.join(KLASOR, "gorseller")

DUNYA = hr.Kamera.kutu(-125, -42, 155, 84)


def kam(lon: float, lat: float, olcek: float) -> hr.Kamera:
    """(lon, lat) merkezli, dünya görünümünün 'olcek' katı yakınlıkta kamera."""
    return hr.Kamera(float(hr.harita_x(lon)), float(hr.merc_y(lat)), DUNYA.s * olcek)


def kutu(lon0: float, lat0: float, lon1: float, lat1: float, pay: float = 0.06) -> hr.Kamera:
    """Verilen enlem-boylam kutusunu (payıyla) tam gösteren kamera. Kutu tarih değiştirme
    çizgisini aşabilir (ör. lon0=-192): harita her yöne kesintisiz çizildiği için sorun olmaz."""
    x0, x1 = math.radians(lon0), math.radians(lon1)
    y0, y1 = float(hr.merc_y(lat0)), float(hr.merc_y(lat1))
    s_ = min(W / ((x1 - x0) * (1 + pay)), H / ((y1 - y0) * (1 + pay)))
    cx = float(hr.harita_x((lon0 + lon1) / 2))
    return hr.Kamera(cx, (y0 + y1) / 2, s_)


def ic_ice(kam_: hr.Kamera, x: float) -> hr.Kamera:
    """Kamerayı yavaşça yaklaştır (x>1) ya da uzaklaştır: sürekli hafif hareket için."""
    return hr.Kamera(kam_.cx, kam_.cy, kam_.s * x)


# ---------------------------------------------------------------- geometriler

def _alaska():
    return hr.parca(hr.geometri("USA"), lambda lon, lat: lat > 50.5 and (lon < -129 or lon > 170))


def _iskandinavya():
    nor = hr.parca(hr.geometri("NOR"), lambda lon, lat: lat < 72 and lon > 0)
    return unary_union([nor, hr.geometri("SWE"), hr.geometri("FIN")])


def _avrupa():
    return hr.kita("Europe").intersection(box(-25, 34, 60, 72))


GEOMLER = {
    "alaska": _alaska,
    "iskandinavya": _iskandinavya,
    "afrika": lambda: hr.kita("Africa"),
    "avrupa": _avrupa,
}

_geom: dict = {}
_yol: dict = {}
_gb: dict = {}


def geom(ad: str):
    if ad not in _geom:
        _geom[ad] = GEOMLER[ad]() if ad in GEOMLER else hr.geometri(ad)
    return _geom[ad]


def yol(ad: str) -> skia.Path:
    if ad not in _yol:
        _yol[ad] = hr.geom_yolu(geom(ad))
    return _yol[ad]


def gb(ad: str, kuzey_sabit: bool = True) -> hr.GercekBoy:
    k = (ad, kuzey_sabit)
    if k not in _gb:
        _gb[k] = hr.GercekBoy(geom(ad), kuzey_sabit=kuzey_sabit)
    return _gb[k]


# ---------------------------------------------------------------- sahne kalıpları


def kart(ad: str, no: int):
    """Bölüm kartı (2 sn)."""
    def ciz(c, t, s):
        cz.bolum_karti(c, ad, t - s.t0, no)
    return ciz


def vurgulu_ulke(c, kam_, yol_, p: float, dolgu_alfa: float = 0.2, renk_: str = VURGU,
                 kalin: float = 3.0) -> None:
    """Ülkeyi kontur çizerek vurgular (p: çizim ilerlemesi)."""
    if p <= 0:
        return
    hr.yol_ciz(c, kam_, yol_, renk_, dolgu_alfa * p, renk_, kalin, 1.0, iz_orani=p)


def gercek_boy_sahnesi(kaynak: str, hedef: str, kameralar, cap_kaynak: str, cap_hedef: str,
                       cap_kay: str, varis: tuple[float, float], ad_kaynak: str, ad_hedef: str,
                       konum_kaynak: tuple[float, float], konum_hedef: tuple[float, float],
                       sayi: int, cap_sayi: str, sayi_konum: tuple[float, float], alt_yazi: str,
                       onek: str = "", donus: float = 0.0, kay_sure: float = 3.0,
                       kuzey_sabit: bool = True, hedef_renk: str = METIN):
    """Bölüm 2'nin dili: iki yer vurgulanır, sonra kaynak küre üzerinde hedefe taşınır
    ve gerçek boyuna iner; sayaç ve kısa etiket belirir.

    kameralar(s) -> [(t, Kamera), ...] (sahne zamanlarını kullanarak)."""
    def ciz(c, t, s):
        cz.zemin(c)
        t_k, t_h, t_kay, t_sayi = s.z(cap_kaynak), s.z(cap_hedef), s.z(cap_kay), s.z(cap_sayi)
        kam_ = hr.kamera_akisi(kameralar(s), t)
        hr.harita_ciz(c, kam_)
        p_h = cz.yumusak(cz.ilerleme(t, t_h - 0.1, 1.1))
        vurgulu_ulke(c, kam_, yol(hedef), p_h, 0.16, hedef_renk, 2.6)
        p_k = cz.yumusak(cz.ilerleme(t, t_k - 0.1, 1.1))
        kay = cz.yumusak(cz.ilerleme(t, t_kay, kay_sure))
        if kay <= 0:
            nefes = cz.ilerleme(t, t_kay - 0.6, 0.6)
            if nefes > 0:
                hr.parlama(c, kam_, yol(kaynak), VURGU, 0.3 * math.sin(math.pi * nefes), 22)
            vurgulu_ulke(c, kam_, yol(kaynak), p_k, 0.24)
            kx, ky = kam_.ekran(*konum_kaynak)
        else:
            hr.yol_ciz(c, kam_, yol(kaynak), VURGU, 0.05, VURGU, 1.8, 0.35 + 0.5 * (1 - kay),
                       kesikli=True)
            y, (mlon, mlat) = gb(kaynak, kuzey_sabit).yol(*varis, kay, donus)
            hr.parlama(c, kam_, y, VURGU, 0.22 * math.sin(math.pi * kay), 18)
            hr.yol_ciz(c, kam_, y, VURGU, 0.3 + 0.5 * kay, VURGU, 3.0, 1.0)
            kx, ky = kam_.ekran(*konum_kaynak)
            hx, hy = kam_.ekran(mlon, mlat)
            kx, ky = kx + (hx - kx) * kay, ky + (hy - ky) * kay
        cz.etiket(c, ad_kaynak, kx, ky, 26, olcek=cz.geri_yay(cz.ilerleme(t, t_k + 0.3, 0.5)))
        hx, hy = kam_.ekran(*konum_hedef)
        cz.etiket(c, ad_hedef, hx, hy, 26, METIN, olcek=cz.geri_yay(cz.ilerleme(t, t_h + 0.3, 0.5)))
        sx, sy = kam_.ekran(*sayi_konum)
        o = cz.sayac(c, t, t_sayi, sayi, sx, sy, 180, onek)
        if o > 0:
            cz.etiket(c, alt_yazi, sx, sy + 70, 26,
                      olcek=cz.geri_yay(cz.ilerleme(t, t_sayi + 0.45, 0.5)))
    return ciz


def tek_cumle(satirlar: list[tuple[str, str, set, int]], alt: str | None = None):
    """Sade zemin üstünde ortada bir ya da iki satır.
    satirlar: [(ekranda, seslendirmedeki karşılığı, vurgulu kelime indeksleri, boyut)]."""
    def ciz(c, t, s):
        cz.zemin(c)
        itme = 1 + 0.03 * cz.ilerleme(t, s.t0, max(1.0, s.t1 - s.t0))
        c.save()
        c.translate(W / 2, H / 2)
        c.scale(itme, itme)
        c.translate(-W / 2, -H / 2)
        toplam = sum(b * 1.25 for *_, b in satirlar)
        y = H / 2 - toplam / 2
        for gor, ses, vurgu, boy in satirlar:
            y += boy * 1.25
            f = font("baslik", boy)
            try:
                anlar = s.kelimeler(ses)
            except KeyError:
                anlar = [s.t0 + 0.2 + 0.1 * k for k in range(len(gor.split()))]
            if len(anlar) != len(gor.split()):
                ilk = anlar[0] if anlar else s.t0 + 0.2
                anlar = [ilk + 0.12 * k for k in range(len(gor.split()))]
            cz.kelime_kelime(c, gor, W / 2, y - boy * 0.25, f, anlar, t, METIN, vurgu=vurgu)
        if alt:
            q = cz.yumusak(cz.ilerleme(t, s.t0 + 0.8, 0.8))
            cz.yazi(c, alt, W / 2, y + 90, font("metin", 34), METIN_ACIK, q)
        c.restore()
    return ciz


def nefes_payi(c, t: float, merkez=(W / 2, H / 2), genlik: float = 0.02, hiz: float = 0.15) -> None:
    """Durağan çizimlere çok hafif 'nefes alan' yakınlaşma."""
    o = 1 + genlik * math.sin(t * hiz * 2 * math.pi)
    c.translate(merkez[0], merkez[1])
    c.scale(o, o)
    c.translate(-merkez[0], -merkez[1])

