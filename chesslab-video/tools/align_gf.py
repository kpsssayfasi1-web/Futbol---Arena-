# -*- coding: utf-8 -*-
"""Seslendirmeyi Whisper ile cümlelere böler -> senaryo/timing.json

Kullanım (Whisper ortamıyla):
  ../chess-shorts/.venv/bin/python tools/align_gf.py [ses_klasörü] [timing.json]
  GF_SENARYO=gurel_gukesh ... tools/align_gf.py      # başka uzun video: senaryo/ses_<ID> -> senaryo/timing_<ID>.json
Klasörde ya bölüm başına dosya (00-giris.mp3 ...), ya bütün metni içeren tek dosya, ya da tek metnin sırayla
üretilmiş parçaları (parca1.mp3, parca2.mp3 ...; uç uca eklenir) olur.
Her cümlenin sesteki yeri, senaryo metni ile Whisper metninin harf harf hizalanmasıyla bulunur
(sayılar ve adlar farklı yazılsa da çevresindeki kelimeler yeri sabitler).
Cümle içindeki takılmalar (CUT_RULES) sessizlik ölçülerek kesilir.
Bir cümlenin harflerinin %60'ından azı eşleşirse uyarı verilir.
"""
import os, sys, json, re, difflib, subprocess
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "senaryo"))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import senaryo as P  # noqa: E402
from build_gf import tts_text  # noqa: E402
SC = P.SC

SES = sys.argv[1] if len(sys.argv) > 1 else P.SES
TIMING_OUT = sys.argv[2] if len(sys.argv) > 2 else P.TIMING
LEAD, TAIL = 0.10, 0.22      # cümlenin önünde/arkasında bırakılan en fazla sessizlik (sn)
SR = 16000
# Kanal sahibinin istediği düzeltmeler: (bölüm, cümle no (1'den), kelime) -> o kelimenin içindeki duraksama kesilir
# Duraksama sınırı (sn): dict(orta, virgul, son); senaryoda yoksa seslendirmenin kendi duraksamaları kalır
PAUSE_MAX = getattr(SC, "PAUSE_MAX", None)
CUT_RULES = getattr(SC, "CUT_RULES", [("mac", 1, "Aralık'ta")] if P.OLD else [])


def norm(s):
    s = s.lower().replace("i̇", "i")
    return re.sub(r"[^a-zçğıöşüâîû0-9]", "", s)


def load_audio(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def audio_files():
    fs = sorted(f for f in os.listdir(SES) if f.lower().endswith((".mp3", ".wav", ".m4a")) and not f.startswith("_"))
    per = {}
    for ch in SC.CHAPTERS:
        for f in fs:
            if f.startswith(f"{ch['no']:02d}"):
                per[ch["id"]] = os.path.join(SES, f)
    if len(per) == len(SC.CHAPTERS):
        return [(per[ch["id"]], [ch]) for ch in SC.CHAPTERS]
    if len(fs) == 1:
        return [(os.path.join(SES, fs[0]), SC.CHAPTERS)]
    if fs:   # tek metnin sırayla üretilmiş parçaları (parca1.mp3, parca2.mp3 ...): uç uca eklenir
        fs = sorted(fs, key=lambda f: [int(x) if x.isdigit() else x for x in re.split(r"(\d+)", f)])
        out = os.path.join(SES, "_birlesik.wav")
        src = [os.path.join(SES, f) for f in fs]
        if not os.path.exists(out) or os.path.getmtime(out) < max(map(os.path.getmtime, src)):
            cmd = ["ffmpeg", "-y", "-v", "error"]
            for f in src:
                cmd += ["-i", f]
            cmd += ["-filter_complex", "".join(f"[{i}:a]" for i in range(len(src))) + f"concat=n={len(src)}:v=0:a=1[a]",
                    "-map", "[a]", "-ar", "48000", out]
            # kanal sayısı kaynaktaki gibi kalır: mono sesi stereoya çevirmek düzeyi 3 dB düşürür, duraksama kesikleri değişir
            subprocess.run(cmd, check=True)
        print("Parçalar sırayla birleştirildi:", ", ".join(fs))
        return [(out, SC.CHAPTERS)]
    sys.exit("Ses klasöründe ses dosyası yok")


def align(lines, words):
    T, tb = "", []
    for L in lines:
        a = len(T); T += norm(L); tb.append((a, len(T)))
    W, wi = "", []
    for k, w in enumerate(words):
        n = norm(w["w"]); W += n; wi += [k] * len(n)
    sm = difflib.SequenceMatcher(None, T, W, autojunk=False)
    tmap = [-1] * len(T)
    for blk in sm.get_matching_blocks():
        for j in range(blk.size):
            tmap[blk.a + j] = blk.b + j
    out = []
    for (a, b) in tb:
        hits = [tmap[i] for i in range(a, b) if tmap[i] >= 0]
        if not hits:
            out.append(None); continue
        k0, k1 = wi[min(hits)], wi[max(hits)]
        out.append(dict(s=words[k0]["s"], e=words[k1]["e"], frac=len(hits) / max(1, b - a), k0=k0, k1=k1))
    return out


def silences(a, s, e, min_len=0.09, thr_db=-38, below=30):
    """[s,e] aralığında min_len'den uzun sessiz bölümler (10 ms pencere RMS)."""
    x = a[int(s * SR):int(e * SR)]
    hop = int(0.01 * SR)
    if len(x) < hop * 3:
        return []
    fr = x[:len(x) // hop * hop].reshape(-1, hop)
    db = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)
    ref = np.percentile(db, 95)
    quiet = db < max(thr_db, ref - below)
    out, i = [], 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]:
                j += 1
            if (j - i) * 0.01 >= min_len:
                out.append([round(s + i * 0.01, 3), round(s + j * 0.01, 3)])
            i = j
        else:
            i += 1
    return out


