"""Ayrıntı #01 — Dünya haritası neden bize yalan söylüyor? Sahne tanımları.

Her sahne, gorsel-senaryo.md'deki bir satıra karşılık gelir ve seslendirmedeki
bir "çapa" metnine bağlanır; süreler ses dosyasından (kelime zamanlarından) çıkar.
"""
from __future__ import annotations

import math

import skia

from ayrinti import cizim as cz
from ayrinti import cizimler as il
from ayrinti import harita as hr
from ayrinti import karsilastirma as kx
from ayrinti.motor import Sahne
from ayrinti.sesmiks import EfektIpucu, MuzikIpucu, Otomasyon
from ayrinti.stil import (DENIZ, GOLGE, H, IKINCIL, METIN, METIN_ACIK, VURGU, W, ZEMIN, font, tr_buyuk)

BASLANGIC = 0.8
# Bölüm başlıkları seslendirilmedi: her bölümden önce yalnızca müziğin çaldığı bir
# sessizlik bırakılır, bölüm kartı bu arada okunur (konuşma hiç kesilmez/kaymaz).
BOSLUK = {1: 4.0, 2: 2.2, 3: 2.2, 4: 2.2, 5: 2.2, 6: 2.2, 7: 2.2}
KART_ONCE = 1.9   # kart, bölümün ilk sözünden bu kadar önce açılır (okuma süresi)
SON_EKRAN = 15.0

# ------------------------------------------------------------------ ortak harita

DUNYA = hr.Kamera.kutu(-125, -42, 155, 84)          # tam dünya (yüksekliğe sığar)


def _kam(lon: float, lat: float, olcek: float) -> hr.Kamera:
    """(lon, lat) merkezli, dünya görünümünün 'olcek' katı yakınlıkta kamera."""
    return hr.Kamera(float(hr.harita_x(lon)), float(hr.merc_y(lat)), DUNYA.s * olcek)


TURKIYE_YAKIN = hr.Kamera.kutu(-8, 18, 78, 62)

# Grönland ile Afrika'nın ikisi de tam görünür (Grönland'ın kuzey ucu 83,6°K)
GENEL = hr.Kamera(float(hr.harita_x(-14)), float((hr.merc_y(-45) + hr.merc_y(85.5)) / 2),
                  1080 / float(hr.merc_y(85.5) - hr.merc_y(-45)))
# Grönland yakın plan: adanın tamamı, çevresinde nefes payıyla
GRONLAND = hr.Kamera.kutu(-80, 57.5, -2, 85.5, pay=0.04)

_onbellek: dict = {}


def _gb(kod: str) -> hr.GercekBoy:
    if kod not in _onbellek:
        _onbellek[kod] = hr.GercekBoy(hr.geometri(kod))
    return _onbellek[kod]


def _afrika_yolu() -> skia.Path:
    if "afr" not in _onbellek:
        _onbellek["afr"] = hr.geom_yolu(hr.kita("Africa"))
    return _onbellek["afr"]


def _sayac(c, t, t0, hedef: int, x, y, boy, son_ek="×", sure=0.8):
    """Sayarak beliren iri rakam (1 → hedef), yerine otururken hafif zıplar."""
    p = cz.ilerleme(t, t0, sure)
    if p <= 0:
        return 0.0
    n = max(1, round(1 + (hedef - 1) * cz.yumusak_cikis(p)))
    o = cz.geri_yay(cz.ilerleme(t, t0, 0.55))
    c.save()
    c.translate(x, y)
    c.scale(o, o)
    f = font("baslik_kalin", boy)
    hale = cz.boya(ZEMIN, 0.85, boy * 0.12)
    cz.yazi(c, f"{n}{son_ek}", 0, 0, f, p=hale)
    cz.yazi(c, f"{n}{son_ek}", 0, 0, f, VURGU)
    c.restore()
    return o


# ------------------------------------------------------------------ Bölüm 1


