"""Kodla çizilmiş sade, düz renkli illüstrasyonlar (ince bordo kontur).

Her çizim (cx, cy) merkezli, 'o' ölçeğinde (1.0 ≈ 460 px genişlik) çizilir.
"""
from __future__ import annotations

import math

import skia

from . import harita as hr
from .cizim import boya, golge, yuvarlak_kutu
from .stil import (AHSAP, AHSAP_KOYU, CIZGI, DENIZ, H, IKINCIL, METIN, METIN_ACIK,
                   ZEMIN, YUZEY, W)

KONTUR = 3.0


def kucuk_harita(c: skia.Canvas, r: skia.Rect, lon0=-169, lat0=-58, lon1=191, lat1=80,
                 kaydir_lon: float = 0.0, alfa: float = 1.0, sinir: float = 0.35) -> None:
    """Bir dikdörtgenin içine dünya haritası."""
    c.save()
    c.clipRect(r, True)
    c.drawRect(r, boya(DENIZ, alfa))
    kam = hr.Kamera.kutu(lon0 + kaydir_lon, lat0, lon1 + kaydir_lon, lat1)
    c.translate(r.centerX() - W / 2, r.centerY() - H / 2)
    sx = r.width() / ((math.radians(lon1 - lon0)))
    sy = r.height() / float(hr.merc_y(lat1) - hr.merc_y(lat0))
    kam.s = max(sx, sy)
    hr.harita_ciz(c, kam, alfa, cerceve=False, sinir_alfa=sinir, sinir_px=0.6)
    c.restore()


def atlas_masa(c: skia.Canvas, cx: float, cy: float, o: float = 1.0) -> None:
    """Okul sırası üstünde açık atlas."""
    c.save()
    c.translate(cx, cy)
    c.scale(o, o)
    # sıra üst yüzeyi (hafif perspektif)
    ust = skia.Path()
    ust.moveTo(-230, 10); ust.lineTo(230, 10); ust.lineTo(200, -70); ust.lineTo(-200, -70); ust.close()
    c.drawPath(ust, boya(AHSAP))
    c.drawPath(ust, boya(CIZGI, 1, KONTUR))
    on = skia.Rect(-230, 10, 230, 34)
    c.drawRect(on, boya(AHSAP_KOYU))
    c.drawRect(on, boya(CIZGI, 1, KONTUR))
    for x in (-205, 185):
        bacak = skia.Rect(x, 34, x + 20, 170)
        c.drawRect(bacak, boya(AHSAP_KOYU))
        c.drawRect(bacak, boya(CIZGI, 1, KONTUR))
    c.drawLine(-195, 120, 195, 120, boya(CIZGI, 1, KONTUR))
    # açık atlas
    sol = skia.Path()
    sol.moveTo(-150, -20); sol.lineTo(0, -10); sol.lineTo(0, -150); sol.lineTo(-140, -160); sol.close()
    sag = skia.Path()
    sag.moveTo(150, -20); sag.lineTo(0, -10); sag.lineTo(0, -150); sag.lineTo(140, -160); sag.close()
    golge_p = boya("#000000", 0.16)
    if (6) > 0:
        golge_p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 6))
    c.save(); c.translate(6, 8); c.drawPath(sol, golge_p); c.drawPath(sag, golge_p); c.restore()
    for sayfa in (sol, sag):
        c.drawPath(sayfa, boya(ZEMIN))
    # sayfalardaki harita (iki yarım)
    c.save()
    c.clipPath(sol, doAntiAlias=True)
    kucuk_harita(c, skia.Rect(-136, -146, 0, -26), -169, -55, 11, 78)
    c.restore()
    c.save()
    c.clipPath(sag, doAntiAlias=True)
    kucuk_harita(c, skia.Rect(0, -146, 136, -26), 11, -55, 191, 78)
    c.restore()
    for sayfa in (sol, sag):
        c.drawPath(sayfa, boya(CIZGI, 1, KONTUR))
    c.drawLine(0, -150, 0, -10, boya(METIN, 0.5, 2))
    # kalem
    c.save()
    c.translate(175, -30)
    c.rotate(-18)
    kalem = skia.Rect(-60, -7, 50, 7)
    c.drawRect(kalem, boya(IKINCIL))
    uc = skia.Path(); uc.moveTo(50, -7); uc.lineTo(70, 0); uc.lineTo(50, 7); uc.close()
    c.drawPath(uc, boya(YUZEY))
    c.drawPath(uc, boya(CIZGI, 1, 2.2))
    c.drawRect(kalem, boya(CIZGI, 1, 2.2))
    c.restore()
    c.restore()


