"""Ortak çizim araçları: zemin, yazı, yumuşak geçişler, logo, bölüm kartı."""
from __future__ import annotations

import functools
import math
import os

import numpy as np
import skia

from .stil import (BORDO, H, HARDAL, KAHVE, KREM, MARKA, W, font, renk,
                   tr_buyuk)

# ---------------------------------------------------------------- zaman eğrileri


def sinirla(x: float, a: float = 0.0, b: float = 1.0) -> float:
    return a if x < a else b if x > b else x


def ilerleme(t: float, bas: float, sure: float) -> float:
    return sinirla((t - bas) / sure) if sure > 0 else float(t >= bas)


def yumusak(x: float) -> float:
    """ease-in-out (kübik)"""
    x = sinirla(x)
    return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2


def yumusak_cikis(x: float) -> float:
    x = sinirla(x)
    return 1 - (1 - x) ** 3


def ara(a: float, b: float, x: float) -> float:
    return a + (b - a) * x


def solma(t: float, bas: float, son: float, giris: float = 0.5, cikis: float = 0.5) -> float:
    """[bas, son] aralığında görünürlük (yumuşak giriş/çıkış)."""
    g = yumusak(ilerleme(t, bas, giris)) if giris > 0 else float(t >= bas)
    c = 1 - yumusak(ilerleme(t, son - cikis, cikis)) if cikis > 0 else float(t < son)
    return min(g, c)


# ---------------------------------------------------------------- boya


def boya(hex_: str, alfa: float = 1.0, cizgi: float | None = None,
         yuvarlak: bool = True) -> skia.Paint:
    p = skia.Paint(AntiAlias=True, Color=renk(hex_, alfa))
    if cizgi is not None:
        p.setStyle(skia.Paint.kStroke_Style)
        p.setStrokeWidth(cizgi)
        if yuvarlak:
            p.setStrokeCap(skia.Paint.kRound_Cap)
            p.setStrokeJoin(skia.Paint.kRound_Join)
    return p


# ---------------------------------------------------------------- zemin


