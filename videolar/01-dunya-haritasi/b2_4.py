"""#01 — Bölüm 2, 3 ve 4 sahneleri (gorsel-senaryo.md 2.x, 3.x, 4.x)."""
from __future__ import annotations

import math
import os

import numpy as np
import skia

from ayrinti import cizim as cz
from ayrinti import cizimler as il
from ayrinti import harita as hr
from ayrinti import karsilastirma as kx
from ayrinti import nesneler as nz
from ayrinti import projeksiyon as pj
from ayrinti.stil import (ISIK, CIZGI, DENIZ, H, IKINCIL, KARA, METIN, METIN_ACIK, VURGU, W, ZEMIN,
                          font)
from b_ortak import (DUNYA, GORSEL, gb, gercek_boy_sahnesi, ic_ice, kam, kutu, nefes_payi,
                     tek_cumle, vurgulu_ulke, yol)

# ================================================================== BÖLÜM 2


s2_alaska = gercek_boy_sahnesi(
    "alaska", "BRA", kutu(-192, -37, -28, 75),
    "Haritada Alaska'ya", "Brezilya ile", "Ama Brezilya", (-55, -8),
    "Alaska", "Brezilya", 5, "beş kat", "Brezilya ≈ 5 Alaska")

s2_iskandinavya = gercek_boy_sahnesi(
    "iskandinavya", "IND", kutu(-12, 3, 104, 73),
    "İskandinavya'ya bakın", "Hindistan'dan bile", "Oysa Hindistan", (78, 22),
    "İskandinavya", "Hindistan", 3, "üç kat", "Hindistan ≈ 3 İskandinavya")

s2_cin = gercek_boy_sahnesi(
    "GRL", "CHN", kutu(-78, 15, 140, 85.5),
    "Şimdi Grönland'ı", "Çin'in yanına", "Gerçekte ise Çin", (100, 36),
    "Grönland", "Çin", 4, "dört kattan", "Çin > 4 Grönland")

s2_rusya = gercek_boy_sahnesi(
    "RUS", "afrika", kutu(-22, -38, 194, 83),
    "Rusya mı?", "Afrika'yı ezip", "Gerçekte ise Afrika", (21, 8),
    "Rusya", "Afrika", 2, "iki kat", "Afrika ≈ 2 Rusya", kaynak_pay=0.5)

ANT_ALT = hr.Kamera(float(hr.harita_x(11)), float(hr.merc_y(-85)) + 1080 / 2 / (DUNYA.s * 1.0) - 0.04,
                    DUNYA.s * 1.0)
AVRUPA_YAN = hr.Kamera.kutu(-88, 18, 66, 78, pay=0.04)


def s2_antarktika(c, t, s):
    """2.6: kamera aşağı iner, dev beyaz Antarktika kalkar; küre üzerinde Avrupa'nın yanına
    uçar ve gerçek boyuna iner (iz, solan kopyalar, iniş halkası)."""
    cz.zemin(c)
    t_ant, t_gercek, t_ok = s.z("Antarktika."), s.z("Ama gerçekte Avrupa'dan"), s.z("o kadar.")
    KAY = 2.6
    hedef = (-44.0, 47.0)
    kam_ = kx.akis([
        (s.t0, kam(11, 20, 1.0)),
        (s.z("Haritanın tabanına") + 1.2, ANT_ALT),
        (t_gercek - 0.2, ic_ice(ANT_ALT, 1.03)),
    ], t)
    if t > t_gercek - 0.2:
        x = cz.yumusak(cz.ilerleme(t, t_gercek - 0.2, KAY + 0.4))
        kam_ = kx.ucus(ic_ice(ANT_ALT, 1.03), AVRUPA_YAN, x, 0.15)
        kam_ = ic_ice(kam_, 1 + 0.04 * cz.yumusak(cz.ilerleme(t, t_gercek + KAY, max(1.0, s.t1 - t_gercek - KAY))))
    kam_ = kx.el(kam_, t)
    hr.harita_ciz(c, kam_)
    gb_ = gb("ATA", False)
    kx.spot(c, kam_, [yol("ATA"), yol("avrupa")], cz.yumusak(cz.ilerleme(t, t_ant - 0.9, 0.9)))
    kay = cz.yumusak(cz.ilerleme(t, t_gercek, KAY))
    p = cz.yumusak(cz.ilerleme(t, t_ant - 0.8, 1.4))
    if kay <= 0:
        nabiz = math.sin(math.pi * cz.ilerleme(t, t_ant - 0.2, 1.6))
        hazirlik = cz.yumusak(cz.ilerleme(t, t_gercek - 0.5, 0.5))
        hr.parlama(c, kam_, yol("ATA"), VURGU, 0.2 * p, 26)
        b = kx.kalkik(c, kam_, yol("ATA"), VURGU, max(0.6 * nabiz, hazirlik), 0.22 * p, 3.0,
                      iz_orani=p, alfa=1.0 if p > 0 else 0.0)
        ax, ay = b.centerX(), min(b.top() + 120, H - 120)
    else:
        y, _ = gb_.yol(hedef[0], hedef[1], kay, 0)
        if kx.kutupta(y):
            # kopya hâlâ kutbu kapsıyor (Mercator'da sonsuz şerit olurdu): asıl şekil kalkık kalır
            b = kx.kalkik(c, kam_, yol("ATA"), VURGU, 1.0, 0.22, 3.0)
        else:
            kx.kalkik(c, kam_, yol("ATA"), VURGU, 0.0, 0.04, 1.8, alfa=0.4 * (1 - kay) + 0.2,
                      kesikli=True)
        kx.iz(c, kam_, gb_, hedef, kay, alfa=1 - cz.ilerleme(t, t_gercek + KAY + 0.5, 0.8))
        kx.yankilar(c, kam_, gb_, hedef, kay)
        otur = cz.ilerleme(t, t_gercek + KAY, 0.4)
        if not kx.kutupta(y):
            b = kx.kalkik(c, kam_, y, VURGU, 1 - cz.yumusak(otur), 0.3, 3.0,
                          olcek=1 - 0.06 * math.sin(math.pi * otur))
        if otur > 0:
            kx.halka(c, b.centerX(), b.centerY(), cz.ilerleme(t, t_gercek + KAY, 0.9),
                     r1=max(b.width(), b.height()) * 0.9)
        ax, ay = b.centerX(), max(60.0, b.top() - 30)
        pa = cz.yumusak(cz.ilerleme(t, t_gercek + KAY * 0.6, 0.9))
        be = kx.kalkik(c, kam_, yol("avrupa"), IKINCIL, 0.0, 0.16 * pa, 2.6, iz_orani=pa,
                       alfa=1.0 if pa > 0 else 0.0)
        cz.etiket(c, "Avrupa", be.centerX(), max(60.0, be.top() - 28), 26, IKINCIL,
                  olcek=cz.geri_yay(pa))
    cz.etiket(c, "Antarktika", ax, ay, 30, olcek=cz.geri_yay(cz.ilerleme(t, t_ant, 0.5)))
    q = cz.geri_yay(cz.ilerleme(t, t_ok - 0.6, 0.6))
    if q > 0:
        cz.etiket(c, "Avrupa'dan biraz büyük", 960, 1010, 28, olcek=q)


