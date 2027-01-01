#!/usr/bin/env python3
"""Bir insanın hangi hamleyi oynayacağını tahmin eder (gercekcilik.js çağırır).

Model: Maia-2 (Toronto Üniversitesi CSSLab, MIT lisansı), milyonlarca Lichess maçında insanların oynadığı hamlelerden
öğrendi: https://github.com/CSSLab/maia2, https://arxiv.org/abs/2409.20553. Stockfish "en iyi hamle ne" der, Maia
"bu puandaki bir oyuncu ne oynar" der. Burada torch gerekmesin diye aynı ağ numpy ile hesaplanır; ağırlıklar resmî
dosyadan dönüştürülmüştür ve sonuç torch sürümüyle karşılaştırılmıştır (30 Aralık 2026).

Girdi (stdin):  {"fens": ["..."], "elos": [1100, 1500, 1900]}
Çıktı (stdout): [{"1100": {"e2e4": 0.61, ...}, ...}, ...]  fens ile aynı sırada
"""
import hashlib
import json
import math
import os
import sys
import urllib.request

import chess
import numpy as np

REVISION = "76c5d88b6d3606b06a69a5b0896e9a45caca6b97"
URL = f"https://huggingface.co/shermansiu/maia2-rapid/resolve/{REVISION}/model.safetensors"
SHA256 = "88ef1bc05b27b6a2197d4d17b01c6f03a351fb103c49bb8b2376245b1f76c43f"
CACHE = os.path.join(os.path.expanduser("~"), ".cache", "chesslab", "maia2-rapid.safetensors")
HEADS, DIM_HEAD = 16, 64
BN_EPS = LN_EPS = 1e-5


def weights_path():
    """Ağırlık dosyası; ilk kullanımda indirilir (93 MB) ve imzası denetlenir."""
    if not os.path.exists(CACHE):
        os.makedirs(os.path.dirname(CACHE), exist_ok=True)
        partial = f"{CACHE}.{os.getpid()}"
        with urllib.request.urlopen(URL, timeout=60) as src, open(partial, "wb") as dst:
            while chunk := src.read(1 << 20):
                dst.write(chunk)
        os.replace(partial, CACHE)
    with open(CACHE, "rb") as f:
        if hashlib.file_digest(f, "sha256").hexdigest() != SHA256:
            raise SystemExit(f"Maia ağırlık dosyası bozuk, silip yeniden deneyin: {CACHE}")
    return CACHE


def load_tensors(path):
    with open(path, "rb") as f:
        header = json.loads(f.read(int.from_bytes(f.read(8), "little")))
        data = f.read()
    return {
        name: np.frombuffer(data[slice(*t["data_offsets"])], np.float32).reshape(t["shape"])
        for name, t in header.items()
        if name != "__metadata__" and t["dtype"] == "F32"
    }


def move_vocabulary():
    """Modelin çıktı sırası: her kareden vezir ve at hamleleri, sonra beyazın terfileri."""
    moves = []
    for square in chess.SQUARES:
        for piece in (chess.QUEEN, chess.KNIGHT):
            board = chess.Board(None)
            board.set_piece_at(square, chess.Piece(piece, chess.WHITE))
            moves += [m.uci() for m in board.legal_moves]
    return moves + pawn_promotions()


def pawn_promotions():
    out = []
    for file in "abcdefgh":
        targets = [file] + [chr(ord(file) + d) for d in (-1, 1) if "a" <= chr(ord(file) + d) <= "h"]
        out += [f"{file}7{to}8{piece}" for to in targets for piece in "qrbn"]
    return out