def s1_harita(c, t, s):
    """1.1 + 1.2: kamera Grönland'a yaklaşır, Afrika'ya iner; Grönland kopar,
    kamera onu takip eder ve Grönland Afrika'nın içine gerçek boyuyla oturur."""
    cz.zemin(c)
    t_gr = s.z("Grönland…")
    t_af = s.z("Afrika kadar")
    t_kay = s.z("Oysa gerçekte") + 0.25
    t_14 = s.z("on dört kat")
    KAY = 2.4
    t_inis = t_kay + KAY
    afr_geom = hr.kita("Africa")
    konumlar = kx.yerlesim(afr_geom, 14, ilk=(23.0, 2.0))
    anlar = kx.kopya_anlari(t_inis, t_14 + 0.5, 14, 0.085)
    kam = hr.kamera_akisi([
        (0.0, GENEL),
        (t_gr - 0.4, GENEL.ara(GRONLAND, 0.06)),
        (t_gr + 0.9, GRONLAND),
        (t_af + 0.1, hr.Kamera(GRONLAND.cx + 0.03, GRONLAND.cy, GRONLAND.s * 1.03)),
        (t_af + 1.9, GENEL),
        (t_kay, hr.Kamera(GENEL.cx + 0.05, GENEL.cy, GENEL.s * 1.01)),
    ], t, salinimli=False)
    if t > t_kay:
        son = kx.cerceve(_afrika_yolu().computeTightBounds(), pay=0.1, sol=0.3, ust=0.03, alt=0.03)
        kam = kx.ucus(hr.Kamera(GENEL.cx + 0.05, GENEL.cy, GENEL.s * 1.01), son,
                      cz.yumusak(cz.ilerleme(t, t_kay, KAY + 0.3)), 0.12)
        kam = hr.Kamera(kam.cx, kam.cy, kam.s * (1 + 0.025 * cz.yumusak(
            cz.ilerleme(t, t_inis + 0.3, max(1.0, s.t1 + 1.0 - t_inis)))))
    kam = kx.el(kam, t, 0.8)
    c.saveLayerAlpha(None, int(255 * cz.yumusak(cz.ilerleme(t, 0.0, 0.7))))
    hr.harita_ciz(c, kam)

    afr = _afrika_yolu()
    grl = hr.ulke_yolu("GRL")
    kx.spot(c, kam, [afr, grl], cz.yumusak(cz.ilerleme(t, t_gr - 0.3, 0.9)))
    p_af = cz.yumusak(cz.ilerleme(t, t_af, 1.4))
    kx.kalkik(c, kam, afr, IKINCIL, 0.0, 0.16 * p_af, 3.0, iz_orani=p_af,
              alfa=1.0 if p_af > 0 else 0.0)

    gb_ = _gb("GRL")
    varis = konumlar[0]
    kay = cz.yumusak(cz.ilerleme(t, t_kay, KAY))
    p_gr = cz.yumusak(cz.ilerleme(t, t_gr, 1.2))
    if kay <= 0:
        nabiz = math.sin(math.pi * cz.ilerleme(t, t_gr + 0.2, 1.4))
        hazirlik = cz.yumusak(cz.ilerleme(t, t_kay - 0.5, 0.5))
        bg = kx.kalkik(c, kam, grl, VURGU, max(0.55 * nabiz, hazirlik), 0.22 * p_gr, 3.0,
                       iz_orani=p_gr, alfa=1.0 if p_gr > 0 else 0.0)
    else:
        kx.kalkik(c, kam, grl, VURGU, 0.0, 0.05, 1.8, alfa=0.45 + 0.4 * (1 - kay), kesikli=True)
        kx.iz(c, kam, gb_, varis, kay, alfa=1 - cz.ilerleme(t, t_inis + 0.4, 0.6))
        kx.yankilar(c, kam, gb_, varis, kay)
        yol, _ = gb_.yol(varis[0], varis[1], kay)
        otur = cz.ilerleme(t, t_inis, 0.4)
        bg = kx.kalkik(c, kam, yol, VURGU, 1 - cz.yumusak(otur), 0.3, 3.0,
                       olcek=1 - 0.06 * math.sin(math.pi * otur))
        if otur > 0:
            kx.halka(c, bg.centerX(), bg.centerY(), cz.ilerleme(t, t_inis, 0.9),
                     r1=max(bg.width(), bg.height()) * 1.2)
    kx.kopya_dizisi(c, kam, gb_, konumlar, anlar, t, VURGU, dolgu_alfa=0.26)
    c.restore()

    # etiketler
    sol = 1 - cz.yumusak(cz.ilerleme(t, anlar[1], 0.4))
    a_gr = cz.geri_yay(cz.ilerleme(t, t_gr + 0.2, 0.5)) * sol
    cz.etiket(c, "Grönland", bg.centerX(), max(60.0, bg.top() - 30), 28, olcek=a_gr)
    ba = kx.ekran_yolu(afr, kam).computeTightBounds()
    ax, ay = ba.centerX() + ba.width() * 0.12, min(H - 50.0, ba.bottom() + 36)
    cz.etiket(c, "Afrika", ax, ay, 28, IKINCIL,
              olcek=cz.geri_yay(cz.ilerleme(t, t_af + 0.3, 0.5)) * sol)

    # 14× — Grönland kopyalarıyla birlikte bir bir sayar
    x14, y14 = W * 0.17, H * 0.5
    o = kx.adimli_sayac(c, t, anlar, x14, y14, 230)
    if o > 0:
        cz.etiket(c, "Afrika = 14 × Grönland", x14, y14 + 80, 26,
                  olcek=cz.geri_yay(cz.ilerleme(t, anlar[-1] + 0.15, 0.5)))


