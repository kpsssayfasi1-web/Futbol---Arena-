"""Harita karşılaştırmalarının hareket dili (her videoda kullanılır).

Durgun bir haritada yalnızca kamerayı gezdirmek yerine haritanın kendisi oynar:
- spot: konuşulan yerler dışındaki harita hafifçe söner,
- kalkik: ülke haritadan kalkar (gölge + hafif büyüme), sonra yerine oturur,
- iz / yankilar: taşınan şeklin arkasında kesikli uçuş izi ve solan kopyalar,
- halka: indiği yerde dışa yayılan halka,
- kopya_dizisi: "N kat" karşılaştırmasında kopyalar tek tek düşüp yerleşir,
- adimli_sayac: kopyalarla birlikte bir bir artan iri sayaç,
- cerceve / ucus / el: kameranın konuşulan yeri tam çerçevelemesi, uçuşta hafifçe
  yükselmesi ve hiç durmayan çok hafif el hareketi.
"""
from __future__ import annotations

import math

import numpy as np
import skia

from . import cizim as cz
from . import harita as hr
from .nesneler import karisim
from .stil import GOLGE, H, ISIK, VURGU, W, ZEMIN, font

KALKIS_PX = (9.0, 14.0)      # tam kalkışta gölgenin kayması (sağ, aşağı)
KALKIS_OLCEK = 0.05          # tam kalkışta büyüme oranı


# ---------------------------------------------------------------- kamera


def cerceve(sinir: skia.Rect, pay: float = 0.4, sag: float = 0.0, ust: float = 0.0,
            alt: float = 0.0, sol: float = 0.0) -> hr.Kamera:
    """Mercator-yol sınırlarını (yol.computeTightBounds()) payıyla tam gösteren kamera.
    sag/sol/ust/alt: ekranın o kenarından bu oranda alan boş kalır (sayaç ve yazılar için)."""
    gen = max(sinir.width(), 1e-4) * (1 + pay)
    yuk = max(sinir.height(), 1e-4) * (1 + pay)
    kul_w, kul_h = W * (1 - sag - sol), H * (1 - ust - alt)
    s = min(kul_w / gen, kul_h / yuk)
    cx = sinir.centerX() + (W * (sag - sol) / 2) / s
    cy = -sinir.centerY() - (H * (alt - ust) / 2) / s
    return hr.Kamera(float(cx), float(cy), float(s))


def birlesim(*sinirlar: skia.Rect) -> skia.Rect:
    r = skia.Rect(sinirlar[0].left(), sinirlar[0].top(), sinirlar[0].right(), sinirlar[0].bottom())
    for b in sinirlar[1:]:
        r.join(b)
    return r


def ucus(k0: hr.Kamera, k1: hr.Kamera, x: float, yukseklik: float = 0.22) -> hr.Kamera:
    """k0'dan k1'e geçerken yolun ortasında hafifçe uzaklaşan (yükselen) kamera."""
    k = k0.ara(k1, x)
    return hr.Kamera(k.cx, k.cy, k.s * (1 - yukseklik * math.sin(math.pi * x)))


def el(kam: hr.Kamera, t: float, genlik: float = 1.0) -> hr.Kamera:
    """Çok hafif, sürekli el kamerası salınımı (harita.salinim)."""
    return hr.salinim(kam, t, genlik)


def akis(anahtarlar: list[tuple[float, hr.Kamera]], t: float) -> hr.Kamera:
    """kamera_akisi, ama zamanlar sıraya sokulur (çakışan çapalar sorun çıkarmasın)."""
    duz, son = [], -1e9
    for tt, k in anahtarlar:
        tt = max(tt, son + 0.25)
        duz.append((tt, k))
        son = tt
    return hr.kamera_akisi(duz, t, salinimli=False)


# ---------------------------------------------------------------- yardımcılar


def ekran_yolu(yol: skia.Path, kam: hr.Kamera) -> skia.Path:
    y = skia.Path(yol)
    y.transform(kam.matris())
    return y