def _obek_bas(v, bolum: int, bas: str, sira: int = 0) -> float:
    """Metni 'bas' ile başlayan sıra'ncı öbeğin video anı (aynı söz birkaç kez geçince)."""
    bulunan = [o for o in v.obekler if o.bolum == bolum and o.metin.startswith(bas)]
    o = bulunan[min(sira, len(bulunan) - 1)]
    return v.v_zaman(o.bas, bolum)


def _kare(c, kam_, lon, lat, d, en, boy, p, renk_=VURGU):
    """Yerde 2d derecelik kare. en/boy (0..1): Mercator şişmesinin ne kadarı uygulansın."""
    if p <= 0:
        return
    k = 1 / math.cos(math.radians(lat))
    dx = d * (1 + (k - 1) * en)
    y0, y1 = float(hr.merc_y(0)), float(hr.merc_y(d))
    dy_eq = (y1 - y0)
    dy_m = (float(hr.merc_y(lat + d)) - float(hr.merc_y(lat - d))) / 2
    dy = dy_eq + (dy_m - dy_eq) * boy
    x0, _ = kam_.ekran(lon - dx, lat)
    x1, _ = kam_.ekran(lon + dx, lat)
    _, ym = kam_.ekran(lon, lat)
    hy = dy * kam_.s
    o = cz.geri_yay(p)
    cx_ = (x0 + x1) / 2
    gw, gh = (x1 - x0) / 2 * o, hy * o
    r = skia.Rect(cx_ - gw, ym - gh, cx_ + gw, ym + gh)
    c.drawRect(r, cz.boya(renk_, 0.22))
    c.drawRect(r, cz.boya(renk_, 0.95, 2.4))


def s2_ekvator(c, t, s):
    """2.7: ekvator çizgisi; kuzeye ve güneye doğru büyüyen eşit kareler (sözlerle)."""
    cz.zemin(c)
    kam_ = hr.kamera_akisi([(s.t0, kam(11, 8, 0.98)), (s.t1 + 0.6, kam(11, 8, 1.06))], t)
    hr.harita_ciz(c, kam_)
    t_ekv = s.z("Bir yer ekvatordan")
    v = s.v
    anlar = [t_ekv + 0.6, s.z("haritada o kadar şişiyor"), s.kelimeler("ülkeler büyüyor,")[1],
             _obek_bas(v, 2, "büyüyor,", 0), _obek_bas(v, 2, "büyüyor…", 0)]
    # ekvator
    p = cz.yumusak(cz.ilerleme(t, t_ekv - 0.3, 1.2))
    if p > 0:
        x0, y = kam_.ekran(-169, 0)
        x1, _ = kam_.ekran(191, 0)
        c.drawLine(x0, y, x0 + (x1 - x0) * p, y, cz.boya(VURGU, 0.9, 3.5))
        lx, ly = kam_.ekran(-150, 0)
        cz.etiket(c, "Ekvator", lx, ly - 34, 24, olcek=cz.geri_yay(cz.ilerleme(t, t_ekv + 0.3, 0.5)))
    satirlar = [(0,), (20, -20), (40, -40), (58, -58), (72,)]
    for k, enlemler in enumerate(satirlar):
        for lat in enlemler:
            for j, lon in enumerate(range(-140, 181, 40)):
                q = cz.ilerleme(t, anlar[k] + 0.04 * j, 0.5)
                sis = cz.yumusak(cz.ilerleme(t, anlar[k] + 0.25, 0.9))
                _kare(c, kam_, lon, lat, 4.0, sis, sis, q)


s2_hata = tek_cumle([("Bu bir hata değil.", "Bu bir hata değil.", {3}, 112),
                     ("Bilerek verilmiş bir karar.", "bilerek verilmiş bir karar.", {3}, 70)])


# ================================================================== BÖLÜM 3


def s3_kure_kagit(c, t, s):
    """3.1: dönen küre ve yanında boş kâğıt; 'nasıl sığdırırsınız?'"""
    cz.zemin(c)
    p = cz.yumusak_cikis(cz.ilerleme(t, s.t0, 0.9))
    pj.kure_ciz(c, 620, 540, 290 * (0.8 + 0.2 * p), 20 + (t - s.t0) * 14, 18, alfa=p)
    q = cz.geri_yay(cz.ilerleme(t, s.t0 + 0.4, 0.7))
    if q > 0:
        c.save()
        c.translate(1330, 540)
        c.rotate(-4 + 2 * math.sin(t * 0.7))
        c.scale(q, q)
        r = skia.Rect(-230, -300, 230, 300)
        cz.golge(c, r, 6, 0.2, 18, 8, 12)
        c.drawRect(r, cz.boya(nz.karisim(ZEMIN, ISIK, 0.6)))
        c.drawRect(r, cz.boya(CIZGI, 1, 3))
        a = cz.geri_yay(cz.ilerleme(t, s.z("nasıl sığdırırsınız") - 0.2, 0.6))
        if a > 0:
            c.save()
            c.scale(a, a)
            il.soru_isareti(c, 0, 70, 240)
            c.restore()
        c.restore()
    # ok
    a = cz.yumusak(cz.ilerleme(t, s.z("Dünya'yı bir kâğıda") - 0.2, 0.8))
    if a > 0:
        yolu = skia.Path()
        yolu.moveTo(930, 470)
        yolu.quadTo(1010, 400, 1080, 470)
        oy = cz.boya(VURGU, 1, 6)
        oy.setPathEffect(skia.DashPathEffect.Make([18, 12], -t * 30))
        c.drawPath(cz.kismi_yol(yolu, a), oy)
        if a > 0.95:
            c.drawLine(1080, 470, 1056, 466, cz.boya(VURGU, 1, 6))
            c.drawLine(1080, 470, 1070, 448, cz.boya(VURGU, 1, 6))


