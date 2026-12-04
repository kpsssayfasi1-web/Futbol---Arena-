"""Uzun videodan dikey (1080×1920) YouTube Shorts üretimi (her videoda kullanılır).

Bir Shorts, uzun videonun bir ya da birkaç parçasından (video zamanı aralıkları) oluşur.
Görüntü yeniden çizilir (sıkıştırılmış videodan kesilmez, keskin kalır):
- üstte iri kanca başlığı (bir satırı mercan kutuda),
- ortada uzun videonun yatay görüntüsü, yuvarlak köşeli bir pano içinde,
- altında kelime kelime ilerleyen iri altyazı (Shorts sessiz izlenir),
- en altta logo ve "TAMAMI KANALDA" etiketi, panonun altında ince ilerleme çubuğu.
Parçalar arasında uzun videodaki gibi "içinden geçerek" yumuşak geçiş yapılır.
Ses, uzun videonun son miksinden (konuşma + müzik) kesilir ve −14 LUFS'e getirilir.

Videoya özel tanım videolar/NN-*/shorts.py içinde SHORTS listesidir:
    {"ad": "turkiye", "baslik": [("TÜRKİYE", False), ("NE KADAR BÜYÜK?", True)],
     "parcalar": [(354.4, 383.95)]}
"""
from __future__ import annotations

import math
import multiprocessing as mp
import os
import re
import subprocess

import numpy as np
import skia

from . import cizim as cz
from . import zamanlama as zm
from .stil import DENIZ, ETIKET_YAZI, FPS, GOLGE, H, METIN, VURGU, W, ZEMIN, font, tr_buyuk

SW, SH = 1080, 1920                       # dikey kare
PANO_Y = 520                              # yatay görüntünün üst kenarı
PANO_O = 0.64                             # yatay görüntünün ölçeği: iki yandan ~%6 kırpılır
PANO = skia.Rect.MakeXYWH(0, PANO_Y, SW, H * PANO_O)
PANO_X = (SW - W * PANO_O) / 2            # kırpılmış görüntünün sol kenarı
GECIS = 0.35                              # parçalar arası geçiş (sn)
ALT_Y = PANO.bottom() + 175               # altyazı taban çizgisi
ALT_GEN = 880                             # altyazı en geniş
NOKTALAMA = re.compile(r"[…,.;:]+$")


# ---------------------------------------------------------------- zaman eşleme


def hazirla(tanim: dict) -> dict:
    """Parça (a0, a1) ya da (a0, a1, kay) olabilir. kay: kırpma penceresinin yatay kayması
    (uzun video pikseli; artı değer görüntüyü sağa iter, sol kenardaki öğe kesilmesin)."""
    return {**tanim, "parcalar": [tuple(p[:2]) for p in tanim["parcalar"]],
            "kay": [p[2] if len(p) > 2 else 0.0 for p in tanim["parcalar"]]}


def parca_baslari(parcalar: list[tuple[float, float]]) -> list[float]:
    """Her parçanın Shorts zamanındaki başlangıcı."""
    bas, t = [], 0.0
    for a0, a1 in parcalar:
        bas.append(t)
        t += a1 - a0
    return bas


def sure(parcalar) -> float:
    return sum(a1 - a0 for a0, a1 in parcalar)


def video_ani(parcalar, T: float) -> tuple[int, float]:
    """Shorts anı T → (parça no, uzun video anı)."""
    for i, (s, (a0, a1)) in enumerate(zip(parca_baslari(parcalar), parcalar)):
        if T < s + (a1 - a0) or i == len(parcalar) - 1:
            return i, a0 + (T - s)
    raise ValueError(T)


def gorsel_sinir(v, a0: float, a1: float) -> tuple[float, float]:
    """Parçanın görüntüsü, uzun videonun sahne geçişlerine taşmasın: parça bir geçişin
    ortasında başlıyorsa yeni sahnenin tam göründüğü ana, geçiş başlamadan bitmiyorsa
    geçişten hemen önceki ana sabitlenir (ses aynen akar, görüntü bir an durur)."""
    g0, g1 = a0, a1
    for sh in v.sahne_listesi:
        if sh.gecis <= 0:
            continue
        if sh.t0 - sh.gecis <= a0 < sh.t0:
            g0 = sh.t0
        # yalnızca parçanın sonuna denk gelen geçiş (yeni sahne tam görünmeden biter)
        if a0 < sh.t0 - sh.gecis <= a1 < sh.t0 + 1.0:
            g1 = min(g1, sh.t0 - sh.gecis - 1.0 / FPS)
    return g0, max(g0, g1)


