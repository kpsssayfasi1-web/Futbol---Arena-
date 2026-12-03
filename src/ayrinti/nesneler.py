"""Kodla çizilmiş sade nesneler (ikinci set): portakal, yelkenli, dalgalar, hücre,
mum ışığında masa, cetvel, pusula, kitap/atlas, T-O haritası, abone düğmesi,
yorum balonu, göz kırpan yüz, yıldızlar, eski fotoğraf/gravür çerçevesi.

Hepsi aynı palette, ince koyu petrol konturla çizilir. (cx, cy) merkez, o ölçek.
"""
from __future__ import annotations

import functools
import math
import os

import numpy as np
import skia

from .cizim import boya, golge, yazi, yuvarlak_kutu
from .stil import (AHSAP, AHSAP_KOYU, CIZGI, DENIZ, ETIKET_YAZI, IKINCIL, KARA, METIN,
                   METIN_ACIK, VURGU, YUZEY, ZEMIN, font, renk, rgb, tr_buyuk)

KONTUR = 3.0
PORTAKAL = "#F29A3A"
PORTAKAL_KOYU = "#D9772A"
PORTAKAL_IC = "#FBE3B8"
YAPRAK = "#5E8C5A"


def karisim(a: str, b: str, x: float) -> str:
    ra, rb = rgb(a), rgb(b)
    return "#" + "".join(f"{round(p + (q - p) * x):02X}" for p, q in zip(ra, rb))


# ---------------------------------------------------------------- portakal


def portakal(c: skia.Canvas, cx: float, cy: float, r: float, alfa: float = 1.0,
             yaprak: bool = True) -> None:
    """Tam portakal: hacimli turuncu küre, gözenekler, sap ve yaprak."""
    if alfa <= 0 or r < 1:  # sıfır boyutta bulanıklık filtresi oluşmaz
        return
    c.saveLayerAlpha(skia.Rect(cx - r * 1.6, cy - r * 1.6, cx + r * 1.6, cy + r * 1.6), int(255 * alfa))
    p = boya("#000000", 0.15)
    if (r * 0.08) > 0:
        p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, r * 0.08))
    c.drawOval(skia.Rect(cx - r * 0.9, cy + r * 0.82, cx + r * 0.9, cy + r * 1.08), p)
    g = skia.Paint(AntiAlias=True)
    g.setShader(skia.GradientShader.MakeRadial(
        skia.Point(cx - r * 0.35, cy - r * 0.4), r * 1.5,
        [renk(karisim(PORTAKAL, "#FFFFFF", 0.25)), renk(PORTAKAL), renk(PORTAKAL_KOYU)], [0, 0.5, 1]))
    c.drawCircle(cx, cy, r, g)
    rng = np.random.default_rng(5)
    nokta = boya(PORTAKAL_KOYU, 0.35)
    for _ in range(90):
        a, d = rng.uniform(0, 6.283), r * math.sqrt(rng.uniform(0, 0.85))
        c.drawCircle(cx + d * math.cos(a), cy + d * math.sin(a), r * 0.012, nokta)
    c.drawCircle(cx, cy, r, boya(CIZGI, 1, KONTUR))
    if yaprak:
        c.drawCircle(cx + r * 0.05, cy - r * 0.96, r * 0.05, boya(YAPRAK))
        y = skia.Path()
        y.moveTo(cx + r * 0.05, cy - r * 0.98)
        y.cubicTo(cx + r * 0.25, cy - r * 1.35, cx + r * 0.6, cy - r * 1.25, cx + r * 0.7, cy - r * 1.12)
        y.cubicTo(cx + r * 0.5, cy - r * 0.95, cx + r * 0.25, cy - r * 0.92, cx + r * 0.05, cy - r * 0.98)
        c.drawPath(y, boya(YAPRAK))
        c.drawPath(y, boya(CIZGI, 1, KONTUR * 0.8))
    c.restore()


def yirtik_cizgi(c: skia.Canvas, x0, y0, x1, y1, p: float, dis: float = 9, hex_: str = VURGU,
                 kalin: float = 3.0) -> None:
    """Zikzak yırtık izi (p: çizilme oranı)."""
    if p <= 0:
        return
    n = 9
    yol = skia.Path()
    yol.moveTo(x0, y0)
    dx, dy = x1 - x0, y1 - y0
    L = math.hypot(dx, dy) + 1e-9
    nx, ny = -dy / L, dx / L
    for i in range(1, int(n * p) + 1):
        f = i / n
        s = dis * (1 if i % 2 else -1)
        yol.lineTo(x0 + dx * f + nx * s, y0 + dy * f + ny * s)
    c.drawPath(yol, boya(hex_, 1, kalin))


