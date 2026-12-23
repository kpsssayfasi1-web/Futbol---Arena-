"""Karşılaştırma filminin zamanlaması (saf matematik). Domino her adımda ×2: h(n) = 1 cm · 2^n."""
from math import log2, exp, sin, pi
import bisect, json, os
FPS, FIRST = 24, .01
AU_LY = 9.4607e15
_P = os.path.join(os.path.dirname(os.path.abspath(__file__)), "olc.json")
_OLC = json.load(open(_P)) if os.path.exists(_P) else {"domino": .51, "whale": 2.3}   # modellerin ölçülen en/boy oranı (film.py olc yazar)
# adım, ad, etiket, gerçek yükseklik (m), en/yükseklik, bekleme (sn), giriş: d=düşer s=soldan kayar
ITEMS = [(0, "marble", "", .0110, 1.0, .55, "-"), (2, "mouse", "MOUSE|8 cm", .034, 1.95, .62, "d"), (3, "apple", "APPLE|9 cm", .085, 1.12, .55, "d"), (5, "cat", "CAT|46 cm", .45, .72, .62, "d"),
 (7, "chair", "CHAIR|88 cm", .88, .80, .55, "d"), (8, "elephant", "ELEPHANT|3.3 m", 3.55, 1.05, .70, "d"), (10, "whale", "HUMPBACK WHALE|15 m", 8.8, 1.70, .70, "d"), (11, "tree", "TREE|20 m", 19.8, 1.12, .55, "d"),
 (12, "ship", "SAILING SHIP|32 m", 32.0, 1.05, .62, "d"), (14, "pyramid", "GREAT PYRAMID|139 m", 138.5, 1.95, .70, "d"), (15, "eiffel", "EIFFEL TOWER|330 m", 330.0, .46, .80, "d"), (16, "burj", "BURJ KHALIFA|828 m", 828.0, .17, .70, "d"),
 (20, "everest", "MOUNT EVEREST|8,849 m", 8849.0, 1.30, .85, "d"), (28, "moon", "MOON|3,475 km", 3.475e6, 1.0, .70, "s"), (30, "earth", "EARTH|12,756 km", 1.2756e7, 1.0, .90, "s"), (34, "jupiter", "JUPITER|142,984 km", 1.42984e8, 1.0, .70, "s"),
 (37, "sun", "SUN|1.39 million km", 1.391e9, 1.0, .95, "s"), (76, "galaxy", "MILKY WAY|100,000 light-years", 1.0e5*AU_LY, 1.0, 1.0, "s"), (96, "universe", "OBSERVABLE UNIVERSE|92 billion light-years", 9.2e10*AU_LY, 1.0, 1.35, "s")]
ITEMS = [(*i[:3], 15.0/_OLC["whale"] if i[1] == "whale" else i[3], _OLC.get(i[1], i[4]), *i[5:]) for i in ITEMS]   # balinanın ölçüsü boydan
def gap(n): return .27 if n <= 20 else .20 if n <= 37 else .062 if n <= 76 else .080
HOLD = {i[0]: i[5] for i in ITEMS}; T = {0: 0.0}
for n in range(1, 97): T[n] = T[n-1]+HOLD.get(n-1, 0)+gap(n)
T_LOOP = T[96]+HOLD[96]; DUR = T_LOOP+.85; TIMES = [T[n] for n in range(97)]
ARR = {i[1]: (T[i[0]]+.06 if i[0] else -9) for i in ITEMS}                   # nesnenin yere değdiği an
def clamp(u): return max(0.0, min(1.0, u))
def ease(u): u = clamp(u); return u*u*(3-2*u)
def back(u, s=1.9): u = clamp(u)-1; return u*u*((s+1)*u+s)+1
def bounce(u):
    """1'e düşer (u=.36'da değer), sonra iki minik sekme."""
    u = clamp(u)
    if u < .36: return (u/.36)**2
    for a, b, h in ((.36, .72, .030), (.72, 1.0, .007)):
        if u <= b: v = (u-a)/(b-a); return 1-4*h*v*(1-v)
    return 1.0
def level(t):
    """Dominonun o anki kesirli adımı (her katlanmada hafif taşma ile)."""
    n = bisect.bisect_right(TIMES, t)-1; n = max(0, n)
    out = float(n-1) if n else 0.0
    if n: g = T[n]-T[n-1]; out += back((t-T[n])/min(.20, gap(n))) if gap(n) > .1 else clamp((t-T[n])/gap(n))
    return out
