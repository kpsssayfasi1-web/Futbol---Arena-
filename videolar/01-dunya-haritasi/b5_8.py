"""#01 — Bölüm 5, 6, 7 ve 8 sahneleri (gorsel-senaryo.md 5.x … 8.x)."""
from __future__ import annotations

import functools
import math
import os

import numpy as np
import skia
from shapely.geometry import shape
from shapely.ops import unary_union

from ayrinti import cizim as cz
from ayrinti import cizimler as il
from ayrinti import harita as hr
from ayrinti import karsilastirma as kx
from ayrinti import nesneler as nz
from ayrinti import projeksiyon as pj
from ayrinti.stil import (ISIK, CIZGI, DENIZ, H, IKINCIL, KARA, METIN, METIN_ACIK, VURGU, W, YUZEY,
                          ZEMIN, font)
from b_ortak import GORSEL, gb, geom, ic_ice, kam, nefes_payi, tek_cumle, vurgulu_ulke, yol

# ================================================================== BÖLÜM 5


def _mercator_kucuk(c, r):
    il.kucuk_harita(c, r)


def s5_yayginlik(c, t, s):
    """5.1: 'dünya haritası' denince akla gelen tek görüntü; kitaplar, duvarlar, atlaslar."""
    cz.zemin(c)
    t_tek = s.z("akla gelen tek görüntü")
    anlar = [s.z("Okul kitaplarına"), s.z("sınıf duvarlarına"), s.z("atlaslara basıldı")]
    kuc = cz.yumusak(cz.ilerleme(t, anlar[0] - 0.4, 0.8))
    p = cz.geri_yay(cz.ilerleme(t, s.t0 + 0.2, 0.7))
    if p > 0 and kuc < 1:
        c.save()
        c.translate(960, 500)
        o = p * (1 - 0.6 * kuc)
        c.scale(o, o)
        c.translate(0, -300 * kuc / max(o, 0.2))
        r = skia.Rect(-520, -300, 520, 300)
        cz.golge(c, r, 6, 0.2, 20, 8, 12)
        il.kucuk_harita(c, r)
        c.drawRect(r, cz.boya(CIZGI, 1, 3))
        c.restore()
        q = cz.geri_yay(cz.ilerleme(t, t_tek - 0.6, 0.5)) * (1 - kuc)
        cz.etiket(c, "“Dünya haritası”", 960, 900, 34, olcek=q)
    # üç nesne sırayla düşer
    for k in range(3):
        a = cz.ilerleme(t, anlar[k] - 0.2, 0.6)
        if a <= 0:
            continue
        x = 960 + (k - 1) * 520
        y = 560 - 500 * (1 - cz.yumusak_cikis(a)) ** 2
        don = (k - 1) * 6 * (1 - a) + (k - 1) * 3
        if k == 0:
            nz.kitap(c, x, y, 1.2, "Coğrafya", IKINCIL, _mercator_kucuk, don)
        elif k == 1:
            c.save()
            c.translate(x, y)
            c.rotate(don)
            c.translate(-x, -y)
            il.sinif_duvari(c, x, y, 1.05)
            c.restore()
        else:
            nz.kitap(c, x, y, 1.2, "Atlas", VURGU, _mercator_kucuk, don)
        cz.etiket(c, ["Okul kitapları", "Sınıf duvarları", "Atlaslar"][k], x, 900, 26, METIN,
                  olcek=cz.geri_yay(cz.ilerleme(t, anlar[k] + 0.2, 0.5)))


@functools.lru_cache(maxsize=None)
def _kusak_yolu(kosul: str) -> skia.Path:
    secilen = []
    for f in hr._ozellikler():
        if f["properties"]["ADM0_A3"] in ("ATA",):
            continue
        g = shape(f["geometry"]).buffer(0)
        lat = g.centroid.y
        if (kosul == "kuzey" and lat > 47) or (kosul == "ekvator" and abs(lat) < 14):
            secilen.append(g)
    return hr.geom_yolu(unary_union(secilen))


def s5_algi(c, t, s):
    """5.2: kuzey kırmızı, ekvator kuşağı soluk; aynı uzunluktaki ölçek çubukları kuzeye doğru uzar."""
    cz.zemin(c)
    kam_ = hr.kamera_akisi([(s.t0, kam(11, 18, 1.0)), (s.t1 + 0.6, kam(11, 20, 1.08))], t)
    hr.harita_ciz(c, kam_)
    t_k, t_e = s.z("Kuzeydeki ülkeler"), s.z("ekvatora yakın")
    pk = cz.yumusak(cz.ilerleme(t, t_k, 1.0))
    pe = cz.yumusak(cz.ilerleme(t, t_e, 1.0))
    if pe > 0:
        _, y0 = kam_.ekran(0, 14)
        _, y1 = kam_.ekran(0, -14)
        c.drawRect(skia.Rect(0, y0, W, y1), cz.boya(ZEMIN, 0.35 * pe))
        hr.yol_ciz(c, kam_, _kusak_yolu("ekvator"), METIN_ACIK, 0.12 * pe)
    if pk > 0:
        hr.yol_ciz(c, kam_, _kusak_yolu("kuzey"), VURGU, 0.42 * pk, VURGU, 1.2, 0.6 * pk)
    # ölçek çubukları (yerde aynı uzunluk)
    bas = s.z("dünyaya bakışımızı") - 0.3
    for k, lat in enumerate((0, 30, 50, 65)):
        q = cz.yumusak(cz.ilerleme(t, bas + 0.35 * k, 0.8))
        if q <= 0:
            continue
        L = 14 / math.cos(math.radians(lat))
        x0, y = kam_.ekran(-50 - L / 2, lat)
        x1, _ = kam_.ekran(-50 + L / 2, lat)
        x1 = x0 + (x1 - x0) * q
        c.drawLine(x0, y, x1, y, cz.boya(METIN, 1, 7))
        for x in (x0, x1):
            c.drawLine(x, y - 12, x, y + 12, cz.boya(METIN, 1, 4))
    cz.etiket(c, "Olduğundan büyük", 960, 110, 28, olcek=cz.geri_yay(cz.ilerleme(t, t_k + 0.4, 0.5)))
    cz.etiket(c, "Olduğundan küçük", 960, 980, 28, METIN_ACIK,
              olcek=cz.geri_yay(cz.ilerleme(t, t_e + 0.4, 0.5)))