def burusuk(c: skia.Canvas, cx, cy, boy, p: float, hex_: str = CIZGI) -> None:
    """Buruşma çizgileri (kısa kıvrımlar)."""
    if p <= 0:
        return
    rng = np.random.default_rng(int(cx * 7 + cy))
    for k in range(5):
        a = rng.uniform(0, math.pi)
        L = boy * rng.uniform(0.3, 0.6) * p
        x, y = cx + rng.uniform(-boy, boy) * 0.4, cy + rng.uniform(-boy, boy) * 0.4
        yol = skia.Path()
        yol.moveTo(x - math.cos(a) * L / 2, y - math.sin(a) * L / 2)
        yol.quadTo(x + rng.uniform(-8, 8), y + rng.uniform(-8, 8), x + math.cos(a) * L / 2, y + math.sin(a) * L / 2)
        c.drawPath(yol, boya(hex_, 0.55, 2))


# ---------------------------------------------------------------- deniz ve gemi


def dalgalar(c: skia.Canvas, t: float, y0: float, genlik: float = 26, katman: int = 4,
             firtina: float = 1.0, W: float = 1920) -> None:
    """Arkadan öne katmanlı dalgalar (koyulaşarak), üstlerinde köpük çizgisi."""
    for k in range(katman):
        y = y0 + k * 70
        a = genlik * (0.6 + 0.25 * k) * firtina
        dal = 2 * math.pi / (520 - k * 70)
        hiz = 0.9 + 0.35 * k
        yol = skia.Path()
        yol.moveTo(-20, 2000)
        xs = np.arange(-20, W + 40, 16)
        ys = y + a * np.sin(xs * dal + t * hiz + k * 1.7) + a * 0.35 * np.sin(xs * dal * 2.3 - t * 1.3 + k)
        for x, yy in zip(xs, ys):
            yol.lineTo(float(x), float(yy))
        yol.lineTo(W + 40, 2000)
        yol.close()
        renk_ = karisim(DENIZ, IKINCIL, 0.25 + 0.22 * k)
        c.drawPath(yol, boya(renk_))
        kopuk = skia.Path()
        kopuk.moveTo(float(xs[0]), float(ys[0]))
        for x, yy in zip(xs[1:], ys[1:]):
            kopuk.lineTo(float(x), float(yy))
        c.drawPath(kopuk, boya(karisim(renk_, "#FFFFFF", 0.55), 0.8, 3))


def gemi(c: skia.Canvas, cx: float, cy: float, o: float = 1.0, egim: float = 0.0,
         yelken: str = KARA) -> None:
    """Üç direkli yelkenli (kalyon), su hattı (cx, cy). egim: derece."""
    c.save()
    c.translate(cx, cy)
    c.rotate(egim)
    c.scale(o, o)
    gov = skia.Path()
    gov.moveTo(-230, -40)
    gov.lineTo(-200, -70)
    gov.lineTo(-120, -50)
    gov.lineTo(150, -50)
    gov.lineTo(240, -85)
    gov.lineTo(200, -10)
    gov.cubicTo(150, 30, -150, 30, -205, 0)
    gov.close()
    c.drawPath(gov, boya(AHSAP))
    c.drawPath(gov, boya(CIZGI, 1, KONTUR))
    c.drawLine(-200, -25, 210, -30, boya(AHSAP_KOYU, 1, 4))
    for x in (-90, -30, 30, 90):
        c.drawCircle(x, -12, 6, boya(AHSAP_KOYU))
    for x, h, gen in ((-120, 250, 90), (10, 320, 120), (140, 230, 85)):
        c.drawLine(x, -50, x, -50 - h, boya(AHSAP_KOYU, 1, 7))
        c.drawLine(x, -50, x, -50 - h, boya(CIZGI, 1, 1.5))
        for k, (y1, y2, g) in enumerate(((-60 - h * 0.92, -60 - h * 0.55, gen * 0.8),
                                         (-60 - h * 0.5, -60 - h * 0.08, gen))):
            sk = skia.Path()
            sk.moveTo(x - g, y1)
            sk.quadTo(x, y1 + 18, x + g, y1)
            sk.quadTo(x + g * 1.15, (y1 + y2) / 2, x + g, y2)
            sk.quadTo(x, y2 + 22, x - g, y2)
            sk.quadTo(x - g * 0.85, (y1 + y2) / 2, x - g, y1)
            c.drawPath(sk, boya(yelken))
            c.drawPath(sk, boya(CIZGI, 1, 2.4))
        bay = skia.Path()
        bay.moveTo(x, -50 - h)
        bay.lineTo(x + 34, -50 - h + 10)
        bay.lineTo(x, -50 - h + 20)
        c.drawPath(bay, boya(VURGU))
    c.drawLine(-120, -300, -228, -48, boya(CIZGI, 0.7, 1.5))
    c.drawLine(140, -280, 238, -84, boya(CIZGI, 0.7, 1.5))
    c.restore()