def s1_cizimler(c, t, s):
    """1.3: okul sırası, sınıf duvarı, telefon — sözlerle sırayla yaylanarak gelir."""
    cz.zemin(c)
    anlar = [s.z("okul sıralarında"), s.z("duvarlarda"), s.z("telefonlarımızda")]
    yazilar = ["Okul sıralarında", "Sınıf duvarlarında", "Telefonlarımızda"]
    itme = 1 + 0.05 * cz.ilerleme(t, s.t0, max(1.0, s.t1 - s.t0))
    c.save()
    c.translate(W / 2, H / 2)
    c.scale(itme, itme)
    c.translate(-W / 2, -H / 2)
    xs = [W / 2 - 600, W / 2, W / 2 + 600]
    for k in range(3):
        p = cz.ilerleme(t, anlar[k] - 0.15, 0.7)
        if p <= 0:
            continue
        o = 0.55 + 0.45 * cz.geri_yay(p)
        don = -8 * (1 - cz.yumusak_cikis(p)) * (1 if k % 2 else -1)
        yuz = 40 * math.sin(t * 0.9 + k) * 0  # (sabit)
        c.saveLayerAlpha(None, int(255 * min(1, p * 2.5)))
        c.save()
        c.translate(xs[k], H / 2 - 20)
        c.rotate(don)
        c.translate(-xs[k], -(H / 2 - 20))
        if k == 0:
            il.atlas_masa(c, xs[k], H / 2 + 10 + yuz, o * 1.2)
        elif k == 1:
            il.sinif_duvari(c, xs[k], H / 2 - 20, o * 1.15)
        else:
            kay = 30 * math.sin(max(0, t - anlar[k]) * 0.9)
            il.telefon(c, xs[k], H / 2 - 20, o * 1.08, kaydir=kay)
        c.restore()
        c.restore()
        cz.etiket(c, yazilar[k], xs[k], H / 2 + 300, 26,
                  olcek=cz.geri_yay(cz.ilerleme(t, anlar[k] + 0.25, 0.5)))
    c.restore()


SORULAR = [
    ("Bu yalanı kim söyledi?", "bu yalanı kim söyledi?", {1}),
    ("Neden hâlâ ona inanıyoruz?", "Neden hâlâ ona inanıyoruz?", {3}),
    ("Gerçek dünya nasıl görünüyor?", "gerçek dünya nasıl görünüyor?", {1}),
]


def s1_sorular_turkiye(c, t, s):
    """1.4 + 1.5: kayan haritanın üstünde kelime kelime üç soru;
    ardından kamera Türkiye'ye uçar, Türkiye dalga dalga parlar."""
    cz.zemin(c)
    t_tr_bas = s.z("Sonuna kadar kalın")
    t_tr = s.z("Türkiye hakkında")
    kam = hr.kamera_akisi([
        (s.t0 - 0.6, _kam(-50, 30, 1.25)),
        (t_tr_bas - 0.4, _kam(10, 30, 1.3)),
        (t_tr_bas + 1.6, TURKIYE_YAKIN),
        (s.t1 + 1.0, hr.Kamera(TURKIYE_YAKIN.cx, TURKIYE_YAKIN.cy, TURKIYE_YAKIN.s * 1.12)),
    ], t)
    hr.harita_ciz(c, kam)

    # sorular
    sol = cz.solma(t, s.t0, t_tr_bas + 0.3, 0.6, 0.7)
    if sol > 0:
        c.drawRect(skia.Rect(0, 0, W, H), cz.boya(ZEMIN, 0.78 * sol))
        f = font("baslik", 82)
        anlar_hep = [s.kelimeler(cumle) for _, cumle, _ in SORULAR]
        for k, (gor, _, vurgu) in enumerate(SORULAR):
            anlar = anlar_hep[k]
            sonraki = anlar_hep[k + 1][0] if k + 1 < len(SORULAR) else 1e9
            soluk = 1 - 0.55 * cz.yumusak(cz.ilerleme(t, sonraki - 0.2, 0.5))
            y = H / 2 - 140 + k * 160
            cz.kelime_kelime(c, gor, W / 2, y, f, anlar, t, METIN, vurgu=vurgu,
                             alfa=sol * soluk)

    # Türkiye
    p = cz.yumusak(cz.ilerleme(t, t_tr - 0.2, 0.8))
    if p > 0:
        tur = hr.ulke_yolu("TUR")
        nabiz = 0.5 + 0.5 * math.sin((t - t_tr) * 2.4)
        cx, cy = kam.ekran(35.2, 39.0)
        for k in range(3):  # dalgalar
            q = ((t - t_tr) - k * 0.7) % 2.1 / 2.1
            if t - t_tr - k * 0.7 < 0:
                continue
            c.drawCircle(cx, cy, 60 + 360 * q, cz.boya(VURGU, 0.45 * (1 - q) * p, 3))
        hr.parlama(c, kam, tur, VURGU, 0.4 * p * (0.6 + 0.4 * nabiz), 28)
        hr.yol_ciz(c, kam, tur, VURGU, 0.92 * p, VURGU, 2.2, p)
        x, y = kam.ekran(35.2, 44.8)
        o = cz.geri_yay(cz.ilerleme(t, t_tr + 0.3, 0.6))
        if o > 0:
            c.save()
            c.translate(x, y - 20 + math.sin((t - t_tr) * 2.2) * 8)
            c.scale(o, o)
            il.soru_isareti(c, 0, 0, 120, 1.0)
            c.restore()
        lx, ly = kam.ekran(35.2, 35.0)
        cz.etiket(c, "Türkiye", lx, ly + 40, 28, olcek=cz.geri_yay(cz.ilerleme(t, t_tr + 0.6, 0.5)))