def sinif_duvari(c: skia.Canvas, cx: float, cy: float, o: float = 1.0,
                 harita_ciz=None) -> None:
    """Eski sınıf duvarında asılı dünya haritası."""
    c.save()
    c.translate(cx, cy)
    c.scale(o, o)
    duvar = skia.Rect(-230, -190, 230, 170)
    yuvarlak_kutu(c, duvar, 14, YUZEY, None)
    c.save()
    c.clipRRect(skia.RRect.MakeRectXY(duvar, 14, 14), True)
    c.drawRect(skia.Rect(-230, 95, 230, 170), boya(AHSAP))
    c.drawLine(-230, 95, 230, 95, boya(CIZGI, 1, KONTUR))
    for x in range(-200, 231, 58):
        c.drawLine(x, 105, x, 170, boya(AHSAP_KOYU, 0.6, 2))
    c.restore()
    c.drawRRect(skia.RRect.MakeRectXY(duvar, 14, 14), boya(CIZGI, 1, KONTUR))
    # çivi ve ip
    c.drawLine(0, -168, -150, -118, boya(METIN, 1, 2))
    c.drawLine(0, -168, 150, -118, boya(METIN, 1, 2))
    c.drawCircle(0, -170, 6, boya(METIN))
    # harita
    r = skia.Rect(-165, -112, 165, 62)
    golge(c, r, 2, 0.2, 14, 6, 8)
    if harita_ciz:
        harita_ciz(c, r)
    else:
        kucuk_harita(c, r)
    c.drawRect(r, boya(CIZGI, 1, KONTUR))
    for y in (-118, 62):
        cubuk = skia.Rect(-178, y, 178, y + 10)
        c.drawRRect(skia.RRect.MakeRectXY(cubuk, 5, 5), boya(AHSAP_KOYU))
        c.drawRRect(skia.RRect.MakeRectXY(cubuk, 5, 5), boya(CIZGI, 1, 2.2))
    c.restore()


def telefon(c: skia.Canvas, cx: float, cy: float, o: float = 1.0, kaydir: float = 0.0,
            ekran_ciz=None) -> None:
    """Ekranında harita olan telefon. kaydir: haritanın yatay kayması (derece)."""
    c.save()
    c.translate(cx, cy)
    c.scale(o, o)
    govde = skia.Rect(-105, -200, 105, 200)
    golge(c, govde, 28, 0.22, 20, 8, 12)
    yuvarlak_kutu(c, govde, 28, METIN, CIZGI, KONTUR)
    ekran = skia.Rect(-92, -182, 92, 182)
    c.save()
    c.clipRRect(skia.RRect.MakeRectXY(ekran, 18, 18), True)
    if ekran_ciz:
        ekran_ciz(c, ekran)
    else:
        kucuk_harita(c, ekran, -20 , -20, 60, 72, kaydir_lon=kaydir, sinir=0.6)
        # konum iğnesi
        ig = skia.Path()
        ig.moveTo(0, 10)
        ig.cubicTo(-22, -16, -18, -46, 0, -46)
        ig.cubicTo(18, -46, 22, -16, 0, 10)
        c.drawPath(ig, boya(CIZGI))
        c.drawCircle(0, -30, 7, boya(ZEMIN))
    c.restore()
    c.drawRRect(skia.RRect.MakeRectXY(ekran, 18, 18), boya(CIZGI, 0.9, 2))
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect(-26, -194, 26, -188), 3, 3), boya(METIN_ACIK))
    c.restore()


def soru_isareti(c: skia.Canvas, x: float, y: float, boy: float, alfa: float = 1.0) -> None:
    from .cizim import yazi
    from .stil import font
    f = font("baslik_kalin", boy)
    halo = boya(ZEMIN, alfa * 0.9, boy * 0.12)
    yazi(c, "?", x, y, f, p=halo)
    yazi(c, "?", x, y, f, CIZGI, alfa)
