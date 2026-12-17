# -*- coding: utf-8 -*-
"""Seslendirmeyi Whisper ile cümlelere böler -> senaryo/timing.json

Kullanım (Whisper ortamıyla):
  ../chess-shorts/.venv/bin/python tools/align_gf.py [ses_klasörü] [timing.json]
Klasörde ya bölüm başına dosya (00-giris.mp3 ...) ya da bütün metni içeren tek dosya olur.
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
import gpt63_fable52 as SC  # noqa: E402
from build_gf import tts_text  # noqa: E402

SES = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "senaryo", "ses")
TIMING_OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, "senaryo", "timing.json")
PAD_IN, PAD_OUT = 0.06, 0.14
SR = 16000
# Kanal sahibinin istediği düzeltmeler: (bölüm, cümle no (1'den), kelime) -> o kelimenin içindeki duraksama kesilir
CUT_RULES = [("mac", 1, "Aralık'ta")]


def norm(s):
    s = s.lower().replace("i̇", "i")
    return re.sub(r"[^a-zçğıöşüâîû0-9]", "", s)


def load_audio(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def audio_files():
    fs = sorted(f for f in os.listdir(SES) if f.lower().endswith((".mp3", ".wav", ".m4a")))
    per = {}
    for ch in SC.CHAPTERS:
        for f in fs:
            if f.startswith(f"{ch['no']:02d}"):
                per[ch["id"]] = os.path.join(SES, f)
    if len(per) == len(SC.CHAPTERS):
        return [(per[ch["id"]], [ch]) for ch in SC.CHAPTERS]
    if len(fs) == 1:
        return [(os.path.join(SES, fs[0]), SC.CHAPTERS)]
    sys.exit("Ses klasöründe ya her bölüm için bir dosya ya da tek dosya olmalı")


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


def silences(a, s, e, min_len=0.09, thr_db=-38):
    """[s,e] aralığında min_len'den uzun sessiz bölümler (10 ms pencere RMS)."""
    x = a[int(s * SR):int(e * SR)]
    hop = int(0.01 * SR)
    if len(x) < hop * 3:
        return []
    fr = x[:len(x) // hop * hop].reshape(-1, hop)
    db = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)
    ref = np.percentile(db, 95)
    quiet = db < max(thr_db, ref - 30)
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
        for (ch, k, txt), r in zip(lines, al):
            R = res.setdefault(ch["id"], dict(file=os.path.abspath(f), seg=[], dur=[], match=[], cuts=[], words=[]))
            if r is None:
                warn.append(f"{ch['id']} {k+1}: seste bulunamadı: {txt}")
                R["seg"].append(None); R["dur"].append(2.0); R["match"].append(0); R["cuts"].append([]); R["words"].append([])
                continue
            if r["frac"] < 0.6:
                warn.append(f"{ch['id']} {k+1}: eşleşme %{r['frac']*100:.0f}: {txt}")
            s2, e2 = max(0, r["s"] - PAD_IN), r["e"] + PAD_OUT
            cuts = []
            for (cid, no, word) in CUT_RULES:
                if cid == ch["id"] and no == k + 1:
                    # kelimeyi Whisper kelimeleri içinde bul (ilk harflerden), içindeki sessizliği kes
                    key = norm(word)[:5]
                    for w in words[r["k0"]:r["k1"] + 1]:
                        if norm(w["w"]).startswith(key[:4]):
                            sil = silences(a, w["s"], w["e"] + 0.35, min_len=0.06)
                            sil = [c for c in sil if c[0] > w["s"] + 0.12]
                            if sil:
                                c = sil[0]; cuts.append([round(c[0] + 0.02, 3), round(c[1] - 0.02, 3)])
                            break
                    if not cuts:
                        warn.append(f"{ch['id']} {k+1}: '{word}' içinde kesilecek duraksama bulunamadı")
            def sh(x):  # kesikten sonraki zamanlar kesik kadar öne kayar
                return x - s2 - sum(c[1] - c[0] for c in cuts if c[1] <= x)
            ws = [[round(sh(w["s"]), 3), round(sh(w["e"]), 3), w["w"]] for w in words[r["k0"]:r["k1"] + 1]]
            cut_len = sum(c[1] - c[0] for c in cuts)
            R["seg"].append([round(s2, 3), round(e2, 3)])
            R["dur"].append(round(e2 - s2 - cut_len + 0.05, 3))
            R["match"].append(round(r["frac"], 2)); R["cuts"].append(cuts); R["words"].append(ws)
    for cid, R in res.items():
        seg = R["seg"]
        for k in range(1, len(seg)):
            if seg[k] and seg[k - 1] and seg[k][0] < seg[k - 1][1]:
                mid = round((seg[k][0] + seg[k - 1][1]) / 2, 3)
                seg[k - 1][1] = mid; seg[k][0] = mid
        # cümle sonu, bir sonraki cümleden önceki son Whisper kelimesine kadar uzar (rakamla yazılan sayılar kısa kalmasın)
        for k in range(len(seg) - 1):
            if seg[k] and seg[k + 1]:
                nxt = seg[k + 1][0] + PAD_IN
                last = max([w["e"] for w in words if w["s"] >= seg[k][0] and w["e"] <= nxt - 0.02] or [0])
                if last + PAD_OUT > seg[k][1]:
                    seg[k][1] = round(min(last + PAD_OUT, nxt - 0.03), 3)
                first = min([w["s"] for w in words if w["s"] >= seg[k][1] - 0.02 and w["e"] <= seg[k + 1][1]] or [99999])
                if first - PAD_IN < seg[k + 1][0]:
                    seg[k + 1][0] = round(max(first - PAD_IN, seg[k][1] + 0.01), 3)
        for k in range(len(seg)):
            if seg[k]:
                R["dur"][k] = round(seg[k][1] - seg[k][0] - sum(c[1] - c[0] for c in R["cuts"][k]) + 0.05, 3)
        ch = next(c for c in SC.CHAPTERS if c["id"] == cid)
        print(f"{ch['no']:02d}-{cid}: {len(seg)} cümle, {sum(R['dur']):.1f} sn, en düşük eşleşme %{min(R['match'])*100:.0f}"
              + "".join(f"  kesik {k+1}. cümle {c}" for k, c in enumerate(R["cuts"]) if c))
    json.dump(res, open(TIMING_OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for w in warn:
        print("UYARI:", w)
    sys.exit(1 if any("bulunamadı: " in w for w in warn) else 0)


if __name__ == "__main__":
    main()