def spot(c: skia.Canvas, kam: hr.Kamera, yollar: list[skia.Path], guc: float,
         sonme: float = 0.42) -> None:
    """Verilen yolların dışındaki haritayı zemin rengiyle hafifçe söndürür."""
    if guc <= 0:
        return
    c.save()
    for y in yollar:
        c.clipPath(ekran_yolu(y, kam), skia.ClipOp.kDifference, True)
    c.drawRect(skia.Rect(0, 0, W, H), cz.boya(ZEMIN, sonme * guc))
    c.restore()


def sekil(c: skia.Canvas, ekr: skia.Path, renk_: str, kalkis: float = 0.0,
          dolgu_alfa: float = 0.3, kontur_px: float = 3.0, alfa: float = 1.0,
          iz_orani: float = 1.0, olcek: float = 1.0, kay: tuple[float, float] = (0.0, 0.0),
          kesikli: bool = False) -> skia.Rect:
    """Ekran koordinatlarındaki bir şekli çizer. kalkis (0..1): kağıttan kalkma miktarı
    (gölge + hafif büyüme). olcek/kay: merkez etrafında ek ölçek ve kayma. Sınırı döner."""
    b = ekr.computeTightBounds()
    if alfa <= 0:
        return b
    cx, cy = b.centerX(), b.centerY()
    o = olcek * (1 + KALKIS_OLCEK * kalkis)
    c.save()
    c.translate(cx + kay[0], cy + kay[1])
    c.scale(o, o)
    c.translate(-cx, -cy)
    if kalkis > 0.01:
        g = skia.Path(ekr)
        g.offset(KALKIS_PX[0] * kalkis / o, KALKIS_PX[1] * kalkis / o)
        p = cz.boya(GOLGE, 0.2 * kalkis * alfa)
        p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 4 + 8 * kalkis))
        c.drawPath(g, p)
    if dolgu_alfa > 0:
        # önce açık bir taban: altındaki harita karışmasın, şekil kâğıt gibi dursun
        c.drawPath(ekr, cz.boya(karisim(renk_, ISIK, 0.82),
                                min(1.0, dolgu_alfa * 1.6) * alfa * (0.3 + 0.7 * kalkis)))
        c.drawPath(ekr, cz.boya(renk_, dolgu_alfa * alfa))
    if kontur_px > 0 and iz_orani > 0:
        p = cz.boya(renk_, alfa, kontur_px / o)
        p.setStrokeJoin(skia.Paint.kRound_Join)
        p.setStrokeCap(skia.Paint.kRound_Cap)
        if kesikli:
            p.setPathEffect(skia.DashPathEffect.Make([10.0, 8.0], 0))
        c.drawPath(cz.kismi_yol(ekr, iz_orani) if iz_orani < 1 else ekr, p)
    c.restore()
    b = skia.Rect(cx + kay[0] - b.width() * o / 2, cy + kay[1] - b.height() * o / 2,
                  cx + kay[0] + b.width() * o / 2, cy + kay[1] + b.height() * o / 2)
    return b


def kalkik(c: skia.Canvas, kam: hr.Kamera, yol: skia.Path, renk_: str, kalkis: float = 0.0,
           dolgu_alfa: float = 0.3, kontur_px: float = 3.0, alfa: float = 1.0,
           iz_orani: float = 1.0, olcek: float = 1.0, kay: tuple[float, float] = (0.0, 0.0),
           kesikli: bool = False) -> skia.Rect:
    """Mercator birimindeki ülke yolunu kameraya göre `sekil` ile çizer."""
    return sekil(c, ekran_yolu(yol, kam), renk_, kalkis, dolgu_alfa, kontur_px, alfa, iz_orani,
                 olcek, kay, kesikli)


