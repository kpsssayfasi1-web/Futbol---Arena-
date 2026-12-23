"""Çilek sahnesinin oyunculuğu: anahtar pozlar, yaylar ve kamera (saf matematik)."""
from math import sin, cos, pi, exp
FPS, SURE = 24, 6.4
BOOP, KORKU, KAT = 2.10, 2.55, 4.35                     # pati değer, irkilir, ikiye katlanır
def cl(u): return max(0.0, min(1.0, u))
def ez(u): u = cl(u); return u*u*(3-2*u)
def back(u, s=1.8): u = cl(u)-1; return u*u*((s+1)*u+s)+1
def track(t, K):
    """K: [(zaman, değer)]; aralar yumuşak geçişli."""
    if t <= K[0][0]: return K[0][1]
    for (a, x), (b, y) in zip(K, K[1:]):
        if t <= b: u = ez((t-a)/(b-a)); return x+(y-x)*u
    return K[-1][1]
def bump(t, a, d): u = (t-a)/d; return sin(pi*u) if 0 < u < 1 else 0.0
def kirp(t): return max(bump(t, a, .17) for a in (.42, 1.02, 3.42, 3.66, 5.42, 5.98))
def kare(t):
    j = cl((t-KORKU-.10)/.42); hop = 4*j*(1-j)*.40; d = t-KORKU
    sq = track(t, [(KORKU-.02, 0), (KORKU+.10, .17), (KORKU+.18, -.10), (KORKU+.46, -.06), (KORKU+.56, .20), (KORKU+.78, .10), (KAT-.30, .10), (KAT-.03, .22), (KAT+.10, -.12), (KAT+.30, .05), (KAT+.48, 0)])+.008*sin(t*5.2)
    yon = track(t, [(0, 10), (.75, 10), (1.15, 46), (KORKU, 50), (KORKU+.5, 40), (KAT, 36), (KAT+.55, 26), (6.0, 24)])
    x = track(t, [(0, -.42), (1.0, -.42), (1.45, -.33), (KORKU+.1, -.33), (KORKU+.52, -.54), (KAT-.03, -.52), (KAT+.30, -.86)])
    sniff = sin(t*21)*(1 if 1.32 < t < 1.86 else 0)*2.2; sl = ez((t-1.1)/.35)*(1-ez((t-KORKU)/.12))
    b0 = track(t, [(0, 2), (.8, 0), (1.3, 13), (1.86, 12), (2.1, 6), (KORKU, 4), (KORKU+.2, -12), (KORKU+.6, 10), (KAT-.3, 12), (KAT, 4), (KAT+.35, -4), (5.0, 23), (6.4, 22)])+sniff
    b1 = track(t, [(0, -4), (.8, 5), (1.3, 0), (KORKU, -3), (3.2, -8), (3.8, 9), (KAT, 0), (5.1, -11), (5.9, 8)]); b2 = track(t, [(0, 0), (.6, 0), (.95, 16), (1.5, 4), (KORKU, 0), (KORKU+.6, 14), (KAT, 10), (5.0, 22), (6.4, 20)])
    pati = track(t, [(1.84, 0), (2.0, 1), (BOOP, 1), (2.32, .5), (KORKU, 0)]); hit = bump(t, BOOP-.09, .20); kork = ez(d/.12)*(1-.55*ez((d-.8)/.7))*(1-ez((t-KAT+.1)/.2)) if d > 0 else 0
    ku = 42*kork+4*sin(t*7)*(.3+kork); merak = ez((t-.7)/.3)*(1-ez((t-KORKU)/.1)); sev = ez((t-KAT-.5)/.4)
    olcek = 1+back((t-KAT)/.30, 2.4) if t > KAT else 1
    tk = (t-BOOP); ci = 15*exp(-1.55*tk)*sin(7.0*tk) if tk > 0 else .9*sniff*.25; vib = 5*exp(-6*(t-KAT))*sin(40*(t-KAT)) if t > KAT else 0
    zoom = ez((t-KAT+.10)/.46); sh = (.035*exp(-7*(t-KAT))*sin(55*(t-KAT)) if t > KAT else 0)+(.012*exp(-9*(d-.52))*sin(50*(d-.52)) if d > .52 else 0)
    kam = ((.0-.22*zoom, -6.35-4.6*zoom+.20*ez(t/2.2)*(1-zoom), 1.05+.55*zoom+sh), (.0-.26*zoom, 0, .70+.52*zoom+sh), 6.1+4.5*zoom)
    return dict(kedi=dict(x=x, y=-.02, z=hop, yon=yon, squash=sq, egil=track(t, [(1.0, 0), (1.35, 7), (1.9, 5), (KORKU, 2), (KORKU+.25, -14), (KORKU+.55, 6), (KAT, 0)]), bas=(b0, b1, b2), bas_z=-.035*sl,
        bak=(track(t, [(0, -6), (.55, -6), (.70, 26), (1.3, 8), (KORKU, 6), (KORKU+.2, 14), (KAT, 12), (KAT+.4, -10), (4.95, 6)]), track(t, [(0, 0), (.6, -4), (1.4, -6), (KORKU, 2), (KAT+.3, 4), (5.0, -14)])), kirp=kirp(t), kapak=.16*sev, kulak=(ku-7*merak-4*bump(t, 5.3, .3), ku-7*merak), pupil=track(t, [(0, .44), (1.0, .50), (KORKU, .50), (KORKU+.12, .33), (KORKU+.6, .60), (KAT, .60), (KAT+.6, .56)]),
        kuyruk=(track(t, [(0, 14), (1.2, 26), (KORKU, 26), (KORKU+.2, 9), (3.4, 12), (KAT, 14), (5.2, 26)]), 13*sin(t*3.1)*(1-kork)), on=((0, 0), (62*pati+16*hit, .055*pati)), agiz=max(.9*bump(t, KORKU+.05, .5), .65*bump(t, KAT+.02, .5)), olcek=olcek), cilek=(ci+vib, .35*ci), kamera=kam, hud=dict(t=t, kat=t-KAT))
if __name__ == "__main__":
    for i in range(int(SURE*FPS)): q = kare(i/FPS); assert q["kedi"]["z"] >= 0 and abs(q["cilek"][0]) < 20
    print("tamam", SURE*FPS)