def _cift_ok(c, cx: float, cy: float, alfa: float) -> None:
    """İki harita arasında karşılıklı iki ok (→ üstte, ← altta)."""
    p = cz.boya(VURGU, alfa, 7)
    for dy, yon in ((-22, 1), (22, -1)):
        y = cy + dy
        c.drawLine(cx - 42, y, cx + 42, y, p)
        uc = cx + 42 * yon
        c.drawLine(uc, y, uc - 16 * yon, y - 13, p)
        c.drawLine(uc, y, uc - 16 * yon, y + 13, p)


def s5_peters(c, t, s):
    """5.3 + 5.4: '1973 · Arno Peters'; Mercator Peters'e dönüşür; Afrika parlar;
    sonra iki harita yan yana: büyük tartışma."""
    cz.zemin(c)
    t_m = s.z("gerçek büyüklüklerini gösteren bir harita savundu") - 0.2
    a = cz.yumusak(cz.ilerleme(t, t_m, 3.0))
    t_af = s.z("Afrika'ya hak ettiği")
    t_tar = s.z("büyük bir tartışma")
    ayr = cz.yumusak(cz.ilerleme(t, t_tar - 0.4, 1.2))
    baslik = cz.yumusak(cz.ilerleme(t, s.t0, 0.6)) * (1 - ayr)
    if baslik > 0:
        f = font("baslik", 70)
        cz.kelime_kelime(c, "1973 · Arno Peters", 960, 120, f,
                         [s.t0 + 0.1, s.t0 + 0.25, s.z("Arno Peters"), s.z("Arno Peters") + 0.2],
                         t, METIN, vurgu={0}, alfa=baslik)
    pr = skia.Rect(230, 190, 1690, 1030)
    sag = skia.Rect(1000, 250, 1820, 800)
    r = skia.Rect(pr.left() + (sag.left() - pr.left()) * ayr, pr.top() + (sag.top() - pr.top()) * ayr,
                  pr.right() + (sag.right() - pr.right()) * ayr, pr.bottom() + (sag.bottom() - pr.bottom()) * ayr)
    af = cz.yumusak(cz.ilerleme(t, t_af, 0.8))
    nabiz = 0.75 + 0.25 * math.sin((t - t_af) * 3)
    vurg = [(geom("afrika"), VURGU, 0.55 * af * nabiz)] if af > 0 else []
    pj.SilindirikHarita(r).ciz(c, a, vurg)
    if ayr > 0:
        sol = skia.Rect(100, 250, 920, 800)
        sol = skia.Rect(sol.left() - 300 * (1 - ayr), sol.top(), sol.right() - 300 * (1 - ayr), sol.bottom())
        c.saveLayerAlpha(None, int(255 * ayr))
        pj.SilindirikHarita(sol, 82).ciz(c, 0.0)
        c.restore()
        cz.etiket(c, "Mercator", 510, 880, 28, METIN, olcek=cz.geri_yay(ayr))
        cz.etiket(c, "Peters", 1410, 880, 28, METIN, olcek=cz.geri_yay(ayr))
        cz.etiket(c, "Büyük tartışma", 960, 140, 34, olcek=cz.geri_yay(cz.ilerleme(t, t_tar, 0.5)))
        _cift_ok(c, 960, 525, ayr)
    elif af > 0:
        x, y = pj.SilindirikHarita(r).nokta(np.array([20.0]), np.array([2.0]), a)
        cz.etiket(c, "Afrika", float(x[0]), float(y[0]), 30, olcek=cz.geri_yay(cz.ilerleme(t, t_af + 0.2, 0.5)))


def s5_boston(c, t, s):
    """5.5: sınıf duvarında Mercator iner, yerine Peters asılır. 'Boston · 2017'."""
    cz.zemin(c)
    t_in = s.z("haritalarını indirip")
    t_as = s.z("yerine ülkelerin gerçek")
    inis = cz.yumusak(cz.ilerleme(t, t_in, 1.1))
    asil = cz.yumusak_cikis(cz.ilerleme(t, t_as, 1.0))

    def harita(c_, r):
        if inis < 1:
            c_.save()
            c_.translate(0, 260 * inis)
            c_.saveLayerAlpha(None, int(255 * (1 - inis)))
            il.kucuk_harita(c_, r)
            c_.restore()
            c_.restore()
        if asil > 0:
            c_.save()
            c_.translate(0, -260 * (1 - asil))
            c_.drawRect(r, cz.boya(ZEMIN))
            pj.SilindirikHarita(r.makeInset(-2, -2), 82).ciz(c_, 1.0)
            c_.restore()
    c.save()
    nefes_payi(c, t, genlik=0.012)
    o = 1.85 + 0.07 * cz.ilerleme(t, s.t0, max(1, s.t1 - s.t0))
    il.sinif_duvari(c, 960, 560, o, harita_ciz=harita)
    c.restore()
    t_yil = s.z("İki bin on yedi")
    cz.etiket(c, "Boston · 2017", 960, 95, 34, olcek=cz.geri_yay(cz.ilerleme(t, t_yil, 0.5)))
    cz.etiket(c, "Gerçek büyüklükler", 960, 1015, 28, METIN,
              olcek=cz.geri_yay(cz.ilerleme(t, t_as + 0.8, 0.5)))


