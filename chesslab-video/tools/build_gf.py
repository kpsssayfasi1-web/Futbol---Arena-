# -*- coding: utf-8 -*-
"""Senaryo + oyun kaydı + Stockfish değerleri -> src/gf_data.js (motorun okuduğu veri).

Kullanım:
  python3 tools/build_gf.py              # zamanlama tahmini (ses yokken taslak)
  python3 tools/build_gf.py --audio      # zamanlama senaryo/timing.json'dan (Whisper ile hizalanmış ses)
  GF_SENARYO=gurel_gukesh python3 tools/build_gf.py   # başka bir uzun video (tools/senaryo.py)
Ayrıca senaryo/seslendirme.md (ElevenLabs metni) ve senaryo/kontrol.txt yazılır (başka senaryoda _<ID> ekiyle).
Hata varsa (14 kelimeyi aşan cümle, eksik/ fazla hamle, yanlış vurgu) çıkış kodu 1.
"""
import sys, os, json, re
import chess, chess.pgn

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.path.dirname(ROOT)
sys.path.insert(0, os.path.join(ROOT, "senaryo"))
sys.path.insert(0, os.path.join(ROOT, "tools"))
SHORT = "--short" in sys.argv
import senaryo as P
from tts_tr import speak  # noqa: E402
if SHORT:
    import importlib
    SC = importlib.import_module(P.SHORT_MOD)
else:
    SC = P.SC

PGN = P.PGN
EVAL = P.EVAL
TIMING = P.TIMING
DATA_OUT = P.SDATA if SHORT else P.DATA
HOOK_PLY = getattr(SC, "HOOK_PLY", 120)
MAX_WORDS = 14
LONG_WARN = 7 * 60       # bunun altında yalnızca uyarı (kanal sahibinin kararı, 30 Aralık 2026)
VOICE_RATIO = 0.81       # gerçek ses / tahmini süre (GPT – Fable videosu: 444 / 547 sn)
BOOK_PLIES = getattr(SC, "BOOK_PLIES", 16)   # GPT videosu: 1–8. hamleler kitap (Kapalı İspanyol ana yolu)
OVERRIDE = getattr(SC, "OVERRIDE", {35: "mistake", 44: "mistake", 45: "miss", 49: "mistake", 51: "mistake", 53: "mistake",
                                    64: "ok", 101: "blunder", 102: "great", 120: "best", 122: "best"})
MULTI = getattr(SC, "MULTI", False)   # her bölümü ayrı pozisyon olan video (tools/multi.py, src/gfm.js)
N_PLIES = 0              # oyun kaydındaki yarım hamle sayısı (build_plies doldurur)
TR = str.maketrans({"K": "Ş", "Q": "V", "R": "K", "B": "F", "N": "A"})

errors = []


def tr_san(s):
    return s.translate(TR)


def tts_text(line):
    if "tts" in line:
        t = line["tts"]
    else:
        t = line["s"]
        for a, b in SC.TTS_REPLACE:
            t = t.replace(a, b)
    # 18 Aralık 2026'dan sonraki videolar: kesme işaretsiz Türkçe okunuş (tools/tts_tr.py)
    return t if P.OLD else speak(t)


DUYGU = ("warmly", "curious", "serious", "slightly amused")   # hafif etiketler; fısıltı, kahkaha ve heyecan yok
DUYGU_MAX = 3                                                 # bölüm başına


def voice_text(line):
    """ElevenLabs'e giden metin: varsa başında duygu etiketi. Ses hizalaması etiketsiz tts_text'i kullanır."""
    return f"[{line['duygu']}] {tts_text(line)}" if line.get("duygu") else tts_text(line)


def check_duygu():
    for ch in SC.CHAPTERS:
        tags = [L["duygu"] for L in ch["lines"] if L.get("duygu")]
        errors.extend(f"{ch['id']}: izinsiz duygu etiketi: {t}" for t in tags if t not in DUYGU)
        if len(tags) > DUYGU_MAX:
            errors.append(f"{ch['id']}: {len(tags)} duygu etiketi var (en fazla {DUYGU_MAX})")