def s1_logo(c, t, s):
    """1.6: logo daire şeklinde açılarak belirir, halka dışa yayılır, AYRINTI harf harf gelir."""
    cz.zemin(c)
    t0 = s.z("Ayrıntı'ya hoş geldiniz") - 0.2
    p = cz.ilerleme(t, t0, 1.1)
    cx, cy = W / 2, H / 2 - 80
    boy = 360
    if p > 0:
        c.save()
        yol = skia.Path()
        yol.addCircle(cx, cy, boy * 0.55 * cz.yumusak_cikis(p))
        c.clipPath(yol, doAntiAlias=True)
        cz.logo(c, cx, cy, boy * (0.9 + 0.1 * cz.yumusak_cikis(p)), 1.0)
        c.restore()
        h = cz.ilerleme(t, t0 + 0.5, 1.6)
        if 0 < h < 1:
            c.drawCircle(cx, cy, boy * 0.5 + 260 * cz.yumusak_cikis(h),
                         cz.boya(VURGU, 0.6 * (1 - h), 3 * (1 - h) + 1))
    f = font("baslik_kalin", 84)
    harfler = list("AYRINTI")
    ara = 34
    gen = [f.measureText(h) for h in harfler]
    x = W / 2 - (sum(gen) + ara * (len(gen) - 1)) / 2
    for i, harf in enumerate(harfler):
        q = cz.ilerleme(t, t0 + 0.6 + 0.07 * i, 0.5)
        if q > 0:
            e = cz.yumusak_cikis(q)
            cz.yazi(c, harf, x, H / 2 + 200 + (1 - e) * 30, f, METIN, e, "sol")
        x += gen[i] + ara
    q = cz.yumusak(cz.ilerleme(t, t0 + 1.4, 0.8))
    cz.yazi(c, "Bildiğin şeylerin bilmediğin hikâyeleri", W / 2, H / 2 + 262,
            font("metin", 32), METIN_ACIK, q)
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect(W / 2 - 60 * q, H / 2 + 224, W / 2 + 60 * q, H / 2 + 230), 3, 3),
                cz.boya(VURGU, q))


# ------------------------------------------------------------------ Bölüm 2–8

import b2_4 as b2  # noqa: E402
import b5_8 as b5  # noqa: E402
from b_ortak import kart  # noqa: E402

KART = {2: "Gözümüz Nasıl Kandırılıyor?", 3: "Bir Portakalı Düzleştirmek",
        4: "Mercator'un Dâhice Çözümü", 5: "Yanlış Harita Neden Hâlâ Her Yerde?",
        6: "Peki Türkiye?", 7: "Asıl Ayrıntı", 8: "Kapanış"}