def _sokak_haritasi(c, r: skia.Rect, t: float, rota: float, aci: float):
    c.drawRect(r, cz.boya(nz.karisim(KARA, YUZEY, 0.35)))
    cx, cy = r.centerX(), r.centerY()
    yol_p = cz.boya(ISIK, 1, 16)
    yol_p.setStrokeCap(skia.Paint.kButt_Cap)
    kenar = cz.boya(nz.karisim(YUZEY, METIN_ACIK, 0.4), 1, 20)
    kenar.setStrokeCap(skia.Paint.kButt_Cap)
    for p_ in (kenar, yol_p):
        for k in range(-3, 4):
            c.drawLine(cx + k * 70, r.top(), cx + k * 70, r.bottom(), p_)
            c.drawLine(r.left(), cy + k * 80, r.right(), cy + k * 80, p_)
    for i in range(-3, 3):
        for j in range(-3, 3):
            if (i + j) % 3 == 0:
                blok = skia.Rect(cx + i * 70 + 12, cy + j * 80 + 12, cx + i * 70 + 58, cy + j * 80 + 68)
                c.drawRRect(skia.RRect.MakeRectXY(blok, 4, 4), cz.boya(nz.karisim(DENIZ, KARA, 0.4)))
    # rota: aşağıdan kavşağa, sonra sağa
    yolu = skia.Path()
    yolu.moveTo(cx, r.bottom())
    yolu.lineTo(cx, cy)
    yolu.lineTo(r.right(), cy)
    c.drawPath(cz.kismi_yol(yolu, rota), cz.boya(VURGU, 1, 10))
    if aci > 0:
        yay = skia.Path()
        yay.addArc(skia.Rect(cx - 36, cy - 36, cx + 36, cy + 36), 90, -90 * aci)
        c.drawPath(yay, cz.boya(IKINCIL, 1, 5))
        c.drawRect(skia.Rect(cx, cy, cx + 22 * aci, cy + 22 * aci), cz.boya(IKINCIL, 1, 3))
    c.drawCircle(cx, r.bottom() - 40 + (cy - r.bottom() + 40) * min(1, rota * 1.8), 12, cz.boya(IKINCIL))
    c.drawCircle(cx, r.bottom() - 40 + (cy - r.bottom() + 40) * min(1, rota * 1.8), 12, cz.boya(ISIK, 1, 3))


def s5_telefon(c, t, s):
    """5.6: telefonda sokak haritası; kavşakta 90° dönüş."""
    cz.zemin(c)
    p = cz.geri_yay(cz.ilerleme(t, s.t0 + 0.1, 0.7))
    t_kav = s.z("bir kavşakta")
    t_90 = s.z("doksan derece")
    rota = cz.yumusak(cz.ilerleme(t, t_kav - 0.5, 2.2))
    aci = cz.yumusak(cz.ilerleme(t, t_90 - 0.2, 0.7))
    if p > 0:
        c.save()
        c.translate(760, 540)
        c.scale(p, p)
        c.rotate(-3 + 2 * math.sin(t * 0.6))
        nz_ekran = lambda c_, r_: _sokak_haritasi(c_, r_, t, rota, aci)  # noqa: E731
        il.telefon(c, 0, 0, 2.15, ekran_ciz=nz_ekran)
        c.restore()
    x0 = 1180
    cz.etiket(c, "Temeli Mercator", x0, 360, 30, hiza="sol",
              olcek=cz.geri_yay(cz.ilerleme(t, s.z("Onun da temeli"), 0.5)))
    cz.etiket(c, "Haklı bir sebeple", x0, 450, 26, METIN, hiza="sol",
              olcek=cz.geri_yay(cz.ilerleme(t, s.z("haklı bir sebeple"), 0.5)))
    cz.etiket(c, "Açılar doğru", x0, 540, 26, IKINCIL, hiza="sol",
              olcek=cz.geri_yay(cz.ilerleme(t, s.z("açıları doğru"), 0.5)))
    cz.sayac(c, t, t_90 - 0.1, 90, x0 + 170, 760, 170, ek="°", sure=0.9)


def s5_kure(c, t, s):
    """5.7: düz harita uzaklaştıkça küreye kıvrılır; '2018'."""
    cz.zemin(c)
    t_uz = s.z("iyice uzaklaştığınızda") - 0.4
    t_k = s.z("dünya artık düz") - 0.2
    KIV = 3.2
    uz = cz.yumusak(cz.ilerleme(t, t_uz, 2.0))
    a = cz.yumusak(cz.ilerleme(t, t_k, KIV))
    cer = skia.Rect(60 + 280 * uz, 120 + 150 * uz, W - 60 - 280 * uz, H - 60 - 150 * uz)
    if a < 1:
        pj.duz_kure_donusumu(c, a, cer, 960, 560, 330)
    else:
        pj.kure_ciz(c, 960, 560, 330, 11 + (t - t_k - KIV) * 9, 15)
    cz.etiket(c, "Google Haritalar · 2018", 960, 70, 30,
              olcek=cz.geri_yay(cz.ilerleme(t, s.z("İki bin on sekiz"), 0.5)))
    cz.etiket(c, "Dönen bir küre", 960, 1000, 28, METIN,
              olcek=cz.geri_yay(cz.ilerleme(t, s.z("dönen bir küre"), 0.5)))


s5_sorun = tek_cumle([("Sorun Mercator'da değil.", "sorun Mercator'da değil.", {2}, 84),
                      ("Sorun, onu tek doğru sanmamızda.", "Sorun, onu tek doğru sanmamızda.", {3, 4}, 84)])


# ================================================================== BÖLÜM 6

TUR_YAKIN = hr.Kamera.kutu(22, 33.5, 48, 44.5, pay=0.35)
AVRUPA = hr.Kamera.kutu(-26, 32, 52, 72, pay=0.04)
TUR_ALMANYA = hr.Kamera.kutu(-2, 32.5, 47, 58.5, pay=0.04)