def iz(c: skia.Canvas, kam: hr.Kamera, gb: hr.GercekBoy, hedef: tuple[float, float],
       kay: float, renk_: str = VURGU, alfa: float = 1.0) -> None:
    """Taşınan şeklin merkezinin geride bıraktığı kesikli uçuş izi (baştan şimdiye)."""
    if kay <= 0.02 or alfa <= 0:
        return
    yol = skia.Path()
    tur = 2 * math.pi * kam.s   # bir dünya genişliği (piksel)
    onceki = None
    for k, x in enumerate(np.linspace(0, kay, 36)):
        lon, lat = gb.merkez_konumu(hedef[0], hedef[1], float(x))
        sx, sy = kam.ekran(lon, lat)
        if onceki is not None:
            # harita dikişini (boylam -169) geçerken iz ekranın öbür ucuna sıçramasın
            sx -= tur * round((sx - onceki) / tur)
        onceki = sx
        if k == 0:
            yol.moveTo(sx, sy)
        else:
            yol.lineTo(sx, sy)
    p = cz.boya(renk_, 0.55 * alfa, 3.0)
    p.setStrokeCap(skia.Paint.kRound_Cap)
    p.setPathEffect(skia.DashPathEffect.Make([2.0, 11.0], 0))
    c.drawPath(yol, p)


KUTUP_Y = float(hr.merc_y(84.0))   # bu enlemi aşan şekil kutbu içeriyor demektir


def kutupta(yol: skia.Path) -> bool:
    """Şekil kutbu içine alıyorsa Mercator'da sonsuza uzanan bir şerit olur: çizilmemeli."""
    b = yol.computeTightBounds()
    return b.bottom() > KUTUP_Y or b.top() < -KUTUP_Y


def yankilar(c: skia.Canvas, kam: hr.Kamera, gb: hr.GercekBoy, hedef: tuple[float, float],
             kay: float, donus: float = 0.0, renk_: str = VURGU, adim: float = 0.08,
             sayi: int = 3) -> None:
    """Uçan şeklin arkasında solan kopyalar (hareket hissi). Uçuşun ortasında en belirgin."""
    guc = math.sin(math.pi * min(1.0, max(0.0, kay)))
    if guc <= 0.05:
        return
    for k in range(sayi, 0, -1):
        x = kay - adim * k
        if x <= 0:
            continue
        y, _ = gb.yol(hedef[0], hedef[1], x, donus)
        if kutupta(y):
            continue
        kalkik(c, kam, y, renk_, 0.0, 0.0, 1.6, alfa=0.32 * guc * (1 - k / (sayi + 1)))


def halka(c: skia.Canvas, x: float, y: float, p: float, r0: float = 30, r1: float = 240,
          renk_: str = VURGU) -> None:
    """İniş anında dışa yayılan ince halka."""
    if p <= 0 or p >= 1:
        return
    q = cz.yumusak_cikis(p)
    c.drawCircle(x, y, r0 + (r1 - r0) * q, cz.boya(renk_, 0.55 * (1 - p), 4.0 * (1 - p) + 1.0))


# ---------------------------------------------------------------- "N kat" kopyaları


_konum_onbellek: dict = {}


def yerlesim(geom, n: int, ilk: tuple[float, float] | None = None, tohum: int = 7,
             adim: int = 25) -> list[tuple[float, float]]:
    """Hedef şeklin içine n kopyanın merkezini dengeli dağıtır (Mercator düzleminde k-ortalama).
    ilk verilirse ona en yakın merkez listenin başına alınır (ilk inen kopya oraya iner)."""
    anahtar = (id(geom), n, ilk, tohum)
    if anahtar in _konum_onbellek:
        return _konum_onbellek[anahtar]
    import shapely
    rng = np.random.default_rng(tohum)
    x0, y0, x1, y1 = geom.bounds
    noktalar = np.empty((0, 2))
    while len(noktalar) < 4000:
        lon = rng.uniform(x0, x1, 8000)
        lat = rng.uniform(y0, y1, 8000)
        ic = shapely.contains_xy(geom, lon, lat)
        noktalar = np.vstack([noktalar, np.column_stack([lon[ic], lat[ic]])])
    duz = np.column_stack([np.radians(noktalar[:, 0]), hr.merc_y(noktalar[:, 1])])
    merk = duz[rng.choice(len(duz), n, replace=False)]
    for _ in range(adim):
        uz = ((duz[:, None, :] - merk[None, :, :]) ** 2).sum(-1)
        es = uz.argmin(1)
        for k in range(n):
            if np.any(es == k):
                merk[k] = duz[es == k].mean(0)
    konum = [(float(math.degrees(x)), float(hr.merc_lat(y))) for x, y in merk]
    if ilk is not None:
        konum.sort(key=lambda p: (p[0] - ilk[0]) ** 2 + (p[1] - ilk[1]) ** 2)
        konum = konum[:1] + sorted(konum[1:], key=lambda p: (-p[1], p[0]))
    else:
        konum.sort(key=lambda p: (-p[1], p[0]))
    _konum_onbellek[anahtar] = konum
    return konum