def classify(ply, r):
    if ply in OVERRIDE:
        return OVERRIDE[ply]
    if ply <= BOOK_PLIES:
        return "book"
    cap = lambda v: max(-1000, min(1000, v))
    loss = (cap(r["cpb"]) - cap(r["cpa"])) if r["side"] == "W" else (cap(r["cpa"]) - cap(r["cpb"]))
    if r["san"] == r["best"] or loss <= 10:
        return "best"
    if loss < 30:
        return "good"
    if loss < 50:
        return "ok"
    if loss < 100:
        return "inacc"
    if loss < 300:
        return "mistake"
    return "blunder"


def eval_label(r, ply, mate_end=None):
    a = r["after"]
    if mate_end and ply == N_PLIES:
        return (100 if mate_end == "1-0" else -100), mate_end
    if a.startswith("#"):
        n = int(a[1:])
        return (10 if n > 0 else -10), ("M%d" % n if n > 0 else "-M%d" % -n)
    v = r["cpa"] / 100.0
    v = max(-9.9, min(9.9, v))
    return v, ("%+.1f" % v)


def build_plies():
    global N_PLIES
    game = chess.pgn.read_game(open(PGN, encoding="utf-8"))
    ev = json.load(open(EVAL, encoding="utf-8"))
    nodes = list(game.mainline())
    N_PLIES = len(nodes)
    end = game.end().board()
    mate_end = game.headers.get("Result") if end.is_checkmate() else None
    b = game.board()
    out = []
    for i, node in enumerate(nodes):
        mv = node.move
        ply = i + 1
        r = ev[i]
        san = b.san(mv)
        d = dict(ply=ply, c="w" if b.turn else "b", n=b.fullmove_number, frm=chess.square_name(mv.from_square),
                 to=chess.square_name(mv.to_square), san=tr_san(san))
        if b.is_castling(mv):
            rank = "1" if b.turn else "8"
            d["rook"] = ["h" + rank, "f" + rank] if chess.square_file(mv.to_square) == 6 else ["a" + rank, "d" + rank]
        if mv.promotion:
            d["promo"] = chess.piece_symbol(mv.promotion)
        b.push(mv)
        if b.is_check():
            ks = b.king(b.turn)
            d["check"] = dict(k=chess.square_name(ks), by=[chess.square_name(s) for s in b.checkers()])
        if b.is_checkmate():
            ks = b.king(b.turn)
            d["mate"] = True
            d["esc"] = [chess.square_name(s) for s in chess.SquareSet(chess.BB_KING_ATTACKS[ks])
                        if not b.piece_at(s) or b.piece_at(s).color == b.turn]
        d["badge"] = classify(ply, r)
        d["v"], d["l"] = eval_label(r, ply, mate_end)
        if node.clock() is not None:
            d["clk"] = int(round(node.clock()))
        out.append(d)
    if len(ev) != N_PLIES:
        errors.append(f"Değer dosyası {len(ev)} yarım hamle, oyun kaydı {N_PLIES}")
    if not b.is_checkmate() and game.headers.get("Result") not in ("1-0", "0-1", "1/2-1/2"):
        errors.append("Oyun kaydı ne matla ne de sonuçla bitiyor")
    return out


def position_list(board):
    pos = []
    for sq, pc in board.piece_map().items():
        pos.append(("w" if pc.color else "b") + pc.symbol().upper() + chess.square_name(sq))
    return sorted(pos)


BANNED = ("efsane", "şok", "inanılmaz", "abone", "yorum")


def banned_words(text):
    """Yasak kelimeler, yalnız kelime başında aranır: "yorumlara" yakalanır, "alıyorum" yakalanmaz."""
    low = text.replace("İ", "i").replace("I", "ı").lower()
    return [b for b in BANNED if re.search(rf"\b{b}", low)]


def check_words():
    """Her cümle: en fazla 14 kelime, vurgu kelimeleri cümlede var, yasak kelime yok."""
    for ch in SC.CHAPTERS:
        for k, L in enumerate(ch["lines"]):
            words = L["s"].split()
            if len(words) > MAX_WORDS:
                errors.append(f"{ch['id']} {k+1}: {len(words)} kelime (en fazla {MAX_WORDS}): {L['s']}")
            for h in L.get("hi", []):
                if h not in words:
                    errors.append(f"{ch['id']} {k+1}: vurgu kelimesi yok: {h}")
            for bad in banned_words(L["s"]):
                errors.append(f"{ch['id']} {k+1}: yasak kelime: {bad}")


