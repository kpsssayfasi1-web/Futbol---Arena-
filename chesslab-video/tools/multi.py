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

import soyma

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
    if ch.get("oyun"):                                   # deney kaydındaki konum: (basamak, maç, yarım hamle)
        return soyma.board(ch["oyun"])
    return chess.Board(ch["fen"]) if ch.get("fen") else chess.Board()


def after_path(base, path):
    b = base.copy()
    for m in path:
        b.push(m)
    return b


def walk(sc):
    """Bütün bölümleri oynar: (bölüm no, satır no, önceki tahta, hamle, rozet, yol, taban) üretir.

    Yol, taban konumdan sonraki UCI listesidir (hamle dahil). `back` yolu kısaltır, `ileri` tabanı değiştirir;
    ikisinde de tahta ve hamle None gelir. Kayıtlı oyunda hamleler kayıttakiyle aynı olmalıdır (yan yol: `yan`).
    """
    for ci, ch in enumerate(sc.CHAPTERS):
        base, ref, path, aside = start_board(ch), ch.get("oyun"), [], False
        for k, L in enumerate(ch["lines"]):
            where = f"{ch['id']} {k+1}"
            if ("back" in L or "ileri" in L) and L.get("mv"):
                raise ValueError(f"{where}: geri ya da ileri sarma satırında hamle olmaz")
            if "back" in L:
                path, aside = path[:L["back"]], False
                yield ci, k, None, None, None, list(path), base
            if "ileri" in L:
                ref, path, aside = L["ileri"], [], False
                base = soyma.board(ref)
                yield ci, k, None, None, None, [], base
            aside = aside or bool(L.get("yan"))
            for tok in L.get("mv", "").split():
                san, badge = split_mark(tok)
                b = after_path(base, path)
                try:
                    mv = b.parse_san(san)
                except ValueError as e:
                    raise ValueError(f"{where}: geçersiz hamle {san}: {e}") from e
                if b.san(mv) != san:
                    raise ValueError(f"{where}: {san} yazılmış, doğrusu {b.san(mv)}")
                if ref and not aside and soyma.next_san(ref, len(path)) != san:
                    raise ValueError(f"{where}: {san} kayıtta yok, kayıttaki hamle {soyma.next_san(ref, len(path))}")
                path = path + [mv]
                yield ci, k, b, mv, badge, list(path), base


def soy_lines(sc):
    """Taş soyma satırları, sahne parçasına göre: {(bölüm, parçayı açan satır ya da -1): [(satır, kare), ...]}"""
    out = {}
    for ci, ch in enumerate(sc.CHAPTERS):
        seg = -1
        for k, L in enumerate(ch["lines"]):
            if "back" in L or "ileri" in L:
                seg = k
            out.setdefault((ci, seg), []).extend((k, q) for q in L.get("soy", []))
    return {k: v for k, v in out.items() if v}


def dressed(board, soy):
    """Soyulacak taşlar henüz yerindeyken tahta (kazanma barının soymadan önceki değeri için)."""
    b, full = board.copy(stack=False), chess.Board()
    for _, q in soy:
        s = chess.parse_square(q)
        if b.piece_at(s):
            raise ValueError(f"{q}: soyulacak taş zaten tahtada, yani bu basamakta eksik değil")
        b.set_piece_at(s, full.piece_at(s))
    return b


def fens(sc):
    """Ölçülecek bütün konumlar: {epd: derinlik ihtiyacı 'price' ya da 'line'}."""
    need = {}
    for ch in sc.CHAPTERS:
        need[start_board(ch).epd()] = 0
    soy = soy_lines(sc)
    for (ci, seg), qs in soy.items():
        if seg < 0:
            need.setdefault(dressed(start_board(sc.CHAPTERS[ci]), qs).epd(), 0)
    for ci, k, b, mv, _, path, base in walk(sc):
        if b is None:
            need.setdefault(after_path(base, path).epd(), 0)
            if (ci, k) in soy:
                need.setdefault(dressed(base, soy[(ci, k)]).epd(), 0)
            continue
        n = b.copy()
        n.push(mv)
        ch = sc.CHAPTERS[ci]                             # hatadan hemen sonraki cevap da fiyatla aynı derinlikte ölçülür
        d = ch.get("depth", 0) if not ch.get("bad") or len(path) <= ch["bad"] + 1 else 0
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
    for c, _, b, mv, _, path, _ in walk(sc):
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
    soy = soy_lines(sc)

    def soyed(sg, board):                                # soyulan taşlar ve soymadan önceki değer
        qs = soy.get((sg["ch"], sg["line"]))
        if not qs:
            return sg
        full = chess.Board()
        return dict(sg, ev0=list(label(ev, dressed(board, qs))),
                    soy=[["w" + full.piece_at(chess.parse_square(q)).symbol().upper() + q, k] for k, q in qs])

    pos = {}
    for ci, ch in enumerate(sc.CHAPTERS):
        b = start_board(ch)
        pos[ci] = position_list(b)
        segs.append(soyed(dict(ch=ci, line=-1, pos=pos[ci], pre=[], ids=[], ev=list(label(ev, b))), b))
        ids_at[ci] = []
    seg_of = {ci: segs[ci] for ci in range(len(sc.CHAPTERS))}
    order = {ci: [segs[ci]] for ci in range(len(sc.CHAPTERS))}
    for ci, k, b, mv, badge, path, base in walk(sc):
        ch = sc.CHAPTERS[ci]
        if b is None:                                    # geri ya da ileri sarma: yeni sahne parçası
            jump = "ileri" in ch["lines"][k]
            ids_at[ci] = [] if jump else ids_at[ci][:len(path)]
            nb = after_path(base, path)
            if jump:
                pos[ci] = position_list(nb)
            sg = dict(ch=ci, line=k, pos=pos[ci], pre=list(ids_at[ci]), ids=[], ev=list(label(ev, nb)))
            if jump:
                sg = soyed(dict(sg, jump=True, hamle=(ch["lines"][k]["ileri"][2] + 1) // 2), nb)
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
    check_scores(sc, errors)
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


def ladder(sc):
    """Senaryodaki LADDER basamaklarının sonuçları: puan tablosu ve on maçlık sonuç kartı bunu çizer."""
    return [dict(step=st, n=n, name=name, res=soyma.results(st), txt=soyma.tr(soyma.score(st))) for st, n, name in sc.LADDER]


def check_scores(sc, errors):
    """Satırda gösterilen puan kayıttaki puanla aynı mı, basamakta on maç var mı."""
    for ch in sc.CHAPTERS:
        for k, L in enumerate(ch["lines"]):
            if "skor" not in L:
                continue
            step, said = L["skor"]
            if len(soyma.results(step)) != 10:
                errors.append(f"{ch['id']} {k+1}: {step} basamağında {len(soyma.results(step))} maç var, 10 olmalı")
            if soyma.score(step) != said:
                errors.append(f"{ch['id']} {k+1}: söylenen puan {said}, kayıttaki {soyma.score(step)}")


def check_squares(sc, errors):
    """Ok başlangıçlarında taş var mı: hamleli satırda hamlelerden önce ya da sonra."""
    boards = {}
    cur = {ci: start_board(ch) for ci, ch in enumerate(sc.CHAPTERS)}
    ev = {}
    for ci, k, _, _, _, path, base in walk(sc):
        ev[(ci, k)] = after_path(base, path)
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