_yol_onbellek: dict = {}


def tasinmis(gb: hr.GercekBoy, lon: float, lat: float, donus: float = 0.0) -> skia.Path:
    anahtar = (id(gb), round(lon, 4), round(lat, 4), donus)
    if anahtar not in _yol_onbellek:
        _yol_onbellek[anahtar] = gb.yol(lon, lat, 1.0, donus)[0]
    return _yol_onbellek[anahtar]


def kopya_anlari(t_inis: float, t_hedef: float, n: int, aralik: float = 0.32) -> list[float]:
    """1. kopya inişte; diğerleri tek tek. Sayım mümkünse t_hedef'te tamamlanır."""
    if n <= 1:
        return [t_inis]
    aralik = min(aralik, 2.2 / (n - 1))
    bas = min(max(t_inis + 0.3, t_hedef - (n - 2) * aralik), t_inis + 0.6)
    return [t_inis] + [bas + k * aralik for k in range(n - 1)]


def kopya_dizisi(c: skia.Canvas, kam: hr.Kamera, gb: hr.GercekBoy,
                 konumlar: list[tuple[float, float]], anlar: list[float], t: float,
                 renk_: str = VURGU, donus: float = 0.0, dolgu_alfa: float = 0.32,
                 alfa: float = 1.0, ilk_atla: bool = True) -> None:
    """Kopyalar yukarıdan düşer, yaylanarak yerine oturur, oturunca gölgesi kaybolur."""
    for k, ((lon, lat), ta) in enumerate(zip(konumlar, anlar)):
        if k == 0 and ilk_atla:
            continue
        p = cz.ilerleme(t, ta, 0.5)
        if p <= 0:
            continue
        y = tasinmis(gb, lon, lat, donus)
        if kutupta(y):   # kutbu içeren kopya Mercator'da sonsuz şerit olur: çizme
            continue
        o = cz.geri_yay(p)
        dus = -60 * (1 - cz.yumusak_cikis(p))
        kalkik(c, kam, y, renk_, kalkis=1 - cz.yumusak(p),
               dolgu_alfa=dolgu_alfa, kontur_px=2.6, alfa=min(1.0, p * 3) * alfa,
               olcek=0.6 + 0.4 * o, kay=(0.0, dus))


def adimli_sayac(c: skia.Canvas, t: float, anlar: list[float], x: float, y: float, boy: float,
                 onek: str = "", ek: str = "×", renk_: str = VURGU, alfa: float = 1.0) -> float:
    """Her kopya yerleştikçe bir artan iri sayaç; her artışta hafifçe zıplar."""
    gecen = [a for a in anlar if a <= t]
    if not gecen or alfa <= 0:
        return 0.0
    n = len(gecen)
    giris = cz.geri_yay(cz.ilerleme(t, anlar[0], 0.5))
    zipla = 1 + 0.16 * (1 - cz.yumusak_cikis(cz.ilerleme(t, gecen[-1], 0.28))) if n > 1 else 1.0
    o = giris * zipla
    c.save()
    c.translate(x, y)
    c.scale(o, o)
    f = font("baslik_kalin", boy)
    metin = f"{onek}{n}{ek}"
    cz.yazi(c, metin, 0, 0, f, p=cz.boya(ZEMIN, 0.88 * alfa, boy * 0.12))
    cz.yazi(c, metin, 0, 0, f, renk_, alfa)
    c.restore()
    return giris