def yagmur(c: skia.Canvas, t: float, alfa: float = 0.35, W: float = 1920, H: float = 1080) -> None:
    rng = np.random.default_rng(9)
    xs, ys = rng.uniform(0, W + 300, 140), rng.uniform(0, H, 140)
    p = boya(IKINCIL, alfa, 2)
    for x, y in zip(xs, ys):
        yy = (y + t * 900) % (H + 60) - 30
        xx = (x - t * 260) % (W + 300) - 150
        c.drawLine(xx, yy, xx - 14, yy + 40, p)


# ---------------------------------------------------------------- hücre


def hucre(c: skia.Canvas, cx: float, cy: float, o: float, parmaklik: float, t: float = 0.0) -> None:
    """Taş duvarlı hücre, küçük pencere; parmaklık (0..1) yukarıdan iner."""
    c.save()
    c.translate(cx, cy)
    c.scale(o, o)
    dis = skia.Rect(-420, -300, 420, 300)
    c.save()
    c.clipRRect(skia.RRect.MakeRectXY(dis, 22, 22), True)
    c.drawRect(dis, boya(karisim(YUZEY, METIN_ACIK, 0.25)))
    rng = np.random.default_rng(4)
    for sira, y in enumerate(range(-300, 300, 60)):
        kay = 0 if sira % 2 else 55
        for x in range(-470 + kay, 470, 110):
            r = skia.Rect(x + 4, y + 4, x + 106, y + 56)
            ton = karisim(YUZEY, METIN_ACIK, rng.uniform(0.05, 0.35))
            c.drawRRect(skia.RRect.MakeRectXY(r, 8, 8), boya(ton))
            c.drawRRect(skia.RRect.MakeRectXY(r, 8, 8), boya(CIZGI, 0.35, 1.5))
    # pencere ve ışık huzmesi
    pen = skia.Rect(-90, -220, 90, -90)
    c.drawRect(pen, boya(karisim(ZEMIN, "#FFFFFF", 0.4)))
    huzme = skia.Path()
    huzme.moveTo(-90, -90)
    huzme.lineTo(90, -90)
    huzme.lineTo(260, 300)
    huzme.lineTo(-40, 300)
    huzme.close()
    hp = boya("#FFFFFF", 0.13 + 0.03 * math.sin(t * 0.8))
    c.drawPath(huzme, hp)
    for x in (-45, 0, 45):
        c.drawLine(x, -220, x, -90, boya(CIZGI, 1, 7))
    c.drawRect(pen, boya(CIZGI, 1, KONTUR))
    # zemin gölgesi
    c.drawRect(skia.Rect(-420, 220, 420, 300), boya("#000000", 0.12))
    # parmaklık
    if parmaklik > 0:
        y_alt = -300 + 600 * parmaklik
        for x in range(-390, 400, 65):
            c.drawRect(skia.Rect(x - 7, -300, x + 7, y_alt), boya(METIN))
            c.drawRect(skia.Rect(x - 7, -300, x + 7, y_alt), boya(CIZGI, 1, 1.5))
        for y in (-250, y_alt - 40):
            if y < y_alt:
                c.drawRect(skia.Rect(-420, y - 8, 420, y + 8), boya(METIN))
    c.restore()
    c.drawRRect(skia.RRect.MakeRectXY(dis, 22, 22), boya(CIZGI, 1, KONTUR))
    c.restore()