def _dilim_ciz(c, d: pj.Dilimler, a, yay, dolgu, kontur_alfa=1.0, kara=False, gradyan=False):
    for i, gy in enumerate(d.kenar_yollari(a, yay)):
        if gradyan:
            g = skia.Paint(AntiAlias=True)
            g.setShader(skia.GradientShader.MakeRadial(
                skia.Point(d.cx - d.r * 0.35, d.cy - d.r * 0.4), d.r * 1.6 + 400 * a,
                [cz.renk(nz.karisim(nz.PORTAKAL, ISIK, 0.2)), cz.renk(nz.PORTAKAL),
                 cz.renk(nz.PORTAKAL_KOYU)], [0, 0.5, 1]))
            c.drawPath(gy, g)
        else:
            c.drawPath(gy, cz.boya(dolgu))
    if kara:
        k = d.kara_yolu(a, yay)
        c.drawPath(k, cz.boya(KARA))
        c.drawPath(k, cz.boya(CIZGI, 0.25, 0.8))
    for gy in d.kenar_yollari(a, yay):
        c.drawPath(gy, cz.boya(CIZGI, kontur_alfa, 2.2))


def s3_portakal(c, t, s):
    """3.2 + 3.3: portakal; kabuk dilim dilim soyulup masaya serilir; boşluklar,
    yırtıklar, buruşma ve esneme."""
    cz.zemin(c)
    t_soy = s.z("soyup") - 0.2
    p = cz.geri_yay(cz.ilerleme(t, s.t0 + 0.1, 0.7))
    a = cz.yumusak(cz.ilerleme(t, t_soy, 3.2))
    d = pj.Dilimler(960, 540, 250, skia.Rect(260, 230, 1660, 850), lon0=15, lat0=20)
    c.save()
    nefes_payi(c, t, genlik=0.012)
    if a <= 0:
        nz.portakal(c, 960, 540, 250 * p, 1.0)
    else:
        if a < 0.35:
            nz.portakal(c, 960, 540, 250, 1 - a / 0.35, yaprak=False)
        # meyvenin içi (soyulunca beyaz zar)
        if a < 0.8:
            c.drawCircle(960, 540, 235 * (1 - a * 0.4), cz.boya(nz.PORTAKAL_IC, min(1, a * 3) * (1 - a / 0.8)))
        _dilim_ciz(c, d, a, 0, nz.PORTAKAL, 1.0, gradyan=True)
    # 3.3 sorunlar
    anlar = [s.z("ya yırtılır") + 0.1, s.z("ya buruşur"), s.z("esnemesi")]
    yazilar = ["Yırtılır", "Buruşur", "Esner"]
    if a >= 1:
        merk = pj.dilim_merkezleri()
        for k in range(12):
            x, y = d.duz_nokta(np.array([merk[k]]), np.array([70.0]), merk[k], k)
            q = cz.ilerleme(t, anlar[0] + 0.05 * k, 0.4)
            nz.yirtik_cizgi(c, float(x[0]) - 24, float(y[0]), float(x[0]) + 24, float(y[0]) + 8, q, 7, VURGU)
            x2, y2 = d.duz_nokta(np.array([merk[k]]), np.array([-62.0]), merk[k], k)
            nz.yirtik_cizgi(c, float(x2[0]) - 24, float(y2[0]), float(x2[0]) + 24, float(y2[0]) - 6, q, 7, VURGU)
        for k in (2, 6, 9):
            x, y = d.duz_nokta(np.array([merk[k]]), np.array([20.0]), merk[k], k)
            nz.burusuk(c, float(x[0]), float(y[0]), 90, cz.ilerleme(t, anlar[1], 0.5))
        e = cz.ilerleme(t, anlar[2], 0.6)
        if e > 0:
            for k in (1, 10):
                x, y = d.duz_nokta(np.array([merk[k]]), np.array([0.0]), merk[k], k)
                x, y = float(x[0]), float(y[0])
                u = 40 + 30 * math.sin((t - anlar[2]) * 5) * (1 - e) + 30 * e
                for sgn in (-1, 1):
                    c.drawLine(x, y, x + sgn * u, y, cz.boya(VURGU, 1, 5))
                    c.drawLine(x + sgn * u, y, x + sgn * (u - 14), y - 12, cz.boya(VURGU, 1, 5))
                    c.drawLine(x + sgn * u, y, x + sgn * (u - 14), y + 12, cz.boya(VURGU, 1, 5))
    c.restore()
    for k, (an, yz) in enumerate(zip(anlar, yazilar)):
        cz.etiket(c, yz, 960 + (k - 1) * 300, 990, 30, olcek=cz.geri_yay(cz.ilerleme(t, an, 0.5)))
    if a <= 0:
        q = cz.geri_yay(cz.ilerleme(t, s.z("Bir portakal") + 0.3, 0.5))
        cz.etiket(c, "Bir portakal düşünün", 960, 900, 28, METIN, olcek=q)


def s3_dunya_dilim(c, t, s):
    """3.3 (devam): 'Dünya da bu portakal gibi' — küre dilimlere ayrılıp düzleşir."""
    cz.zemin(c)
    t_ac = s.z("Yuvarlak bir yüzeyi")
    a = cz.yumusak(cz.ilerleme(t, t_ac, 3.6))
    p = cz.yumusak_cikis(cz.ilerleme(t, s.t0, 0.8))
    d = pj.Dilimler(960, 520, 300, skia.Rect(140, 180, 1780, 860), lon0=20, lat0=18)
    c.save()
    nefes_payi(c, t, genlik=0.01)
    if a <= 0:
        pj.kure_ciz(c, 960, 520, 300 * (0.85 + 0.15 * p), 20, 18, alfa=p)
    else:
        _dilim_ciz(c, d, a, 0, DENIZ, 0.9, kara=True)
    c.restore()
    q = cz.geri_yay(cz.ilerleme(t, s.z("bir şeylerden vazgeçmek") - 0.2, 0.6))
    cz.etiket(c, "Bir şeylerden vazgeçmek zorundasınız", 960, 960, 28, olcek=q)


