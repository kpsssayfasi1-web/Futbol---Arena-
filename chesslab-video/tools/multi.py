# -*- coding: utf-8 -*-
"""Çok pozisyonlu uzun videolar (senaryoda MULTI = True): her bölüm kendi pozisyonundan başlar.

build_gf.py kullanır. Satırlardaki SAN hamleleri (mv) python-chess ile oynar, geri sarmaları (back) ayrı sahne
parçalarına (segs) böler, fiyatları Stockfish değerlerinden hesaplayıp anlatımda söylenen sayıyla karşılaştırır.
Değer dosyası (senaryodaki EVAL): {"<epd>": {"cp": 37, "mate": null, "depth": 24}}, beyaz açısından.
"""
import json
import os
import re

import chess

TR = str.maketrans({"K": "Ş", "Q": "V", "R": "K", "B": "F", "N": "A"})
MARKS = [("??", "blunder"), ("?!", "inacc"), ("!!", "brilliant"), ("?", "mistake"), ("!", "great"), ("*", "best")]
CP_CAP = 1000
LOSS_STEPS = [(10, "best"), (30, "good"), (50, "ok"), (100, "inacc"), (300, "mistake")]


def split_mark(tok):
    for m, badge in MARKS:
        if tok.endswith(m):
            return tok[:-len(m)], badge
    return tok, None


def start_board(ch):
    return chess.Board(ch["fen"]) if ch.get("fen") else chess.Board()


def walk(sc):
    """Bütün bölümleri oynar: (bölüm no, satır no, önceki tahta, hamle, rozet, yol) üretir; yol hamle dahil UCI listesi."""
    for ci, ch in enumerate(sc.CHAPTERS):
        path = []
        for k, L in enumerate(ch["lines"]):
            if "back" in L:
                if L.get("mv"):
                    raise ValueError(f"{ch['id']} {k+1}: geri sarma satırında hamle olmaz")
                path = path[:L["back"]]
                yield ci, k, None, None, None, list(path)
            for tok in L.get("mv", "").split():
                san, badge = split_mark(tok)
                b = start_board(ch)
                for m in path:
                    b.push(m)
                try:
                    mv = b.parse_san(san)
                except ValueError as e:
                    raise ValueError(f"{ch['id']} {k+1}: geçersiz hamle {san}: {e}") from e
                if b.san(mv) != san:
                    raise ValueError(f"{ch['id']} {k+1}: {san} yazılmış, doğrusu {b.san(mv)}")
                path = path + [mv]
                yield ci, k, b, mv, badge, list(path)


def fens(sc):
    """Ölçülecek bütün konumlar: {epd: derinlik ihtiyacı 'price' ya da 'line'}."""
    need = {}
    for ch in sc.CHAPTERS:
        need[start_board(ch).epd()] = 0
    for ci, _, b, mv, _, path in walk(sc):
        if b is None:
            continue
        n = b.copy()
        n.push(mv)
        ch = sc.CHAPTERS[ci]                             # hatadan hemen sonraki cevap da fiyatla aynı derinlikte ölçülür
        d = ch.get("depth", 0) if len(path) <= ch.get("bad", 0) + 1 else 0
        for e in (b.epd(), n.epd()):
            need[e] = max(need.get(e, 0), d)
    for ch in sc.CHAPTERS:
        if ch.get("bad"):
            before, after = price_boards(sc, ch)
            d = ch.get("depth", 24)
            for e in (before.epd(), after.epd()):
                need[e] = max(need.get(e, 0), d)
    return need


def price_boards(sc, ch):
    """Bölümün hatalı hamlesinden önceki ve sonraki tahta."""
    ci = sc.CHAPTERS.index(ch)
    for c, _, b, mv, _, path in walk(sc):
        if c == ci and b is not None and len(path) == ch["bad"] and ch.get("bad_san", b.san(mv)) == b.san(mv):
            after = b.copy()
            after.push(mv)
            return b, after
    raise ValueError(f"{ch['id']}: hatalı hamle bulunamadı")


def cp(ev, epd):
    r = ev[epd]
    if r.get("mate") is not None:
        return CP_CAP * 10 if r["mate"] > 0 else -CP_CAP * 10
    return r["cp"]