# ---------------------------------------------------------------- mum ışığında masa


def mum(c: skia.Canvas, x: float, y: float, o: float, t: float) -> None:
    """Mum (taban (x, y)), titreyen alev ve sıcak ışık halesi."""
    c.save()
    c.translate(x, y)
    c.scale(o, o)
    titre = 1 + 0.06 * math.sin(t * 13) + 0.04 * math.sin(t * 7.3 + 1)
    hale = skia.Paint(AntiAlias=True)
    hale.setShader(skia.GradientShader.MakeRadial(
        skia.Point(0, -170), 420 * titre, [renk("#FFD27A", 0.45), renk("#FFD27A", 0.0)], [0, 1]))
    c.drawCircle(0, -170, 420 * titre, hale)
    c.drawOval(skia.Rect(-60, -12, 60, 12), boya(AHSAP_KOYU))
    c.drawRect(skia.Rect(-26, -150, 26, 0), boya(KARA))
    c.drawRect(skia.Rect(-26, -150, 26, 0), boya(CIZGI, 1, KONTUR))
    c.drawLine(0, -150, 0, -165, boya(CIZGI, 1, 3))
    alev = skia.Path()
    sal = 4 * math.sin(t * 9)
    alev.moveTo(0, -158)
    alev.cubicTo(-16, -175, -10, -200, sal, -222 * titre + 10)
    alev.cubicTo(10, -200, 16, -175, 0, -158)
    c.drawPath(alev, boya("#F6B33C"))
    ic = skia.Path()
    ic.moveTo(0, -160)
    ic.cubicTo(-7, -170, -5, -185, sal * 0.6, -195)
    ic.cubicTo(5, -185, 7, -170, 0, -160)
    c.drawPath(ic, boya("#FFF2C4"))
    c.restore()


def tuy_kalem(c: skia.Canvas, x: float, y: float, o: float = 1.0, aci: float = -35) -> None:
    """Tüy kalem; ucu (x, y)."""
    c.save()
    c.translate(x, y)
    c.rotate(aci)
    c.scale(o, o)
    tuy = skia.Path()
    tuy.moveTo(0, 0)
    tuy.cubicTo(20, -60, 60, -160, 40, -260)
    tuy.cubicTo(5, -200, -15, -90, 0, 0)
    c.drawPath(tuy, boya(KARA))
    c.drawPath(tuy, boya(CIZGI, 1, 2.4))
    c.drawLine(0, 0, 36, -230, boya(CIZGI, 1, 2))
    c.restore()


# ---------------------------------------------------------------- cetvel ve pusula


def cetvel(c: skia.Canvas, x0, y0, x1, y1, kalin: float = 46, alfa: float = 1.0) -> None:
    """(x0,y0)→(x1,y1) çizgisinin hemen altına yatan cetvel."""
    if alfa <= 0:
        return
    L = math.hypot(x1 - x0, y1 - y0)
    a = math.degrees(math.atan2(y1 - y0, x1 - x0))
    c.save()
    c.translate(x0, y0)
    c.rotate(a)
    r = skia.Rect(-40, 6, L + 40, 6 + kalin)
    golge(c, r, 6, 0.18 * alfa, 10, 4, 6)
    c.drawRRect(skia.RRect.MakeRectXY(r, 6, 6), boya(karisim(AHSAP, "#FFFFFF", 0.35), alfa))
    for i, x in enumerate(np.arange(-30, L + 31, 14)):
        h = 16 if i % 5 == 0 else 9
        c.drawLine(float(x), 6, float(x), 6 + h, boya(CIZGI, 0.8 * alfa, 1.5))
    c.drawRRect(skia.RRect.MakeRectXY(r, 6, 6), boya(CIZGI, alfa, 2.4))
    c.restore()


