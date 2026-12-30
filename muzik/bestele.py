# -*- coding: utf-8 -*-
"""Arka plan müziğini nota nota besteler ve çalar (29 Aralık 2026, kanal sahibinin kararı: müziği biz üretiriz).

Hazır kayıt, örnek ses, müzik sitesi ya da yapay zekâ müzik modeli kullanılmaz; yalnız numpy. Kurallar: muzik/README.md

  python3 muzik/bestele.py --ruh sinsi --ad olta-tuzagi --sure 68.7 --anlar 45.8,60.7 --cikti muzik.wav

--ad: aynı ad her zaman aynı müziği, başka ad başka ton, akor, ezgi ve ritim verir.
--anlar: büyük vuruşların saniyesi (dönüş, doruk). Ölçüler bu anlara oturur, öncesinde ses yükselir."""
import argparse
import itertools
import wave
import numpy as np

import calgi as C
from ruhlar import DIZILER, FORMAT_RUHU, RUHLAR, VARSAYILAN

SR = C.SR
VURGU = {"X": 1.0, "x": 0.72, "o": 0.38}
MIN_OLCU = 2            # iki an arasında bundan az ölçü varsa tempo değiştirilmez
GECIS = 1.2             # uzun videoda hava değişirken çapraz geçiş (sn)
SON = 2.6               # son vuruşun çınlaması (sn)
DUZEY = 0.12            # çıktının ortalama düzeyi
TABAN = 0.45            # yoğunluk sıfırken kalan güç: küçüldükçe yükseliş belirginleşir
KAYMA = 0.006           # insan eli: notaların zamanı en çok bu kadar oynar (sn)
SIDDET = 0.12           # insan eli: notaların şiddeti en çok bu oranda oynar
# Konuşmanın anlaşıldığı 1,5-4 kHz biraz geri çekilir; telefonda duyulmayan alt bas azalır, gövde (300-900 Hz) öne gelir
KONUSMA_PAYI = ((45, -7), (90, -5), (180, -1.5), (320, 2.5), (900, 3), (1500, 0), (2400, -2.5), (3800, -2), (6000, 0), (9000, 0))


class Tuval:
    """Üç kanal grubu: davul, bas, armoni (yankılı)."""

    def __init__(self, dur, ad=""):
        self.n = int(dur * SR)
        self.bus = {k: np.zeros((self.n, 2), np.float32) for k in ("davul", "bas", "armoni", "ezgi")}
        self.kick = []
        self.rng = C.rng_of("el", ad)

    def el(self, kayma=KAYMA):
        """(zaman kayması, şiddet çarpanı): çalan bir insandaki küçük farklar."""
        return float(self.rng.uniform(-kayma, kayma)), 1 + float(self.rng.uniform(-SIDDET, SIDDET))

    def koy(self, bus, y, t, g=1.0, pan=0.0):
        i = max(0, int(t * SR)) if t > -2 * KAYMA else -1
        if i < 0 or i >= self.n:
            return
        y = y[:self.n - i]
        a = (pan + 1) * np.pi / 4
        self.bus[bus][i:i + len(y), 0] += y * g * np.cos(a) * 1.414
        self.bus[bus][i:i + len(y), 1] += y * g * np.sin(a) * 1.414


# ---------------- plan: ölçüler ve yoğunluk ----------------
def olculer(bpm, dur, anlar):
    """[(başlangıç, ölçü süresi, bölüm no)]: her an bir ölçü başına denk gelir (tempo en çok birkaç yüzde oynar)."""
    bar, out, a = 240.0 / bpm, [], 0.0
    for no, b in enumerate(list(anlar) + [None]):
        if b is None:
            while a < dur:
                out.append((a, bar, no)); a += bar
            break
        k = max(1, round((b - a) / bar))
        d = (b - a) / k
        out += [(a + i * d, d, no) for i in range(k)]
        if k >= MIN_OLCU:
            bar = d
        a = b
    return out