# (no, çapa metni, çizim, öne alma, geçiş, logo)
PLAN = [
    ("2.2", "Haritada Alaska'ya bakın.", b2.s2_alaska, 0.4, 0.6, 1.0),
    ("2.3", "İskandinavya'ya bakın.", b2.s2_iskandinavya, 0.1, 0.6, 1.0),
    ("2.4", "Şimdi Grönland'ı", b2.s2_cin, 0.1, 0.6, 1.0),
    ("2.5", "Rusya mı?", b2.s2_rusya, 0.1, 0.6, 1.0),
    ("2.6", "Ve işin en çarpıcı", b2.s2_antarktika, 0.1, 0.6, 1.0),
    ("2.7", "Fark ettiniz mi?", b2.s2_ekvator, 0.3, 0.6, 1.0),
    ("2.8", "Bu bir hata değil.", b2.s2_hata, 0.35, 0.4, 1.0),
    ("3.1", "basit bir soru", b2.s3_kure_kagit, 0.2, 0.5, 1.0),
    ("3.2", "Bir portakal düşünün.", b2.s3_portakal, 0.4, 0.6, 1.0),
    ("3.3", "Dünya da tam olarak", b2.s3_dunya_dilim, 0.4, 0.6, 1.0),
    ("3.4", "Ya şekiller bozulur", b2.s3_ikonlar, 0.6, 0.5, 1.0),
    ("3.5", "Bu sadece bir his", b2.s3_gauss, 0.4, 0.6, 1.0),
    ("3.6", "Yani kusursuz", b2.s3_kusursuz, 0.35, 0.5, 1.0),
    ("3.7", "Her harita aslında", b2.s3_masa, 0.4, 0.6, 1.0),
    ("4.1", "topraklarında doğmuş", b2.s4_mercator, 0.6, 0.6, 1.0),
    ("4.2", "Genç yaşında", b2.s4_hucre, 0.4, 0.6, 1.0),
    ("4.2b", "kendini tamamen", b2.s4_kureler, 0.3, 0.6, 1.0),
    ("4.3", "Yıl bin beş yüz", b2.s4_1569, 0.6, 0.6, 1.0),
    ("4.3b", "Ama bu harita okullar", b2.s4_degil, 0.3, 0.5, 1.0),
    ("4.4", "Bu harita…", b2.s4_gemi, 0.3, 0.6, 1.0),
    ("4.5", "Kaptanlar pusulayla", b2.s4_rota, 0.4, 0.6, 1.0),
    ("4.6", "Ama bunun bir bedeli", b2.s4_bedel, 0.3, 0.6, 1.0),
    ("4.7", "İşte Grönland", b2.s4_gronland, 0.3, 0.6, 1.0),
    ("4.8", "Mercator yalan söylemek", b2.s4_arac, 0.3, 0.6, 1.0),
    ("5.1", "o kadar yaygınlaştı", b5.s5_yayginlik, 0.2, 0.6, 1.0),
    ("5.2", "Ve fark etmeden", b5.s5_algi, 0.3, 0.6, 1.0),
    ("5.3", "Bin dokuz yüz yetmiş üç", b5.s5_peters, 0.3, 0.6, 1.0),
    ("5.5", "Bu tartışma bugün bile", b5.s5_boston, 0.3, 0.6, 1.0),
    ("5.6", "Peki telefonunuzdaki", b5.s5_telefon, 0.3, 0.6, 1.0),
    ("5.7", "Üstelik Google", b5.s5_kure, 0.4, 0.6, 1.0),
    ("5.8", "Yani sorun Mercator'da", b5.s5_sorun, 0.3, 0.4, 1.0),
    ("6.1", "Bu haritada Türkiye", b5.s6_turkiye, 0.6, 0.6, 1.0),
    ("6.3", "Ama Avrupa'nın kuzeyindeki", b5.s6_avrupa, 0.3, 0.5, 1.0),
    ("6.4", "Gerçekte Türkiye", b5.s6_sigdir, 0.3, 0.5, 1.0),
    ("7.2", "Haritada kuzeyin", b5.s7_kuzey, 0.6, 0.6, 1.0),
    ("7.3", "Uzayda yukarı", b5.s7_uzay, 0.3, 0.7, 0.0),
    ("7.4", "Orta Çağ Avrupa'sında", b5.s7_to, 0.3, 0.7, 1.0),
    ("7.5", "Hatta bugün kullandığımız", b5.s7_kelime, 0.3, 0.6, 1.0),
    ("7.6", "On ikinci yüzyılda", b5.s7_idrisi, 0.3, 0.6, 1.0),
    ("7.7", "Bugün bile,", b5.s7_ters, 0.3, 0.6, 1.0),
    ("7.8", "Belki de haritaların", b5.s7_geri, 0.3, 0.6, 1.0),
    ("8.1", "Grönland'ı gördüğünüzde", b5.s8_gronland, 1.2, 0.6, 1.0),
    ("8.3", "Çünkü unutmayın", b5.s8_logo, 0.4, 0.7, 0.0),
]


def sahneler(v):
    L = [
        Sahne("1.1", 0.0, s1_harita, gecis=0, bolum=1),
        Sahne("1.3", "Yıllarca okul sıralarında", s1_cizimler, gecis=0.6, once=0.35, bolum=1),
        Sahne("1.4", "Peki bu yalanı kim söyledi?", s1_sorular_turkiye, gecis=0.6, once=0.5, bolum=1),
        Sahne("1.6", "Ayrıntı'ya hoş geldiniz.", s1_logo, gecis=0.7, once=0.45, logo=0.0, bolum=1),
    ]
    for b in v.bolumler[1:]:
        L.append(Sahne(f"{b.no}.0", v.bolum_bas(b.no) - KART_ONCE, kart(KART[b.no], b.no),
                       gecis=0.5, bolum=b.no))
    for no, capa, ciz, once, gecis, logo in PLAN:
        L.append(Sahne(no, capa, ciz, gecis=gecis, once=once, logo=logo, bolum=int(no[0])))
    L.append(Sahne("8.4", v.ses_sonu - 0.2, b5.bitis_ekrani, gecis=0.8, logo=0.0, bolum=8))
    return L


