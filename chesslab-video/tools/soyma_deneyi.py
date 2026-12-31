# -*- coding: utf-8 -*-
"""Stockfish'i Taş Taş Soyduk: handikap merdiveni deneyi (25 Aralık 2026).

Beyaz: Stockfish, tam güç, derinlik 18. Siyah: Stockfish, beceri 5, derinlik 10 (13 Aralık'taki handikap videosuyla aynı).
Her basamakta taşlar üst üste eksilir ve 10 maç oynanır; maç seçilmez, tekrarlanmaz. Kayıt: maclar/soyma/<basamak>.json
Kullanım: python tools/soyma_deneyi.py <basamak> [<basamak> ...]
"""
import json, os, sys, time
import chess, chess.engine

SF = "/usr/games/stockfish"
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "chess-shorts", "maclar", "soyma")
GAMES, MAX_PLIES = 10, 400
LADDER = {
    "1-at": ["b1"], "2-iki-at": ["b1", "g1"], "3-fil": ["b1", "g1", "c1"], "4-iki-fil": ["b1", "g1", "c1", "f1"],
    "5-kale": ["b1", "g1", "c1", "f1", "a1"], "6-iki-kale": ["b1", "g1", "c1", "f1", "a1", "h1"],
    "7-vezir": ["b1", "g1", "c1", "f1", "a1", "h1", "d1"], "v-vezirsiz": ["d1"],
    # kırılma noktasına yakından bakış: üç hafif taş + kenar piyonları
    "3p1-piyon": ["b1", "g1", "c1", "a2"], "3p2-iki-piyon": ["b1", "g1", "c1", "a2", "h2"],
}


def start(removed):
    b = chess.Board()
    for s in removed:
        b.remove_piece_at(chess.parse_square(s))
    b.castling_rights = b.clean_castling_rights()
    return b


def score(info):
    s = info["score"].white()
    return {"mate": s.mate()} if s.is_mate() else {"cp": s.score()}


def outcome(b):
    """Bitiş: mat, pat, yetersiz taş, gerçekten oluşmuş üçüncü tekrar ya da 50 hamle (claim_draw olası tekrarı da sayar)."""
    o = b.outcome()
    if o:
        return o.result(), o.termination.name
    if b.is_repetition(3):
        return "1/2-1/2", "THREEFOLD_REPETITION"
    if b.halfmove_clock >= 100:
        return "1/2-1/2", "FIFTY_MOVES"
    return None


def play(removed):
    b, rec = start(removed), []
    fen = b.fen()
    with chess.engine.SimpleEngine.popen_uci(SF) as st, chess.engine.SimpleEngine.popen_uci(SF) as wk:
        st.configure({"Threads": 1, "Hash": 64})
        wk.configure({"Threads": 1, "Hash": 16, "Skill Level": 5})
        while not outcome(b) and len(rec) < MAX_PLIES:
            if b.turn:
                r = st.play(b, chess.engine.Limit(depth=18), info=chess.engine.INFO_SCORE)
                rec.append(dict(san=b.san(r.move), ev=score(r.info) if "score" in r.info else None))
            else:
                r = wk.play(b, chess.engine.Limit(depth=10))
                rec.append(dict(san=b.san(r.move)))
            b.push(r.move)
    res, why = outcome(b) or ("*", "MAX_PLIES")
    return dict(startFen=fen, result=res, why=why,
                plies=len(rec), finalFen=b.fen(), moves=rec)


def main():
    os.makedirs(OUT, exist_ok=True)
    for step in sys.argv[1:]:
        games = []
        for g in range(GAMES):
            t = time.time()
            games.append(play(LADDER[step]))
            r = games[-1]
            print(step, g + 1, r["result"], r["why"], r["plies"], f"{time.time()-t:.0f}s", flush=True)
            json.dump(dict(step=step, removed=LADDER[step], playedAt=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                           settings=dict(strong="Stockfish 16, tam güç, derinlik 18", weak="Stockfish 16, beceri 5, derinlik 10"),
                           games=games), open(os.path.join(OUT, step + ".json"), "w"), ensure_ascii=False)


main()