def _ikon_ucgen(c, x, y, p, q):
    """Şekil bozulur: eşkenar üçgen yamulur."""
    k = cz.yumusak(q)
    yolu = skia.Path()
    yolu.moveTo(x - 90 - 40 * k, y + 70)
    yolu.lineTo(x + 90 + 10 * k, y + 70 - 20 * k)
    yolu.lineTo(x + 50 * k, y - 85 + 25 * k)
    yolu.close()
    c.drawPath(yolu, cz.boya(VURGU, 0.2 * p))
    c.drawPath(yolu, cz.boya(VURGU, p, 4))


def _ikon_kare(c, x, y, p, q):
    k = cz.yumusak(q)
    r0 = skia.Rect(x - 60, y - 60, x + 60, y + 60)
    c.drawRect(r0, cz.boya(METIN_ACIK, 0.8 * p, 2.5))
    u = 60 + 40 * k
    r = skia.Rect(x - u, y - u, x + u, y + u)
    c.drawRect(r, cz.boya(VURGU, 0.2 * p))
    c.drawRect(r, cz.boya(VURGU, p, 4))


def _ikon_cizgi(c, x, y, p, q):
    k = cz.yumusak(q)
    u = 80 + 50 * k
    c.drawLine(x - 80, y + 40, x + 80, y + 40, cz.boya(METIN_ACIK, 0.8 * p, 4))
    c.drawLine(x - u, y - 30, x + u, y - 30, cz.boya(VURGU, p, 6))
    for sx in (-u, u):
        c.drawCircle(x + sx, y - 30, 10, cz.boya(VURGU, p))


def s3_ikonlar(c, t, s):
    """3.4: şekiller, alanlar, mesafeler — her biri sözüyle."""
    cz.zemin(c)
    anlar = [s.z("Ya şekiller"), s.z("ya alanlar"), s.z("ya da mesafeler")]
    ad = ["Şekiller", "Alanlar", "Mesafeler"]
    for k, f in enumerate((_ikon_ucgen, _ikon_kare, _ikon_cizgi)):
        x = 960 + (k - 1) * 520
        p = cz.ilerleme(t, anlar[k] - 0.15, 0.4)
        if p <= 0:
            continue
        o = cz.geri_yay(p)
        r = skia.Rect(x - 210, 300, x + 210, 720)
        c.save()
        c.translate(x, 510)
        c.scale(o, o)
        c.translate(-x, -510)
        cz.golge(c, r, 28, 0.14, 18, 6, 10)
        cz.yuvarlak_kutu(c, r, 28, nz.karisim(ZEMIN, ISIK, 0.55), CIZGI, 3)
        f(c, x, 510, 1.0, cz.ilerleme(t, anlar[k] + 0.3, 0.9))
        c.restore()
        cz.etiket(c, ad[k], x, 800, 30, olcek=cz.geri_yay(cz.ilerleme(t, anlar[k] + 0.1, 0.5)))


def s3_gauss(c, t, s):
    """3.5: Gauss'un 1828 tarihli taş baskı portresi, '1827', kanıtın özü."""
    cz.zemin(c)
    p = cz.yumusak(cz.ilerleme(t, s.t0, 0.9))
    yak = 1.0 + 0.08 * cz.ilerleme(t, s.t0, max(1, s.t1 - s.t0))
    r = skia.Rect(200, 150 + 30 * (1 - p), 720, 930 + 30 * (1 - p))
    c.saveLayerAlpha(None, int(255 * p))
    if not nz.resim_ciz(c, os.path.join(GORSEL, "gauss.jpg"), r, 1.0, yak, (0.5, 0.3)):
        nz.siluet_portre(c, r, 1.0, sakal=False)
    c.restore()
    x0 = 840
    t_mat = s.z("matematiksel bir gerçek")
    cz.kelime_kelime(c, "Matematiksel bir gerçek", x0, 250, font("baslik", 64),
                     s.kelimeler("matematiksel bir gerçek."), t, METIN, hiza="sol", vurgu={0})
    t_yil = s.z("Bin sekiz yüz yirmi yedi")
    q = cz.yumusak(cz.ilerleme(t, t_yil, 1.2))
    cz.yazilan_yazi(c, "1827", x0, 460, font("baslik_kalin", 190), q, VURGU)
    t_ad = s.z("Carl Friedrich Gauss")
    cz.kelime_kelime(c, "Carl Friedrich Gauss", x0, 560, font("baslik", 56),
                     s.kelimeler("Carl Friedrich Gauss"), t, METIN, hiza="sol")
    cz.etiket(c, "Matematikçi", x0, 625, 24, METIN, olcek=cz.geri_yay(cz.ilerleme(t, t_ad + 0.6, 0.5)),
              hiza="sol")
    # küre ≠ düzlem
    t_kure = s.z("Bir küreyi hiçbir bozulma")
    a = cz.ilerleme(t, t_kure, 0.6)
    if a > 0:
        o = cz.geri_yay(a)
        c.save()
        c.translate(x0 + 120, 800)
        c.scale(o, o)
        pj.kure_ciz(c, 0, 0, 80, 20 + (t - t_kure) * 20, 15, golge=False)
        c.restore()
        yazi_f = font("baslik_kalin", 90)
        cz.yazi(c, "≠", x0 + 300, 832, yazi_f, VURGU, min(1, a * 2))
        c.save()
        c.translate(x0 + 520, 800)
        c.scale(o, o)
        duz = skia.Path()
        duz.moveTo(-120, 40)
        duz.lineTo(60, 40)
        duz.lineTo(120, -40)
        duz.lineTo(-60, -40)
        duz.close()
        c.drawPath(duz, cz.boya(DENIZ))
        c.drawPath(duz, cz.boya(CIZGI, 1, 3))
        c.restore()
        cz.etiket(c, "Bozulmadan imkânsız", x0 + 320, 930, 26,
                  olcek=cz.geri_yay(cz.ilerleme(t, s.z("imkânsız") - 0.1, 0.5)))
    _ = t_mat


s3_kusursuz = tek_cumle([("Kusursuz harita yoktur.", "Yani kusursuz bir dünya haritası yok.", {1}, 112),
                         ("Hiçbir zaman da olmadı.", "Hiçbir zaman da olmadı.", set(), 64)])