def envelope(a):
    """10 ms pencerelerde ses düzeyi (dB)."""
    hop = int(0.01 * SR)
    fr = a[:len(a) // hop * hop].reshape(-1, hop)
    return 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)


def longest_quiet(env, thr, lo, hi, min_len=0.03):
    """[lo,hi] içinde eşiğin altındaki en uzun kesintisiz bölüm (sn); yoksa None."""
    i0, i1 = max(0, int(lo * 100)), min(len(env), int(hi * 100) + 1)
    best, i = None, i0
    while i < i1:
        if env[i] < thr:
            j = i
            while j < len(env) and env[j] < thr:
                j += 1
            j2 = j
            # pencerenin dışına taşan sessizlik de sayılır (ortası pencerede kalsın diye kırpılmaz)
            k = i
            while k > 0 and env[k - 1] < thr:
                k -= 1
            if (j2 - k) * 0.01 >= min_len and (best is None or (j2 - k) > (best[1] - best[0]) * 100):
                best = (k * 0.01, j2 * 0.01)
            i = j
        else:
            i += 1
    return best


def pause_kind(words, s, e, reach=0.3):
    """[s,e] sessizliğinin türü: çevresindeki kelime sınırının noktalamasına göre 'son', 'virgul' ya da 'orta'."""
    mid, near = (s + e) / 2, []
    for w in words:
        d = max(0.0, s - w["e"], w["e"] - e)
        if d < reach and abs(w["e"] - mid) < reach + (e - s) / 2:
            near.append((d, w["w"][-1:]))
    marks = {m for _, m in near}
    if marks & set(".!?:"):
        return "son"
    return "virgul" if "," in marks else "orta"


def pause_cuts(a, words, on, off, limits):
    """Cümle parçası içindeki uzun duraksamaların ortasından, sınırı aşan kısmı çıkaran kesikler."""
    out = []
    # eşik düşük (-55 dB): yumuşak ünsüzler ve kelime kuyrukları sessizlik sayılıp kesilmez
    for s, e in silences(a, on, off, min_len=min(limits.values()), thr_db=-55, below=60):
        extra = (e - s) - limits[pause_kind(words, s, e)]
        if extra >= 0.04:
            mid = (s + e) / 2
            out.append([round(mid - extra / 2, 3), round(mid + extra / 2, 3)])
    return out


def speech_span(env, thr, s, e):
    """[s,e] içindeki konuşmanın başı ve sonu (eşiği aşan ilk/son kare)."""
    i0, i1 = int(s * 100), min(len(env), int(e * 100))
    loud = [i for i in range(i0, i1) if env[i] >= thr]
    if not loud:
        return s, e
    return loud[0] * 0.01, (loud[-1] + 1) * 0.01


