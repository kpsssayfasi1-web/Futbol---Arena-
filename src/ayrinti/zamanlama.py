"""Seslendirme metnini ses dosyasına hizalar.

Kelime zamanlı konuşma tanıma kurulu değilse (bu ortamda model indirilemiyor)
cümleleri ses dosyasındaki duraklamalara oturtur: metin, noktalama yerlerinden
"öbek"lere bölünür; her öbeğin süresi harf sayısıyla orantılı varsayılır ve
dinamik programlama ile öbek sınırları en uygun sessizliklere yerleştirilir.
Öbek içindeki her harfin zamanı, konuşmanın aktığı süreye oranla bulunur.
"""
from __future__ import annotations

import json
import math
import re
import subprocess
from dataclasses import dataclass, field

HARF = re.compile(r"[\wçğıöşüâîûÇĞİÖŞÜÂÎÛ]")
ETIKET = re.compile(r"\[[^\]]+\]")


@dataclass
class Bolum:
    no: int
    ad: str
    paragraflar: list[str]  # etiketli ham metin


@dataclass
class Obek:
    """Duraklama ile ayrılması muhtemel metin parçası."""
    metin: str          # temiz metin
    bolum: int
    sert: bool          # sonunda kesin duraklama var mı (cümle/paragraf sonu, [pause])
    harf: int
    bas: float = 0.0    # ses dosyasındaki başlangıç
    son: float = 0.0
    araliklar: list[tuple[float, float]] = field(default_factory=list)  # konuşma aralıkları


def seslendirme_oku(yol: str) -> list[Bolum]:
    bolumler, simdiki = [], None
    for satir in open(yol, encoding="utf-8").read().splitlines():
        m = re.match(r"^###\s*Bölüm\s*(\d+)\s*[—-]\s*(.+)$", satir.strip())
        if m:
            simdiki = Bolum(int(m.group(1)), m.group(2).strip(), [])
            bolumler.append(simdiki)
        elif simdiki and satir.strip():
            simdiki.paragraflar.append(satir.strip())
    return bolumler


def temizle(metin: str) -> str:
    return re.sub(r"\s+", " ", ETIKET.sub("", metin)).strip()


def obeklere_bol(bolumler: list[Bolum]) -> list[Obek]:
    obekler: list[Obek] = []

    def ekle(tampon: str, bolum: int, sert: bool) -> None:
        metin = temizle(tampon)
        if metin and HARF.search(metin):
            obekler.append(Obek(metin, bolum, sert, len(HARF.findall(metin))))
        elif sert and obekler:
            obekler[-1].sert = True

    for b in bolumler:
        for p in b.paragraflar:
            p = ETIKET.sub("", p.replace("[pause]", "\x00"))
            tampon = ""
            for k, ch in enumerate(p):
                if ch == "\x00":
                    ekle(tampon, b.no, True)
                    tampon = ""
                elif ch == " " and tampon.strip() and tampon.rstrip()[-1] in ".?!…:,;":
                    ekle(tampon, b.no, tampon.rstrip()[-1] in ".?!:")
                    tampon = ""
                else:
                    tampon += ch
            ekle(tampon, b.no, True)
    return obekler


def sessizlikleri_bul(ses: str, esik_db: float = -38, en_kisa: float = 0.18):
    cikti = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", ses, "-af",
         f"silencedetect=noise={esik_db}dB:d={en_kisa}", "-f", "null", "-"],
        capture_output=True, text=True).stderr
    baslar = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", cikti)]
    bitler = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", cikti)]
    sure = float(re.findall(r"Duration: (\d+):(\d+):([\d.]+)", cikti)[0][2]) + \
        60 * float(re.findall(r"Duration: (\d+):(\d+):([\d.]+)", cikti)[0][1]) + \
        3600 * float(re.findall(r"Duration: (\d+):(\d+):([\d.]+)", cikti)[0][0])
    sess = list(zip(baslar, bitler + [sure] * (len(baslar) - len(bitler))))
    return sess, sure


def _konusma(a: float, b: float, sess) -> float:
    """[a,b] aralığındaki konuşma süresi (iç sessizlikler hariç)."""
    t = b - a
    for s, e in sess:
        if e <= a or s >= b:
            continue
        t -= min(b, e) - max(a, s)
    return max(t, 1e-3)