def _tur_sonmus(d: float) -> skia.Path:
    """Türkiye'nin 'sönen' hâli: d=0 Mercator'daki şekli, d=1 gerçek boyu (ekvator ölçeği);
    şekil küre üzerinde ekvatora indirilip yeniden çizilir, sonra kendi yerine oturtulur."""
    g = gb("TUR")
    lon0, lat0 = g.merkez
    y, _ = g.yol(lon0, lat0 + (0.0 - lat0) * d, 1.0)
    b = hr.ulke_yolu("TUR").computeTightBounds()
    gb_ = y.computeTightBounds()
    out = skia.Path(y)
    out.offset(b.centerX() - gb_.centerX(), b.centerY() - gb_.centerY())
    return out


def s6_turkiye(c, t, s):
    """6.1 + 6.2: harita Türkiye'ye uçar, Türkiye kâğıttan kalkar; 'gerçek alanından' sözüyle
    bir balon gibi söner ve gerçek boyuna iner (Mercator hâli kesikli iz olarak kalır); %65."""
    cz.zemin(c)
    t_uz = s.z("Türkiye ekvatordan")
    t_def = s.z("gerçek alanından") - 0.2
    kam_ = kx.akis([(s.t0, kam(20, 20, 1.0)), (s.t0 + 2.2, TUR_YAKIN),
                    (s.t1 + 0.6, ic_ice(TUR_YAKIN, 1.05))], t)
    kam_ = kx.el(kam_, t)
    hr.harita_ciz(c, kam_)
    kx.spot(c, kam_, [hr.ulke_yolu("TUR")], cz.yumusak(cz.ilerleme(t, s.t0 + 0.8, 1.0)))
    p = cz.yumusak(cz.ilerleme(t, s.t0 + 1.2, 1.2))
    d = cz.yumusak(cz.ilerleme(t, t_def, 1.8))
    if d <= 0:
        nabiz = math.sin(math.pi * cz.ilerleme(t, t_uz - 0.2, 1.6))
        hazirlik = cz.yumusak(cz.ilerleme(t, t_def - 0.5, 0.5))
        hr.parlama(c, kam_, hr.ulke_yolu("TUR"), VURGU, 0.22 * p, 24)
        kx.kalkik(c, kam_, hr.ulke_yolu("TUR"), VURGU, max(0.6 * nabiz, hazirlik), 0.28 * p, 3.0,
                  iz_orani=p, alfa=1.0 if p > 0 else 0.0)
    else:
        kx.kalkik(c, kam_, hr.ulke_yolu("TUR"), VURGU, 0.0, 0.08 * (1 - d) + 0.04, 2.2,
                  alfa=0.5 + 0.5 * (1 - d), kesikli=True)
        otur = cz.ilerleme(t, t_def + 1.8, 0.4)
        renk_ = VURGU if d < 0.5 else IKINCIL
        b = kx.kalkik(c, kam_, _tur_sonmus(d), renk_, 1 - cz.yumusak(otur), 0.3, 3.2,
                      olcek=1 - 0.05 * math.sin(math.pi * otur))
        if otur > 0:
            kx.halka(c, b.centerX(), b.centerY(), cz.ilerleme(t, t_def + 1.8, 0.9),
                     r0=40, r1=b.width() * 0.45, renk_=IKINCIL)
    x, y = kam_.ekran(35.2, 46.5)
    y = max(y, 70.0)
    cz.etiket(c, "Mercator'da Türkiye", x, y, 26, olcek=cz.geri_yay(cz.ilerleme(t, t_uz, 0.5)))
    x2, y2 = kam_.ekran(35.2, 38.7)
    cz.etiket(c, "Gerçek boyu", x2, y2, 24, IKINCIL,
              olcek=cz.geri_yay(cz.ilerleme(t, t_def + 1.6, 0.5)))
    sx, sy = kam_.ekran(35.2, 33.2)
    o = cz.sayac(c, t, s.z("yüzde altmış beş"), 65, sx, sy, 150, onek="%", ek="", sure=1.0)
    if o > 0:
        cz.etiket(c, "Daha büyük görünüyor", sx, sy + 60, 24,
                  olcek=cz.geri_yay(cz.ilerleme(t, s.z("daha büyük görünüyor"), 0.5)))


KUZEY = ("NOR", "SWE", "FIN", "ISL", "GBR", "IRL", "DNK", "EST", "LVA", "LTU", "NLD", "DEU", "POL", "BLR")


def s6_avrupa(c, t, s):
    """6.3: Türkiye ile kuzey Avrupa aynı karede; kuzeydeki ülkeler sırayla 'şişerek'
    (küçükten yaylanarak büyür) belirir, kuzeye gittikçe renkleri koyulaşır."""
    cz.zemin(c)
    kam_ = kx.akis([(s.t0 - 0.6, TUR_YAKIN), (s.t0 + 1.6, AVRUPA), (s.t1 + 0.6, ic_ice(AVRUPA, 1.04))], t)
    kam_ = kx.el(kam_, t)
    hr.harita_ciz(c, kam_)
    yollar = [hr.ulke_yolu(k) for k in KUZEY]
    kx.spot(c, kam_, [hr.ulke_yolu("TUR")] + yollar, cz.yumusak(cz.ilerleme(t, s.t0 + 0.6, 0.9)))
    kx.kalkik(c, kam_, hr.ulke_yolu("TUR"), VURGU, 0.0, 0.28, 3.0)
    sirali = sorted(zip(KUZEY, yollar), key=lambda k: geom(k[0]).centroid.y)
    for k, (kod, y) in enumerate(sirali):
        lat = geom(kod).centroid.y
        p = cz.ilerleme(t, s.t0 + 1.0 + 0.09 * k, 0.7)
        if p <= 0:
            continue
        sis = (1 / math.cos(math.radians(lat))) ** 2
        o = cz.geri_yay(p)
        kx.kalkik(c, kam_, y, IKINCIL, 0.5 * (1 - cz.yumusak(p)), min(0.6, 0.09 * sis), 1.4,
                  olcek=0.45 + 0.55 * o)
    x, y = kam_.ekran(16, 66)
    cz.etiket(c, "Çok daha fazla şişkin", x, y, 26, IKINCIL,
              olcek=cz.geri_yay(cz.ilerleme(t, s.z("çok daha fazla şiştiği"), 0.5)))
    x, y = kam_.ekran(35, 36)
    cz.etiket(c, "Türkiye", x, y, 24, olcek=cz.geri_yay(cz.ilerleme(t, s.t0 + 0.6, 0.5)))
    q = cz.geri_yay(cz.ilerleme(t, s.z("olduğundan küçük algılıyoruz"), 0.5))
    cz.etiket(c, "Olduğundan küçük algılıyoruz", 960, 1010, 26, METIN, olcek=q)