def _parsomen_harita(c, r: skia.Rect, ilerleme: float, t: float):
    """Parşömen üstünde soldan sağa çizilmekte olan eski dünya haritası."""
    pars = nz.karisim(il.AHSAP, ISIK, 0.62)
    cz.golge(c, r, 8, 0.25, 20, 8, 12)
    c.drawRect(r, cz.boya(pars))
    ic = r.makeInset(26, 26)
    sinir = ic.left() + ic.width() * ilerleme
    c.save()
    c.clipRect(skia.Rect(ic.left(), ic.top(), sinir, ic.bottom()), True)
    kam_ = hr.Kamera.kutu(-169, -58, 191, 80)
    c.translate(ic.centerX() - W / 2, ic.centerY() - H / 2)
    kam_.s = min(ic.width() / (2 * math.pi), ic.height() / float(hr.merc_y(80) - hr.merc_y(-58)))
    hr.harita_ciz(c, kam_, 1.0, kara_renk=nz.karisim(pars, ISIK, 0.35),
                  deniz_renk=nz.karisim(pars, DENIZ, 0.35), sinir_alfa=0.25, kiyi=False)
    c.restore()
    c.drawRect(ic, cz.boya(CIZGI, 0.7, 2))
    c.drawRect(r, cz.boya(CIZGI, 1, 3))
    return sinir, ic


def s3_masa(c, t, s):
    """3.7: mum ışığında eski bir masa, yarım kalmış harita; 'her harita bir tercih'."""
    cz.zemin(c)
    c.drawRect(skia.Rect(0, 0, W, H), cz.boya(METIN, 0.12))
    c.save()
    nefes_payi(c, t, genlik=0.012)
    masa = skia.Rect(-40, 640, W + 40, H + 40)
    c.drawRect(masa, cz.boya(il.AHSAP))
    for y in range(660, H, 46):
        c.drawLine(0, y, W, y + 8, cz.boya(il.AHSAP_KOYU, 0.35, 2))
    c.drawLine(-40, 640, W + 40, 640, cz.boya(CIZGI, 1, 3))
    ilerle = 0.35 + 0.35 * cz.ilerleme(t, s.t0, max(1.0, s.t1 - s.t0))
    sinir, ic = _parsomen_harita(c, skia.Rect(620, 330, 1700, 1000), ilerle, t)
    nz.tuy_kalem(c, sinir, ic.top() + ic.height() * (0.45 + 0.15 * math.sin(t * 2.2)), 1.0)
    nz.mum(c, 330, 760, 1.25, t)
    c.restore()
    v = skia.Paint(AntiAlias=True)
    v.setShader(skia.GradientShader.MakeRadial(skia.Point(700, 560), 1250,
                                               [cz.renk(METIN, 0.0), cz.renk(METIN, 0.45)], [0.45, 1.0]))
    c.drawRect(skia.Rect(0, 0, W, H), v)
    cz.etiket(c, "Her harita bir tercih", 960, 105, 32,
              olcek=cz.geri_yay(cz.ilerleme(t, s.z("Her harita aslında") + 0.2, 0.5)))
    t_450 = s.z("dört yüz elli yıl önce")
    cz.sayac(c, t, t_450, 450, 960, 270, 110, ek=" yıl önce", sure=1.0)


# ================================================================== BÖLÜM 4


def _mini_harita(c, r: skia.Rect, kam_: hr.Kamera, vurgu: str | None, p: float):
    cz.golge(c, r, 18, 0.2, 18, 6, 10)
    c.save()
    c.clipRRect(skia.RRect.MakeRectXY(r, 18, 18), True)
    c.translate(r.centerX() - W / 2, r.centerY() - H / 2)
    hr.harita_ciz(c, kam_)
    if vurgu:
        vurgulu_ulke(c, kam_, hr.ulke_yolu(vurgu), p, 0.5, VURGU, 2.4)
    c.restore()
    c.drawRRect(skia.RRect.MakeRectXY(r, 18, 18), cz.boya(CIZGI, 1, 3))


def s4_mercator(c, t, s):
    """4.1: Mercator'un 1574 gravürü; Belçika."""
    cz.zemin(c)
    p = cz.yumusak(cz.ilerleme(t, s.t0, 0.9))
    yak = 1.0 + 0.1 * cz.ilerleme(t, s.t0, max(1, s.t1 - s.t0))
    r = skia.Rect(230, 140, 230 + 560, 140 + 560 * 1.33)
    c.saveLayerAlpha(None, int(255 * p))
    if not nz.resim_ciz(c, os.path.join(GORSEL, "mercator.jpg"), r, 1.0, yak, (0.55, 0.3)):
        nz.siluet_portre(c, r)
    c.restore()
    x0 = 900
    cz.kelime_kelime(c, "Gerardus Mercator", x0, 260, font("baslik", 76),
                     [s.t0 + 0.3, s.t0 + 0.5], t, METIN, hiza="sol")
    cz.etiket(c, "Flaman harita ustası", x0, 340, 26, olcek=cz.geri_yay(cz.ilerleme(t, s.z("Flaman bir harita"), 0.5)),
              hiza="sol")
    pb = cz.ilerleme(t, s.t0 + 0.6, 0.7)
    if pb > 0:
        o = cz.geri_yay(pb)
        c.save()
        c.translate(1240, 650)
        c.scale(o, o)
        c.translate(-1240, -650)
        kb = hr.Kamera.kutu(-2, 47.5, 10, 54.5)
        kb.s *= 0.62
        _mini_harita(c, skia.Rect(900, 430, 1580, 870), kb, "BEL", cz.yumusak(cz.ilerleme(t, s.t0 + 1.0, 1.0)))
        bx, by = 900 + 340 + (kb.ekran(4.6, 50.6)[0] - W / 2), 650 + (kb.ekran(4.6, 50.6)[1] - H / 2)
        cz.etiket(c, "Belçika", bx, by - 50, 24)
        c.restore()
    q = cz.geri_yay(cz.ilerleme(t, s.z("Hayatı sakin geçmedi"), 0.5))
    cz.etiket(c, "Hayatı sakin geçmedi", x0, 960, 28, METIN, olcek=q, hiza="sol")