def check_lines():
    check_words()
    hp = getattr(SC, "HOOK_PLIES", [HOOK_PLY + 1, N_PLIES])
    expect = list(range(HOOK_PLY + 1, N_PLIES + 1)) if SHORT else list(range(hp[0], hp[1] + 1)) + list(range(1, N_PLIES + 1))
    got = []
    for ch in SC.CHAPTERS:
        for k, L in enumerate(ch["lines"]):
            if "p" in L:
                got += list(range(L["p"][0], L["p"][1] + 1))
    if got != expect:
        errors.append(f"Hamle sırası eksik ya da bozuk (giriş {hp[0]}–{hp[1]}, sonra 1–{N_PLIES} sırayla olmalı)")


# ---------------- zamanlama ----------------
WPS = 2.25            # tahmini konuşma hızı (kelime/sn), ses gelince timing.json kullanılır
GAP = 0.0 if "--audio" in sys.argv else 0.35   # gerçek seste cümle arası nefes payı ses parçasının içinde
# Senaryodaki TEMPO konuşmasız araları kısaltır: chGap/lead (bölüm geçişi), slot/moveD (montaj hamlesi), cardEnd (kart)
TEMPO = {} if SHORT else getattr(SC, "TEMPO", {})
CH_GAP = TEMPO.get("chGap", 0.3)
CH_LEAD = TEMPO.get("lead", 3.4)         # bölüm kartı + tarama geçişi: ilk cümle ve hamle kart çekilirken başlar
MOVE_SLOT = 0.9 if SHORT else TEMPO.get("slot", 1.05)      # montajda hamle başına en az süre (Shorts'ta biraz daha hızlı)
MOVE_D = 0.75 if SHORT else TEMPO.get("moveD", 0.85)


def estimate_durations():
    tm = {}
    for ch in SC.CHAPTERS:
        tm[ch["id"]] = [round(0.25 + len(tts_text(L).split()) / WPS, 2) for L in ch["lines"]]
    return tm


WORDS = {}


def norm_w(s):
    return re.sub(r"[^a-zçğıöşü0-9]", "", s.lower())


SPEECH = {}


def speech_of(cid, k):
    s = SPEECH.get(cid)
    return s[k] if s and k < len(s) else None


def words_of(cid, k):
    w = WORDS.get(cid)
    return w[k] if w and k < len(w) else None