def encode(board):
    """Sırası gelen taraf hep beyaz: 12 taş düzlemi, sıra, 4 rok hakkı, geçerken alma karesi."""
    planes = np.zeros((18, 8, 8), np.float32)
    for square, piece in board.piece_map().items():
        planes[piece.piece_type - 1 + (0 if piece.color else 6), square // 8, square % 8] = 1
    planes[12] = 1
    rights = [f(c) for c in (True, False) for f in (board.has_kingside_castling_rights, board.has_queenside_castling_rights)]
    for i, right in enumerate(rights):
        planes[13 + i] = right
    if board.ep_square is not None:
        planes[17, board.ep_square // 8, board.ep_square % 8] = 1
    return planes


class Maia:
    def __init__(self, tensors):
        self.t = tensors

    def _linear(self, x, name):
        y = x @ self.t[f"{name}.weight"].T
        bias = self.t.get(f"{name}.bias")
        return y if bias is None else y + bias

    def _layer_norm(self, x, name):
        mean, var = x.mean(-1, keepdims=True), x.var(-1, keepdims=True)
        return (x - mean) / np.sqrt(var + LN_EPS) * self.t[f"{name}.weight"] + self.t[f"{name}.bias"]

    def _conv_bn(self, x, conv, bn):
        n, c = x.shape[:2]
        padded = np.pad(x, ((0, 0), (0, 0), (1, 1), (1, 1)))
        patches = np.lib.stride_tricks.sliding_window_view(padded, (3, 3), axis=(2, 3))  # n c 8 8 3 3
        flat = patches.transpose(0, 2, 3, 1, 4, 5).reshape(n * 64, c * 9)
        weight = self.t[f"{conv}.weight"]
        y = (flat @ weight.reshape(weight.shape[0], -1).T).reshape(n, 8, 8, -1)
        y = (y - self.t[f"{bn}.running_mean"]) / np.sqrt(self.t[f"{bn}.running_var"] + BN_EPS)
        return (y * self.t[f"{bn}.weight"] + self.t[f"{bn}.bias"]).transpose(0, 3, 1, 2)

    def _cnn(self, x):
        x = np.maximum(self._conv_bn(x, "chess_cnn.conv1", "chess_cnn.bn1"), 0)
        for i in range(5):
            p = f"chess_cnn.layers.{i}"
            y = np.maximum(self._conv_bn(x, f"{p}.conv1", f"{p}.bn1"), 0)
            x = np.maximum(self._conv_bn(y, f"{p}.conv2", f"{p}.bn2") + x, 0)
        return self._conv_bn(x, "chess_cnn.conv_last", "chess_cnn.bn_last")

    def _attention(self, x, elo, p):
        n, length, _ = x.shape
        qkv = self._linear(self._layer_norm(x, f"{p}.norm"), f"{p}.to_qkv")
        q, k, v = (a.reshape(n, length, HEADS, DIM_HEAD).transpose(0, 2, 1, 3) for a in np.split(qkv, 3, -1))
        q = q + self._linear(elo, f"{p}.elo_query").reshape(n, HEADS, 1, DIM_HEAD)
        attn = softmax(q @ k.transpose(0, 1, 3, 2) / math.sqrt(DIM_HEAD))
        return self._linear((attn @ v).transpose(0, 2, 1, 3).reshape(n, length, -1), f"{p}.to_out.0")

    def logits(self, planes, categories):
        """planes: [n, 18, 8, 8]; categories: Elo dilimleri. Çıktı: [dilim, n, hamle]."""
        patches = self._cnn(planes).reshape(len(planes), 8, 64)
        base = self._layer_norm(self._linear(patches, "to_patch_embedding.0"), "to_patch_embedding.1") + self.t["pos_embedding"]
        out = []
        for category in categories:
            emb = self.t["elo_embedding.weight"][category]
            elo = np.tile(np.concatenate([emb, emb]), (len(planes), 1))  # iki oyuncu aynı düzeyde
            x = base
            for i in range(2):
                p = f"transformer.elo_layers.{i}"
                x = x + self._attention(x, elo, f"{p}.0")
                h = gelu(self._linear(self._layer_norm(x, f"{p}.1.net.0"), f"{p}.1.net.1"))
                x = x + self._linear(h, f"{p}.1.net.4")
            x = self._layer_norm(self._layer_norm(x, "transformer.norm").mean(1), "last_ln")
            out.append(self._linear(x, "fc_1"))
        return np.stack(out)


def softmax(x):
    e = np.exp(x - x.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)


_erf = np.vectorize(math.erf, otypes=[np.float32])


def gelu(x):
    return x * 0.5 * (1 + _erf(x / math.sqrt(2)))


def elo_category(elo):
    """Modelin dilimleri: 1100 altı, 100'erlik dilimler, 2000 ve üstü."""
    return 0 if elo < 1100 else 10 if elo >= 2000 else (elo - 1100) // 100 + 1


def mirror(uci):
    return "".join(str(9 - int(c)) if c.isdigit() else c for c in uci)


def predict(fens, elos, model):
    index = {m: i for i, m in enumerate(move_vocabulary())}
    boards = [chess.Board(f) for f in fens]
    views = [b if b.turn else b.mirror() for b in boards]
    logits = model.logits(np.stack([encode(v) for v in views]), [elo_category(e) for e in elos])
    out = []
    for n, (board, view) in enumerate(zip(boards, views)):
        moves = [m.uci() for m in view.legal_moves]
        names = moves if board.turn else [mirror(m) for m in moves]
        rows = [softmax(logits[k, n, [index[m] for m in moves]]) for k in range(len(elos))]
        out.append({str(e): dict(zip(names, (round(float(p), 4) for p in row))) for e, row in zip(elos, rows)})
    return out


if __name__ == "__main__":
    request = json.load(sys.stdin)
    json.dump(predict(request["fens"], request["elos"], Maia(load_tensors(weights_path()))), sys.stdout)
