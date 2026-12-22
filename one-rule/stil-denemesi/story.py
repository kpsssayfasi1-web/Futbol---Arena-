"""Domino taslağı: zamanlama, açılar, ateş ve kamera (saf matematik)."""
from math import radians, cos, sin, exp, asin, pi
import chain

FPS, DUR, LAST = 24, 10.0, 25            # LAST: kare bittiğinde sıradaki deve çarpan taş
TOUCH = asin(chain.GAP)                  # dik duran komşuya değme açısı
_raw = [.62, .50, .44] + [.36 - .010*k for k in range(9)] + [.27]*6 + [.29, .33, .38, .45, .54, .66, .82]
T0, T_END = .42, 9.15
_k = (T_END - T0) / sum(_raw)
TS = {1: T0}                             # TS[n]: n. taşa çarpıldığı an
for n, d in enumerate(_raw, 1): TS[n+1] = TS[n] + d*_k
APEX = chain.front_x(1, 1) - (chain.GAP + chain.THICK*chain.RATIO)*chain.FIRST/(chain.RATIO-1)  # zincirin küçülerek yakınsadığı x

def leader(t):
    return max([n for n in TS if TS[n] <= t], default=0)

def progress(t):
    """Kesirli taş numarası."""
    n = leader(t)
    if n == 0: return 1.0
    if n > LAST: return LAST + 1.0
    return n + (t-TS[n])/(TS[n+1]-TS[n])

def angles(t, last=29):
    """Bütün taşların o andaki açısı; arkadakiler öndekine yaslanır, iç içe geçmez."""
    out, L = {n: 0.0 for n in range(1, last+1)}, leader(t)
    if L == 0: return out
    if L > LAST: u = (t-TS[L])/2.6
    else: u = (t-TS[L])/(TS[L+1]-TS[L])
    out[L] = TOUCH*(.30*u + .70*u*u)
    for n in range(L-1, 0, -1): out[n] = chain.rest_angle(out[n+1])
    return out

def reach(n, t):
    """Ateşin taştaki yarıçapı (boya oranla)."""
    if n not in TS or t < TS[n]: return -.4
    span = max(.40, 1.25*(TS.get(n+1, TS[n]+1.4)-TS[n])); return -.05 + 1.5*min(1.4, (t-TS[n])/span)

def _smooth(f, t, w):
    ks = [(-1+2*i/16) for i in range(17)]; ws = [exp(-4*k*k) for k in ks]
    return sum(f(t+k*w)*q for k, q in zip(ks, ws))/sum(ws)

def ease(u): u = max(0, min(1, u)); return u*u*(3-2*u)

def camera(t):
    """(ölçek, konum, bakış); konumlar zincirin yakınsama noktasına göre ölçekle büyür."""
    n = max(1.75, min(25.0, _smooth(progress, t, .75)-.30)); s = chain.height(n); u = ease(t/DUR)
    mix = lambda a, b: tuple(p+(q-p)*u for p, q in zip(a, b))
    pos, aim = mix((.35, -2.55, .50), (.50, -3.18, .82)), mix((1.75, 0, .60), (2.22, 0, .84))
    amp = sum(.0045*min(1, (m/22)**3)*exp(-(t-TS[m])*7)*(t >= TS[m]) for m in TS)
    dx, dz = amp*sin(t*61), amp*sin(t*83+1)
    return s, (APEX+pos[0]*s, pos[1]*s, pos[2]*s), (APEX+(aim[0]+dx)*s, aim[1]*s, (aim[2]+dz)*s)

def label(n):
    h = chain.height(n)
    if h < .0995: return f"{h*1000:.0f}", "mm"
    if h < .995: return f"{h*100:.0f}", "cm"
    return (f"{h:.1f}" if h < 9.95 else f"{h:.0f}"), "m"

if __name__ == "__main__":
    assert abs(TS[26]-T_END) < 1e-9 and all(TS[n] < TS[n+1] for n in range(1, 26))
    prev = angles(0)
    for i in range(1, int(DUR*60)):
        a = angles(i/60); assert all(a[n] >= prev[n]-1e-6 for n in a), i; assert max(abs(a[n]-prev[n]) for n in a) < radians(16), i; prev = a
    zs = [camera(i/24)[0] for i in range(240)]; assert all(b >= a-1e-12 for a, b in zip(zs, zs[1:]))
    print("tamam", {n: round(v, 2) for n, v in TS.items()}, [label(n) for n in (1, 5, 10, 13, 14, 18, 21, 25)])