def kelime_zamanlari(v, parcalar) -> list[tuple[float, float, str, bool]]:
    """[(bas, son, kelime, öbek sonu mu)] Shorts zamanında; yalnızca parçalara düşenler."""
    sonuc = []
    for s, (a0, a1) in zip(parca_baslari(parcalar), parcalar):
        for o in v.obekler:
            i = 0
            kelimeler = o.metin.split()
            for n, k in enumerate(kelimeler):
                j = o.metin.find(k, i)
                i = j + len(k)
                tb = v.v_zaman(zm.obek_ici_zaman(o, j), o.bolum)
                te = v.v_zaman(zm.obek_ici_zaman(o, i), o.bolum)
                if a0 - 0.05 <= tb < a1 - 0.1:
                    sonuc.append((s + tb - a0, s + min(te, a1) - a0, k, n == len(kelimeler) - 1))
    return sorted(sonuc)


def obekle(kelimeler, en_cok: int = 3, harf: int = 17) -> list[tuple[float, float, list]]:
    """Kelimeleri ekranda birlikte duracak kısa gruplara ayırır: [(bas, son, [(b, e, yazi)])]."""
    gruplar, grup = [], []
    for b, e, k, son in kelimeler:
        yazi = tr_buyuk(NOKTALAMA.sub("", k))
        if not yazi:
            continue
        uzun = sum(len(x[2]) + 1 for x in grup) + len(yazi)
        if grup and (len(grup) >= en_cok or uzun > harf):
            gruplar.append(grup)
            grup = []
        grup.append((b, e, yazi))
        if son or re.search(r"[.?!…:]$", k):
            gruplar.append(grup)
            grup = []
    if grup:
        gruplar.append(grup)
    sonuc = []
    for n, g in enumerate(gruplar):
        bit = g[-1][1] + 0.35
        if n + 1 < len(gruplar):
            bit = min(bit, gruplar[n + 1][0][0])
        sonuc.append((g[0][0], max(bit, g[-1][1]), g))
    return sonuc


# ---------------------------------------------------------------- çizim


def _zemin(c: skia.Canvas, T: float) -> None:
    c.drawRect(skia.Rect(0, 0, SW, SH), cz.boya(METIN))
    for x, y, r, renk_, a, hz in ((250, 380, 620, VURGU, 0.20, 0.21),
                                  (860, 1560, 700, DENIZ, 0.12, 0.17)):
        x += 60 * math.sin(hz * T)
        y += 40 * math.cos(hz * 1.3 * T)
        p = skia.Paint(AntiAlias=True)
        p.setShader(skia.GradientShader.MakeRadial(
            (x, y), r, [cz.renk(renk_, a), cz.renk(renk_, 0.0)], [0.0, 1.0]))
        c.drawCircle(x, y, r, p)


def _satir_fontu(metin: str, en_boy: float, gen: float) -> skia.Font:
    f = font("baslik_kalin", en_boy)
    g = cz.yazi_genisligi(metin, f)
    return f if g <= gen else font("baslik_kalin", en_boy * gen / g)


def baslik(c: skia.Canvas, satirlar: list[tuple[str, bool]], T: float) -> None:
    """Kanca başlığı: satırlar sırayla yükselir; kutulu satır yaylanarak gelir.
    Blok, üst boşlukla pano arasında dikeyde ortalanır."""
    alan = PANO_Y - 40 - 150
    olcek = 1.0
    for _ in range(2):  # blok alana sığmazsa tüm satırlar birlikte küçülür
        fontlar = [_satir_fontu(m, (124 if k else 112) * olcek, 900 if k else 960)
                   for m, k in satirlar]
        adimlar = [f.getSize() * (1.1 if k else 0.92) + (40 if k else 8)
                   for f, (_, k) in zip(fontlar, satirlar)]
        olcek *= min(1.0, alan / sum(adimlar))
    y = 150.0 + max(0.0, (alan - sum(adimlar)) / 2)
    for n, ((metin, kutulu), f) in enumerate(zip(satirlar, fontlar)):
        boy = f.getSize()
        y += boy * (1.1 if kutulu else 0.92)
        p = cz.ilerleme(T, 0.08 + 0.12 * n, 0.45)
        if p <= 0:
            y += 40 if kutulu else 8
            continue
        kay = 40 * (1 - cz.yumusak_cikis(p))
        if kutulu:
            g = cz.yazi_genisligi(metin, f)
            o = 0.6 + 0.4 * cz.geri_yay(p)
            c.save()
            c.translate(SW / 2, y - boy * 0.35)
            c.rotate(-3)
            c.scale(o, o)
            c.translate(-SW / 2, -(y - boy * 0.35))
            r = skia.Rect(SW / 2 - g / 2 - 26, y - boy * 0.84, SW / 2 + g / 2 + 26, y + boy * 0.17)
            gp = cz.boya(GOLGE, 0.35 * p)
            gp.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 12))
            c.drawRRect(skia.RRect.MakeRectXY(r.makeOffset(8, 12), 18, 18), gp)
            c.drawRRect(skia.RRect.MakeRectXY(r, 18, 18), cz.boya(VURGU, min(1, p * 2)))
            cz.yazi(c, metin, SW / 2, y - boy * 0.03, f, ETIKET_YAZI, alfa=min(1, p * 2))
            c.restore()
            y += 40
        else:
            cz.yazi(c, metin, SW / 2, y + kay, f, ZEMIN, alfa=min(1, p * 2))
            y += 8


