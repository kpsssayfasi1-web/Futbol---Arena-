"""Domino zinciri: ölçüler ve duruş açıları (saf matematik, Blender gerekmez)."""
from math import cos, sin, radians, degrees

FIRST = 0.005      # 1. taş: 5 mm
RATIO = 1.5        # her taş bir öncekinin 1,5 katı
THICK = 0.17       # kalınlık / boy
WIDTH = 0.50       # genişlik / boy
GAP = 0.45         # taşlar arası boşluk / öndeki taşın boyu


def height(n):
    return FIRST * RATIO ** (n - 1)


def front_x(n, ref):
    """n. taşın ön alt kenarının x'i; ref numaralı taşınki 0 kabul edilir."""
    x = 0.0
    if n >= ref:
        for i in range(ref, n):
            x += GAP * height(i) + THICK * height(i + 1)
        return x
    for i in range(n, ref):
        x -= GAP * height(i) + THICK * height(i + 1)
    return x


def rest_angle(next_angle):
    """Bir sonraki taş next_angle kadar eğikken, bu taşın ona yaslandığı açı (radyan)."""
    t = THICK * RATIO
    pivot = GAP + t
    # sonraki taşın arka yüzü: alt köşe + yukarı yön
    bx, bz = pivot - t * cos(next_angle), t * sin(next_angle)
    ux, uz = sin(next_angle), cos(next_angle)

    def gap(a):
        px, pz = sin(a), cos(a)
        return (px - bx) * uz - (pz - bz) * ux   # < 0: henüz değmedi

    lo, hi = 0.0, radians(89.9)
    for _ in range(60):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if gap(mid) < 0 else (lo, mid)
    return lo


def angles(first, last, falling, falling_angle):
    """falling numaralı taş düşüyor; öncekiler yaslanmış, sonrakiler dik."""
    out = {n: 0.0 for n in range(falling + 1, last + 1)}
    out[falling] = falling_angle
    for n in range(falling - 1, first - 1, -1):
        out[n] = rest_angle(out[n + 1])
    return out


if __name__ == "__main__":
    assert abs(height(1) - 0.005) < 1e-12
    assert round(height(25), 1) == 84.2 and height(36) < 8849 < height(37)
    limit = rest_angle(0.0)
    assert abs(sin(limit) - GAP) < 1e-6          # dik duran komşuya değme açısı
    a = angles(16, 29, 25, radians(20))
    assert a[25] < limit and a[26] == 0
    print("tamam", {k: round(degrees(v), 1) for k, v in sorted(a.items())})
    print({n: (round(height(n), 1), round(front_x(n, 20), 1)) for n in range(16, 30)})
