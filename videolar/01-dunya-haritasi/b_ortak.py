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
from ayrinti import karsilastirma as kx
from ayrinti.stil import H, IKINCIL, METIN, METIN_ACIK, VURGU, W, font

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
    # haritanın dikişini (−169°) aşan en batı Aleut adaları dışarıda: şekil tek parça kalsın
    return hr.geometri("USA").intersection(box(-168.9, 50.5, -129, 72))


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


def _ust_etiket(c, b: skia.Rect, metin: str, renk_: str, olcek: float, alt: bool = False) -> None:
    """Ekrandaki şeklin üstüne (alt=True: altına) etiket; ekran dışına taşmaz."""
    x = min(max(b.centerX(), 160), W - 160)
    y = b.bottom() + 34 if alt else b.top() - 30
    y = min(max(y, 60), H - 50)
    cz.etiket(c, metin, x, y, 26, renk_, olcek=olcek)


def gercek_boy_sahnesi(kaynak: str, hedef: str, genel: hr.Kamera, cap_kaynak: str, cap_hedef: str,
                       cap_kay: str, varis: tuple[float, float], ad_kaynak: str, ad_hedef: str,
                       sayi: int, cap_sayi: str, alt_yazi: str, onek: str = "",
                       donus: float = 0.0, kay_sure: float = 1.6, kuzey_sabit: bool = True,
                       hedef_renk: str = IKINCIL, kaynak_pay: float = 1.5):
    """Karşılaştırma sahnesi (Bölüm 2'nin dili, her ikili için aynı koreografi):
    1. kaynak anılınca kamera ona uçar; harita söner, kaynak haritadan hafifçe kalkar,
    2. hedef anılınca kamera ikisini birlikte gösterir, hedefin konturu çizilir,
    3. taşıma: kaynak kalkar, küre üzerinde hedefe uçar (iz + solan kopyalar), kamera
       onu izleyerek hedefe iner; inişte halka yayılır, şekil yerine oturur,
    4. "N kat": diğer kopyalar tek tek düşüp hedefi doldurur, sayaç onlarla birlikte artar."""
    hazir: dict = {}

    def _hazirla():
        gb_ = gb(kaynak, kuzey_sabit)
        konumlar = kx.yerlesim(geom(hedef), sayi, ilk=varis)
        sinir = kx.birlesim(yol(hedef).computeTightBounds(),
                            *[kx.tasinmis(gb_, lon, lat, donus).computeTightBounds()
                              for lon, lat in konumlar])
        hazir.update(gb=gb_, konumlar=konumlar,
                     K=kx.cerceve(yol(kaynak).computeTightBounds(), pay=kaynak_pay),
                     SON=kx.cerceve(sinir, pay=0.3, sag=0.34, ust=0.05, alt=0.12))

    def ciz(c, t, s):
        if not hazir:
            _hazirla()
        gb_, konumlar, K, SON = hazir["gb"], hazir["konumlar"], hazir["K"], hazir["SON"]
        varis_ = konumlar[0]
        cz.zemin(c)
        t_k, t_h, t_kay, t_sayi = s.z(cap_kaynak), s.z(cap_hedef), s.z(cap_kay), s.z(cap_sayi)
        t_inis = t_kay + kay_sure
        anlar = kx.kopya_anlari(t_inis, t_sayi + 0.2, sayi, 0.24)
        # --- kamera
        bas_kam = ic_ice(genel, 1.02)
        if t < t_kay:
            kam_ = kx.akis([(s.t0, ic_ice(genel, 0.9)), (t_k + 0.55, K),
                            (t_h - 0.15, ic_ice(K, 1.05)), (t_h + 1.0, genel), (t_kay, bas_kam)], t)
        else:
            x = cz.yumusak(cz.ilerleme(t, t_kay, kay_sure + 0.35))
            kam_ = kx.ucus(bas_kam, SON, x, 0.18)
            itme = cz.ilerleme(t, t_inis + 0.35, max(1.0, s.t1 + 0.6 - t_inis))
            kam_ = ic_ice(kam_, 1 + 0.045 * cz.yumusak(itme))
        kam_ = kx.el(kam_, t)
        hr.harita_ciz(c, kam_)
        # --- spot: konuşulan iki yer dışındaki harita söner
        kx.spot(c, kam_, [yol(kaynak), yol(hedef)], cz.yumusak(cz.ilerleme(t, t_k - 0.3, 0.9)))
        # --- hedef
        p_h = cz.yumusak(cz.ilerleme(t, t_h - 0.1, 1.1))
        bh = kx.kalkik(c, kam_, yol(hedef), hedef_renk, 0.0, 0.14 * p_h, 2.6, iz_orani=p_h,
                       alfa=1.0 if p_h > 0 else 0.0)
        # --- kaynak
        p_k = cz.yumusak(cz.ilerleme(t, t_k - 0.1, 1.0))
        kay = cz.yumusak(cz.ilerleme(t, t_kay, kay_sure))
        if kay <= 0:
            nabiz = math.sin(math.pi * cz.ilerleme(t, t_k + 0.2, 1.4))
            hazirlik = cz.yumusak(cz.ilerleme(t, t_kay - 0.5, 0.5))
            bk = kx.kalkik(c, kam_, yol(kaynak), VURGU, max(0.55 * nabiz, hazirlik),
                           0.24 * p_k, 3.0, iz_orani=p_k, alfa=1.0 if p_k > 0 else 0.0)
        else:
            kx.kalkik(c, kam_, yol(kaynak), VURGU, 0.0, 0.05, 1.8, alfa=0.45 + 0.4 * (1 - kay),
                      kesikli=True)
            kx.iz(c, kam_, gb_, varis_, kay, alfa=1 - cz.ilerleme(t, t_inis + 0.6, 0.8))
            kx.yankilar(c, kam_, gb_, varis_, kay, donus)
            y, _ = gb_.yol(varis_[0], varis_[1], kay, donus)
            otur = cz.ilerleme(t, t_inis, 0.4)
            ezil = 1 - 0.06 * math.sin(math.pi * otur)
            bk = kx.kalkik(c, kam_, y, VURGU, 1 - cz.yumusak(otur), 0.3, 3.0, olcek=ezil)
            if otur > 0:
                kx.halka(c, bk.centerX(), bk.centerY(), cz.ilerleme(t, t_inis, 0.9),
                         r1=max(bk.width(), bk.height()) * 0.9)
        # --- N kopya
        kx.kopya_dizisi(c, kam_, gb_, konumlar, anlar, t, VURGU, donus, dolgu_alfa=0.24)
        # --- etiketler
        sol = 1 - cz.yumusak(cz.ilerleme(t, anlar[1] if len(anlar) > 1 else t_inis + 1, 0.4))
        _ust_etiket(c, bk, ad_kaynak, VURGU, cz.geri_yay(cz.ilerleme(t, t_k + 0.3, 0.5)) * sol)
        if p_h > 0:
            _ust_etiket(c, bh, ad_hedef, METIN, cz.geri_yay(cz.ilerleme(t, t_h + 0.3, 0.5)), alt=True)
        sx, sy = W * (1 - 0.17), H * 0.46
        o = kx.adimli_sayac(c, t, anlar, sx, sy, 170, onek)
        if o > 0:
            cz.etiket(c, alt_yazi, sx, sy + 92, 26,
                      olcek=cz.geri_yay(cz.ilerleme(t, anlar[-1] + 0.15, 0.5)))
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