def pano(c: skia.Canvas, v, parcalar, kaylar, T: float) -> None:
    """Uzun videonun görüntüsü; parça başında öncekinden içinden geçerek geçiş."""
    i, t = video_ani(parcalar, T)
    g0, g1 = gorsel_sinir(v, *parcalar[i])
    t_gor = min(max(t, g0), g1)
    rr = skia.RRect.MakeRectXY(PANO, 28, 28)
    gp = cz.boya(GOLGE, 0.45)
    gp.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 26))
    c.drawRRect(skia.RRect.MakeRectXY(PANO.makeOffset(0, 18), 28, 28), gp)
    c.save()
    c.clipRRect(rr, True)
    c.translate(PANO_X, PANO.top())
    c.scale(PANO_O, PANO_O)
    k_yeni = kaylar[i]
    a = 1.0
    if i > 0:
        a = cz.yumusak(cz.ilerleme(t - parcalar[i][0], 0.0, GECIS))
    if a < 1:
        c.save()
        c.translate(kaylar[i - 1], 0)
        _olcekle(c, 1 + 0.05 * a)
        c.drawRect(skia.Rect(-W, 0, 2 * W, H), cz.boya(ZEMIN))
        v.kare_ciz(c, gorsel_sinir(v, *parcalar[i - 1])[1])
        c.restore()
        c.saveLayerAlpha(None, int(round(a * 255)))
        _olcekle(c, 0.96 + 0.04 * a)
    c.translate(k_yeni, 0)
    c.drawRect(skia.Rect(-W, 0, 2 * W, H), cz.boya(ZEMIN))
    v.kare_ciz(c, t_gor)
    if a < 1:
        c.restore()
    c.restore()


def _olcekle(c: skia.Canvas, o: float) -> None:
    c.translate(W / 2, H / 2)
    c.scale(o, o)
    c.translate(-W / 2, -H / 2)


def altyazi(c: skia.Canvas, gruplar, T: float) -> None:
    """Etkin grup; söylenmekte olan kelimenin arkasında mercan vurgu."""
    for b, e, g in gruplar:
        if not (b <= T < e):
            continue
        f = font("baslik_kalin", 90)
        bosluk = f.measureText(" ")
        gen = sum(cz.yazi_genisligi(x[2], f) for x in g) + bosluk * (len(g) - 1)
        o = min(1.0, ALT_GEN / gen)
        p = cz.ilerleme(T, b, 0.18)
        c.save()
        c.translate(SW / 2, ALT_Y - 28)
        oo = o * (0.85 + 0.15 * cz.geri_yay(p))
        c.scale(oo, oo)
        c.translate(-SW / 2, -(ALT_Y - 28))
        x = SW / 2 - gen / 2
        for kb, ke, yazi in g:
            kg = cz.yazi_genisligi(yazi, f)
            if kb <= T:
                konus = kb <= T < max(ke, kb + 0.12) or (T >= ke and yazi == g[-1][2])
                if konus:
                    r = skia.Rect(x - 14, ALT_Y - 70, x + kg + 14, ALT_Y + 16)
                    c.drawRRect(skia.RRect.MakeRectXY(r, 14, 14), cz.boya(VURGU))
                cz.yazi(c, yazi, x, ALT_Y, f, ZEMIN, hiza="sol")
            else:
                cz.yazi(c, yazi, x, ALT_Y, f, ZEMIN, alfa=0.35, hiza="sol")
            x += kg + bosluk
        c.restore()
        return


def alt_bilgi(c: skia.Canvas, T: float, toplam: float) -> None:
    # ilerleme çubuğu (panonun hemen altında)
    y = PANO.bottom() + 22
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect(60, y, SW - 60, y + 8), 4, 4), cz.boya(ZEMIN, 0.15))
    c.drawRRect(skia.RRect.MakeRectXY(
        skia.Rect(60, y, 60 + (SW - 120) * min(1.0, T / toplam), y + 8), 4, 4), cz.boya(VURGU))
    cz.logo(c, 120, 1555, 92, 0.95, ZEMIN)
    cz.etiket(c, "TAMAMI KANALDA", 186, 1555, 34, ZEMIN, METIN, hiza="sol")


