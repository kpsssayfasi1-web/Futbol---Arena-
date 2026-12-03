"""Ortak çizim araçları: zemin, yazı, yumuşak geçişler, logo, bölüm kartı."""
from __future__ import annotations

import functools
import math
import os

import numpy as np
import skia

from .stil import (VURGU, ETIKET_YAZI, H, LOGO_RENK, METIN, ZEMIN, MARKA, W, font, koyu_tema, renk, rgb,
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
    taban = np.array(rgb(ZEMIN), np.float32)
    # düşük frekanslı lekeler + ince gren
    kucuk = rng.normal(0, 1, (H // 24 + 2, W // 24 + 2)).astype(np.float32)
    from PIL import Image
    leke = np.asarray(Image.fromarray(kucuk).resize((W, H), Image.BICUBIC))
    gren = rng.normal(0, 1, (H, W)).astype(np.float32)
    lif = np.asarray(Image.fromarray(rng.normal(0, 1, (H // 2, W // 8)).astype(np.float32))
                     .resize((W, H), Image.BILINEAR))
    deg = (leke * 2.2 + gren * 1.6 + lif * 1.0) * (0.6 if koyu_tema() else 1.0)
    # kenarlara doğru çok hafif koyulaşma (vinyet)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    v = ((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2
    deg -= np.clip(v - 0.6, 0, None) * (5 if koyu_tema() else 7)
    piksel = np.clip(taban[None, None, :] + deg[..., None] * np.array([1, 1, 1.15]), 0, 255)
    rgba = np.dstack([piksel, np.full((H, W), 255, np.float32)]).astype(np.uint8)
    return skia.Image.fromarray(rgba, colorType=skia.kRGBA_8888_ColorType)


def zemin(c: skia.Canvas) -> None:
    c.drawImage(kagit_dokusu(), 0, 0)


# ---------------------------------------------------------------- yazı


def yazi_genisligi(metin: str, f: skia.Font, aralik: float = 0.0) -> float:
    if aralik:
        return sum(f.measureText(ch) for ch in metin) + aralik * (len(metin) - 1)
    return f.measureText(metin)


def yazi(c: skia.Canvas, metin: str, x: float, y: float, f: skia.Font,
         hex_: str = METIN, alfa: float = 1.0, hiza: str = "orta",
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
                 x_ilerleme: float, hex_: str = METIN, alfa: float = 1.0,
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


def logo(c: skia.Canvas, cx: float, cy: float, boy: float, alfa: float = 1.0,
         renk_: str | None = None) -> None:
    if alfa <= 0:
        return
    im = logo_resmi()
    p = skia.Paint(AntiAlias=True)
    p.setAlphaf(alfa)
    p.setColorFilter(skia.ColorFilters.Blend(renk(renk_ or LOGO_RENK), skia.BlendMode.kSrcIn))
    c.drawImageRect(im, skia.Rect.MakeXYWH(cx - boy / 2, cy - boy / 2, boy, boy),
                    skia.SamplingOptions(skia.CubicResampler.Mitchell()), p)


def kose_logosu(c: skia.Canvas, alfa: float = 0.7) -> None:
    """Video boyunca sağ üst köşedeki saydam logo."""
    logo(c, W - 50 - 45, 50 + 45, 90, alfa)


# ---------------------------------------------------------------- kartlar


def bolum_karti(c: skia.Canvas, ad: str, t: float, no: int | None = None) -> None:
    """Modern bölüm kartı: küçük 'BÖLÜM N' etiketi, iri başlık kelime kelime yükselir,
    altında vurgu çubuğu süpürülür."""
    zemin(c)
    # okunurken de durağan kalmasın: başlık çok yavaş yaklaşır ve hafifçe sağa süzülür
    itme = yumusak_cikis(ilerleme(t, 0.0, 4.0))
    c.save()
    c.translate(180, H / 2)
    c.scale(1 + 0.035 * itme, 1 + 0.035 * itme)
    c.translate(-180 + 14 * itme, -H / 2)
    f = font("baslik_kalin", 104)
    kelimeler = tr_buyuk(ad).split()
    satirlar = satirla(kelimeler, f, W - 360)
    while len(satirlar) > 2 and f.getSize() > 60:
        f = font("baslik_kalin", f.getSize() - 8)
        satirlar = satirla(kelimeler, f, W - 360)
    sat_h = f.getSize() * 1.08
    y0 = H / 2 - (len(satirlar) - 1) * sat_h / 2 + f.getSize() * 0.36
    x0 = 180
    if no is not None:
        etiket(c, f"BÖLÜM {no}", x0, y0 - sat_h * 0.5 - 70, 30, VURGU,
               olcek=geri_yay(ilerleme(t, 0.0, 0.5)), hiza="sol")
    k = 0
    for i, satir in enumerate(satirlar):
        kelime_kelime(c, satir, x0, y0 + i * sat_h, f, [0.15 + 0.09 * (k + j) for j in range(len(satir))],
                      t, METIN, hiza="sol")
        k += len(satir)
    cubuk = yumusak(ilerleme(t, 0.35, 0.9))
    yb = y0 + (len(satirlar) - 1) * sat_h + 46
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect(x0, yb, x0 + 260 * cubuk, yb + 10), 5, 5), boya(VURGU))
    c.restore()


def satirla(kelimeler: list[str], f: skia.Font, genislik: float) -> list[list[str]]:
    satirlar, simdiki = [], []
    for k in kelimeler:
        aday = simdiki + [k]
        if simdiki and yazi_genisligi(" ".join(aday), f) > genislik:
            satirlar.append(simdiki)
            simdiki = [k]
        else:
            simdiki = aday
    if simdiki:
        satirlar.append(simdiki)
    return satirlar


def geri_yay(x: float, s: float = 1.6) -> float:
    """ease-out-back: hedefi biraz aşıp yerine oturur."""
    x = sinirla(x)
    return 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2


def kelime_kelime(c: skia.Canvas, kelimeler, x: float, y: float, f: skia.Font,
                  anlar: list[float], t: float, hex_: str = METIN, hiza: str = "orta",
                  sure: float = 0.45, yukselme: float = 34, vurgu: set | None = None,
                  vurgu_renk: str = VURGU, alfa: float = 1.0) -> float:
    """Kelimeler sırayla aşağıdan yükselerek belirir. anlar: her kelimenin başlangıcı.
    vurgu: kelime indeksleri; bu kelimelerin arkasında vurgu kalemi süpürülür."""
    if isinstance(kelimeler, str):
        kelimeler = kelimeler.split()
    bosluk = f.measureText(" ")
    gen = [yazi_genisligi(k, f) for k in kelimeler]
    toplam = sum(gen) + bosluk * (len(gen) - 1)
    cx = x - toplam / 2 if hiza == "orta" else x - toplam if hiza == "sag" else x
    m = f.getMetrics()
    for i, k in enumerate(kelimeler):
        p = ilerleme(t, anlar[i], sure)
        if p > 0:
            e = yumusak_cikis(p)
            if vurgu and i in vurgu:
                q = yumusak(ilerleme(t, anlar[i] + 0.15, 0.5))
                bh = m.fCapHeight or f.getSize() * 0.72
                r = skia.Rect(cx - 10, y - bh - f.getSize() * 0.12, cx - 10 + (gen[i] + 20) * q,
                              y + max(m.fDescent * 0.55, f.getSize() * 0.12))
                c.drawRRect(skia.RRect.MakeRectXY(r, 8, 8), boya(vurgu_renk, 0.95 * alfa))
                renk_ = ETIKET_YAZI if q > 0.5 else hex_
            else:
                renk_ = hex_
            yazi(c, k, cx, y + (1 - e) * yukselme, f, renk_, e * alfa, "sol")
        cx += gen[i] + bosluk
    return toplam


def etiket(c: skia.Canvas, metin: str, x: float, y: float, boyut: float = 30,
           dolgu: str = VURGU, yazi_renk: str | None = None, olcek: float = 1.0,
           hiza: str = "orta", alfa: float = 1.0) -> None:
    """Yuvarlak köşeli renkli etiket (hap) içinde büyük harfli kısa yazı. (x, y) = merkez/sol-orta."""
    if olcek <= 0 or alfa <= 0:
        return
    f = font("metin_kalin", boyut)
    metin = tr_buyuk(metin)
    ara = boyut * 0.12
    g = yazi_genisligi(metin, f, ara)
    pw, ph = g + boyut * 1.1, boyut * 1.7
    c.save()
    ox = x if hiza == "orta" else x + pw / 2
    c.translate(ox, y)
    c.scale(olcek, olcek)
    r = skia.Rect(-pw / 2, -ph / 2, pw / 2, ph / 2)
    c.drawRRect(skia.RRect.MakeRectXY(r, ph / 2, ph / 2), boya(dolgu, alfa))
    yazi(c, metin, 0, boyut * 0.36, f, yazi_renk or ETIKET_YAZI, alfa, "orta", ara)
    c.restore()


@functools.lru_cache(maxsize=1)
def _toz_noktalari():
    rng = np.random.default_rng(3)
    n = 70
    return (rng.uniform(0, W, n), rng.uniform(0, H, n), rng.uniform(0.8, 2.6, n),
            rng.uniform(4, 16, n), rng.uniform(0, 6.28, n), rng.uniform(0.05, 0.16, n))


def toz(c: skia.Canvas, t: float, alfa: float = 1.0) -> None:
    """Havada süzülen ince toz zerreleri (ortam hareketi)."""
    xs, ys, rs, hiz, faz, al = _toz_noktalari()
    renk_ = METIN if koyu_tema() else METIN
    for i in range(len(xs)):
        x = (xs[i] + t * hiz[i] * 1.3 + 18 * math.sin(t * 0.3 + faz[i])) % (W + 40) - 20
        y = (ys[i] - t * hiz[i] + 12 * math.cos(t * 0.25 + faz[i])) % (H + 40) - 20
        parla = 0.6 + 0.4 * math.sin(t * 0.8 + faz[i] * 3)
        c.drawCircle(x, y, rs[i], boya(renk_, al[i] * parla * alfa * (1 if koyu_tema() else 0.5)))


def _elmas(c, x, y, r, hex_, alfa):
    p = skia.Path()
    p.moveTo(x, y - r)
    p.lineTo(x + r, y)
    p.lineTo(x, y + r)
    p.lineTo(x - r, y)
    p.close()
    c.drawPath(p, boya(hex_, alfa))


def tek_cumle(c: skia.Canvas, metin: str, t: float, boyut: float = 92,
              vurgu: set | None = None, anlar: list[float] | None = None) -> None:
    """Ekranda ortada tek cümle: kelimeler sırayla yükselir, seçili kelimeler vurgulanır."""
    zemin(c)
    f = font("baslik", boyut)
    kelimeler = metin.split()
    satirlar = satirla(kelimeler, f, W - 300)
    sat_h = boyut * 1.2
    y0 = H / 2 - (len(satirlar) - 1) * sat_h / 2 + boyut * 0.35
    k = 0
    for i, satir in enumerate(satirlar):
        an = anlar[k:k + len(satir)] if anlar else [0.1 + 0.1 * (k + j) for j in range(len(satir))]
        vv = {j - k for j in (vurgu or set()) if k <= j < k + len(satir)}
        kelime_kelime(c, satir, W / 2, y0 + i * sat_h, f, an, t, METIN, vurgu=vv)
        k += len(satir)


def yuvarlak_kutu(c, r: skia.Rect, yaricap: float, dolgu: str | None, kontur: str | None,
                  kalinlik: float = 3.0, alfa: float = 1.0) -> None:
    rr = skia.RRect.MakeRectXY(r, yaricap, yaricap)
    if dolgu:
        c.drawRRect(rr, boya(dolgu, alfa))
    if kontur:
        c.drawRRect(rr, boya(kontur, alfa, kalinlik))


def golge(c, r: skia.Rect, yaricap: float, alfa: float = 0.18, bulanik: float = 18,
          dx: float = 6, dy: float = 10) -> None:
    p = boya("#000000", alfa * 0.8)
    if (bulanik / 2) > 0:
        p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, bulanik / 2))
    c.drawRRect(skia.RRect.MakeRectXY(r.makeOffset(dx, dy), yaricap, yaricap), p)


def sayac(c: skia.Canvas, t: float, t0: float, hedef: int, x: float, y: float, boy: float,
          onek: str = "", ek: str = "×", sure: float = 0.8, alfa: float = 1.0,
          renk_: str = VURGU) -> float:
    """Sayarak beliren iri rakam (1 → hedef), yerine otururken hafif yaylanır.
    Yaylanma ölçeğini döner (0: henüz görünmüyor)."""
    p = ilerleme(t, t0, sure)
    if p <= 0 or alfa <= 0:
        return 0.0
    n = max(1, round(1 + (hedef - 1) * yumusak_cikis(p)))
    o = geri_yay(ilerleme(t, t0, 0.55))
    c.save()
    c.translate(x, y)
    c.scale(o, o)
    f = font("baslik_kalin", boy)
    metin = f"{onek}{n}{ek}"
    hale = boya(ZEMIN, 0.85 * alfa, boy * 0.12)
    yazi(c, metin, 0, 0, f, p=hale)
    yazi(c, metin, 0, 0, f, renk_, alfa)
    c.restore()
    return o


__all__ = [n for n in dir() if not n.startswith("_")] + ["_elmas"]
_ = (math, ZEMIN)