ALMANYA_HEDEF = [(30.6, 39.4), (38.9, 38.8)]
BK_HEDEF = [(29.1, 39.3), (34.6, 39.2), (40.4, 38.9)]
UCUS = 1.3


def _sigan_kopyalar(c, kam_, t, kod, hedefler, t0, aralik, renk_, donus, alfa):
    """Ülke kopyaları gerçek yerlerinden kalkıp Türkiye'nin içine uçar; iner, halka yayılır.
    Her inişin anını döner (sayaç için)."""
    anlar = []
    for k, (lon, lat) in enumerate(hedefler):
        tb = t0 + aralik * k
        anlar.append(tb + UCUS)
        x = cz.yumusak(cz.ilerleme(t, tb, UCUS))
        if x <= 0 or alfa <= 0:
            continue
        g = gb(kod)
        kx.iz(c, kam_, g, (lon, lat), x, renk_, alfa * (1 - cz.ilerleme(t, tb + UCUS, 0.6)))
        kx.yankilar(c, kam_, g, (lon, lat), x, donus, renk_, 0.1, 2)
        y, _ = g.yol(lon, lat, x, donus)
        otur = cz.ilerleme(t, tb + UCUS, 0.35)
        b = kx.kalkik(c, kam_, y, renk_, (1 - cz.yumusak(otur)) * min(1.0, x * 4), 0.45, 2.4,
                      alfa=alfa, olcek=1 - 0.07 * math.sin(math.pi * otur))
        if otur > 0:
            kx.halka(c, b.centerX(), b.centerY(), cz.ilerleme(t, tb + UCUS, 0.7), 10, 120, renk_)
    return anlar


def s6_sigdir(c, t, s):
    """6.4 + 6.5: Almanya iki kez, Birleşik Krallık üç kez kendi yerinden kalkıp Türkiye'nin
    içine uçar; sayaç inişlerle birlikte artar; sonra kamera tüm dünyaya geri çekilir."""
    cz.zemin(c)
    t_de, t_uk = s.z("Almanya'nın iki katından"), s.z("Birleşik Krallık'ın ise")
    t_geri = s.z("Haritaya bir de bu gözle")
    kam_ = kx.akis([(s.t0 - 0.6, AVRUPA), (s.t0 + 0.8, TUR_ALMANYA),
                    (t_geri, ic_ice(TUR_ALMANYA, 1.04)), (t_geri + 3.2, kam(15, 25, 1.02))], t)
    kam_ = kx.el(kam_, t)
    hr.harita_ciz(c, kam_)
    gs = 1 - cz.yumusak(cz.ilerleme(t, t_geri + 0.5, 0.8))
    kx.spot(c, kam_, [hr.ulke_yolu("TUR"), hr.ulke_yolu("DEU"), hr.ulke_yolu("GBR")],
            cz.yumusak(cz.ilerleme(t, s.t0 + 0.2, 0.9)) * gs)
    kx.kalkik(c, kam_, hr.ulke_yolu("TUR"), VURGU, 0.0, 0.22, 3.0)
    de_sol = 1 - cz.yumusak(cz.ilerleme(t, t_uk - 0.3, 0.6))
    # kaynak ülkeler: anıldıklarında konturları çizilir, kopyalar onlardan kalkar
    p_de = cz.yumusak(cz.ilerleme(t, t_de - 0.6, 0.6)) * de_sol
    kx.kalkik(c, kam_, hr.ulke_yolu("DEU"), IKINCIL, 0.0, 0.12 * p_de, 2.2, alfa=p_de, kesikli=True)
    p_uk = cz.yumusak(cz.ilerleme(t, t_uk - 0.5, 0.6)) * gs
    kx.kalkik(c, kam_, hr.ulke_yolu("GBR"), nz.PORTAKAL_KOYU, 0.0, 0.12 * p_uk, 2.2, alfa=p_uk,
              kesikli=True)
    a_de = _sigan_kopyalar(c, kam_, t, "DEU", ALMANYA_HEDEF, t_de - 0.2, 0.55, IKINCIL, 0.0, de_sol)
    a_uk = _sigan_kopyalar(c, kam_, t, "GBR", BK_HEDEF, t_uk + 0.0, 0.45, nz.PORTAKAL, -90, gs)
    sx, sy = 1560, 300
    kx.adimli_sayac(c, t, a_de, sx, sy, 150, alfa=de_sol)
    kx.adimli_sayac(c, t, a_uk, sx, sy, 150, renk_=nz.PORTAKAL_KOYU, alfa=gs)
    cz.etiket(c, "Türkiye > 2 Almanya", 960, 110, 30,
              olcek=cz.geri_yay(cz.ilerleme(t, a_de[-1], 0.5)) * de_sol)
    cz.etiket(c, "Türkiye > 3 Birleşik Krallık", 960, 110, 30,
              olcek=cz.geri_yay(cz.ilerleme(t, a_uk[-1], 0.5)) * gs)
    q = cz.geri_yay(cz.ilerleme(t, s.z("her şey biraz farklı"), 0.5))
    cz.etiket(c, "Her şey biraz farklı", 960, 1000, 30, METIN, olcek=q)


# ================================================================== BÖLÜM 7

POSTER = hr.Kamera.kutu(-169, -58, 191, 84, pay=0.0)