def s4_hucre(c, t, s):
    """4.2: taş hücre, parmaklık iner; serbest kalınca yükselir."""
    cz.zemin(c)
    t_tut, t_serbest = s.z("tutuklandı"), s.z("Serbest kaldıktan")
    par = cz.yumusak(cz.ilerleme(t, t_tut - 0.2, 0.7)) * (1 - cz.yumusak(cz.ilerleme(t, t_serbest, 1.2)))
    c.save()
    nefes_payi(c, t, genlik=0.015)
    nz.hucre(c, 960, 520, 1.0 + 0.04 * cz.ilerleme(t, s.t0, 6), par, t)
    c.restore()
    cz.etiket(c, "Aylarca hapis", 960, 900, 32, olcek=cz.geri_yay(cz.ilerleme(t, s.z("aylarca hapis"), 0.5)))
    _ = KARA


def s4_kureler(c, t, s):
    """4.2 (devam): kendini haritalara ve kürelere adadı."""
    cz.zemin(c)
    p = cz.geri_yay(cz.ilerleme(t, s.z("haritalara") - 0.2, 0.6))
    q = cz.geri_yay(cz.ilerleme(t, s.z("kürelere") - 0.2, 0.6))
    if p > 0:
        c.save()
        c.translate(640, 520)
        c.scale(p, p)
        c.rotate(-5)
        _parsomen_harita(c, skia.Rect(-340, -230, 340, 230), 1.0, t)
        c.restore()
    if q > 0:
        c.save()
        c.translate(1340, 520)
        c.scale(q, q)
        c.drawRect(skia.Rect(-14, 260, 14, 330), cz.boya(il.AHSAP_KOYU))
        c.drawOval(skia.Rect(-150, 320, 150, 360), cz.boya(il.AHSAP_KOYU))
        c.drawCircle(0, 0, 300, cz.boya(il.AHSAP_KOYU, 1, 14))
        pj.kure_ciz(c, 0, 0, 270, 10 + (t - s.t0) * 18, 20)
        c.restore()
    cz.etiket(c, "Haritalar ve küreler", 960, 960, 30, olcek=cz.geri_yay(cz.ilerleme(t, s.t0 + 0.6, 0.5)))


def s4_1569(c, t, s):
    """4.3: '1569' yazılır; altında Mercator'un özgün haritası."""
    cz.zemin(c)
    t_yil = s.z("Yıl bin beş yüz altmış dokuz")
    q = cz.ilerleme(t, t_yil, 1.4)
    cz.yazilan_yazi(c, "1569", W / 2, 250, font("baslik_kalin", 200), q, VURGU, hiza="orta")
    p = cz.yumusak(cz.ilerleme(t, s.z("Mercator, hayatının") - 0.3, 1.0))
    if p > 0:
        gw = 1180
        gh = gw * 1219 / 1920
        r = skia.Rect(W / 2 - gw / 2, 330 + 40 * (1 - p), W / 2 + gw / 2, 330 + gh + 40 * (1 - p))
        yak = 1.0 + 0.12 * cz.ilerleme(t, s.t0, max(1, s.t1 - s.t0))
        c.saveLayerAlpha(None, int(255 * p))
        if not nz.resim_ciz(c, os.path.join(GORSEL, "harita1569.jpg"), r, 1.0, yak, (0.5, 0.45),
                            yaricap=6):
            _parsomen_harita(c, r, 1.0, t)
        c.restore()
    cz.etiket(c, "Yeni bir dünya haritası", W / 2, 1020, 26,
              olcek=cz.geri_yay(cz.ilerleme(t, s.z("yeni bir dünya haritası"), 0.5)))


def s4_degil(c, t, s):
    """Okullar için değil, duvarlar için de değil: iki çizim üstüne çarpı."""
    cz.zemin(c)
    anlar = [s.z("okullar için değil"), s.z("Duvarlar için de")]
    for k in range(2):
        x = 960 + (k * 2 - 1) * 400
        p = cz.ilerleme(t, anlar[k] - 0.4, 0.6)
        if p <= 0:
            continue
        o = cz.geri_yay(p)
        c.save()
        c.translate(x, 500)
        c.scale(o, o)
        c.translate(-x, -500)
        if k == 0:
            il.atlas_masa(c, x, 560, 1.25)
        else:
            il.sinif_duvari(c, x, 480, 1.2)
        c.restore()
        a = cz.yumusak(cz.ilerleme(t, anlar[k] + 0.6, 0.5))
        if a > 0:
            for (x0, y0, x1, y1) in ((x - 230, 290, x + 230, 730), (x + 230, 290, x - 230, 730)):
                c.drawLine(x0, y0, x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, cz.boya(VURGU, 0.95, 16))
        cz.etiket(c, ["Okullar için değil", "Duvarlar için değil"][k], x, 860, 28, METIN,
                  olcek=cz.geri_yay(cz.ilerleme(t, anlar[k] + 0.3, 0.5)))


def s4_gemi(c, t, s):
    """4.4: fırtınalı denizde yelkenli; 'denizciler için'."""
    cz.zemin(c)
    firt = 1.0 + 0.5 * cz.yumusak(cz.ilerleme(t, s.z("ölüm kalım") - 0.5, 1.5))
    ust = skia.Paint(AntiAlias=True)
    ust.setShader(skia.GradientShader.MakeLinear([skia.Point(0, 0), skia.Point(0, 700)],
                                                 [cz.renk(nz.karisim(ZEMIN, METIN_ACIK, 0.45)),
                                                  cz.renk(ZEMIN)]))
    c.drawRect(skia.Rect(0, 0, W, 700), ust)
    nz.yagmur(c, t, 0.18 * firt)
    yuk = 640 + 16 * math.sin(t * 1.4) * firt
    nz.dalgalar(c, t, 700, 22, 1, firt)
    nz.gemi(c, 960, yuk, 1.05, 5 * math.sin(t * 1.1) * firt)
    nz.dalgalar(c, t + 1.3, 740, 26, 4, firt)
    cz.etiket(c, "Denizciler için", 960, 150, 34,
              olcek=cz.geri_yay(cz.ilerleme(t, s.z("denizciler için") - 0.1, 0.5)))
    cz.etiket(c, "Ölüm kalım meselesi", 960, 230, 26, METIN,
              olcek=cz.geri_yay(cz.ilerleme(t, s.z("ölüm kalım"), 0.5)))


ROTA_A = (-9.1, 38.7)     # Lizbon
ROTA_B = (-76.8, 18.0)    # Karayipler
ATLANTIK = hr.Kamera.kutu(-96, -2, 14, 62, pay=0.04)