def hizala(obekler: list[Obek], sess, sure: float) -> None:
    """Öbek sınırlarını sessizliklere yerleştirir (dinamik programlama)."""
    # Konuşma başı/sonu
    bas = sess[0][1] if sess and sess[0][0] < 0.05 else 0.0
    son = sess[-1][0] if sess and sess[-1][1] >= sure - 0.05 else sure
    ic = [(s, e) for s, e in sess if s > bas and e < son]
    M = len(ic)
    N = len(obekler)
    toplam_harf = sum(o.harf for o in obekler)
    hiz = _konusma(bas, son, ic) / toplam_harf  # sn/harf

    # sınır k: öbek k ile k+1 arası (k = 0..N-2). Sert sınır mutlaka bir sessizliğe düşer.
    # Durum: (öbek indeksi i = son biten öbek, j = kullanılan sessizlik) -> maliyet
    INF = float("inf")
    # Başlangıç noktası: "sessizlik" -1 = konuşma başı
    noktalar = [(bas, bas)] + ic + [(son, son)]  # 0: baş, M+1: son
    maliyet = {(-1, 0): 0.0}
    geri = {}

    def obek_maliyeti(i0, i1, j0, j1):
        """i0..i1 öbekleri noktalar[j0] ile noktalar[j1] arasında."""
        a = noktalar[j0][1]
        b = noktalar[j1][0]
        if b <= a:
            return INF
        harf = sum(obekler[k].harf for k in range(i0, i1 + 1))
        beklenen = harf * hiz
        gercek = _konusma(a, b, ic[j0:j1 - 1] if j1 - 1 > j0 else [])
        c = (math.log(gercek / beklenen)) ** 2 * 8
        # kullanılmayan uzun sessizlik cezası
        for s, e in ic[j0:max(j0, j1 - 1)]:
            c += max(0.0, (e - s) - 0.22) * 6
        return c

    # i: son atanmış öbek, j: sınır noktası indeksi (noktalar listesinde)
    for i in range(N):
        yeni = {}
        for (pi, pj), pc in list(maliyet.items()):
            if pi != i - 1:
                continue
            # i'den başlayıp i2'ye kadar (yumuşak sınırları atlayarak) birleştir
            i2 = i
            while True:
                son_mu = i2 == N - 1
                j_aday = [M + 1] if son_mu else range(pj + 1, M + 1)
                for j in j_aday:
                    if not son_mu and j - pj > 40:
                        break
                    c = obek_maliyeti(i, i2, pj, j)
                    if c == INF:
                        continue
                    tc = pc + c
                    anahtar = (i2, j)
                    if tc < yeni.get(anahtar, (INF,))[0]:
                        yeni[anahtar] = (tc, (pi, pj))
                if son_mu or obekler[i2].sert:
                    break
                i2 += 1
        for k, (c, onceki) in yeni.items():
            if c < maliyet.get(k, INF):
                maliyet[k] = c
                geri[k] = onceki
    # en iyi son durum
    son_k = (N - 1, M + 1)
    if son_k not in maliyet:
        raise RuntimeError("Hizalama başarısız")
    zincir = []
    k = son_k
    while k != (-1, 0):
        zincir.append(k)
        k = geri[k]
    zincir.reverse()
    onceki_i, onceki_j = -1, 0
    for i2, j in zincir:
        a = noktalar[onceki_j][1]
        b = noktalar[j][0]
        grup = list(range(onceki_i + 1, i2 + 1))
        ic_sess = [(s, e) for s, e in ic if s >= a and e <= b]
        _grup_dagit([obekler[g] for g in grup], a, b, ic_sess)
        onceki_i, onceki_j = i2, j


def _grup_dagit(grup: list[Obek], a: float, b: float, ic_sess) -> None:
    """Bir sessizlik aralığına düşen öbekleri harf oranıyla dağıtır.
    İç sessizlikler varsa öbek sınırlarını en yakın iç sessizliğe çeker."""
    araliklar = []
    t = a
    for s, e in ic_sess:
        araliklar.append((t, s))
        t = e
    araliklar.append((t, b))
    konusma = sum(y - x for x, y in araliklar)
    toplam = sum(o.harf for o in grup)

    def an(oran):  # konuşma oranı -> zaman
        hedef = oran * konusma
        for x, y in araliklar:
            if hedef <= y - x:
                return x + hedef
            hedef -= y - x
        return b

    birikim = 0
    for o in grup:
        o.bas = an(birikim / toplam)
        birikim += o.harf
        o.son = an(birikim / toplam)
        # konuşma aralıkları
        o.araliklar = [(max(x, o.bas), min(y, o.son)) for x, y in araliklar
                       if min(y, o.son) > max(x, o.bas)]
    # sınırları yakındaki iç sessizliklere yasla
    for k in range(len(grup) - 1):
        sinir = grup[k].son
        en_iyi = None
        for s, e in ic_sess:
            if abs((s + e) / 2 - sinir) < 0.6:
                en_iyi = (s, e)
        if en_iyi:
            grup[k].son = en_iyi[0]
            grup[k + 1].bas = en_iyi[1]
    for o in grup:
        o.araliklar = [(max(x, o.bas), min(y, o.son)) for x, y in araliklar
                       if min(y, o.son) > max(x, o.bas)] or [(o.bas, o.son)]


def obek_ici_zaman(o: Obek, kar_index: int) -> float:
    """Öbek metnindeki karakter konumunun söylendiği an (harf oranı)."""
    once = len(HARF.findall(o.metin[:kar_index]))
    oran = once / max(o.harf, 1)
    konusma = sum(y - x for x, y in o.araliklar)
    hedef = oran * konusma
    for x, y in o.araliklar:
        if hedef <= y - x:
            return x + hedef
        hedef -= y - x
    return o.son


def kaydet(obekler: list[Obek], yol: str) -> None:
    json.dump([o.__dict__ for o in obekler], open(yol, "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)


def yukle(yol: str) -> list[Obek]:
    return [Obek(**{**d, "araliklar": [tuple(a) for a in d["araliklar"]]})
            for d in json.load(open(yol, encoding="utf-8"))]
