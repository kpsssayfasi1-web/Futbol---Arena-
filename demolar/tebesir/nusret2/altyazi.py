"""Onaylı metinden altyazı: python3 altyazi.py ../NUSRET-SHORT-SESLENDIRME.txt kelime.json cikti/nusret.srt (kelime.json: ses dökümündeki kelime zamanları)"""
import json, re, sys, difflib
z = lambda t: t  # bu kurguda ses zamanı = video zamanı
m = open(sys.argv[1]).read().replace('Buve', 'Bouvet').replace('bin dokuz yüz on beş', '1915').replace('yirmi altı', '26').replace('Yedi Mart', '7 Mart').replace('On sekiz', '18').split(); W = [w for w in json.load(open(sys.argv[2])) if not w[0].startswith("'")]
n = lambda t: re.sub(r'\W', '', t.replace('İ', 'i').replace('I', 'ı').lower()); T = [None] * len(m)
for i, j, k in difflib.SequenceMatcher(None, [n(x) for x in m], [n(w[0]) for w in W], autojunk=False).get_matching_blocks():
    for q in range(k): T[i + q] = (W[j + q][1], W[j + q][2])
for i in range(len(T)):
    if T[i] is None: a = T[i - 1][1]; b = next(t[0] for t in T[i + 1:] if t); T[i] = (a, max(b, a + .05))
S, c = [], []
for i, x in enumerate(m):  # önce cümlelere, sonra dengeli satırlara böl: tek kelimelik satır kalmasın
    c.append(i)
    if re.search(r'[.!?…:]"?$', x) or i == len(m) - 1:
        k = max(1, -(-sum(len(m[q]) + 1 for q in c) // 32)); S += [list(map(int, g)) for g in __import__('numpy').array_split(c, k)]; c = []
f = lambda t: f'{int(t // 3600):02}:{int(t // 60 % 60):02}:{int(t % 60):02},{int(round(t % 1 * 1000)) % 1000:03}'
B = [z(T[g[0]][0]) for g in S] + [1e9]; open(sys.argv[3], 'w').write('\n'.join(f'{i + 1}\n{f(B[i])} --> {f(min(z(T[g[-1]][1]) + .25, B[i + 1] - .01))}\n{" ".join(m[k] for k in g)}\n' for i, g in enumerate(S)))