def main():
    from faster_whisper import WhisperModel
    os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
    model = WhisperModel("medium", device="cpu", compute_type="int8")
    res, warn = {}, []
    for f, chs in audio_files():
        a = load_audio(f)
        cache = f + ".words.json"
        if os.path.exists(cache) and os.path.getmtime(cache) > os.path.getmtime(f):
            words = json.load(open(cache, encoding="utf-8"))
        else:
            segs, _ = model.transcribe(a, language="tr", word_timestamps=True, beam_size=5)
            words = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)}
                     for sg in segs for w in (sg.words or []) if w.word.strip()]
            json.dump(words, open(cache, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
        lines = [(ch, k, tts_text(L)) for ch in chs for k, L in enumerate(ch["lines"])]
        al = align([x[2] for x in lines], words)
        env = envelope(a)
        thr = float(np.percentile(env, 95)) - 35.0          # konuşma/sessizlik eşiği (dB)
        n = len(lines)
        # 1) cümle sınırları: Whisper'ın verdiği sınırın çevresindeki en uzun sessizliğin ortası
        cutp = [0.0] * (n + 1)
        cutp[n] = len(a) / SR
        for i in range(n - 1):
            r0, r1 = al[i], al[i + 1]
            if not r0 or not r1:
                cutp[i + 1] = None; continue
            lo, hi = min(r0["e"], r1["s"]) - 0.15, max(r0["e"], r1["s"]) + 0.35
            run = longest_quiet(env, thr, lo, hi)
            if not run:
                warn.append(f"{lines[i][0]['id']} {lines[i][1]+1}/{lines[i][1]+2}: arada sessizlik bulunamadı")
                cutp[i + 1] = round((r0["e"] + r1["s"]) / 2, 3)
            else:
                cutp[i + 1] = round((run[0] + run[1]) / 2, 3)
        for i in range(1, n):
            if cutp[i] is None:
                cutp[i] = cutp[i - 1]
        for i, ((ch, k, txt), r) in enumerate(zip(lines, al)):
            R = res.setdefault(ch["id"], dict(file=os.path.abspath(f), seg=[], dur=[], match=[], cuts=[], words=[], speech=[]))
            if not r:
                warn.append(f"{ch['id']} {k+1}: seste bulunamadı: {txt}")
                for key, v in (("seg", None), ("dur", 2.0), ("match", 0), ("cuts", []), ("words", []), ("speech", None)):
                    R[key].append(v)
                continue
            if r["frac"] < 0.6:
                warn.append(f"{ch['id']} {k+1}: eşleşme %{r['frac']*100:.0f}: {txt}")
            # 2) cümlenin konuşma kısmı: kesme noktaları arasında eşiği aşan ilk ve son kare
            on, off = speech_span(env, thr, cutp[i], cutp[i + 1])
            s2 = round(max(cutp[i], on - LEAD), 3)
            e2 = round(min(cutp[i + 1], off + TAIL), 3)
            cuts = []
            for (cid, no, word) in CUT_RULES:
                if cid == ch["id"] and no == k + 1:
                    key = norm(word)[:4]
                    for w in words[r["k0"]:r["k1"] + 1]:
                        if norm(w["w"]).startswith(key):
                            sil = silences(a, w["s"], w["e"] + 0.35, min_len=0.06)
                            sil = [c for c in sil if c[0] > w["s"] + 0.12]
                            if sil:
                                c = sil[0]; cuts.append([round(c[0] + 0.015, 3), round(c[1] - 0.015, 3)])
                            break
                    if not cuts:
                        warn.append(f"{ch['id']} {k+1}: '{word}' içinde kesilecek duraksama bulunamadı")

            if PAUSE_MAX and not cuts:
                cuts = pause_cuts(a, words[r["k0"]:r["k1"] + 1], on, off, PAUSE_MAX)

            def sh(x, s2=s2, cuts=cuts):  # kesikten sonraki zamanlar kesik kadar öne kayar
                return x - s2 - sum(c[1] - c[0] for c in cuts if c[1] <= x)
            ws = [[round(sh(w["s"]), 3), round(sh(w["e"]), 3), w["w"]] for w in words[r["k0"]:r["k1"] + 1]]
            cut_len = sum(c[1] - c[0] for c in cuts)
            R["seg"].append([s2, e2])
            R["dur"].append(round(e2 - s2 - cut_len, 3))
            R["speech"].append([round(sh(on), 3), round(sh(off), 3)])
            R["match"].append(round(r["frac"], 2)); R["cuts"].append(cuts); R["words"].append(ws)
    for cid, R in res.items():
        ch = next(c for c in SC.CHAPTERS if c["id"] == cid)
        print(f"{ch['no']:02d}-{cid}: {len(R['seg'])} cümle, {sum(R['dur']):.1f} sn, en düşük eşleşme %{min(R['match'])*100:.0f}"
              + "".join(f"  kesik {k+1}. cümle {c}" for k, c in enumerate(R["cuts"]) if c))
    json.dump(res, open(TIMING_OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for w in warn:
        print("UYARI:", w)
    sys.exit(1 if any("bulunamadı: " in w for w in warn) else 0)


if __name__ == "__main__":
    main()