def timeline(durs):
    """Her cümleye global t0/t1, her hamleye başlangıç zamanı ver."""
    t = 0.4
    chapters, moves = [], {}
    for ci, ch in enumerate(SC.CHAPTERS):
        C = dict(id=ch["id"], no=ch["no"], title=ch.get("title", ""), sub=ch.get("sub", ""), theme=ch["theme"],
                 start=ch.get("start", ""), lines=[])
        if ch.get("clocks"):
            C["clocks"] = True
        for key in ("rank", "sen", "cam", "big", "etiket"):       # çok pozisyonlu videolar (tools/multi.py)
            if key in ch:
                C[key] = ch[key]
        if ci > 0:
            t += CH_GAP
        C["T"] = round(t, 3)
        if ci > 0:
            t += CH_LEAD
        for k, L in enumerate(ch["lines"]):
            t += L.get("pause", 0)
            d = durs[ch["id"]][k]
            t0, t1 = t, t + d
            M = dict(s=L["s"], hi=[i for i, w in enumerate(L["s"].split()) if w in L.get("hi", [])],
                     t0=round(t0, 3), t1=round(t1, 3))
            if L.get("mood"):
                M["mood"] = L["mood"]
            sp = speech_of(ch["id"], k)
            if sp:
                M["sp"] = sp
            for key in ("ar", "hl", "card", "cam", "fx", "drop", "banner", "clock", "think", "bonus", "back", "fiyat", "fis",
                        "ileri", "soy", "skor", "merdiven"):
                if key in L:
                    M[key] = L[key]
            if "chips" in L:
                ws = words_of(ch["id"], k)
                M["chips"] = []
                for j, (w, a1, a2, bd) in enumerate(L["chips"]):
                    wt = next((x[0] for x in ws if norm_w(x[2]).startswith(norm_w(w)[:4])), None) if ws else None
                    if wt is None:
                        idx = L["s"].split().index(w) if w in L["s"].split() else j
                        wt = (idx / max(1, len(L["s"].split()))) * d
                    M["chips"].append(dict(t=round(t0 + wt, 3), m=a1, l=a2, b=bd))
            hold = 0.0
            if "p" in L:
                a, b = L["p"]
                n = b - a + 1
                if n == 1:
                    st = [t0 + min(0.45 * d, 1.1)]
                    need = st[0] + MOVE_D + 0.2 - t1
                else:
                    first = t0 + 0.25
                    slot = max(L.get("slot", MOVE_SLOT), (d - 0.25 - MOVE_D) / max(1, n - 1)) if n > 1 else MOVE_SLOT
                    slot = min(slot, 1.6)
                    st = [first + j * slot for j in range(n)]
                    need = st[-1] + MOVE_D + 0.25 - t1
                hold = max(0.0, need)
                key = "hook" if ci == 0 else "game"
                for j, ply in enumerate(range(a, b + 1)):
                    moves.setdefault(key, {})[ply] = dict(t=round(st[j], 3), d=MOVE_D if n > 1 else 0.95, focus=(n <= 2))
            M["hold"] = round(hold, 3)
            C["lines"].append(M)
            t = t1 + hold + GAP
        C["end"] = round(t, 3)
        chapters.append(C)
    # Shorts: mat bandı (~2,6 sn) + 1,5 sn kapanış yazısı; uzun video: bant + 5,2 sn (ya da senaryodaki END_TAIL)
    return chapters, moves, round(t + (2.3 + 1.5 if SHORT else getattr(SC, "END_TAIL", 5.2)), 3)