def pusula(c: skia.Canvas, cx: float, cy: float, r: float, ibre_aci: float, alfa: float = 1.0,
           yaylanma: float = 0.0) -> None:
    """Pusula gülü. ibre_aci: kuzeyden saat yönüne derece."""
    if alfa <= 0:
        return
    c.saveLayerAlpha(skia.Rect(cx - r * 1.4, cy - r * 1.4, cx + r * 1.4, cy + r * 1.4), int(255 * alfa))
    golge(c, skia.Rect(cx - r, cy - r, cx + r, cy + r), r, 0.2, 14, 4, 8)
    c.drawCircle(cx, cy, r, boya(KARA))
    c.drawCircle(cx, cy, r, boya(CIZGI, 1, KONTUR))
    c.drawCircle(cx, cy, r * 0.86, boya(CIZGI, 0.4, 1.5))
    for k in range(32):
        a = math.radians(k * 11.25)
        u = r * (0.12 if k % 8 == 0 else 0.07 if k % 2 == 0 else 0.04)
        c.drawLine(cx + math.sin(a) * (r * 0.86 - u), cy - math.cos(a) * (r * 0.86 - u),
                   cx + math.sin(a) * r * 0.86, cy - math.cos(a) * r * 0.86, boya(CIZGI, 0.8, 1.5))
    f = font("metin_kalin", r * 0.2)
    for harf, a in (("K", 0), ("D", 90), ("G", 180), ("B", 270)):
        ra = math.radians(a)
        yazi(c, harf, cx + math.sin(ra) * r * 0.66, cy - math.cos(ra) * r * 0.66 + r * 0.07, f, METIN)
    c.save()
    c.translate(cx, cy)
    c.rotate(ibre_aci + yaylanma)
    ib = skia.Path()
    ib.moveTo(0, -r * 0.55)
    ib.lineTo(r * 0.08, 0)
    ib.lineTo(-r * 0.08, 0)
    ib.close()
    c.drawPath(ib, boya(VURGU))
    ib2 = skia.Path()
    ib2.moveTo(0, r * 0.55)
    ib2.lineTo(r * 0.08, 0)
    ib2.lineTo(-r * 0.08, 0)
    ib2.close()
    c.drawPath(ib2, boya(METIN))
    c.restore()
    c.drawCircle(cx, cy, r * 0.05, boya(ZEMIN))
    c.drawCircle(cx, cy, r * 0.05, boya(CIZGI, 1, 2))
    c.restore()


def capa(c: skia.Canvas, x: float, y: float, boy: float, hex_: str = METIN) -> None:
    """Liman (çapa) işareti: daire içinde çapa."""
    c.drawCircle(x, y, boy, boya(ZEMIN))
    c.drawCircle(x, y, boy, boya(hex_, 1, 3))
    s = boy / 22
    p = boya(hex_, 1, 3 * s)
    c.drawCircle(x, y - 11 * s, 3.5 * s, p)
    c.drawLine(x, y - 7 * s, x, y + 12 * s, p)
    c.drawLine(x - 7 * s, y - 2 * s, x + 7 * s, y - 2 * s, p)
    yay = skia.Path()
    yay.moveTo(x - 12 * s, y + 3 * s)
    yay.quadTo(x, y + 20 * s, x + 12 * s, y + 3 * s)
    c.drawPath(yay, p)


# ---------------------------------------------------------------- kitap / atlas


def kitap(c: skia.Canvas, cx: float, cy: float, o: float, baslik: str, kapak: str,
          harita=None, don: float = 0.0) -> None:
    """Kapakta küçük harita olan kitap/atlas. harita(c, rect): kapak resmi çizen fonksiyon."""
    c.save()
    c.translate(cx, cy)
    c.rotate(don)
    c.scale(o, o)
    r = skia.Rect(-150, -200, 150, 200)
    golge(c, r, 10, 0.22, 18, 8, 12)
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect(-140, -192, 160, 208), 10, 10), boya(KARA))
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect(-140, -192, 160, 208), 10, 10), boya(CIZGI, 1, 2))
    yuvarlak_kutu(c, r, 10, kapak, CIZGI, KONTUR)
    c.drawRect(skia.Rect(-150, -200, -128, 200), boya("#000000", 0.12))
    f = font("baslik_kalin", 40)
    yazi(c, tr_buyuk(baslik), 8, -128, f, ETIKET_YAZI)
    hr = skia.Rect(-100, -88, 116, 72)
    c.drawRRect(skia.RRect.MakeRectXY(hr, 6, 6), boya(ZEMIN))
    if harita:
        c.save()
        c.clipRRect(skia.RRect.MakeRectXY(hr.makeInset(6, 6), 4, 4), True)
        harita(c, hr.makeInset(6, 6))
        c.restore()
    c.drawRRect(skia.RRect.MakeRectXY(hr, 6, 6), boya(CIZGI, 1, 2))
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect(-60, 112, 76, 122), 5, 5), boya(ETIKET_YAZI, 0.7))
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect(-40, 138, 56, 146), 4, 4), boya(ETIKET_YAZI, 0.5))
    c.restore()