def yogunluk(plan, dur, anlar, kapanis=True):
    """Short: sakin başlar, dönüşe kadar yükselir, dönüşten sonra dolu. An yoksa dalgalı (uzun video)."""
    out, bolum = [], {}
    for i, (_, _, no) in enumerate(plan):
        bolum.setdefault(no, []).append(i)
    for i, (t, _, no) in enumerate(plan):
        k, m = bolum[no].index(i), len(bolum[no])
        if not anlar:
            dalga = (0.45, 0.6, 0.8, 1.0, 0.9, 0.6)[(i // 4) % 6]
            e = 0.3 if i == 0 else 0.42 if i < 4 else dalga
        elif no == 0:
            e = 0.3 if k == 0 else 0.4 + 0.42 * k / max(1, m - 1)
        else:
            e = 1.0
        if kapanis and t > dur - SON - 0.5:
            e = 0.0
        out.append(e)
    return out


# ---------------- ezgi ----------------
def derece(dizi, d):
    return DIZILER[dizi][d % 7] + 12 * (d // 7)


def ezgi_yaz(rng, akorlar, yogun):
    """Dört ölçülük cümle: A A' B ve tek notalık cevap. Güçlü vuruşlar akor sesinde durur, aralar komşu perdelerle yürür."""
    def ritim():
        adim = [0]
        while adim[-1] < 14:
            adim.append(adim[-1] + int(rng.choice([2, 3, 4, 6], p=[0.3 * yogun + 0.1, 0.25, 0.35, 0.3 - 0.3 * yogun + 0.0])))
        return [a for a in adim if a < 16 and (a == 0 or rng.random() < 0.55 + 0.45 * yogun)]

    def hat(r, bas):
        p, out = bas, []
        for a in r:
            if a % 8 == 0:
                p = min((o + 7 * q for o in (0, 2, 4) for q in (-1, 0, 1)), key=lambda x: (abs(x - p), x))
            else:
                p += int(rng.choice([-2, -1, 1, 2], p=[0.15, 0.35, 0.35, 0.15]))
            p = int(np.clip(p, -3, 9))
            out.append((a, p))
        return out
    ra, rb = ritim(), ritim()
    a, b = hat(ra, int(rng.choice([0, 2, 4]))), hat(rb, int(rng.choice([2, 4, 7])))
    a2 = a[:-1] + [(a[-1][0], a[-1][1] + int(rng.choice([-1, 1, 2])))]
    katla = lambda d: d - 7 if d > 11 else d                       # çok tize çıkmasın
    sonla = lambda m, hedef: m[:-1] + [(m[-1][0], min((h + 7 * q for h in hedef for q in (-1, 0, 1)), key=lambda x: abs(x - m[-1][1])))]
    a, a2, b = sonla(a, (0, 2, 4)), sonla(a2, (2, 4)), sonla(b, (4, 2))         # her cümle parçası akor sesinde durur
    cevap = [(0, a[0][1])]                                         # dördüncü ölçü: tek uzun nota, müzik nefes alır
    return [[(s, katla(p + akorlar[i])) for s, p in m] for i, m in enumerate((a, a2, b, cevap))]


def ezgi_sesi(tur, midi, sec):
    if tur == "piyano":
        return C.piano(midi, 2.8), 0.5
    if tur == "gitar":
        return C.pluck(midi, 0.9, 0.984, 2200), 0.55
    if tur == "kalimba":
        return C.bell(midi, 1.4, "kalimba"), 0.5
    if tur == "can":
        return C.bell(midi, 2.4, "can"), 0.3
    return C.saw(midi, round(min(sec, 0.7), 2), 3200, 900, 0.2, 3, 14, 0.01, 0.12), 0.34


# ---------------- katmanlar ----------------
def davul_cal(tv, kalip, t, adim, g, seviye):
    for ad, p in kalip.items():
        for i, c in enumerate(p):
            if c in VURGU:
                pan = dict(hat=0.3, tick=-0.35, snap=0.2, metal=-0.25, brush=0.1).get(ad, 0)
                dt, el = tv.el(KAYMA / 3 if ad in ("kick", "tok") else KAYMA)
                tv.koy("davul", C.vurus(ad, int(tv.rng.integers(C.CESIT))), t + i * adim + dt, el * g * VURGU[c] * seviye.get(ad, 0.5), pan)
                if ad in ("kick", "tok"):
                    tv.kick.append(t + i * adim)


def bas_cal(tv, R, kalip, t, adim, kok, e):
    vur = [i for i, c in enumerate(kalip) if c in VURGU] + [16]
    for i, j in zip(vur, vur[1:]):
        g, sec = VURGU[kalip[i]], round((j - i) * adim, 3)
        if R["bas_tur"] == "808":
            y = C.sub(kok, round(min(sec * 0.96, 1.6), 3), 2.4, 0, 0.9)
        elif R["bas_tur"] == "yumusak":
            y = C.sub(kok, round(min(sec * 0.95, 2.2), 3), 1.1, 0, 1.6)
        elif R["bas_tur"] == "oktav":
            y = C.saw(kok + (12 if i % 4 == 2 else 0), round(min(sec, adim * 1.6), 3), 700 + 1100 * e, 240, 0.09, 2, 9)
        else:
            y = C.saw(kok, round(min(sec, adim * 1.5), 3), 380 + 900 * e, 170, 0.12, 2, 12)
        tv.koy("bas", y, t + i * adim, 0.8 * g * tv.el()[1])


YATAK = dict(karanlik=(420, 700, 5, 20, 0.30), ince=(700, 500, 3, 12, 0.13), sicak=(650, 900, 4, 13, 0.20), parlak=(900, 1700, 5, 18, 0.20))


def yerlesim(kok, dizi, dereceler, onceki):
    """Akorun seslerini bir önceki akora en yakın yere koyar: sesler sıçramaz, komşu perdeye kayar."""
    alt, ust = kok + 9, kok + 31
    yerler = [[m for m in range(alt, ust + 1) if (m - kok - derece(dizi, d)) % 12 == 0] for d in dereceler]
    def bedel(v):
        v = sorted(v)
        sik = sum(max(0, 3 - (q - p)) for p, q in zip(v, v[1:]))   # birbirine çok yakın sesler bulanır
        if onceki:
            return sum(min((p - q) ** 2 for q in onceki) for p in v) + sum(min((p - q) ** 2 for q in v) for p in onceki) + 2 * sik
        return abs(sum(v) / len(v) - (kok + 19)) + 2 * sik
    return tuple(sorted(min(itertools.product(*yerler), key=lambda v: (bedel(v), sorted(v)))))


def yatak_cal(tv, R, t, bar, kok, dizi, a, e, seed):
    c0, c1, v, sp, g = YATAK[R["yatak"]]
    notalar = (a, a + 4, a + 7) if R["yatak"] == "karanlik" else (a, a + 2, a + 4, a + 7)
    tv.akor = yerlesim(kok, dizi, notalar, getattr(tv, "akor", None))
    for m in tv.akor:
        for yan in (-0.75, 0.75):
            y = C.saw(m, round(bar * 1.12, 3), c0, c1 * (0.6 + 0.4 * round(e, 1)), bar * 0.5, v, sp, bar * 0.18, bar * 0.3, (seed, yan))
            tv.koy("armoni", y, t, g * (0.55 + 0.45 * e) / np.sqrt(len(tv.akor)), yan)


def arpej_cal(tv, R, t, adim, kok, dizi, a, e, yon):
    if R["arpej"] == "piyano":
        for k, d in enumerate((a, a + 4, a + 7, a + 9, a + 7, a + 4, a + 7, a + 4)):
            tv.koy("armoni", C.piano(kok + 12 + derece(dizi, d), 2.4, 0.8), t + k * 2 * adim, 0.30 + 0.1 * (k == 0), -0.25)
        return
    sira = (0, 2, 4, 7, 4, 2, 7, 4) if yon else (0, 4, 7, 9, 7, 4, 2, 4)
    for k in range(16):
        y = C.saw(kok + 24 + derece(dizi, a + sira[k % 8]), round(adim * 0.9, 3), 1000 + 1800 * round(e, 1), 500, 0.06, 2, 8)
        tv.koy("armoni", y, t + k * adim, (0.17 if k % 4 else 0.24), 0.5 if k % 2 else -0.5)


def bakir_cal(tv, kalip, t, adim, kok, dizi, a):
    for i, c in enumerate(kalip):
        if c in VURGU:
            for k, d in enumerate((a, a + 2, a + 4, a + 7)):
                y = C.saw(kok + 12 + derece(dizi, d), round(adim * 2.6, 3), 3400, 500, 0.14, 3, 16, 0.012, 0.12)
                tv.koy("armoni", y, t + i * adim, 0.2 * VURGU[c], (k - 1.5) / 3)


SEVIYE = dict(kick=0.85, tok=0.75, snare=0.6, gate=0.55, clap=0.5, snap=0.32, brush=0.4, hat=0.2, open=0.2, tick=0.16, metal=0.32, tom=0.55)


def besteci(R, ad, plan, e, tv, anlar, dur):
    rng = C.rng_of("beste", ad)
    sec = lambda xs: xs[int(rng.integers(len(xs)))]
    kok, dizi = int(rng.integers(R["kok"][0], R["kok"][1] + 1)), R["dizi"]
    akor, davul, bas, yon = sec(R["akor"]), sec(R["davul"]), sec(R["bas"]), rng.random() < 0.5
    bakir = sec(R["bakir"]) if R.get("bakir") else None
    cumle = [ezgi_yaz(rng, akor, R["yogun"]) for _ in range(2)]
    for i, (t, bar, no) in enumerate(plan):
        y, a, adim, m = e[i], akor[i % 4], bar / 16, i % 4
        if y == 0:                                                # bitiş: ana akorda çınlar
            if i and e[i - 1] > 0:
                yatak_cal(tv, R, t, SON, kok, dizi, 0, 0.6, i)
                tv.koy("bas", C.sub(kok, SON, 1.4, 0, 1.2), t, 0.7)
            continue
        son = i + 1 < len(plan) and plan[i + 1][2] != no           # vuruştan önceki ölçü
        yatak_cal(tv, R, t, bar, kok, dizi, a, y, i % 8)
        kb = kok + derece(dizi, a)
        kb = kb - 12 if kb > kok + 7 and kok > 34 else kb
        if y > 0.35:
            bas_cal(tv, R, bas, t, adim, kb, y)
        if y > 0.55 and not son:
            davul_cal(tv, davul, t, adim, 0.6 + 0.4 * y, SEVIYE)
        elif y > 0.25:
            davul_cal(tv, R["hafif"], t, adim, 0.9, SEVIYE)
        if R["tom"] and m == 3 and y > 0.65:
            davul_cal(tv, dict(tom=R["tom"]), t, adim, 0.8, SEVIYE)
        if R.get("arpej") and (y > 0.5 or R["arpej"] == "piyano"):
            arpej_cal(tv, R, t, adim, kok, dizi, a, y, yon)
        if bakir and y > 0.7 and not son:
            bakir_cal(tv, bakir, t, adim, kok, dizi, a)
        if R["braam"] and m == 0 and y > 0.45:
            tv.koy("armoni", C.braam(kb if kb < 40 else kb - 12, 3.0), t, 0.35 + 0.35 * y)
        if y >= 0.4 and not (m == 3 and i % 8 == 3 and R["ezgi"] != "piyano"):       # her sekiz ölçüde bir nefes
            nt = cumle[(i // 8) % 2][m]
            for k, (s, p) in enumerate(nt):
                dt, el = tv.el()
                uz = ((nt[k + 1][0] if k + 1 < len(nt) else 16) - s) * adim
                ses, g = ezgi_sesi(R["ezgi"], kok + 12 * (R["ezgi_oktav"] - 1) + derece(dizi, p), uz)
                tv.koy("ezgi", ses, t + s * adim + dt, el * g * (0.7 + 0.3 * y), 0.15 * (-1) ** k)
    for an in anlar:
        vurus_koy(tv, R, kok, an, plan)
    if not anlar:                                                  # uzun video: her 16 ölçüde bir yumuşak vuruş
        for i, (t, bar, _) in enumerate(plan):
            if i and i % 16 == 0 and e[i]:
                tv.koy("davul", C.riser(round(bar, 2)), t - bar, 0.16)
                tv.koy("davul", C.drum("boom"), t, 0.5)
    return dict(kok=kok, akor=akor, cumle=cumle)


def vurus_koy(tv, R, kok, an, plan):
    bar = min((p for p in plan if p[0] <= an + 0.01), key=lambda p: an - p[0])[1]
    yumusak = 0.45 if R["ezgi"] in ("piyano", "kalimba") else 1.0
    boy = round(min(2 * bar, an), 2)
    if boy > 0.5:
        tv.koy("davul", C.riser(boy), an - boy, 0.2 * yumusak)
    tv.koy("davul", C.drum("impact"), an, 0.5 * yumusak)
    tv.koy("davul", C.drum("crash"), an, 0.14 * yumusak, 0.2)
    tv.koy("bas", C.sub(kok, 1.8, 2.6, 0, 0.8), an, 0.7)


# ---------------- karıştırma ----------------
def dengele(x, noktalar):
    n = C.hizli_boy(len(x))
    f = np.maximum(np.fft.rfftfreq(n, 1 / SR), 1.0)
    fr, db = zip(*noktalar)
    g = 10 ** (np.interp(np.log(f), np.log(fr), db) / 20)
    return np.fft.irfft(np.fft.rfft(x, n, axis=0) * g.astype(np.float32)[:, None], n, axis=0)[:len(x)].astype(np.float32)


def guc_egrisi(plan, e, n, taban):
    """Yoğunluk arttıkça müziğin bütünü de güçlenir; iki ölçü arasında yumuşak geçer."""
    t = np.array([p[0] + 0.15 * p[1] for p in plan])
    return np.interp(np.arange(n) / SR, t, [taban + (1 - taban) * max(y, 0.6 if y == 0 else y) for y in e]).astype(np.float32)


def karistir(tv, R, bar, plan, e):
    n = tv.n
    pompa = np.ones(n, np.float32)                                 # bas davul vururken öteki sesler kısılır
    m = int(0.22 * SR)
    egri = 0.68 + 0.32 * np.linspace(0, 1, m, dtype=np.float32) ** 1.4
    for t in tv.kick:
        i = int(t * SR)
        if 0 <= i < n:
            pompa[i:i + m] = np.minimum(pompa[i:i + m], egri[:n - i])
    b = tv.bus
    ezgi = b["ezgi"] + 0.55 * C.echo(b["ezgi"], bar * 3 / 16, 0.42, 4)
    ezgi += 0.45 * C.reverb(b["ezgi"], 2.4)
    arm = C.koro(C.band(b["armoni"], 110, 9000)) * pompa[:, None]
    arm += 0.35 * C.reverb(arm, 2.6, 3500)
    dv = b["davul"] + 0.16 * C.reverb(b["davul"], 1.4, 5000)
    x = 0.95 * dv + 0.75 * b["bas"] * pompa[:, None] + 1.05 * arm + 0.55 * ezgi
    if R.get("citirti"):
        w = C.rng_of("plak")
        pop = np.zeros(n, np.float32)
        yer = w.integers(0, n, int(n / SR * 7))
        pop[yer] = w.uniform(-1, 1, len(yer))
        x += (0.15 * C.band(pop, 800, 6000) + 0.002 * C.band(w.standard_normal(n).astype(np.float32), 500, 5000))[:, None]
    x = dengele(C.band(x, 30, 15000), R["eq"])
    x *= 0.22 / (np.sqrt((x ** 2).mean()) + 1e-9)
    x = dengele(C.bus_sikistir(x), KONUSMA_PAYI)
    x = np.tanh(0.9 * x) * guc_egrisi(plan, e, n, TABAN)[:, None]
    return (x * DUZEY / (np.sqrt((x ** 2).mean()) + 1e-9)).astype(np.float32)


def bestele(ruh, dur, ad="", anlar=(), kapanis=True, ayrinti=False):
    """(n, 2) float32 döndürür. anlar: büyük vuruşların saniyesi, artan sırada."""
    R = RUHLAR[ruh]
    if dur < 4:
        raise ValueError("müzik en az 4 sn olmalı")
    anlar = [a for a in sorted(anlar) if 2.0 < a < dur - 1.0]
    bpm = float(C.rng_of("tempo", ad).uniform(*R["bpm"]))
    plan = olculer(bpm, dur, anlar)
    e = yogunluk(plan, dur, anlar, kapanis)
    tv = Tuval(dur, ad)
    bilgi = besteci(R, ad, plan, e, tv, anlar, dur)
    x = karistir(tv, R, plan[0][1], plan, e)
    if kapanis:
        f = int(min(1.5, dur / 4) * SR)
        x[-f:] *= np.linspace(1, 0, f, dtype=np.float32)[:, None]
    x[:int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR), dtype=np.float32)[:, None]
    return (x, dict(bilgi, bpm=bpm, plan=plan, yogunluk=e)) if ayrinti else x


def bolumlerle(secs, dur, ad):
    """Uzun video: secs = [(başlangıç, bitiş, hava)]. Aynı havada kalan bölümlerde müzik kesilmez; hava yeniden
    gelince aynı ezgi döner. Hava değişen yer büyük vuruşla açılır."""
    kos = []
    for a, b, m in secs:
        if kos and kos[-1][2] == m:
            kos[-1] = (kos[-1][0], b, m)
        else:
            kos.append((a, b, m))
    out, f = np.zeros((int(dur * SR), 2), np.float32), int(GECIS * SR)
    for i, (a, b, m) in enumerate(kos):
        s = int(a * SR)
        x = bestele(m, max(4.0, min(dur, b + GECIS) - a), f"{ad}-{m}", kapanis=i + 1 == len(kos))[:len(out) - s]
        if i:
            x[:f] *= np.sqrt(np.linspace(0, 1, f, dtype=np.float32))[:len(x), None]
            v = C.drum("boom")[:len(x)] * 0.25
            x[:len(v)] += v[:, None]
        if i + 1 < len(kos):
            x[-f:] *= np.sqrt(np.linspace(1, 0, f, dtype=np.float32))[-len(x):, None]
        out[s:s + len(x)] += x
    return out


def yaz(path, x):
    pk = max(1.0, float(np.abs(x).max()) / 0.98)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x / pk * 32767).astype("<i2").tobytes())


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--ruh", choices=sorted(RUHLAR), help="yazılmazsa --format'tan seçilir")
    ap.add_argument("--format", default="", help="Short formatının adı (senaryodaki subtitle)")
    ap.add_argument("--sure", type=float, required=True)
    ap.add_argument("--ad", required=True)
    ap.add_argument("--anlar", default="")
    ap.add_argument("--cikti", required=True, help=".wav")
    a = ap.parse_args()
    ruh = a.ruh or FORMAT_RUHU.get(a.format, VARSAYILAN)
    x, b = bestele(ruh, a.sure, a.ad, [float(s) for s in a.anlar.split(",") if s], ayrinti=True)
    yaz(a.cikti, x)
    print(f"Müzik bestelendi: {ruh}, {b['bpm']:.0f} BPM, {a.sure:.1f} sn -> {a.cikti}")


if __name__ == "__main__":
    main()