def height(t): return FIRST*2**level(t)
GAPS, X = {}, {}; run = 0.0
for n, name, _, H, w, _, _ in ITEMS: run += .13*FIRST*2**n; GAPS[name] = run; X[name] = -(run+w*H/2); run += w*H
DW = _OLC["domino"]                                                                  # hafif dönük dominonun eni / boyu
def _need(t):
    h = height(t); left = max([GAPS[i[1]]+i[3]*i[4] for i in ITEMS if ARR[i[1]] <= t+(.13 if i[6] == "d" else .24)] or [0]); return h, left
def _smooth(f, t, w=.30):
    ks = [-1+k/8 for k in range(12)]; q = [exp(-4*k*k) for k in ks]; return sum(f(max(0, t+k*w))*z for k, z in zip(ks, q))/sum(q)
def view(t):
    """(ölçek, merkez x / ölçek): ikili her zaman kadraja sığar."""
    top = lambda s: max([i[3] for i in ITEMS if ARR[i[1]] <= s+(.13 if i[6] == "d" else .24)] or [0])
    f = lambda s: log2(max(max(_need(s)[0], top(s))/1.5, (_need(s)[1]+DW*_need(s)[0])/2.02))
    g = lambda s: (DW*_need(s)[0]-_need(s)[1])/2/2**f(s)
    if t > T_LOOP-.3: t2 = min(t, T_LOOP-.3)
    else: t2 = t
    return 2**_smooth(f, t2), _smooth(g, t2)
def space(t): return ease((t-T[22])/(T[27]-T[22])) * (1-ease((t-T_LOOP)/.6))
def floor_drop(t): u = clamp((t-T[22])/(T[27]-T[22])); d = u*u*u; v = clamp((t-T_LOOP)/.72); return d*(1-back(v, .6))
def entry(kind, name, t):
    """(görünür mü, x kayması, z kayması) normalleştirilmiş birimde."""
    a = ARR[name]
    if kind == "-": return True, 0, 0
    if kind == "d":
        u = (t-(a-.17))/.50
        return u >= 0, 0, 3.6*(1-bounce(u))
    u = (t-(a-.30))/.42; return u >= 0, -3.4*(1-back(u, .9)), 0
def number(n):
    h = FIRST*2**n
    if h < 1: return f"{h*100:.0f}", "cm"
    if h < 1000: return (f"{h:.2f}" if h < 10 else f"{h:.1f}" if h < 100 and h % 1 > .05 and h < 21 else f"{h:.0f}"), "m"
    k = h/1000
    if k < 1e6: return (f"{k:.2f}" if k < 10 else f"{k:.1f}" if k < 100 else f"{k:,.0f}"), "km"
    three = lambda v: f"{v:.2f}" if v < 10 else f"{v:.1f}" if v < 100 else f"{v:.0f}"
    if k < 1e9: return three(k/1e6), "million km"
    if k < 1e12: return three(k/1e9), "billion km"
    y = h/AU_LY
    if y < 1000: return three(y), "light-years"
    if y < 1e6: return f"{y:,.0f}", "light-years"
    return (three(y/1e6), "million light-years") if y < 1e9 else (three(y/1e9), "billion light-years")
def edges(t):
    """O anki en soldaki inmiş nesne ile dominonun kadrajdaki kenarları (görünür yarı genişlik ~1.2)."""
    V, c = view(t); return min([(X[i[1]]-i[3]*i[4]/2)/V-c for i in ITEMS if ARR[i[1]] <= t] or [0]), DW*height(t)/V-c
if __name__ == "__main__":
    print("süre", round(DUR, 2), "kare", round(DUR*FPS)); a, b = view(0), view(DUR)
    assert abs(log2(a[0]/FIRST)-log2(b[0]/(FIRST*2**96))) < .02 and abs(a[1]-b[1]) < .02, (a, b)       # döngü: ilk ve son kadraj aynı
    vs = [view(k/FPS)[0] for k in range(int(DUR*FPS))]; assert all(q >= p*.985 for p, q in zip(vs, vs[1:]))
    for n, name, *_ in ITEMS:
        V, c = view(T[n]+HOLD[n]*.7); i = next(i for i in ITEMS if i[1] == name); L = (X[name]-i[3]*i[4]/2)/V-c; R = DW*height(T[n]+.4)/V-c; print(f"{T[n]:6.2f} {name:9} {' '.join(number(n)):28} sol {L:5.2f} sağ {R:5.2f} domino {FIRST*2**n/V:.2f}"); assert L > -1.12 and R < 1.12
    E = [(k/FPS, *edges(k/FPS)) for k in range(int(T_LOOP*FPS))]; a, b = min(E, key=lambda e: e[1]), max(E, key=lambda e: e[2]); print("en sol", a, "en sağ", b, "taşan kare", sum(e[1] < -1.18 or e[2] > 1.18 for e in E))