def _poster(c, t, aci: float, olcek: float = 0.86, turkiye: float = 0.0):
    """Çerçeveli dünya haritası (afiş); merkez etrafında 'aci' derece döner."""
    k = hr.Kamera(POSTER.cx, POSTER.cy, POSTER.s * olcek)
    x0, y0 = k.ekran(-169, 84)
    x1, y1 = k.ekran(191, -58)
    r = skia.Rect(x0, y0, x1, y1)
    c.save()
    c.translate(W / 2, H / 2)
    c.rotate(aci)
    c.translate(-W / 2, -H / 2)
    cz.golge(c, r, 4, 0.22, 22, 8 * math.cos(math.radians(aci)), 12 * math.cos(math.radians(aci)))
    c.save()
    c.clipRect(r, True)
    hr.harita_ciz(c, k)
    if turkiye > 0:
        hr.parlama(c, k, hr.ulke_yolu("TUR"), VURGU, 0.4 * turkiye, 16)
        vurgulu_ulke(c, k, hr.ulke_yolu("TUR"), turkiye, 0.9)
    c.restore()
    c.drawRect(r, cz.boya(CIZGI, 1, 3))
    # kuzey oku
    nx, ny = r.right() - 70, r.top() + 90
    ok = skia.Path()
    ok.moveTo(nx, ny - 48)
    ok.lineTo(nx + 20, ny + 10)
    ok.lineTo(nx, ny)
    ok.lineTo(nx - 20, ny + 10)
    ok.close()
    c.drawCircle(nx, ny - 8, 46, cz.boya(ZEMIN, 0.9))
    c.drawPath(ok, cz.boya(VURGU))
    cz.yazi(c, "K", nx, ny + 44, font("metin_kalin", 26), METIN)
    c.restore()
    return r


def s7_kuzey(c, t, s):
    """7.2: harita yavaşça 180° döner; güney yukarıda kalır."""
    cz.zemin(c)
    t_d = s.z("Haritada kuzeyin") + 0.4
    aci = 180 * cz.yumusak(cz.ilerleme(t, t_d, 3.4))
    _poster(c, t, aci)
    cz.etiket(c, "Bir tercih", 960, 1030, 30, olcek=cz.geri_yay(cz.ilerleme(t, s.z("bir tercih"), 0.5)))


def s7_uzay(c, t, s):
    """7.3: uzayda dönen Dünya; yukarı/aşağı okları belirip kaybolur."""
    c.drawRect(skia.Rect(0, 0, W, H), cz.boya(METIN))
    nz.yildizlar(c, t)
    egim = 25 * cz.yumusak(cz.ilerleme(t, s.z("Dünya'nın"), 2.5))
    c.save()
    c.translate(960, 540)
    c.rotate(egim)
    c.translate(-960, -540)
    pj.kure_ciz(c, 960, 540, 300, 30 + (t - s.t0) * 16, 12, golge=False, kontur=ZEMIN)
    c.restore()
    t_ok = s.z("yukarı ya da aşağı")
    gor = cz.yumusak(cz.ilerleme(t, t_ok - 0.6, 0.5)) * (1 - cz.yumusak(cz.ilerleme(t, s.z("aşağı yok") + 0.3, 0.8)))
    if gor > 0:
        for sgn, yazi_ in ((-1, "Yukarı?"), (1, "Aşağı?")):
            y0 = 540 + sgn * 360
            c.drawLine(960, y0 - sgn * 40, 960, y0 + sgn * 40, cz.boya(ZEMIN, gor, 6))
            c.drawLine(960, y0 + sgn * 40, 940, y0 + sgn * 18, cz.boya(ZEMIN, gor, 6))
            c.drawLine(960, y0 + sgn * 40, 980, y0 + sgn * 18, cz.boya(ZEMIN, gor, 6))
            cz.etiket(c, yazi_, 1180, y0, 26, VURGU, alfa=gor)
    cz.etiket(c, "Bir alışkanlık", 960, 1000, 30,
              olcek=cz.geri_yay(cz.ilerleme(t, s.z("yerleşmiş bir alışkanlık"), 0.5)))


def s7_to(c, t, s):
    """7.4: Orta Çağ T-O haritası; tepede doğu."""
    cz.zemin(c)
    p = cz.geri_yay(cz.ilerleme(t, s.t0 + 0.1, 0.8))
    c.save()
    c.translate(960, 560)
    c.scale(p, p)
    c.rotate(3 * math.sin(t * 0.5))
    nz.to_haritasi(c, 0, 0, 330)
    c.restore()
    q = cz.geri_yay(cz.ilerleme(t, s.z("tepesinde doğu") - 0.2, 0.5))
    if q > 0:
        c.drawLine(960, 150, 960, 205, cz.boya(VURGU, 1, 6))
        cz.etiket(c, "Doğu", 960, 110, 34, olcek=q)
    cz.etiket(c, "Orta Çağ", 300, 540, 28, METIN, olcek=cz.geri_yay(cz.ilerleme(t, s.t0 + 0.4, 0.5)))