# ---------------------------------------------------------------- T-O haritası


def to_haritasi(c: skia.Canvas, cx: float, cy: float, r: float, alfa: float = 1.0,
                yazilar: bool = True) -> None:
    """Orta Çağ T-O haritası: tepede doğu (Asya), solda Avrupa, sağda Afrika."""
    if alfa <= 0:
        return
    c.saveLayerAlpha(skia.Rect(cx - r * 1.3, cy - r * 1.3, cx + r * 1.3, cy + r * 1.3), int(255 * alfa))
    golge(c, skia.Rect(cx - r, cy - r, cx + r, cy + r), r, 0.2, 20, 6, 10)
    parsomen = karisim(AHSAP, "#FFFFFF", 0.62)
    c.drawCircle(cx, cy, r * 1.08, boya(parsomen))
    c.drawCircle(cx, cy, r * 1.08, boya(CIZGI, 1, KONTUR))
    c.drawCircle(cx, cy, r, boya(karisim(DENIZ, IKINCIL, 0.2)))
    c.drawCircle(cx, cy, r * 0.88, boya(karisim(parsomen, "#FFFFFF", 0.3)))
    su = boya(karisim(DENIZ, IKINCIL, 0.2), 1, r * 0.07)
    su.setStrokeCap(skia.Paint.kButt_Cap)
    c.drawLine(cx - r * 0.88, cy, cx + r * 0.88, cy, su)
    c.drawLine(cx, cy, cx, cy + r * 0.88, su)
    c.drawCircle(cx, cy, r * 0.88, boya(CIZGI, 1, 2.4))
    if yazilar:
        f = font("baslik", r * 0.14)
        yazi(c, "ASYA", cx, cy - r * 0.38, f, METIN)
        f2 = font("baslik", r * 0.11)
        yazi(c, "AVRUPA", cx - r * 0.44, cy + r * 0.46, f2, METIN)
        yazi(c, "AFRİKA", cx + r * 0.44, cy + r * 0.46, f2, METIN)
        c.drawCircle(cx, cy - r * 0.05, r * 0.05, boya(VURGU))
    c.restore()


# ---------------------------------------------------------------- abone / yorum / göz kırpma


def abone_dugmesi(c: skia.Canvas, cx: float, cy: float, o: float, basildi: float,
                  imlec: float = 0.0) -> None:
    """Abone ol düğmesi; basildi (0..1) ile 'ABONE OLUNDU'ya döner. imlec: el imleci ilerlemesi."""
    if o <= 0:
        return
    c.save()
    c.translate(cx, cy)
    c.scale(o, o)
    bas = 1 - 0.08 * math.sin(math.pi * min(1.0, basildi * 2.0)) if basildi > 0 else 1
    c.scale(bas, bas)
    dolgu = VURGU if basildi < 0.5 else METIN_ACIK
    metin = "ABONE OL" if basildi < 0.5 else "ABONE OLUNDU"
    f = font("metin_kalin", 40)
    g = f.measureText(metin) + 100
    r = skia.Rect(-g / 2, -40, g / 2, 40)
    golge(c, r, 40, 0.2, 14, 4, 6)
    c.drawRRect(skia.RRect.MakeRectXY(r, 40, 40), boya(dolgu))
    yazi(c, metin, 18, 14, f, ETIKET_YAZI)
    # zil
    c.save()
    c.translate(-g / 2 + 46, 0)
    c.rotate(14 * math.sin(basildi * 18) * (1 - basildi) if 0 < basildi < 1 else 0)
    zil = skia.Path()
    zil.moveTo(-14, 10)
    zil.cubicTo(-14, -20, 14, -20, 14, 10)
    zil.lineTo(18, 14)
    zil.lineTo(-18, 14)
    zil.close()
    c.drawPath(zil, boya(ETIKET_YAZI))
    c.drawCircle(0, 19, 4, boya(ETIKET_YAZI))
    c.restore()
    c.restore()
    if 0 < imlec:
        e = min(1.0, imlec)
        x = cx + 260 * (1 - e) + 40
        y = cy + 160 * (1 - e) + 22
        el = skia.Path()
        el.moveTo(x, y)
        el.lineTo(x, y + 52)
        el.lineTo(x + 14, y + 40)
        el.lineTo(x + 24, y + 62)
        el.lineTo(x + 32, y + 58)
        el.lineTo(x + 22, y + 37)
        el.lineTo(x + 40, y + 36)
        el.close()
        c.drawPath(el, boya(ZEMIN))
        c.drawPath(el, boya(CIZGI, 1, 2.6))