def s4_rota(c, t, s):
    """4.5: iki liman, cetvel, düz çizgi (loksodrom); pusula aynı açıya kilitlenir;
    gemi rotayı izler; her boylamda aynı açı."""
    cz.zemin(c)
    kam_ = hr.kamera_akisi([(s.t0, ic_ice(ATLANTIK, 0.96)), (s.t1 + 0.6, ic_ice(ATLANTIK, 1.06))], t)
    hr.harita_ciz(c, kam_)
    ax, ay = kam_.ekran(*ROTA_A)
    bx, by = kam_.ekran(*ROTA_B)
    t_nok = s.z("iki nokta arasına")
    t_cet = s.z("bir cetvelle")
    t_cizgi = s.z("düz bir çizgi çekebilmek")
    t_kilit = s.z("pusulayı o açıya")
    t_yol = s.z("yola çıkabilmek")
    t_mum = s.z("Mercator tam olarak")
    t_aci = s.z("yönler ve açılar")
    t_hat = s.z("Cetvelle çizilen")
    for k, (x, y) in enumerate(((ax, ay), (bx, by))):
        o = cz.geri_yay(cz.ilerleme(t, t_nok + 0.25 * k, 0.5))
        if o > 0:
            c.save()
            c.translate(x, y)
            c.scale(o, o)
            nz.capa(c, 0, 0, 26, METIN)
            c.restore()
    cet = cz.yumusak(cz.ilerleme(t, t_cet - 0.1, 0.8)) * (1 - cz.yumusak(cz.ilerleme(t, t_mum, 0.8)))
    if cet > 0:
        dy = (1 - cet) * 200
        c.saveLayerAlpha(None, int(255 * cet))
        nz.cetvel(c, ax + 0, ay + dy, bx, by + dy)
        c.restore()
    ciz = cz.yumusak(cz.ilerleme(t, t_cizgi, 1.3))
    if ciz > 0:
        c.drawLine(ax, ay, ax + (bx - ax) * ciz, ay + (by - ay) * ciz, cz.boya(VURGU, 1, 5))
    # boylamlarda aynı açı
    aci = math.degrees(math.atan2(bx - ax, -(by - ay))) % 360  # kuzeyden saat yönü
    acilar = cz.ilerleme(t, t_hat - 0.2, 1.5)
    if acilar > 0:
        for k, lon in enumerate((-20, -35, -50, -65)):
            q = cz.ilerleme(t, t_hat - 0.2 + 0.25 * k, 0.5)
            if q <= 0:
                continue
            f = (math.radians(lon) - math.radians(ROTA_A[0])) / (math.radians(ROTA_B[0]) - math.radians(ROTA_A[0]))
            x, y = ax + (bx - ax) * f, ay + (by - ay) * f
            c.drawLine(x, y - 90, x, y + 90, cz.boya(METIN, 0.6 * q, 2))
            yay = skia.Path()
            yay.addArc(skia.Rect(x - 52, y - 52, x + 52, y + 52), -90, (aci - 360) * q)
            c.drawPath(yay, cz.boya(IKINCIL, q, 4))
    # gemi
    g = cz.yumusak(cz.ilerleme(t, t_yol, 7.0))
    if g > 0:
        x, y = ax + (bx - ax) * g, ay + (by - ay) * g
        c.save()
        c.translate(x, y - 6)
        c.scale(0.16, 0.16)
        nz.gemi(c, 0, 0, 1.0, 3 * math.sin(t * 2))
        c.restore()
    # pusula
    pp = cz.ilerleme(t, s.z("Kaptanlar pusulayla") - 0.1, 0.6)
    if pp > 0:
        kil = cz.yumusak(cz.ilerleme(t, t_kilit, 1.2))
        salin = 25 * math.sin(t * 3.1) * (1 - kil)
        ibre = (0 + (aci % 360 - 0) * kil) + salin
        nz.pusula(c, 1640, 800, 150 * cz.geri_yay(pp), ibre)
    cz.etiket(c, "Yönler ve açılar doğru", 760, 120, 30,
              olcek=cz.geri_yay(cz.ilerleme(t, t_aci, 0.5)))
    cz.etiket(c, "Aynı açı", 760, 190, 24, IKINCIL, olcek=cz.geri_yay(cz.ilerleme(t, t_hat + 0.4, 0.5)))


def s4_bedel(c, t, s):
    """4.6: küre üzerindeki eşit kareler haritada kutuplara doğru önce enine sonra
    boyuna şişer; ekvatordan uzaklaştıkça katlanır."""
    cz.zemin(c)
    K = kutu(-70, -12, 120, 84.5, 0.03)
    kam_ = hr.kamera_akisi([(s.t0, ic_ice(K, 0.98)), (s.t1 + 0.6, ic_ice(K, 1.02))], t)
    hr.harita_ciz(c, kam_)
    t_en, t_boy = s.z("hem enine"), s.z("hem boyuna")
    t_kat = s.z("katlanarak arttı")
    en = cz.yumusak(cz.ilerleme(t, t_en, 1.0))
    boy = cz.yumusak(cz.ilerleme(t, t_boy, 1.0))
    for j, lon in enumerate((-30, 70)):
        for k, lat in enumerate((0, 20, 40, 55, 68, 77)):
            p = cz.ilerleme(t, s.t0 + 0.4 + 0.12 * k + 0.3 * j, 0.5)
            parla = cz.ilerleme(t, t_kat + 0.15 * k, 0.6)
            renk_ = VURGU if parla <= 0 else VURGU
            _kare(c, kam_, lon, lat, 3.2, en, boy, p, renk_)
            if parla > 0 and k >= 3:
                x, y = kam_.ekran(lon, lat)
                c.drawCircle(x, y, 8 + 4 * k, cz.boya(VURGU, 0.25 * (1 - parla)))
    cz.etiket(c, "Eşit kareler", 960, 1010, 28, METIN, olcek=cz.geri_yay(cz.ilerleme(t, s.t0 + 0.5, 0.5)))
    cz.etiket(c, "Enine", 560, 1010, 28, olcek=cz.geri_yay(cz.ilerleme(t, t_en, 0.5)))
    cz.etiket(c, "Boyuna", 1360, 1010, 28, olcek=cz.geri_yay(cz.ilerleme(t, t_boy, 0.5)))