def s7_kelime(c, t, s):
    """7.5: ORYANTASYON ← ORIENT = DOĞU; yön bulmak = doğuyu bulmak."""
    cz.zemin(c)
    t_or = s.z("oryantasyon")
    t_yb = s.z("yani yön bulma")
    t_dogu = s.z("doğu anlamına")
    t_orient = s.z("orient")
    t_son = s.z("Yön bulmak,")
    f = font("baslik_kalin", 150)
    q = cz.ilerleme(t, t_or - 0.1, 0.6)
    if q > 0:
        e = cz.yumusak_cikis(q)
        cz.yazi(c, "ORYANTASYON", 960, 330 + 30 * (1 - e), f, METIN, e)
    cz.etiket(c, "Yön bulma", 960, 410, 28, METIN, olcek=cz.geri_yay(cz.ilerleme(t, t_yb, 0.5)))
    f2 = font("baslik_kalin", 110)
    for k, (metin, an, renk_) in enumerate((("ORIENT", t_orient, VURGU), ("=", t_orient + 0.3, METIN_ACIK),
                                             ("DOĞU", t_dogu, IKINCIL))):
        a = cz.ilerleme(t, an - 0.1, 0.5)
        if a > 0:
            o = cz.geri_yay(a)
            x = 960 + (k - 1) * 390
            c.save()
            c.translate(x, 640)
            c.scale(o, o)
            cz.yazi(c, metin, 0, 40, f2, renk_)
            c.restore()
    ok = cz.yumusak(cz.ilerleme(t, t_orient + 0.6, 0.6))
    if ok > 0:
        c.drawLine(570, 560, 570, 560 - 110 * ok, cz.boya(VURGU, 1, 6))
        c.drawLine(570, 450, 552, 472, cz.boya(VURGU, ok, 6))
        c.drawLine(570, 450, 588, 472, cz.boya(VURGU, ok, 6))
    son = s.kelimeler("kelimenin tam anlamıyla doğuyu bulmaktı.")
    cz.kelime_kelime(c, "Yön bulmak = doğuyu bulmak", 960, 900, font("baslik", 60),
                     [t_son, t_son + 0.3, son[2] - 0.15, son[3], son[4]], t, METIN, vurgu={3})


def s7_idrisi(c, t, s):
    """7.6: İdrisi'nin haritası (güney yukarıda); 'İdrisi · 1154'."""
    cz.zemin(c)
    p = cz.yumusak(cz.ilerleme(t, s.t0, 0.9))
    yak = 1.0 + 0.1 * cz.ilerleme(t, s.t0, max(1, s.t1 - s.t0))
    gw = 740
    r = skia.Rect(960 - gw / 2 - 260, 120, 960 + gw / 2 - 260, 120 + gw * 1395 / 1280 * 0.92)
    c.saveLayerAlpha(None, int(255 * p))
    if not nz.resim_ciz(c, os.path.join(GORSEL, "idrisi.jpg"), r, 1.0, yak, (0.5, 0.5), ton=False):
        nz.to_haritasi(c, r.centerX(), r.centerY(), r.width() * 0.42, yazilar=False)
    c.restore()
    x0 = 1160
    cz.kelime_kelime(c, "İdrisi · 1154", x0, 330, font("baslik", 80),
                     [s.z("İdrisi'nin") - 0.1, s.z("İdrisi'nin") + 0.05, s.z("İdrisi'nin") + 0.2], t, METIN,
                     hiza="sol", vurgu={2})
    cz.etiket(c, "On ikinci yüzyıl", x0, 410, 26, METIN, hiza="sol",
              olcek=cz.geri_yay(cz.ilerleme(t, s.t0 + 0.4, 0.5)))
    q = cz.geri_yay(cz.ilerleme(t, s.z("güney yukarıdaydı"), 0.5))
    if q > 0:
        cz.etiket(c, "Güney yukarıda", x0, 560, 34, hiza="sol", olcek=q)
        c.drawLine(x0 + 30, 680, x0 + 30, 620, cz.boya(VURGU, 1, 6))
        c.drawLine(x0 + 30, 620, x0 + 12, 642, cz.boya(VURGU, 1, 6))
        c.drawLine(x0 + 30, 620, x0 + 48, 642, cz.boya(VURGU, 1, 6))
        cz.yazi(c, "G", x0 + 70, 668, font("metin_kalin", 40), VURGU)


def s7_ters(c, t, s):
    """7.7: güney yukarıda modern dünya haritası; Türkiye vurgulu; 'Bakış açınız'."""
    cz.zemin(c)
    tr = cz.yumusak(cz.ilerleme(t, s.t0 + 0.8, 1.0))
    _poster(c, t, 180 + 2 * math.sin((t - s.t0) * 0.4), 0.86 + 0.02 * cz.ilerleme(t, s.t0, 8), tr)
    cz.etiket(c, "Bakış açınız", 960, 1030, 34, olcek=cz.geri_yay(cz.ilerleme(t, s.z("Bakış açınız") - 0.1, 0.5)))


def s7_geri(c, t, s):
    """7.8: harita yeniden normal hâline döner; tek cümle."""
    cz.zemin(c)
    aci = 180 * (1 - cz.yumusak(cz.ilerleme(t, s.t0 + 0.2, 2.6)))
    _poster(c, t, aci, 0.88)
    t_c = s.z("Gördüğümüz şey")
    perde = cz.yumusak(cz.ilerleme(t, t_c - 0.4, 0.8))
    if perde > 0:
        c.drawRect(skia.Rect(0, 0, W, H), cz.boya(ZEMIN, 0.86 * perde))
        f = font("baslik", 70)
        a1 = s.kelimeler("her zaman gerçeğin kendisi değil…")
        cz.kelime_kelime(c, "Gördüğümüz şey,", 960, 400, f, [t_c, t_c + 0.3], t, METIN)
        cz.kelime_kelime(c, "her zaman gerçeğin kendisi değil…", 960, 510, f, a1, t, METIN, vurgu={3})
        a2 = s.kelimeler("Bize nasıl gösterildiği.")
        cz.kelime_kelime(c, "Bize nasıl gösterildiği.", 960, 680, font("baslik_kalin", 90), a2, t, METIN,
                         vurgu={2})


# ================================================================== BÖLÜM 8

GRONLAND = hr.Kamera.kutu(-80, 57.5, -2, 85.5, pay=0.04)
GR_GENIS = hr.Kamera(GRONLAND.cx + 0.05, GRONLAND.cy - 0.18, GRONLAND.s * 0.62)


