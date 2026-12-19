# -*- coding: utf-8 -*-
"""Parçaları birleştirir, tok sesleri ve seslendirmeyi karıştırır -> out/gf.mp4

Kullanım:  python3 tools/finish_gf.py [--short] [--no-voice] [--no-music]     (--short: Shorts kesiti -> out/gfs.mp4)
           GF_SENARYO=gurel_gukesh python3 tools/finish_gf.py      (başka uzun video -> out/<ID>.mp4)
Önce:     node render/run_gf.js --range a,b  (parçalar out/gf_part_*.mp4, aralıklar boşluksuz)
Ses:      her taş inişinde tek tok ses (audio/sfx.py, kilitli). Seslendirme cümle cümle, balonun başladığı anda.
Müzik:    18 Aralık 2026'dan sonraki uzun videolarda alçak, özgün arka plan müziği (audio/music.py): bölüm havası
          senaryodaki MUSIC'ten, konuşma sırasında kısılır. --no-music ile kapatılır. GPT videosu ve Shorts müziksiz.
"""
import os, sys, json, glob, re, subprocess, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "out")
SR = 48000
SHORT = "--short" in sys.argv          # Shorts: dikey, gfs_* dosyaları
sys.path.insert(0, os.path.join(ROOT, "tools"))
import senaryo as P  # noqa: E402
PFX = "gfs" if SHORT else P.PFX
sys.path.insert(0, os.path.join(ROOT, "audio"))
MUSIC_UNDER = -21.0    # müzik, konuşmanın ortalama düzeyinin bu kadar dB altında (cümle aralarında)
MUSIC_DUCK = 0.5       # konuşma sırasında müzik bu orana iner (~-6 dB daha)


def gf_data():
    s = open(os.path.join(ROOT, "src", PFX + "_data.js"), encoding="utf-8").read()
    return json.loads(s[s.index("{"):s.rstrip().rstrip(";").rindex("}") + 1])


def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "s16le", "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32).reshape(-1, 2) / 32768.0


def cut_out(a, sg, cuts):
    """Cümle parçasını alır; içindeki duraksamaları (cuts, dosya saniyesi) kısa geçişle çıkarır."""
    keep, s = [], sg[0]
    for c0, c1 in sorted(cuts):
        if sg[0] < c0 < c1 < sg[1]:
            keep.append((s, c0)); s = c1
    keep.append((s, sg[1]))
    xf = int(0.006 * SR)
    out = a[int(keep[0][0] * SR):int(keep[0][1] * SR)].copy()
    for s0, s1 in keep[1:]:
        y = a[int(s0 * SR):int(s1 * SR)].copy()
        if xf and len(out) > xf and len(y) > xf:
            r = np.linspace(0, 1, xf)[:, None]
            out[-xf:] = out[-xf:] * (1 - r) + y[:xf] * r
            y = y[xf:]
        out = np.concatenate([out, y])
    return out