def label(ev, board):
    if board.is_checkmate():
        return (-100, "0-1") if board.turn else (100, "1-0")
    r = ev[board.epd()]
    if r.get("mate") is not None:
        n = r["mate"]
        return (10 if n > 0 else -10), (f"M{n}" if n > 0 else f"-M{-n}")
    v = max(-9.9, min(9.9, r["cp"] / 100.0))
    return v, "%+.1f" % v


def classify(ev, before, after, mv):
    if before.legal_moves.count() == 1 or ev[before.epd()].get("best") == before.san(mv):
        return "best"
    cap = lambda v: max(-CP_CAP, min(CP_CAP, v))
    a = cap(cp(ev, before.epd()))
    b = cap(-CP_CAP if after.is_checkmate() and after.turn else CP_CAP if after.is_checkmate() else cp(ev, after.epd()))
    loss = (a - b) if before.turn else (b - a)
    for lim, name in LOSS_STEPS:
        if loss < lim:
            return name
    return "blunder"


def ply_dict(i, b, mv, badge):
    d = dict(ply=i, c="w" if b.turn else "b", n=b.fullmove_number, frm=chess.square_name(mv.from_square),
             to=chess.square_name(mv.to_square), san=b.san(mv).translate(TR))
    if b.is_en_passant(mv):
        raise ValueError("Geçerken alma bu motorda desteklenmiyor")
    if b.is_castling(mv):
        r = "1" if b.turn else "8"
        d["rook"] = ["h" + r, "f" + r] if chess.square_file(mv.to_square) == 6 else ["a" + r, "d" + r]
    if mv.promotion:
        d["promo"] = chess.piece_symbol(mv.promotion)
    n = b.copy()
    n.push(mv)
    if n.is_check():
        k = n.king(n.turn)
        d["check"] = dict(k=chess.square_name(k), by=[chess.square_name(s) for s in n.checkers()])
        if n.is_checkmate():
            d["mate"] = True
            d["esc"] = [chess.square_name(s) for s in chess.SquareSet(chess.BB_KING_ATTACKS[k])
                        if not n.piece_at(s) or n.piece_at(s).color == n.turn]
    d["badge"] = badge
    return d, n


def position_list(board):
    return sorted(("w" if p.color else "b") + p.symbol().upper() + chess.square_name(s) for s, p in board.piece_map().items())


def price(sc, ev, ch):
    before, after = price_boards(sc, ch)
    sign = 1 if ch["sen"] == "w" else -1
    a, z = sign * cp(ev, before.epd()) / 100.0, None
    if not any(True for m in after.legal_moves if _mates(after, m)):
        z = sign * cp(ev, after.epd()) / 100.0
    return dict(rank=ch["rank"], name=ch["fis"], a=round(a, 2), z=None if z is None else round(z, 2),
                p=None if z is None else round(a - z, 2),
                txt="OYUN" if z is None else num_tr(a - z), a_txt=num_tr(a, True), z_txt="MAT" if z is None else num_tr(z, True))


def _mates(b, m):
    n = b.copy()
    n.push(m)
    return n.is_checkmate()