def yorum_balonu(c: skia.Canvas, x: float, y: float, metin: str, o: float, yazim: float = 1.0) -> None:
    """Yorum balonu; (x, y) kuyruğun ucu. yazim: harflerin yazılma oranı."""
    if o <= 0:
        return
    f = font("metin_yari", 40)
    g = f.measureText(metin) + 80
    c.save()
    c.translate(x, y)
    c.scale(o, o)
    r = skia.Rect(-40, -150, g - 40, -40)
    golge(c, r, 30, 0.18, 14, 4, 8)
    yol = skia.Path()
    yol.addRRect(skia.RRect.MakeRectXY(r, 30, 30))
    kuy = skia.Path()
    kuy.moveTo(0, 0)
    kuy.lineTo(10, -46)
    kuy.lineTo(50, -46)
    kuy.close()
    yol = skia.Op(yol, kuy, skia.PathOp.kUnion_PathOp) or yol
    c.drawPath(yol, boya(KARA))
    c.drawPath(yol, boya(CIZGI, 1, KONTUR))
    n = int(round(len(metin) * max(0.0, min(1.0, yazim))))
    yazi(c, metin[:n], 0, -80, f, METIN, hiza="sol")
    c.restore()


def goz_kirpan_yuz(c: skia.Canvas, x: float, y: float, r: float, kirp: float, alfa: float = 1.0) -> None:
    """Küçük, sıcak göz kırpan yüz. kirp (0..1): sağ göz kapanır."""
    if alfa <= 0:
        return
    c.saveLayerAlpha(skia.Rect(x - r * 1.5, y - r * 1.5, x + r * 1.5, y + r * 1.5), int(255 * alfa))
    c.drawCircle(x, y, r, boya("#F6C453"))
    c.drawCircle(x, y, r, boya(CIZGI, 1, KONTUR))
    c.drawCircle(x - r * 0.33, y - r * 0.2, r * 0.1, boya(CIZGI))
    if kirp < 0.5:
        c.drawOval(skia.Rect(x + r * 0.23, y - r * 0.3, x + r * 0.43, y - r * 0.3 + r * 0.2 * (1 - 2 * kirp) + 2),
                   boya(CIZGI))
    else:
        k = skia.Path()
        k.moveTo(x + r * 0.18, y - r * 0.18)
        k.quadTo(x + r * 0.33, y - r * 0.32, x + r * 0.48, y - r * 0.18)
        c.drawPath(k, boya(CIZGI, 1, 4))
    a = skia.Path()
    a.moveTo(x - r * 0.45, y + r * 0.2)
    a.quadTo(x, y + r * 0.62, x + r * 0.45, y + r * 0.2)
    c.drawPath(a, boya(CIZGI, 1, 4))
    c.drawCircle(x - r * 0.55, y + r * 0.18, r * 0.12, boya(VURGU, 0.35))
    c.drawCircle(x + r * 0.55, y + r * 0.18, r * 0.12, boya(VURGU, 0.35))
    c.restore()


# ---------------------------------------------------------------- uzay


def yildizlar(c: skia.Canvas, t: float, alfa: float = 1.0, W: float = 1920, H: float = 1080) -> None:
    rng = np.random.default_rng(21)
    n = 160
    xs, ys = rng.uniform(0, W, n), rng.uniform(0, H, n)
    rs, faz = rng.uniform(0.8, 2.6, n), rng.uniform(0, 6.28, n)
    for i in range(n):
        p = 0.45 + 0.55 * (0.5 + 0.5 * math.sin(t * 1.3 + faz[i]))
        c.drawCircle(float(xs[i] - t * 4 % W), float(ys[i]), float(rs[i]), boya(ZEMIN, alfa * p * 0.8))


# ---------------------------------------------------------------- resim (gravür)


@functools.lru_cache(maxsize=None)
def _resim(yol: str):
    return skia.Image.open(yol) if os.path.exists(yol) else None