def ses_plani(v):
    """Müzik: kancanın altında çok kısık başlar (kanal sahibinin isteği: arka plan müziği
    videonun tamamında), logo anında açılış öne çıkar, 2. bölümden sonuna kadar tema
    konuşmanın altında (−22 dB, ducking) sürer. Senaryodaki 'kesilir / alçalır / yükselir'
    notları seviye otomasyonuyla uygulanır."""
    z = lambda p, b=None: v.zt(p, bolum=b)  # noqa: E731
    t_logo = z("Ayrıntı'ya hoş geldiniz", 1) - 0.35
    muzik = [
        MuzikIpucu(0.0, "tema", tema_bas=96.0, giris=3.0),
        MuzikIpucu(t_logo, "acilis"),
        MuzikIpucu(v.bolum_bas(2) - KART_ONCE - 0.3, "tema", giris=2.5),
        MuzikIpucu(v.ses_sonu - 3.0, "kapanis"),
    ]
    oto = [
        Otomasyon(0, -7),                                                   # kanca: çok kısık yatak
        Otomasyon(t_logo - 0.4, 0, 0.4),
        Otomasyon(v.zt("Ayrıntı'ya hoş geldiniz", son=True), 9, 0.8),
        Otomasyon(v.bolum_bas(2) - KART_ONCE - 0.5, 0, 1.2),
        Otomasyon(z("Bu bir hata değil.", 2) - 0.15, -30, 0.25),             # 2.8 müzik bir an kesilir
        Otomasyon(v.bolum_bas(3) - 0.4, 0, 1.5),
        Otomasyon(z("Yani kusursuz", 3) - 0.2, -5, 1.0),                    # 3.6 müzik alçalır
        Otomasyon(z("Her harita aslında", 3) - 0.2, 0, 1.5),
        Otomasyon(z("onu tek doğru", 5) - 0.6, -30, 0.3),                  # 5.8 müzik bir an susar
        Otomasyon(v.bolum_bas(6) - 0.4, 0, 1.5),
        Otomasyon(z("Haritaya bir de bu gözle", 6), 4, 2.0),                # 6.5 müzik yükselir
        Otomasyon(v.bolum_bas(7) - 0.2, -4, 1.5),                           # 7.1 müzik alçalır
        Otomasyon(z("Belki de haritaların", 7), 0, 2.0),
        Otomasyon(z("Gördüğümüz şey", 7), 3, 2.0),                          # 7.8 müzik yükselir
        Otomasyon(v.bolum_bas(8) - 0.4, 0, 1.5),
        Otomasyon(v.ses_sonu, 6, 2.0),                                      # bitiş ekranı
    ]
    z1 = lambda p: v.zt(p, bolum=1)  # noqa: E731
    ef = [
        EfektIpucu(0.25, "kagit", -8),
        EfektIpucu(z1("Grönland…") + 0.2, "kucuk_tik", -4),
        EfektIpucu(z1("Afrika kadar") + 0.3, "kucuk_tik", -4),
        EfektIpucu(z1("Oysa gerçekte") - 0.1, "gecis", -6),
        EfektIpucu(z1("on dört kat") - 0.05, "vurus", -6),
        EfektIpucu(z1("Yıllarca okul") - 0.85, "gecis", -9),
        EfektIpucu(z1("okul sıralarında") - 0.15, "kucuk_tik", -4),
        EfektIpucu(z1("duvarlarda") - 0.15, "kucuk_tik", -4),
        EfektIpucu(z1("telefonlarımızda") - 0.15, "kucuk_tik", -4),
        EfektIpucu(z1("Peki bu yalanı") - 1.0, "gecis", -9),
        EfektIpucu(z1("Sonuna kadar kalın") - 0.6, "gecis", -8),
        EfektIpucu(z1("Türkiye hakkında") - 0.15, "parilti", -9),
        EfektIpucu(z1("Ayrıntı'ya hoş") - 1.0, "gecis", -9),
    ]
    for b in v.bolumler[1:]:
        ef.append(EfektIpucu(v.bolum_bas(b.no) - KART_ONCE - 0.1, "sayfa", -6))
    for no, capa, *_ in PLAN:
        if no in ("2.8", "3.6", "5.8"):
            continue
        ef.append(EfektIpucu(v.zt(capa, bolum=int(no[0])) - 0.55, "gecis", -11))

    def e(parca, b, ad, db, kay=0.0):
        ef.append(EfektIpucu(v.zt(parca, bolum=b) + kay, ad, db))

    # Bölüm 2: her taşımada geçiş sesi, rakamlarda hafif vuruş
    for kay_, sayi in (("Ama Brezilya", "beş kat"), ("Oysa Hindistan", "üç kat"),
                       ("Gerçekte ise Çin", "dört kattan"), ("Gerçekte ise Afrika", "iki kat")):
        e(kay_, 2, "gecis", -8, -0.1)
        e(sayi, 2, "vurus", -9, -0.05)
    e("Antarktika.", 2, "parilti", -12)
    e("Ama gerçekte Avrupa'dan", 2, "gecis", -8)
    e("Bir yer ekvatordan", 2, "kalem", -10, 0.2)
    for p in ("haritada o kadar şişiyor",):
        e(p, 2, "kucuk_tik", -6)
    # Bölüm 3
    e("soyup", 3, "kagit", -9, -0.2)
    e("ya yırtılır", 3, "kagit", -10)
    e("Yuvarlak bir yüzeyi", 3, "kagit", -10)
    for p in ("Ya şekiller", "ya alanlar", "ya da mesafeler"):
        e(p, 3, "kucuk_tik", -4)
    e("Bin sekiz yüz yirmi yedi", 3, "kalem", -10)
    e("Her harita aslında", 3, "kalem", -11, 0.3)
    e("dört yüz elli yıl önce", 3, "vurus", -12)
    # Bölüm 4
    e("tutuklandı", 4, "kapi", -10, -0.1)
    e("Yıl bin beş yüz", 4, "kalem", -9, 0.1)
    e("okullar için değil", 4, "kucuk_tik", -4, 0.6)
    e("Duvarlar için de", 4, "kucuk_tik", -4, 0.6)
    e("Bu harita…", 4, "dalga", -9, -0.3)
    e("ölüm kalım", 4, "dalga", -9, -0.5)
    e("düz bir çizgi çekebilmek", 4, "kalem", -10)
    e("pusulayı o açıya", 4, "tik", -6, 1.0)
    e("katlanarak arttı", 4, "kucuk_tik", -5)
    e("on katından", 4, "vurus", -10, -0.1)
    e("biz o aracı", 4, "sayfa", -7)
    # Bölüm 5
    for p in ("Okul kitaplarına", "sınıf duvarlarına", "atlaslara basıldı"):
        e(p, 5, "kucuk_tik", -4, -0.1)
    e("gerçek büyüklüklerini gösteren bir harita savundu", 5, "gecis", -8)
    e("Afrika'ya hak ettiği", 5, "parilti", -11)
    e("haritalarını indirip", 5, "kagit", -9)
    e("yerine ülkelerin gerçek", 5, "sayfa", -8)
    e("Peki telefonunuzdaki", 5, "tik", -8, 0.3)
    e("doksan derece", 5, "vurus", -11, -0.1)
    e("dünya artık düz", 5, "gecis", -8)
    # Bölüm 6
    e("yüzde altmış beş", 6, "vurus", -10)
    e("Almanya'nın iki katından", 6, "kucuk_tik", -3, 0.6)
    e("Almanya'nın iki katından", 6, "kucuk_tik", -3, 1.15)
    for k in range(3):
        e("Birleşik Krallık'ın ise", 6, "kucuk_tik", -3, 0.8 + 0.45 * k)
    # Bölüm 7
    e("Haritada kuzeyin", 7, "gecis", -8, 0.4)
    e("Uzayda yukarı", 7, "ugultu", -10, -0.4)
    e("Orta Çağ Avrupa'sında", 7, "sayfa", -8, -0.3)
    e("oryantasyon", 7, "kucuk_tik", -5)
    e("orient", 7, "kucuk_tik", -5)
    e("On ikinci yüzyılda", 7, "sayfa", -8, -0.3)
    # Bölüm 8
    e("gülümseyin", 8, "parilti", -12, 0.3)
    e("abone olmayı", 8, "tik", -6, 0.55)
    e("Bu neden böyle?", 8, "kucuk_tik", -5, -0.3)
    return muzik, oto, ef