def build(sc, eval_path, errors):
    ev = json.load(open(eval_path, encoding="utf-8")) if os.path.exists(eval_path) else {}
    miss = [e for e in fens(sc) if e not in ev]
    if miss:
        raise SystemExit(f"{len(miss)} konumun Stockfish değeri yok: önce tools/eval_multi.py çalıştır")
    plies, segs, ids_at, first = [], [], {}, {}
    for ci, ch in enumerate(sc.CHAPTERS):
        b = start_board(ch)
        segs.append(dict(ch=ci, line=-1, pos=position_list(b), pre=[], ids=[], ev=list(label(ev, b))))
        ids_at[ci] = []
    seg_of = {ci: segs[ci] for ci in range(len(sc.CHAPTERS))}
    order = {ci: [segs[ci]] for ci in range(len(sc.CHAPTERS))}
    for ci, k, b, mv, badge, path in walk(sc):
        ch = sc.CHAPTERS[ci]
        if b is None:                                    # geri sarma: yeni sahne parçası, ortak hamleler aynı kalır
            ids_at[ci] = ids_at[ci][:len(path)]
            nb = start_board(ch)
            for m in path:
                nb.push(m)
            sg = dict(ch=ci, line=k, pos=segs[ci]["pos"], pre=list(ids_at[ci]), ids=[], ev=list(label(ev, nb)))
            seg_of[ci] = sg
            order[ci].append(sg)
            continue
        i = len(plies) + 1
        after = b.copy()
        after.push(mv)
        if badge is None:
            badge = "book" if len(path) <= ch.get("book", 0) else classify(ev, b, after, mv)
        d, n = ply_dict(i, b, mv, badge)
        d["v"], d["l"] = label(ev, n)
        plies.append(d)
        ids_at[ci].append(i)
        seg_of[ci]["ids"].append(i)
        first.setdefault((ci, k), [i, i])[1] = i
    for (ci, k), p in first.items():
        sc.CHAPTERS[ci]["lines"][k]["p"] = p             # build_gf.timeline'ın beklediği aralık
    prices = [price(sc, ev, ch) for ch in sc.CHAPTERS if ch.get("rank")]
    check_prices(sc, prices, errors)
    check_squares(sc, errors)
    return plies, [s for ci in sorted(order) for s in order[ci]], prices


def check_prices(sc, prices, errors):
    by = {p["rank"]: p for p in prices}
    vals = [p["p"] for p in prices if p["p"] is not None]
    if vals != sorted(vals):
        errors.append(f"Fiyatlar ucuzdan pahalıya sıralı değil: {vals}")
    for ch in sc.CHAPTERS:
        for k, L in enumerate(ch["lines"]):
            if "fiyat" in L and abs(round1(by[ch["rank"]]["p"]) - L["fiyat"]) > 0.001:
                errors.append(f"{ch['id']} {k+1}: söylenen fiyat {L['fiyat']}, ölçülen {by[ch['rank']]['p']}")


def check_squares(sc, errors):
    """Ok başlangıçlarında taş var mı: hamleli satırda hamlelerden önce ya da sonra."""
    boards = {}
    cur = {ci: start_board(ch) for ci, ch in enumerate(sc.CHAPTERS)}
    ev = {}
    for ci, k, b, mv, _, path in walk(sc):
        n = start_board(sc.CHAPTERS[ci])
        for m in path:
            n.push(m)
        ev[(ci, k)] = n
    for ci, ch in enumerate(sc.CHAPTERS):
        for k, L in enumerate(ch["lines"]):
            before = cur[ci]
            after = ev.get((ci, k), before)
            for a in L.get("ar", []):
                s = chess.parse_square(a[0])
                if not (before.piece_at(s) or after.piece_at(s)):
                    errors.append(f"{ch['id']} {k+1}: ok {a[0]} karesinden çıkıyor ama orada taş yok")
                elif a[2] in ("red", "green") and not _sees(before, after, a):
                    errors.append(f"{ch['id']} {k+1}: {a[0]} -> {a[1]} ({a[2]}): taş o kareyi görmüyor")
            cur[ci] = after
            boards[(ci, k)] = after
    return boards


def _sees(before, after, a):
    s, t = chess.parse_square(a[0]), chess.parse_square(a[1])
    for b in (before, after):
        p = b.piece_at(s)
        if p and (t in b.attacks(s) or _xray(b, s, t)):
            return True
    return False


def _xray(b, s, t):
    """Aynı hat üzerinde, arada en fazla bir taş (açmaz, gizli bakış, dosya)."""
    p = b.piece_at(s)
    if p.piece_type not in (chess.BISHOP, chess.ROOK, chess.QUEEN, chess.KING):
        return False
    if p.piece_type == chess.KING:
        return chess.square_distance(s, t) <= 2
    empty = chess.Board(None)
    empty.set_piece_at(s, p)
    return t in empty.attacks(s) and len(chess.SquareSet(chess.between(s, t)) & b.occupied) <= 1


def round1(x):
    """Bir ondalığa yuvarlar, yarım yukarı (5,65 -> 5,7)."""
    return int(abs(x) * 10 + 0.5 + 1e-9) / 10 * (1 if x >= 0 else -1)


def num_tr(x, sign=False):
    return re.sub(r"\.", ",", f"{round1(x):+.1f}" if sign else f"{round1(x):.1f}")