def main():
    if MULTI:
        import multi
        plies, segs, prices = multi.build(SC, EVAL, errors)
        check_duygu()
    check_words()
    else:
        plies = build_plies()
        check_lines()
    if "--audio" in sys.argv:
        tm = json.load(open(TIMING, encoding="utf-8"))
        if SHORT:  # uzun videonun zamanlamasından seçilen cümleler
            one = dict(file=None, seg=[], dur=[], match=[], cuts=[], words=[], speech=[])
            for cid, no in SC.SRC:
                for key in ("seg", "dur", "match", "cuts", "words", "speech"):
                    one[key].append(tm[cid][key][no - 1])
                one["file"] = tm[cid]["file"]
            tm = {"short": one}
            json.dump(tm, open(P.STIMING, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        durs = {k: v["dur"] for k, v in tm.items()}
        WORDS.update({k: v.get("words") for k, v in tm.items()})
        SPEECH.update({k: v.get("speech") for k, v in tm.items()})
    else:
        durs = estimate_durations()
    chapters, moves, total = timeline(durs)
    if MULTI:
        data = dict(total=total, multi=True, plies=plies, chapters=chapters, moves={**moves.get("hook", {}), **moves.get("game", {})},
                    cards=SC.CARDS, segs=segs, prices=prices, audio=("--audio" in sys.argv), meta=SC.META,
                    totalCh=max(ch["no"] for ch in SC.CHAPTERS))
        if TEMPO:
            data["tempo"] = TEMPO
        if hasattr(SC, "LADDER"):
            data["ladder"] = multi.ladder(SC)
        write_out(data, chapters, total)
        return
    b = chess.Board()
    for mv in chess.pgn.read_game(open(PGN, encoding="utf-8")).mainline_moves():
        b.push(mv)
        if len(b.move_stack) == HOOK_PLY:
            hook_pos = position_list(b)
    data = dict(total=total, plies=plies, chapters=chapters, moves=moves, cards=SC.CARDS,
                initial=position_list(chess.Board()), hook=hook_pos, audio=("--audio" in sys.argv), hookPly=HOOK_PLY)
    if SHORT:
        pr = plies[HOOK_PLY - 1]
        data.update(short=True, startCam=SC.START_CAM, hookEval=[pr["v"], pr["l"]], meta=getattr(SC, "META", None))
    elif hasattr(SC, "META"):   # GPT videosundan sonraki uzun videolar: adlar, giriş kamerası, bölüm sayısı
        pr = plies[HOOK_PLY - 1]
        data.update(meta=SC.META, hookCam=getattr(SC, "START_CAM", None), hookEval=[pr["v"], pr["l"]],
                    totalCh=max(ch["no"] for ch in SC.CHAPTERS))
    write_out(data, chapters, total)


def write_out(data, chapters, total):
    """Motor verisini, seslendirme metnini ve kontrol raporunu yazar; hata varsa çıkış kodu 1."""
    with open(DATA_OUT, "w", encoding="utf-8") as f:
        f.write("// OTOMATİK ÜRETİLDİ: tools/build_gf.py (elle düzenleme)\nconst GF=" + json.dumps(data, ensure_ascii=False) + ";\n")
    # seslendirme metni
    md = ["# Seslendirme metni: " + SC.TITLE, "",
          "ElevenLabs: ses `vwmWyMlmlJtiiXeCVRKn`, model `eleven_v4`, minimal duygu."]
    if P.OLD:
        md += ["Her bölümü **ayrı dosya** olarak üret ve adını başlıktaki gibi ver (ör. `00-giris.mp3`).",
               "Cümleler arasında kısa nefes payı yeterli; ben sesi cümlelere Whisper ile bölüp zamanlıyorum.", ""]
        for ch in SC.CHAPTERS:
            md.append(f"## {ch['no']:02d}-{ch['id']}.mp3" + (f"  ({ch['title']})" if ch.get("title") else "  (Giriş)"))
            md += ["", "```", " ".join(tts_text(L) for L in ch["lines"]), "```", ""]
    else:   # 18 Aralık 2026: tek parça metin, kesme işaretsiz Türkçe okunuş
        body = "\n\n".join(" ".join(voice_text(L) for L in ch["lines"]) for ch in SC.CHAPTERS)
        md += ["Metnin **tamamını tek seferde** üret ve tek dosya olarak gönder (ör. `tum.mp3`).",
               "Kare adları okunuşuyla yazıldı (de üçe, fe beşteki) ve kesme işareti yok: ses ekte duraksamasın diye.",
               "Paragraf araları bölüm geçişleridir. ElevenLabs uzunluk yüzünden kabul etmezse paragraf aralarından böl,",
               "`parca1.mp3`, `parca2.mp3` ... diye sırayla gönder; ben uç uca eklerim.",
               f"Uzunluk: {len(body)} karakter.", "", "```", body, "```", ""]
    if not SHORT:
        open(P.SESLENDIRME, "w", encoding="utf-8").write("\n".join(md))
    words = sum(len(tts_text(L).split()) for ch in SC.CHAPTERS for L in ch["lines"])
    rep = [f"Toplam süre: {total/60:.1f} dk ({total:.0f} sn), kelime: {words}, zamanlama: {'ses' if data['audio'] else 'tahmin'}"]
    if not SHORT:
        est = total if data["audio"] else total * VOICE_RATIO
        if not data["audio"]:
            rep.append(f"Sesle tahmini süre: {est/60:.1f} dk ({int(est)//60}:{int(est)%60:02d})")
        if est < LONG_WARN:
            rep.append(f"UYARI: {LONG_WARN // 60} dakikanın altında. Eksik kalan gerçek içerik yoksa böyle kalır; dolgu eklenmez")
    for C in chapters:
        rep.append(f"  {C['no']:02d} {C['id']:8s} {C['T']:7.1f} → {C['end']:7.1f} sn  ({C['end']-C['T']:.0f} sn)")
    rep += ["HATA: " + e for e in errors] or ["Hata yok"]
    open(P.SKONTROL if SHORT else P.KONTROL, "w", encoding="utf-8").write("\n".join(rep) + "\n")
    print("\n".join(rep))
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