def kare(c: skia.Canvas, v, tanim: dict, gruplar, T: float) -> None:
    """tanim: hazirla() ile düzenlenmiş Shorts tanımı."""
    parcalar = tanim["parcalar"]
    _zemin(c, T)
    baslik(c, tanim["baslik"], T)
    pano(c, v, parcalar, tanim["kay"], T)
    altyazi(c, gruplar, T)
    alt_bilgi(c, T, sure(parcalar))


# ---------------------------------------------------------------- üretim


def _isci(args):
    klasor, n, k0, k1, cikti = args
    from .motor import Video
    v = Video(klasor)
    tanim = hazirla(v.shorts[n])
    gruplar = obekle(kelime_zamanlari(v, tanim["parcalar"]))
    dizi = np.zeros((SH, SW, 4), np.uint8)
    yuzey = skia.Surface(dizi)
    c = yuzey.getCanvas()
    ff = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{SW}x{SH}",
         "-r", str(FPS), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv",
         "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-tune", "animation",
         "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709",
         "-color_trc", "bt709", "-g", str(FPS * 2), cikti], stdin=subprocess.PIPE)
    for k in range(k0, k1):
        kare(c, v, tanim, gruplar, k / FPS)
        yuzey.flushAndSubmit()
        ff.stdin.write(dizi.tobytes())
    ff.stdin.close()
    if ff.wait() != 0:
        raise RuntimeError("ffmpeg kodlama hatası")
    return cikti


def kare_png(v, n: int, T: float, yol: str) -> None:
    """Tek dikey kare önizleme."""
    tanim = hazirla(v.shorts[n])
    gruplar = obekle(kelime_zamanlari(v, tanim["parcalar"]))
    dizi = np.zeros((SH, SW, 4), np.uint8)
    yuzey = skia.Surface(dizi)
    kare(yuzey.getCanvas(), v, tanim, gruplar, T)
    yuzey.makeImageSnapshot().save(yol)


def _ses(ses_yolu: str, parcalar, cikti: str) -> None:
    """Parçaları son miksten keser (uçlarda kısa yumuşatma), uç uca ekler, −14 LUFS."""
    zincir, etiketler = [], []
    for i, (a0, a1) in enumerate(parcalar):
        d = a1 - a0
        zincir.append(f"[0:a]atrim={a0:.3f}:{a1:.3f},asetpts=PTS-STARTPTS,"
                      f"afade=t=in:d=0.06,afade=t=out:st={d - 0.12:.3f}:d=0.12[p{i}]")
        etiketler.append(f"[p{i}]")
    son = sure(parcalar)
    zincir.append("".join(etiketler) + f"concat=n={len(parcalar)}:v=0:a=1,"
                  f"afade=t=out:st={son - 0.6:.3f}:d=0.6,"
                  "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", ses_yolu, "-filter_complex",
                    ";".join(zincir), "-map", "[a]", "-c:a", "pcm_s16le", cikti], check=True)


def uret(klasor: str, ses_yolu: str, cikti_kl: str, no: str, isci: int = 4) -> list[str]:
    """Tanımlı tüm Shorts'ları üretir; cikti/NN-shorts-K-ad.mp4 yollarını döner."""
    from .motor import Video
    v = Video(klasor)
    yollar = []
    for n, tanim in enumerate(map(hazirla, v.shorts)):
        ad = os.path.join(cikti_kl, f"{no}-shorts-{n + 1}-{tanim['ad']}")
        k1 = int(round(sure(tanim["parcalar"]) * FPS))
        adim = max(FPS * 3, k1 // (isci * 3) + 1)
        isler = [(klasor, n, a, min(k1, a + adim), f"{ad}.{a:06d}.mp4") for a in range(0, k1, adim)]
        with mp.get_context("spawn").Pool(isci) as havuz:
            list(havuz.imap(_isci, isler))
        liste = f"{ad}.liste.txt"
        with open(liste, "w") as f:
            f.writelines(f"file '{x[4]}'\n" for x in isler)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", liste,
                        "-c", "copy", f"{ad}.goruntu.mp4"], check=True)
        _ses(ses_yolu, tanim["parcalar"], f"{ad}.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{ad}.goruntu.mp4", "-i", f"{ad}.wav",
                        "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                        "-shortest", "-movflags", "+faststart", f"{ad}.mp4"], check=True)
        for x in isler:
            os.remove(x[4])
        for x in (liste, f"{ad}.goruntu.mp4", f"{ad}.wav"):
            os.remove(x)
        print(f"  shorts {n + 1}: {ad}.mp4 ({k1 / FPS:.1f} sn)", flush=True)
        yollar.append(f"{ad}.mp4")
    return yollar