@functools.lru_cache(maxsize=1)
def kagit_dokusu() -> skia.Image:
    """Çok hafif kâğıt dokusu (krem zemin)."""
    rng = np.random.default_rng(7)
    taban = np.array([0xFA, 0xEE, 0xDD], np.float32)
    # düşük frekanslı lekeler + ince gren
    kucuk = rng.normal(0, 1, (H // 24 + 2, W // 24 + 2)).astype(np.float32)
    from PIL import Image
    leke = np.asarray(Image.fromarray(kucuk).resize((W, H), Image.BICUBIC))
    gren = rng.normal(0, 1, (H, W)).astype(np.float32)
    lif = np.asarray(Image.fromarray(rng.normal(0, 1, (H // 2, W // 8)).astype(np.float32))
                     .resize((W, H), Image.BILINEAR))
    deg = leke * 2.2 + gren * 1.6 + lif * 1.0
    # kenarlara doğru çok hafif koyulaşma (vinyet)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    v = ((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2
    deg -= np.clip(v - 0.6, 0, None) * 7
    rgb = np.clip(taban[None, None, :] + deg[..., None] * np.array([1, 1, 1.15]), 0, 255)
    rgba = np.dstack([rgb, np.full((H, W), 255, np.float32)]).astype(np.uint8)
    return skia.Image.fromarray(rgba, colorType=skia.kRGBA_8888_ColorType)


def zemin(c: skia.Canvas) -> None:
    c.drawImage(kagit_dokusu(), 0, 0)


# ---------------------------------------------------------------- yazı


def yazi_genisligi(metin: str, f: skia.Font, aralik: float = 0.0) -> float:
    if aralik:
        return sum(f.measureText(ch) for ch in metin) + aralik * (len(metin) - 1)
    return f.measureText(metin)


def yazi(c: skia.Canvas, metin: str, x: float, y: float, f: skia.Font,
         hex_: str = KAHVE, alfa: float = 1.0, hiza: str = "orta",
         aralik: float = 0.0, p: skia.Paint | None = None) -> float:
    """Metni (x, y) taban çizgisine yazar. hiza: sol/orta/sag. Genişliği döner."""
    p = p or boya(hex_, alfa)
    g = yazi_genisligi(metin, f, aralik)
    x0 = x - g / 2 if hiza == "orta" else x - g if hiza == "sag" else x
    if aralik:
        cx = x0
        for ch in metin:
            c.drawString(ch, cx, y, f, p)
            cx += f.measureText(ch) + aralik
    else:
        blob = skia.TextBlob.MakeFromShapedText(metin, f)
        if blob is None:
            c.drawString(metin, x0, y, f, p)
        else:
            # şekillendirici satırı üst kenardan başlatır: taban çizgisine kaydır
            c.drawTextBlob(blob, x0, y + f.getMetrics().fAscent, p)
    return g


def yazi_ortala_dikey(f: skia.Font) -> float:
    """Büyük harf yüksekliğinin yarısı: dikey ortalama için taban kaydırması."""
    m = f.getMetrics()
    return -m.fCapHeight / 2 if m.fCapHeight else -f.getSize() * 0.35


def yazilan_yazi(c: skia.Canvas, metin: str, x: float, y: float, f: skia.Font,
                 x_ilerleme: float, hex_: str = KAHVE, alfa: float = 1.0,
                 hiza: str = "sol", yumusaklik: float = 60.0) -> None:
    """Kalemle yazılıyor etkisi: soldan sağa yumuşak kenarlı açılma."""
    if x_ilerleme <= 0:
        return
    g = yazi_genisligi(metin, f)
    x0 = x - g / 2 if hiza == "orta" else x - g if hiza == "sag" else x
    sinir = x0 + (g + yumusaklik) * x_ilerleme
    m = f.getMetrics()
    ust, alt = y + m.fAscent - 20, y + m.fDescent + 20
    c.saveLayer(skia.Rect(x0 - 40, ust, x0 + g + 40, alt))
    yazi(c, metin, x0, y, f, hex_, alfa, "sol")
    maske = skia.Paint(BlendMode=skia.BlendMode.kDstIn)
    maske.setShader(skia.GradientShader.MakeLinear(
        [skia.Point(sinir - yumusaklik, 0), skia.Point(sinir, 0)],
        [skia.Color4f(0, 0, 0, 1).toColor(), skia.Color4f(0, 0, 0, 0).toColor()]))
    c.drawRect(skia.Rect(x0 - 40, ust, x0 + g + 40, alt), maske)
    c.restore()


# ---------------------------------------------------------------- yol araçları


def kismi_yol(yol: skia.Path, oran: float) -> skia.Path:
    """Yolun ilk 'oran' kadarını (tüm konturlar boyunca) döndürür."""
    if oran >= 1:
        return yol
    sonuc = skia.Path()
    if oran <= 0:
        return sonuc
    olc = skia.PathMeasure(yol, False)
    uzunluklar = []
    while True:
        uzunluklar.append(olc.getLength())
        if not olc.nextContour():
            break
    toplam = sum(uzunluklar)
    kalan = toplam * oran
    olc = skia.PathMeasure(yol, False)
    for u in uzunluklar:
        if kalan <= 0:
            break
        olc.getSegment(0, min(u, kalan), sonuc, True)
        kalan -= u
        if not olc.nextContour():
            break
    return sonuc


# ---------------------------------------------------------------- logo


@functools.lru_cache(maxsize=1)
def logo_resmi() -> skia.Image:
    return skia.Image.open(os.path.join(MARKA, "logo-saydam.png"))


def logo(c: skia.Canvas, cx: float, cy: float, boy: float, alfa: float = 1.0) -> None:
    if alfa <= 0:
        return
    im = logo_resmi()
    p = skia.Paint(AntiAlias=True)
    p.setAlphaf(alfa)
    c.drawImageRect(im, skia.Rect.MakeXYWH(cx - boy / 2, cy - boy / 2, boy, boy),
                    skia.SamplingOptions(skia.CubicResampler.Mitchell()), p)


def kose_logosu(c: skia.Canvas, alfa: float = 0.7) -> None:
    """Video boyunca sağ üst köşedeki saydam logo."""
    logo(c, W - 50 - 45, 50 + 45, 90, alfa)


# ---------------------------------------------------------------- kartlar


def bolum_karti(c: skia.Canvas, ad: str, t: float, sure: float = 2.0) -> None:
    """Krem zemin, ince bordo çizgi, ortada Cinzel bölüm adı."""
    zemin(c)
    f = font("baslik", 76)
    metin = tr_buyuk(ad)
    g = yazi_genisligi(metin, f, 6)
    while g > W - 260:
        f = font("baslik", f.getSize() - 4)
        g = yazi_genisligi(metin, f, 6)
    a = yumusak(ilerleme(t, 0.0, 0.6))
    cizgi = yumusak(ilerleme(t, 0.1, 1.0))
    y = H / 2
    yazi(c, metin, W / 2, y + yazi_ortala_dikey(f) * -1 - 6, f, BORDO, a, "orta", 6)
    yarim = (g / 2 + 40) * cizgi
    for dy in (-78, 70):
        c.drawLine(W / 2 - yarim, y + dy, W / 2 + yarim, y + dy, boya(BORDO, 0.85, 1.6))
    # küçük hardal elmaslar
    if cizgi > 0.95:
        for sx in (-1, 1):
            _elmas(c, W / 2 + sx * (yarim + 16), y - 78, 5, HARDAL, a)
            _elmas(c, W / 2 + sx * (yarim + 16), y + 70, 5, HARDAL, a)


def _elmas(c, x, y, r, hex_, alfa):
    p = skia.Path()
    p.moveTo(x, y - r)
    p.lineTo(x + r, y)
    p.lineTo(x, y + r)
    p.lineTo(x - r, y)
    p.close()
    c.drawPath(p, boya(hex_, alfa))


def tek_cumle(c: skia.Canvas, metin: str, t: float, boyut: float = 84,
              ad: str = "metin_yari", hex_: str = KAHVE) -> None:
    """Ekranda ortada tek cümle (sade sahne)."""
    zemin(c)
    f = font(ad, boyut)
    a = yumusak(ilerleme(t, 0.1, 0.9))
    y = H / 2 + f.getSize() * 0.3 + (1 - a) * 14
    yazi(c, metin, W / 2, y, f, hex_, a)
    g = yazi_genisligi(metin, f)
    cz = yumusak(ilerleme(t, 0.5, 1.0))
    c.drawLine(W / 2 - g * 0.18 * cz, y + 46, W / 2 + g * 0.18 * cz, y + 46, boya(BORDO, 0.9, 2))


def yuvarlak_kutu(c, r: skia.Rect, yaricap: float, dolgu: str | None, kontur: str | None,
                  kalinlik: float = 3.0, alfa: float = 1.0) -> None:
    rr = skia.RRect.MakeRectXY(r, yaricap, yaricap)
    if dolgu:
        c.drawRRect(rr, boya(dolgu, alfa))
    if kontur:
        c.drawRRect(rr, boya(kontur, alfa, kalinlik))


def golge(c, r: skia.Rect, yaricap: float, alfa: float = 0.18, bulanik: float = 18,
          dx: float = 6, dy: float = 10) -> None:
    p = boya(KAHVE, alfa)
    p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, bulanik / 2))
    c.drawRRect(skia.RRect.MakeRectXY(r.makeOffset(dx, dy), yaricap, yaricap), p)


__all__ = [n for n in dir() if not n.startswith("_")] + ["_elmas"]
_ = (math, KREM)