def _yerlestir(yol: skia.Path, s: float, x: float, y: float) -> tuple[skia.Path, skia.Matrix]:
    """Mercator yolunu s ölçeğinde, sınır merkezi (x, y) olacak şekilde ekrana koyar."""
    b = yol.computeTightBounds()
    m = skia.Matrix()
    m.setTranslate(x - b.centerX() * s, y - b.centerY() * s)
    m.preScale(s, s)
    e = skia.Path(yol)
    e.transform(m)
    return e, m


def _parilti(c: skia.Canvas, x: float, y: float, r: float, hex_: str, alfa: float) -> None:
    p = skia.Paint(AntiAlias=True)
    p.setShader(skia.GradientShader.MakeRadial(
        (x, y), r, [cz.renk(hex_, alfa), cz.renk(hex_, 0.0)], [0.0, 1.0]))
    c.drawCircle(x, y, r, p)


def _kapak_basligi(c: skia.Canvas, x: float, y_ust: float, genislik: float) -> None:
    """Üç satır, hepsi aynı genişliğe yaslanmış: HARİTA / eğik mercan kutuda YALAN / SÖYLÜYOR."""
    def boyut(metin: str, gen: float) -> skia.Font:
        f = font("baslik_kalin", 100)
        return font("baslik_kalin", 100 * gen / cz.yazi_genisligi(metin, f))
    f1, f2, f3 = boyut("HARİTA", genislik), boyut("YALAN", genislik - 60), boyut("SÖYLÜYOR", genislik)
    y = y_ust + f1.getSize() * 0.74
    cz.yazi(c, "HARİTA", x, y, f1, ZEMIN, hiza="sol")
    b2 = f2.getSize()
    y += 26 + b2 * 0.86
    c.save()
    c.rotate(-4, x + genislik / 2, y - b2 * 0.36)
    r = skia.Rect(x, y - b2 * 0.84, x + genislik, y + b2 * 0.16)
    golge = cz.boya(GOLGE, 0.35)
    golge.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 14))
    c.drawRRect(skia.RRect.MakeRectXY(r.makeOffset(10, 14), 20, 20), golge)
    c.drawRRect(skia.RRect.MakeRectXY(r, 20, 20), cz.boya(VURGU))
    cz.yazi(c, "YALAN", x + 30, y - b2 * 0.07, f2, ETIKET_YAZI, hiza="sol")
    c.restore()
    y += 40 + f3.getSize() * 0.74
    cz.yazi(c, "SÖYLÜYOR", x, y, f3, ZEMIN, hiza="sol")