def main():
    D = gf_data()
    total = D["total"]
    n = int(total * SR) + SR
    # 1) tok sesler
    subprocess.run(["node", os.path.join(ROOT, "render", "run_gf.js"), "--sfx", "--data", PFX + "_data.js", "--name", PFX]
                   + (["--vertical"] if SHORT else []), check=True)
    sfxw = os.path.join(OUT, PFX + "_sfx.wav")
    subprocess.run(["python3", os.path.join(ROOT, "audio", "sfx.py"), os.path.join(OUT, PFX + ".sfx.json"), sfxw], check=True)
    sfx = decode(sfxw)
    mix = np.zeros((n, 2), np.float32)
    mix[:len(sfx)] += sfx[:n] * 0.5
    # 2) seslendirme
    if "--no-voice" not in sys.argv:
        tm = json.load(open(os.path.join(ROOT, "senaryo", "timing_short.json") if SHORT else P.TIMING, encoding="utf-8"))
        if not D.get("audio"):
            sys.exit(PFX + "_data.js tahmini zamanlamayla üretilmiş: önce python3 tools/build_gf.py --audio")
        voice = np.zeros((n, 2), np.float32)
        for C in D["chapters"]:
            T = tm.get(C["id"])
            if not T:
                sys.exit(f"{C['id']}: zamanlama yok")
            a = decode(T["file"])
            for L, sg, cuts in zip(C["lines"], T["seg"], T.get("cuts") or [[]] * len(T["seg"])):
                if not sg:
                    continue
                x = cut_out(a, sg, cuts)
                f = min(len(x), int(0.012 * SR))
                if f:
                    x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]
                i = int(L["t0"] * SR)
                voice[i:i + len(x)] += x[:max(0, n - i)]
        pk = np.max(np.abs(voice)) or 1
        voice = voice / pk * 0.95
        mix += voice
        # 3) arka plan müziği (yalnızca 18 Aralık sonrası uzun videolar)
        if not SHORT and not P.OLD and "--no-music" not in sys.argv and getattr(P.SC, "MUSIC", None):
            from music import compose, duck
            secs = [(C["T"], C["end"], P.SC.MUSIC.get(C["id"], "sakin")) for C in D["chapters"]]
            secs[-1] = (secs[-1][0], total + 1, secs[-1][2])
            style = getattr(P.SC, "MUSIC_STYLE", None)
            if style:   # 19 Aralık 2026: rekabetçi tarz (audio/music_rekabet.py), yoğunluk bölüm havasından
                import music_rekabet as MR
                lvl = dict(sakin=0.3, gergin=0.8, yukselen=0.6, karanlik=0.5, saat=1.0, final=0.9)
                xs, ys = [], []
                for a, b, m in secs:
                    xs += [a + 1.5, b - 1.0]; ys += [lvl.get(m, 0.5)] * 2
                mus = MR.compose(style, n / SR, SR, (np.array(xs), np.array(ys)))[:n]
                f = int(3 * SR); mus[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5
                f = int(1.0 * SR); mus[:f] *= np.linspace(0, 1, f)[:, None]
            else:
                mus = compose(secs, n / SR, SR)[:n]
            act = np.abs(voice).max(1) > 0.02
            v_db = 10 * np.log10((voice[act] ** 2).mean() + 1e-12)
            m_db = 10 * np.log10((mus ** 2).mean() + 1e-12)
            mus *= 10 ** ((v_db + MUSIC_UNDER - m_db) / 20)
            mix += duck(mus, voice, SR, depth=MUSIC_DUCK)
            print(f"Müzik: konuşmanın {-MUSIC_UNDER:.0f} dB altında, konuşurken {20*np.log10(MUSIC_DUCK):.0f} dB daha kısık")
    pk = np.max(np.abs(mix)) or 1
    mix = mix / max(pk, 1.0) * 0.97
    wav = os.path.join(OUT, PFX + "_audio.wav")
    with wave.open(wav, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
    # 3) görüntü parçaları
    parts = sorted(glob.glob(os.path.join(OUT, PFX + "_part_*.mp4")))
    rng = [tuple(map(int, re.findall(PFX + r"_part_(\d+)-(\d+)", p)[0])) for p in parts]
    pos = 0
    for (a, b), p in zip(rng, parts):
        if a != pos:
            sys.exit(f"Parça boşluğu/çakışması: {pos} sn'den devam beklenirken {os.path.basename(p)}")
        pos = b
        du = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                  capture_output=True, text=True).stdout.strip() or 0)
        if du < min(b, total) - a - 0.5:
            sys.exit(f"{os.path.basename(p)} eksik ({du:.1f} sn): render bitmemiş olabilir")
    if pos < int(total):
        sys.exit(f"Parçalar {pos} sn'de bitiyor, video {total:.1f} sn")
    lst = os.path.join(OUT, PFX + "_parts.txt")
    open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
    vid = os.path.join(OUT, PFX + ".video.mp4")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", vid], check=True)
    fin = os.path.join(OUT, PFX + ".mp4")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", vid, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", fin], check=True)
    print("HAZIR:", fin)


if __name__ == "__main__":
    main()