def _yol_sigdir(c, yol_, cx, cy, s_):
    """Mercator birimindeki yolu, sınır kutusunun merkezi (cx, cy)'ye gelecek şekilde çizer."""
    b = yol_.computeTightBounds()
    m = skia.Matrix()
    m.setTranslate(cx - b.centerX() * s_, cy - b.centerY() * s_)
    m.preScale(s_, s_)
    out = skia.Path(yol_)
    out.transform(m)
    return out


def s4_gronland(c, t, s):
    """4.7: haritadaki Grönland kâğıttan kalkar; kopyası küre üzerinde ekvatora inerken
    gerçek boyuna küçülerek yanına süzülür (solan izler, iniş halkası); '10 katından fazla'."""
    cz.zemin(c)
    S = 470.0
    t_kuz = s.z("Kuzeye o kadar")
    KAY = 2.2
    c.save()
    nefes_payi(c, t, genlik=0.012, hiz=0.2)
    p = cz.yumusak(cz.ilerleme(t, s.t0, 1.2))
    k = cz.yumusak(cz.ilerleme(t, t_kuz - 0.6, KAY))
    kalk = max(0.6 * math.sin(math.pi * cz.ilerleme(t, s.t0 + 0.4, 1.6)),
               cz.yumusak(cz.ilerleme(t, t_kuz - 1.1, 0.5)) * (1 - k))
    buyuk = _yol_sigdir(c, hr.ulke_yolu("GRL"), 600, 560, S)
    kx.sekil(c, buyuk, VURGU, kalk, 0.18 * p, 3.0, iz_orani=p, alfa=1.0 if p > 0 else 0.0)
    cz.etiket(c, "Haritada", 600, 150, 30, METIN, olcek=cz.geri_yay(cz.ilerleme(t, s.t0 + 0.5, 0.5)))

    def _kopya(x_):
        y, _ = gb("GRL").yol(-41, 2, x_)
        return _yol_sigdir(c, y, 600 + (1380 - 600) * x_, 560 + 40 * x_, S)

    if k > 0:
        guc = math.sin(math.pi * k)
        for j in (3, 2, 1):
            if k - 0.09 * j > 0:
                kx.sekil(c, _kopya(k - 0.09 * j), IKINCIL, 0.0, 0.0, 1.6, alfa=0.3 * guc * (1 - j / 4))
        otur = cz.ilerleme(t, t_kuz - 0.6 + KAY, 0.4)
        b = kx.sekil(c, _kopya(k), IKINCIL, 1 - cz.yumusak(otur), 0.25, 3.0,
                     olcek=1 - 0.07 * math.sin(math.pi * otur))
        if otur > 0:
            kx.halka(c, b.centerX(), b.centerY(), cz.ilerleme(t, t_kuz - 0.6 + KAY, 0.9),
                     r0=20, r1=180, renk_=IKINCIL)
        cz.etiket(c, "Gerçekte", 1380, 150, 30, IKINCIL, olcek=cz.geri_yay(cz.ilerleme(t, t_kuz + 1.2, 0.5)))
    c.restore()
    o = cz.sayac(c, t, s.z("on katından") - 0.1, 10, 1380, 880, 140, ek="×", sure=0.9)
    if o > 0:
        cz.etiket(c, "10 katından fazla", 1380, 950, 26, olcek=cz.geri_yay(cz.ilerleme(t, s.z("fazlasına"), 0.5)))


def s4_arac(c, t, s):
    """4.8: denizci haritası; sonra kıvrılıp bir sınıf duvarına asılır."""
    cz.zemin(c)
    t_sorun = s.z("Sorun şu ki")
    t_biz = s.z("biz o aracı")
    duvar = cz.yumusak(cz.ilerleme(t, t_sorun, 1.0))
    uc = cz.yumusak(cz.ilerleme(t, t_biz, 1.8))
    if duvar > 0:
        c.saveLayerAlpha(None, int(255 * duvar))
        il.sinif_duvari(c, 960, 520, 2.1, harita_ciz=lambda c_, r_: None)
        c.restore()
    # harita kartı: ortada büyük → duvardaki çerçeveye
    hedef = skia.Rect(960 - 165 * 2.1, 520 - 112 * 2.1, 960 + 165 * 2.1, 520 + 62 * 2.1)
    bas = skia.Rect(330, 190, 1590, 890)
    r = skia.Rect(bas.left() + (hedef.left() - bas.left()) * uc, bas.top() + (hedef.top() - bas.top()) * uc,
                  bas.right() + (hedef.right() - bas.right()) * uc,
                  bas.bottom() + (hedef.bottom() - bas.bottom()) * uc)
    c.save()
    don = -6 * math.sin(math.pi * uc)
    c.translate(r.centerX(), r.centerY())
    c.rotate(don)
    c.skew(0.08 * math.sin(math.pi * uc), 0)
    c.translate(-r.centerX(), -r.centerY())
    cz.golge(c, r, 4, 0.22, 18, 6, 10)
    il.kucuk_harita(c, r)
    c.drawRect(r, cz.boya(CIZGI, 1, 3))
    a = 1 - uc
    if a > 0:
        o = r.width() / bas.width()
        nz.pusula(c, r.left() + 150 * o, r.bottom() - 150 * o, 110 * o, 250, a)
        c.save()
        c.translate(r.centerX() - 60 * o, r.centerY() + 60 * o)
        c.scale(0.22 * o, 0.22 * o)
        nz.gemi(c, 0, 0, 1.0, 3 * math.sin(t * 2))
        c.restore()
        c.save()
        c.clipRect(r, True)
        for k in range(6):
            aci = math.radians(k * 30)
            x0, y0 = r.left() + 150 * o, r.bottom() - 150 * o
            c.drawLine(x0, y0, x0 + math.cos(aci) * 900 * o, y0 - math.sin(aci) * 900 * o,
                       cz.boya(VURGU, 0.35 * a, 1.5))
        c.restore()
    c.restore()
    cz.etiket(c, "Hayat kurtaran bir araç", 960, 120, 30, METIN,
              olcek=cz.geri_yay(cz.ilerleme(t, s.z("hayat kurtaran"), 0.5)) * (1 - duvar))
    cz.etiket(c, "Yanlış iş için", 960, 980, 30,
              olcek=cz.geri_yay(cz.ilerleme(t, s.z("hiç yapılmadığı bir iş"), 0.5)))


_ = (np, H, DENIZ, METIN_ACIK)