def kapak(yol: str) -> None:
    """1280×720 kapak (1920×1080'de çizilip küçültülür). Koyu zeminde haritadaki dev
    Grönland haritadan kalkar, kesikli bir yay boyunca küçülerek Afrika'ya uçar; Afrika'nın
    içi gerçek boy Grönland'larla döşeli. Sağda üç satırlık 'HARİTA YALAN SÖYLÜYOR'."""
    import numpy as np
    from b_ortak import gb
    KW, KH = 1280, 720
    dizi = np.zeros((KH, KW, 4), np.uint8)
    yuzey = skia.Surface(dizi)
    c = yuzey.getCanvas()
    c.scale(KW / W, KH / H)
    # koyu zemin + çok soluk dünya haritası dokusu
    c.drawRect(skia.Rect(0, 0, W, H), cz.boya(METIN))
    c.saveLayerAlpha(None, 46)
    hr.harita_ciz(c, _kam(-10, 30, 1.25), kara_renk=IKINCIL, deniz_renk=METIN, kiyi=False)
    c.restore()

    S = 370.0
    G, _ = _yerlestir(hr.ulke_yolu("GRL"), S, 250, 340)
    A, m_af = _yerlestir(hr.geom_yolu(hr.kita("Africa")), S, 700, 735)
    g0, a0 = G.computeTightBounds(), A.computeTightBounds()
    gb_ = gb("GRL")
    kopyalar = []
    for lon, lat in kx.yerlesim(hr.kita("Africa"), 14, ilk=(23, 2)):
        k = skia.Path(kx.tasinmis(gb_, lon, lat))
        k.transform(m_af)
        kopyalar.append(k)
    k0 = kopyalar[0].computeTightBounds()
    oran = k0.height() / g0.height()
    _parilti(c, g0.centerX(), g0.centerY(), 480, VURGU, 0.30)
    _parilti(c, a0.centerX(), a0.centerY(), 470, DENIZ, 0.14)

    # Afrika: açık turkuaz; içi gerçek boy Grönland'larla döşeli (Afrika'ya kırpılmış)
    kx.sekil(c, A, DENIZ, kalkis=0.6, dolgu_alfa=0.95, kontur_px=0)
    c.save()
    c.clipPath(A, skia.ClipOp.kIntersect, True)
    for i, k in enumerate(kopyalar):
        c.drawPath(k, cz.boya(VURGU, 0.62 if i % 2 else 0.8))
        c.drawPath(k, cz.boya(ZEMIN, 0.9, 2.2))
    c.restore()
    c.drawPath(A, cz.boya(ZEMIN, 0.95, 5))

    # uçuş yayı: Grönland'dan Afrika'daki ilk kopyaya; yol boyunca küçülen hayaletler
    p0 = (g0.right() - 70, g0.centerY() - 40)
    p2 = (k0.centerX(), k0.centerY())
    p1 = (p2[0] + 330, g0.top() - 40)
    yay = skia.Path()
    yay.moveTo(*p0)
    yay.quadTo(*p1, *p2)
    py = cz.boya(ZEMIN, 0.9, 7)
    py.setStrokeCap(skia.Paint.kRound_Cap)
    py.setPathEffect(skia.DashPathEffect.Make([1.0, 20.0], 0))
    c.drawPath(yay, py)
    for i, u in enumerate((0.22, 0.45, 0.66)):
        bx = (1 - u) ** 2 * p0[0] + 2 * (1 - u) * u * p1[0] + u * u * p2[0]
        by = (1 - u) ** 2 * p0[1] + 2 * (1 - u) * u * p1[1] + u * u * p2[1]
        o = 1 + (oran - 1) * (0.45 + 0.55 * u)
        h = skia.Path(G)
        m = skia.Matrix()
        m.setTranslate(bx, by)
        m.preScale(o, o)
        m.preTranslate(-g0.centerX(), -g0.centerY())
        h.transform(m)
        c.drawPath(h, cz.boya(VURGU, 0.16 + 0.1 * i))
        ph = cz.boya(VURGU, 0.55 + 0.2 * i, 3.5)
        ph.setPathEffect(skia.DashPathEffect.Make([12.0, 9.0], 0))
        c.drawPath(h, ph)

    # dev (Mercator) Grönland: haritadan kalkmış, parlak mercan
    golge = skia.Path(G)
    golge.offset(20, 28)
    pg = cz.boya(GOLGE, 0.35)
    pg.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 22))
    c.drawPath(golge, pg)
    c.drawPath(G, cz.boya(VURGU))
    pk = cz.boya(ZEMIN, 0.95, 6)
    pk.setStrokeJoin(skia.Paint.kRound_Join)
    c.drawPath(G, pk)

    cz.etiket(c, "HARİTADA", g0.left() + 150, g0.bottom() + 50, 40, ZEMIN, METIN)
    cz.etiket(c, "GERÇEKTE", a0.left() + 30, a0.bottom() - 70, 40, VURGU, hiza="sag")
    # "14×" rozeti
    rx, ry = a0.right() + 10, a0.top() + 330
    c.save()
    c.rotate(8, rx, ry)
    c.drawCircle(rx, ry, 96, cz.boya(ZEMIN))
    c.drawCircle(rx, ry, 96, cz.boya(VURGU, 1, 9))
    cz.yazi(c, "14×", rx - 4, ry + 30, font("baslik_kalin", 86), VURGU)
    c.restore()

    _kapak_basligi(c, 1100, 270, 760)
    cz.logo(c, W - 105, H - 100, 130, 0.9, ZEMIN)
    yuzey.flushAndSubmit()
    yuzey.makeImageSnapshot().save(yol)


from ayrinti.stil import ETIKET_YAZI  # noqa: E402

_ = (tr_buyuk,)