def s8_gronland(c, t, s):
    """8.1 + 8.2: Grönland ve göz kırpan yüz; abone düğmesi ve 'Bu neden böyle?' balonu."""
    cz.zemin(c)
    t_abone = s.z("abone olmayı")
    kam_ = hr.kamera_akisi([(s.t0, ic_ice(GRONLAND, 0.93)), (s.z("Eğer bu hikâye"), GRONLAND),
                            (s.z("Eğer bu hikâye") + 2.0, GR_GENIS), (s.t1 + 0.6, ic_ice(GR_GENIS, 1.04))], t)
    hr.harita_ciz(c, kam_)
    p = cz.yumusak(cz.ilerleme(t, s.t0 + 0.3, 1.0))
    kx.spot(c, kam_, [hr.ulke_yolu("GRL")], p)
    # Grönland nefes alır gibi kalkıp iner; gülümseme anında bir kez sıçrar
    nefes = 0.35 + 0.25 * math.sin(2 * math.pi * 0.25 * (t - s.t0))
    t_g = s.z("gülümseyin")
    sicra = math.sin(math.pi * cz.ilerleme(t, t_g, 0.7))
    kx.kalkik(c, kam_, hr.ulke_yolu("GRL"), VURGU, max(nefes * p, sicra), 0.2 * p, 3.0, iz_orani=p,
              alfa=1.0 if p > 0 else 0.0, olcek=1 + 0.03 * sicra)
    a = cz.geri_yay(cz.ilerleme(t, t_g - 0.3, 0.6))
    if a > 0:
        x, y = kam_.ekran(-14, 81)
        kirp = cz.ilerleme(t, t_g + 0.4, 0.15) * (1 - cz.ilerleme(t, t_g + 0.9, 0.15))
        c.save()
        c.translate(x, y)
        c.scale(a, a)
        nz.goz_kirpan_yuz(c, 0, 0, 56, kirp)
        c.restore()
    cz.etiket(c, "Artık sırrını biliyorsunuz", 960, 100, 28,
              olcek=cz.geri_yay(cz.ilerleme(t, s.z("Artık onun sırrını"), 0.5)))
    # alt bant: abone + yorum
    bant = cz.yumusak(cz.ilerleme(t, t_abone - 0.7, 0.6))
    if bant > 0:
        r = skia.Rect(0, H - 260 * bant, W, H)
        c.drawRect(r, cz.boya(ZEMIN, 0.92))
        c.drawLine(0, r.top(), W, r.top(), cz.boya(CIZGI, 0.4, 2))
        bas = cz.ilerleme(t, t_abone + 0.55, 0.5)
        imlec = cz.yumusak(cz.ilerleme(t, t_abone - 0.3, 0.8)) * (1 - cz.ilerleme(t, t_abone + 2.4, 0.4))
        abone_o = cz.geri_yay(cz.ilerleme(t, t_abone - 0.5, 0.5))
        nz.abone_dugmesi(c, 600, H - 130 * bant, abone_o, bas, imlec)
        t_y = s.z("Bu neden böyle?")
        yb = cz.geri_yay(cz.ilerleme(t, t_y - 0.4, 0.5))
        nz.yorum_balonu(c, 1100, H - 40 * bant, "Bu neden böyle?", yb, cz.ilerleme(t, t_y - 0.2, 0.9))
        cz.etiket(c, "Yorumlara yazın", 1400, H - 130 * bant + 0, 24, METIN,
                  olcek=cz.geri_yay(cz.ilerleme(t, s.z("yorumlara yazın"), 0.5)) * 0)


def s8_logo(c, t, s):
    """8.3: logo + 'Asıl hikâye ayrıntıda gizli.'"""
    cz.zemin(c)
    t0 = s.z("Çünkü unutmayın") - 0.1
    p = cz.ilerleme(t, t0, 1.1)
    cx, cy = W / 2, H / 2 - 90
    if p > 0:
        c.save()
        yol_ = skia.Path()
        yol_.addCircle(cx, cy, 340 * 0.55 * cz.yumusak_cikis(p))
        c.clipPath(yol_, doAntiAlias=True)
        cz.logo(c, cx, cy, 340 * (0.9 + 0.1 * cz.yumusak_cikis(p)), 1.0)
        c.restore()
    anlar = s.kelimeler("asıl hikâye,") + s.kelimeler("ayrıntıda gizli.")
    cz.kelime_kelime(c, "Asıl hikâye ayrıntıda gizli.", W / 2, H / 2 + 220, font("baslik", 72),
                     anlar, t, METIN, vurgu={2})


def bitis_ekrani(c, t, s):
    """8.4: 15 sn bitiş ekranı — iki video kutusu ve abone alanı için boş yer."""
    cz.zemin(c)
    p = cz.yumusak(cz.ilerleme(t, s.t0, 0.8))
    cz.logo(c, W / 2, 130, 120, p)
    cz.yazi(c, "Asıl hikâye ayrıntıda gizli.", W / 2, 245, font("metin_yari", 34), METIN_ACIK, p)
    for k in range(2):
        q = cz.yumusak_cikis(cz.ilerleme(t, s.t0 + 0.3 + 0.15 * k, 0.7))
        x = 160 + k * 880
        r = skia.Rect(x, 330 + 30 * (1 - q), x + 720, 735 + 30 * (1 - q))
        c.drawRRect(skia.RRect.MakeRectXY(r, 22, 22), cz.boya(YUZEY, 0.6 * q))
        kesik = cz.boya(CIZGI, 0.35 * q, 3)
        kesik.setPathEffect(skia.DashPathEffect.Make([16, 12], 0))
        c.drawRRect(skia.RRect.MakeRectXY(r, 22, 22), kesik)
    q = cz.yumusak_cikis(cz.ilerleme(t, s.t0 + 0.6, 0.7))
    c.drawCircle(W / 2, 895, 105, cz.boya(YUZEY, 0.6 * q))
    kesik = cz.boya(CIZGI, 0.35 * q, 3)
    kesik.setPathEffect(skia.DashPathEffect.Make([16, 12], 0))
    c.drawCircle(W / 2, 895, 105, kesik)


_ = (np, DENIZ, KARA, yol, nefes_payi)