def ton_filtresi(koyu: str = METIN, acik: str = ZEMIN, guc: float = 1.0) -> skia.ColorFilter:
    """Resmi iki renkli (duotone) yapar: koyu tonlar → koyu, açıklar → açık."""
    d = [x / 255 for x in rgb(koyu)]
    a = [x / 255 for x in rgb(acik)]
    lum = (0.299, 0.587, 0.114)
    m = []
    for i in range(3):
        k = (a[i] - d[i]) * guc
        sat = [k * lum[0], k * lum[1], k * lum[2]]
        m += sat + [0.0, d[i] * guc]
    m += [0, 0, 0, 1, 0]
    # guc<1: özgün renge karışım
    if guc < 1:
        ozgun = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0]
        m = [x + (o - x) * (1 - guc) if j % 5 != 4 else x for j, (x, o) in enumerate(zip(m, ozgun))]
    return skia.ColorFilters.Matrix(m)


def resim_ciz(c: skia.Canvas, yol: str, r: skia.Rect, alfa: float = 1.0, yakin: float = 1.0,
              odak: tuple[float, float] = (0.5, 0.4), ton: bool = True, cerceve: bool = True,
              yaricap: float = 14) -> bool:
    """Resmi dikdörtgeni dolduracak biçimde (kırparak) çizer. yakin: Ken Burns yakınlaşması.
    Resim yoksa False döner (çağıran siluet çizer)."""
    im = _resim(yol)
    if im is None or alfa <= 0:
        return im is not None
    golge(c, r, yaricap, 0.22 * alfa, 22, 8, 12)
    c.save()
    c.clipRRect(skia.RRect.MakeRectXY(r, yaricap, yaricap), True)
    oran = max(r.width() / im.width(), r.height() / im.height()) * yakin
    gw, gh = im.width() * oran, im.height() * oran
    x = r.left() + (r.width() - gw) * odak[0]
    y = r.top() + (r.height() - gh) * odak[1]
    p = skia.Paint(AntiAlias=True)
    p.setAlphaf(alfa)
    if ton:
        p.setColorFilter(ton_filtresi())
    c.drawImageRect(im, skia.Rect.MakeXYWH(x, y, gw, gh),
                    skia.SamplingOptions(skia.CubicResampler.Mitchell()), p)
    c.restore()
    if cerceve:
        c.drawRRect(skia.RRect.MakeRectXY(r, yaricap, yaricap), boya(CIZGI, alfa, KONTUR))
    return True


def siluet_portre(c: skia.Canvas, r: skia.Rect, alfa: float = 1.0, sakal: bool = True) -> None:
    """Resim bulunamazsa: gravür tarzı baş-omuz silueti, ince tarama çizgileri."""
    golge(c, r, 14, 0.2 * alfa, 22, 8, 12)
    c.save()
    c.clipRRect(skia.RRect.MakeRectXY(r, 14, 14), True)
    c.drawRect(r, boya(karisim(ZEMIN, AHSAP, 0.25), alfa))
    for k in range(0, int(r.height()), 9):
        c.drawLine(r.left(), r.top() + k, r.right(), r.top() + k - 30, boya(METIN, 0.08 * alfa, 1.2))
    cx, cy = r.centerX(), r.top() + r.height() * 0.42
    s = r.width() / 400
    yol = skia.Path()
    yol.addCircle(cx, cy, 78 * s)
    om = skia.Path()
    om.moveTo(cx - 170 * s, r.bottom())
    om.cubicTo(cx - 160 * s, cy + 110 * s, cx - 60 * s, cy + 80 * s, cx, cy + 80 * s)
    om.cubicTo(cx + 60 * s, cy + 80 * s, cx + 160 * s, cy + 110 * s, cx + 170 * s, r.bottom())
    om.close()
    c.drawPath(yol, boya(METIN, alfa))
    c.drawPath(om, boya(METIN, alfa))
    if sakal:
        sk = skia.Path()
        sk.moveTo(cx - 55 * s, cy + 30 * s)
        sk.quadTo(cx, cy + 170 * s, cx + 55 * s, cy + 30 * s)
        c.drawPath(sk, boya(METIN, alfa))
    c.restore()
    c.drawRRect(skia.RRect.MakeRectXY(r, 14, 14), boya(CIZGI, alfa, KONTUR))


_ = (AHSAP_KOYU, IKINCIL)
