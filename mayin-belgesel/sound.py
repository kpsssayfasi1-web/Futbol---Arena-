"""Özgün müzik (FluidSynth + FluidR3 GM), sentez efektler ve orijinal seslendirme: python sound.py <çalışma klasörü>"""
import sys, os, subprocess, numpy as np, mido
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.io import wavfile
import timeline as T
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
SR = 48000; N = int(T.DUR * SR); rg = np.random.default_rng(7); tt = lambda d: np.arange(int(d * SR)) / SR
def filt(x, f, k='low', o=2): return sosfilt(butter(o, np.array(f) / (SR / 2), k, output='sos'), x, axis=0)
def nz(d): return rg.standard_normal(int(d * SR))
class Bus:
    def __init__(s): s.b = np.zeros((N, 2))
    def add(s, x, at, g=1., pan=0.):
        i = int(at * SR)
        if i < 0: x = x[-i:]; i = 0
        x = x[:max(0, N - i)]; th = (pan + 1) * np.pi / 4; s.b[i:i + len(x), 0] += x * g * np.cos(th) * 1.3; s.b[i:i + len(x), 1] += x * g * np.sin(th) * 1.3
def reverb(b, d, wet, lp=5200, pre=.018):
    t = tt(d); ir = np.stack([filt(nz(d), lp) * np.exp(-t * 6.6 / d) for _ in (0, 1)], 1); ir[:int(.004 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0)); p = int(pre * SR)
    w = np.stack([fftconvolve(b[:, k], ir[:, k])[:N] for k in (0, 1)], 1); return b + wet * np.concatenate([np.zeros((p, 2)), w[:-p]])
# ---------------------------------------------------------------- müzik
D2, F2, G2, A2, Bb2, C3, D3, E3, F3, G3, A3, Bb3, Cs4, D4, E4, F4, G4, A4, Bb4, C5, D5, E5, F5 = 38, 41, 43, 45, 46, 48, 50, 52, 53, 55, 57, 58, 61, 62, 64, 65, 67, 69, 70, 72, 74, 76, 77
notes = []   # (kanal, program, nota, başla, süre, şiddet)
PR = dict(piyano=(0, 0), yay=(1, 48), cello=(2, 42), kontrbas=(3, 43), staccato=(4, 45), bakir=(5, 61), koro=(6, 52), timpani=(7, 47), celesta=(8, 8), titrek=(10, 44), solo=(11, 40), arp=(12, 46), hava=(13, 89), taiko=(14, 116))
def n(ins, p, t, d, v=80):
    for q in (p if isinstance(p, (list, tuple)) else [p]): notes.append((*PR[ins], q, t, d, v))
def osti(t0, t1, step, chords, ins='staccato', v0=50, v1=80, span=None):
    k = 0; t = t0; span = span or (t1 - t0) / len(chords)
    while t < t1 - .02:
        c = chords[min(len(chords) - 1, int((t - t0) / span))]; x = (t - t0) / (t1 - t0); n(ins, c[k % len(c)], t, step * .9, int(v0 + (v1 - v0) * x + (10 if k % 4 == 0 else 0))); k += 1; t += step
Dm, Bb, Gm, A7, F_, C_ = [D3, A3, F3, A3], [D3, Bb3, F3, Bb3], [D3, G3, Bb3, G3], [E3, A3, Cs4, A3], [C3, A3, F3, A3], [C3, G3, E3, G3]
# kanca
n('kontrbas', D2 - 12 + 12, 0, 5.4, 78); n('titrek', [D3, A3], 0.0, 2.6, 46); n('titrek', [D3, G3 + 1], 2.62, 2.8, 58)
for t, p in ((.3, D5), (1.25, A4), (2.15, F4)): n('piyano', p, t, 1.6, 52)
n('piyano', [D2 - 12, D2], 2.62, 3, 96); n('piyano', [G4 + 1, A4], 4.3, 2, 44)
# başlık: ana tema
n('timpani', D2, 5.45, 2, 105); n('kontrbas', D2, 5.45, 3.5, 92); n('cello', [D3], 5.45, 3.5, 84); n('yay', [D3, A3, D4, F4], 5.45, 3.5, 78); n('bakir', [D3, A3], 5.5, 2.9, 62)
for t, p, d in ((5.9, D5, .45), (6.35, E5, .45), (6.8, F5, .95), (7.75, E5, .5), (8.2, D5, .8)): n('solo', p, t, d + .1, 74); n('piyano', p, t, d + .4, 58)
n('timpani', D2, 8.97, 1, 92); n('yay', [Bb2, F3, Bb3, D4], 8.97, 1.8, 80); n('kontrbas', Bb2 - 12, 8.97, 1.8, 90); n('bakir', [Bb2, F3], 8.97, 1.6, 66)
n('timpani', A2, 10.72, 1, 92); n('yay', [A2, E3, A3, Cs4], 10.72, 2.5, 78); n('kontrbas', A2 - 12, 10.72, 2.4, 90); n('bakir', [A2, E3], 10.72, 2.0, 60)
# plan
osti(13.1, 18.2, .25, [Dm, Dm, Gm, A7], v0=52, v1=72); n('kontrbas', D2, 13.1, 2.6, 78); n('kontrbas', G2 - 12 + 12, 15.65, 1.3, 78); n('kontrbas', A2 - 12, 16.9, 1.4, 80); n('cello', [D3, F3], 13.1, 2.5, 56); n('cello', [D3, G3], 15.6, 1.3, 58); n('cello', [Cs4 - 12, E3], 16.9, 1.4, 62)
# kural: saat gibi hafif
osti(19.0, 23.1, .25, [Bb, F_, C_, A7], ins='arp', v0=50, v1=66); osti(19.0, 23.1, .5, [[Bb2], [F2], [C3], [A2]], v0=62, v1=78); n('yay', [D4, F4], 19, 2, 40); n('yay', [C5 - 12, E4], 21, 2.1, 46)
n('titrek', [A3, Cs4, E4], 24.2, 1.35, 60); n('piyano', [D2 - 12, D2], 25.55, 2, 100); n('timpani', D2, 25.55, 1.5, 96); osti(25.55, 27.4, .125, [[D4, A3, F4, A3]], v0=48, v1=86); n('titrek', [D3, A3, D4, F4], 25.6, 1.85, 66)
# soğuk dünya
n('hava', [D3, A3, E4], 27.5, 3.0, 82); n('koro', [D4, A4], 27.6, 2.6, 40)
for t, p in ((27.7, D5 + 12), (28.2, A4 + 12), (28.7, E5 + 12), (29.3, F5 + 12)): n('celesta', p, t, 1.6, 62)
osti(30.05, 32.6, .25, [Dm, Dm], v0=52, v1=74); n('timpani', D2, 31.0, 1.5, 104); n('kontrbas', D2, 30.05, 2.6, 84); n('cello', [D3, A3], 31.0, 1.6, 74)
osti(32.62, 34.9, .25, [Bb, Bb], v0=66, v1=80); n('kontrbas', Bb2 - 12, 32.62, 2.3, 90); n('cello', [F3, Bb3], 32.62, 2.3, 76); n('taiko', 45, 33.62, 1, 92); n('hava', [Bb2, F3, D4], 32.6, 2.3, 66)
osti(34.95, 37.4, .125, [Gm, Gm], v0=58, v1=86); n('kontrbas', G2, 34.95, 2.5, 96); n('yay', [G3, Bb3, D4, G4], 35.75, 1.7, 78); n('timpani', G2, 35.75, 1.2, 104); n('bakir', [G2, D3, G3], 35.75, 1.5, 70)
osti(37.45, 40.9, .125, [A7, A7, Dm], v0=64, v1=92); n('kontrbas', A2 - 12, 37.45, 2.1, 98); n('yay', [A3, Cs4, E4, A4], 37.45, 2.1, 76); n('taiko', 45, 38.2, 1, 90); n('taiko', 45, 39.5, 1, 100); n('timpani', A2, 39.5, 1.2, 104); n('yay', [A3, D4, F4, Bb4], 39.55, 1.35, 88); n('bakir', [A2, F3], 39.55, 1.2, 78)
n('titrek', [G3 + 1, D4, F4, Bb4], 40.95, 2.3, 74); n('kontrbas', G2 + 1 - 12, 40.95, 2.4, 100); n('timpani', G2 + 1, 42.15, 1, 100)
# patlama
n('kontrbas', [D2 - 12 + 12, D2], T.BOOM, 3, 120); n('koro', [D3, A3, D4, F4, A4], T.BOOM, 2.7, 96); n('bakir', [D2, A2, D3, F3], T.BOOM, 2.5, 104); n('yay', [D3, A3, D4, F4, D5], T.BOOM, 2.7, 104); n('timpani', D2, T.BOOM, 2, 127); n('taiko', 41, T.BOOM, 2, 127); n('piyano', [D2 - 12, D2], T.BOOM, 3, 120)
# anand hatası: yalnız piyano
n('kontrbas', D2, 47.8, 4.3, 66); n('hava', [D3, A3], 47.8, 4.4, 56)
for t, p, d in ((48.0, D5, .6), (48.6, C5, .6), (49.2, A4, 1.2), (50.4, Bb4, .5), (50.9, A4, .7)): n('piyano', p, t, d + .8, 56)
n('piyano', [D2 - 12, D2, G2 + 1], 51.58, 3, 104); n('titrek', [G2 + 1, D3, G3 + 1], 51.58, 1.1, 62)
# kurtuluş
n('titrek', [A3, D4, E4], 52.3, 2.6, 50); n('kontrbas', A2 - 12, 52.3, 2.6, 70); n('yay', [F3, A3, C5 - 12, F4], 54.95, 2.6, 58); n('kontrbas', F2, 54.95, 2.7, 66)
for t, p, d in ((55.2, C5, .5), (55.7, A4, .7), (56.4, G4, .5), (56.9, F4, .9)): n('solo', p, t, d + .1, 58)
# zaman atlaması
osti(57.62, 62.65, .125, [Dm, Bb, F_, C_, A7], v0=60, v1=98); osti(57.62, 62.65, .5, [[D2], [Bb2 - 12], [F2], [C3 - 12], [A2 - 12]], ins='kontrbas', v0=76, v1=104)
for i, c in enumerate(([D4, F4], [D4, F4], [C5 - 12, F4], [C5 - 12, E4], [Cs4, E4, A4])): n('yay', c, 57.62 + i, 1.0, 52 + 8 * i)
for m in T.DAL['oyun']:
    if m['cap'] and m['t0'] > 60: n('taiko', 45, m['t0'] + .62 * (m['t1'] - m['t0']), 1, 104); n('timpani', D2, m['t0'] + .62 * (m['t1'] - m['t0']), .8, 88)
# final
n('timpani', A2, 63.6, 2, 112); n('bakir', [A2, E3, A3], 63.6, 2.0, 84); n('yay', [A2, E3, A3, Cs4], 63.6, 2.4, 78); n('kontrbas', A2 - 12, 63.6, 2.4, 96)
for i, (b, c, d) in enumerate(((Bb2, [Bb2, F3, Bb3, D4, F4], 1.75), (F2, [F2 + 12, C3, A3, C5 - 12, F4], 1.75), (C3, [C3, G3, C5 - 12, E4, G4], 1.8), (D2, [D3, A3, D4, F4 + 1, A4], 2.4))):
    t = 66.2 + 1.8 * i; n('kontrbas', b - (12 if b > 41 else 0), t, d, 96); n('yay', c, t, d, 80 + 6 * i); n('cello', c[1], t, d, 80); n('bakir', c[:3], t, d * .95, 64 + 9 * i); n('timpani', b if b < 46 else b - 12, t, 1.2, 84 + 8 * i)
for t, p, d in ((66.2, D5, .9), (67.1, F5, .9), (68.0, C5, .9), (68.9, F5, .9), (69.8, E5, 1.2), (71.0, E5 - 0, .55), (71.6, D5, 2.4)): n('solo', p, t, d, 78); n('piyano', p, t, d + .4, 60)
n('koro', [D4, F4 + 1, A4], 71.6, 2.0, 66)
def render_music():
    mid = mido.MidiFile(ticks_per_beat=480); ev = []
    for ch, pr, p, t, d, v in notes: ev += [(t, 1, mido.Message('note_on', channel=ch, note=p, velocity=min(127, v))), (t + d, 0, mido.Message('note_off', channel=ch, note=p))]
    tr = mido.MidiTrack(); mid.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=500000)); last = 0
    pans = dict(yay=52, cello=78, kontrbas=70, staccato=44, bakir=74, solo=54, arp=36, piyano=60, celesta=84, titrek=50)
    for k, (ch, pr) in PR.items(): tr.append(mido.Message('program_change', channel=ch, program=pr)); tr.append(mido.Message('control_change', channel=ch, control=10, value=pans.get(k, 64)))
    for t, _, m in sorted(ev, key=lambda e: (e[0], e[1])): k = round(t * 960); m.time = k - last; last = k; tr.append(m)
    mid.save(OUT + '/muzik.mid')
    subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '.6', '-r', str(SR), '-F', OUT + '/muzik_ham.wav', '/usr/share/sounds/sf2/FluidR3_GM.sf2', OUT + '/muzik.mid'], check=True, stdout=subprocess.DEVNULL)
    r, x = wavfile.read(OUT + '/muzik_ham.wav'); x = x.astype(float) / 32768; y = np.zeros((N, 2)); m = min(N, len(x)); y[:m] = x[:m]; return y
# ---------------------------------------------------------------- efektler
def boom(f0=95, f1=30, d=2.4): t = tt(d); f = f1 + (f0 - f1) * np.exp(-t * 9); return np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)) + .35 * filt(nz(d), 260) * np.exp(-t * 9)
def riser(d, lo=200, hi=7000, p=2.2):
    x = nz(d); out = np.zeros(len(x)); k = 24; L = len(x) // k + 1; t = tt(d)
    for i in range(k): f = lo * (hi / lo) ** (i / k); out += filt(x, [f * .7, min(f * 1.4, SR * .45)], 'band') * np.interp(np.arange(len(x)), [(i - 1) * L, i * L, (i + 1) * L], [0, 1, 0])
    return out * (t / d) ** p
def whoosh(d, c=700, p=.55): t = tt(d); return filt(nz(d), [c * .4, c * 2.2], 'band') * np.sin(np.pi * (t / d) ** p) ** 2
def modal(d, ms, nk=300, nl=3000): t = tt(d); return sum(a * np.sin(2 * np.pi * f * (1 + rg.uniform(-.01, .01)) * t + rg.uniform(0, 1)) * np.exp(-t * k) for f, a, k in ms) + .8 * filt(nz(d), nl) * np.exp(-t * nk)
def place(w=1.): p = w ** -.35 * rg.uniform(.96, 1.04); return modal(.4, ((132 * p, 1.1 * w, 26), (318 * p, .9, 38), (690 * p, .5, 60), (1430 * p, .28, 95), (2650 * p, .14, 140)), 260)
def slide(d): t = tt(d); return filt(nz(d), [260, 1500], 'band') * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .8 * (.8 + .2 * np.sin(t * 160))
def shatter(d=1.5, k=60, slow=1.):
    o = np.zeros(int(d * SR)); x = modal(.25, ((520, .8, 30), (1210, .6, 50), (2900, .4, 80)), 60, 6000); o[:len(x)] += x * 1.4
    for i in range(k):
        a = rg.exponential(.22 / slow) if i > 10 else rg.uniform(0, .025); f = rg.uniform(1100, 6200); dd = rg.uniform(.04, .22); t = tt(dd); y = np.sin(2 * np.pi * f * t) * np.exp(-t * rg.uniform(22, 60)) * rg.uniform(.05, .30); j = int(a * SR)
        if j < len(o): y = y[:len(o) - j]; o[j:j + len(y)] += y
    return o
def click(): return modal(.5, ((1850, .8, 70), (3300, .5, 100), (260, 1.2, 24), (95, 1., 14)), 220, 7000)
def heart(g=1.): x = boom(68, 40, .42); y = np.zeros(int(.8 * SR)); y[:len(x)] += x; i = int(.2 * SR); y[i:i + len(x)] += .6 * x; return y * g
fx = Bus(); W = dict(p=.7, n=1.0, b=.95, r=1.15, k=1.5)
def moves(ms, lo, hi):
    for m in ms:
        if not lo <= m['t0'] < hi: continue
        d = m['t1'] - m['t0']; pan = (ord(m['t'][0]) - 100.5) / 6; small = d < .3; g = .34 if small else .62
        if m['kind'] == 'n' and not small: fx.add(whoosh(d * .9, 420), m['t0'] + .05, .5, pan * .5)
        elif not small and m['kind'] != 'k': fx.add(slide(d * .85), m['t0'], .17, pan)
        fx.add(place(W[m['kind']]), m['t1'] - .03 if m['kind'] != 'n' else m['t0'] + d * .93, g, pan)
        if m['cap']: th = m['t0'] + d * (.8 if m['kind'] == 'n' else .62); fx.add(shatter(1.7, 34 if small else 80, .55 if m['san'] in ('Nxe5', 'Nxc4+') and m['t0'] > 27 else 1), th, .20 if small else .34, pan); fx.add(boom(120, 45, .8), th, .22 if small else .42)
moves(T.DAL['bas'], -1, 5); moves(T.DAL['c1'], 19, 24); moves(T.DAL['kacan'], 24, 46); moves(T.DAL['oyun'], 47, 70)
arm = lambda t, g=1: (fx.add(click(), t, .55 * g), fx.add(boom(110, 34, 2.2), t, .70 * g))
arm(2.6); arm(25.53, .8); arm(40.84, .9)
for t in np.arange(3.5, 5.2, .87): fx.add(heart(), t, .34)
for t in np.arange(48.0, 54.4, .87): fx.add(heart(), t, .30)
for t in np.arange(26.2, 27.3, .87): fx.add(heart(), t, .25)
u = 41.0; g = .58                                              # hızlanan kalp ve bip
while u < 43.35: fx.add(heart(), u, .36); fx.add(np.sin(2 * np.pi * 1320 * tt(.05)) * np.hanning(len(tt(.05))), u, .10, .1); g = max(.13, g * .80); u += g
fx.add(filt(np.sign(np.sin(2 * np.pi * 55 * tt(5))), 190) * np.interp(tt(5), [0, .1, 4.4, 5], [0, 1, .8, 0]), 2.62 - .02, .05)
for t in np.arange(.2, 5.3, .5): fx.add(modal(.06, ((2300, .5, 160), (4100, .3, 220)), 500, 8000), t, .10, .35 if int(t * 2) % 2 else -.35)      # satranç saati
for t in np.arange(19.1, 23.1, .5): fx.add(modal(.06, ((2300, .5, 160), (4100, .3, 220)), 500, 8000), t, .09, .35 if int(t * 2) % 2 else -.35)
fx.add(riser(.9, 160, 5000), 4.56, .22); fx.add(boom(100, 30, 3), 5.45, .75); fx.add(whoosh(1.4, 380), 5.4, .5)
for t in (8.97, 10.72): fx.add(boom(90, 34, 1.8), t, .5); fx.add(whoosh(.6, 700), t - .35, .4)
fx.add(whoosh(1.8, 330), 13.0, .42, -.2); fx.add(whoosh(.9, 600), 17.95, .42)
fx.add(slide(.7), 18.4, .15); fx.add(place(1.5), 19.05, .5); fx.add(click(), 18.4, .25)
for a in ((14.0, .7), (25.85, .5), (26.45, .45), (31.35, .5), (36.25, .4), (39.68, .3)): fx.add(whoosh(a[1] + .15, 1700), a[0], .22, .2)
for t in (36.6, 39.95): fx.add(modal(1.2, ((740, .6, 5), (1108, .4, 6), (370, .5, 5)), 90), t, .24); fx.add(boom(130, 42, 1.2), t, .5)
fx.add(np.sin(2 * np.pi * np.cumsum(np.linspace(220, 330, int(1.2 * SR))) / SR) * np.hanning(int(1.2 * SR)), 16.9, .06)
fx.add(riser(1.0, 300, 9000)[::-1], 27.45, .30); fx.add(boom(85, 26, 3), 27.45, .55); fx.add(riser(.7, 200, 7000), 26.75, .26)      # dünya soğur
fx.add(riser(1.3, 150, 9000), 42.2, .34); fx.add(boom(170, 26, 3.6), T.BOOM, 1.35); fx.add(boom(60, 24, 3), T.BOOM + .05, .8); fx.add(filt(nz(3), 1300) * np.exp(-tt(3) * 1.9), T.BOOM, .75); fx.add(shatter(2.4, 140, .5), T.BOOM, .34); fx.add(filt(nz(2.6), 5200, 'high') * np.exp(-tt(2.6) * 2.4), T.BOOM, .16, .2)
for i in range(26): r = i / 26 * 7.5; fx.add(place(1.2), T.BOOM + .08 + r / 4.4 + rg.uniform(0, .05), .30 * np.exp(-r * .28), rg.uniform(-.8, .8))
def rewind(a, b, t0, t1):                                     # dalın sesini tersten, hızlandırılmış çal
    s = fx.b[int(a * SR):int(b * SR)][::-1].mean(1); k = int((t1 - t0) * SR); y = filt(np.interp(np.linspace(0, len(s) - 1, k), np.arange(len(s)), s), 5200) * np.hanning(k) ** .3; fx.add(y, t0, .9); fx.add(riser(t1 - t0, 250, 6000, 1.4), t0, .30); fx.add(modal(.3, ((190, 1, 30), (900, .4, 60)), 90), t1, .5)
rewind(19.6, 23.1, 23.15, 24.15); rewind(30.0, 45.5, 46.45, 47.75)
fx.add(click(), 54.66, .6); fx.add(boom(60, 38, 1.4), 54.66, .35); fx.add(whoosh(1.6, 260)[::-1], 54.7, .35)            # mayın kapanır
fx.add(boom(75, 30, 2.4), 51.58, .7); fx.add(whoosh(1., 450), 57.3, .45); fx.add(riser(1.6, 200, 6500), 61.1, .22)
fx.add(boom(110, 32, 2.4), 63.58, .85); fx.add(modal(1.4, ((740, .6, 4), (1108, .4, 5)), 90), 63.95, .14); fx.add(np.sin(2 * np.pi * np.cumsum(np.linspace(90, 30, int(1.6 * SR))) / SR) * np.exp(-tt(1.6) * 1.2), 65.1, .5)
fx.add(whoosh(.9, 500), 65.8, .4); fx.add(boom(85, 32, 2.6), 66.2, .6)
for t, g in ((69.8, .3), (70.55, .2)): fx.add(np.sin(2 * np.pi * 1320 * tt(.08)) * np.hanning(len(tt(.08))), t, g * .5); fx.add(heart(), t, g)
fx.add(boom(100, 28, 2.6), 71.6, .8); fx.add(place(1.5), 71.62, .5)
# ---------------------------------------------------------------- seslendirme ve miks
vo = np.zeros(N)
for num, a, b, at, _ in T.VOICE:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{T.VO}/{num:02d}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(float)[int(a * SR):int(b * SR)].copy(); k = int(.012 * SR); x[:k] *= np.linspace(0, 1, k); x[-k * 3:] *= np.linspace(1, 0, k * 3); i = int(at * SR); vo[i:i + len(x)] += x
vo = filt(vo, 80, 'high'); vo += .18 * filt(vo, [2600, 7000], 'band'); env = np.sqrt(filt(vo ** 2, 14).clip(1e-9)); ref = np.percentile(env[env > .02], 70); vo *= (ref / np.maximum(env, ref * .35)) ** .35
vo *= .115 / np.sqrt((vo[env > .02] ** 2).mean())
act = np.roll(np.clip(np.sqrt(filt(vo ** 2, 3).clip(0)) / .04, 0, 1), -int(.07 * SR))
def duck(x, low, mid): lo = filt(x, 260); return lo * (1 - low * act)[:, None] + (x - lo) * (1 - mid * act)[:, None]        # konuşma bandını daha çok kıs
mu = reverb(render_music(), 2.8, .34); mu = filt(mu, 28, 'high'); lvl = np.interp(np.arange(N) / SR, [0, 5.3, 5.5, 13, 27.3, 27.6, 30, 42, 43.35, 43.4, 43.6, 43.62, 46.4, 46.6, 47.8, 57, 57.7, 62.7, 66, 71, 73.4, 74], [.9, .9, 1.05, .8, .85, .8, .85, 1.05, .8, .02, .02, 1.25, 1.1, .3, .9, .9, 1, 1.05, 1.05, 1.15, .9, 0])
mu *= .085 / np.sqrt((mu ** 2).mean()); mu = duck(mu * lvl[:, None], .45, .80)
f = duck(reverb(fx.b * .30, 2.2, .26, 6000), .15, .60)
# konuşma bandında (300-4000 Hz) sesin müzik+efekte üstünlüğü; HEDEF altındaki cümlede fark, yatağın orta bandı kısılıp ses az açılarak kapatılır
HEDEF = 9.5; sb = lambda x: filt(x, [300, 4000], 'band')
def oran():
    V_, M_ = sb(vo), sb((mu + f).mean(1))
    for num, a, b, at, s in T.VOICE: q = slice(int(at * SR), int((at + b - a) * SR)); yield at, b - a, s, 20 * np.log10(np.sqrt((V_[q] ** 2).mean()) / (np.sqrt((M_[q] ** 2).mean()) + 1e-9))
kis, ac = np.zeros(N), np.zeros(N)
for at, d, s, r in oran():
    if r < HEDEF: g = HEDEF - r; q = slice(int((at - .06) * SR), int((at + d + .05) * SR)); ac[q] = min(2, g * .4); kis[q] = g - min(2, g * .4)
kis, ac = (np.clip(filt(x, 8), 0, None) for x in (kis, ac)); vo = vo * 10 ** (ac / 20)
def orta(x): lo = filt(x, 260); return lo + (x - lo) * (10 ** (-kis / 20))[:, None]
mu, f = orta(mu), orta(f)
m = mu + f + np.stack([vo, vo], 1) * 1.15; m = np.tanh(m * 1.15) / 1.05
wavfile.write(OUT + '/miks.wav', SR, (np.clip(m, -1, 1) * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', OUT + '/miks.wav', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=9', '-ar', str(SR), OUT + '/ses.wav'], check=True)
db = lambda x, a, b: round(20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9), 1)
for a, b in ((0, 5.4), (5.5, 13), (13, 18), (19, 23), (30, 37), (37, 43), (43.6, 46.4), (48, 52), (57.6, 62.6), (66.2, 71)): print(f'{a}-{b}: ses {db(vo, a, b)} müzik {db(mu, a, b)} efekt {db(f, a, b)}')
for at, d, s, r in oran(): print(f'{at:6.2f} {r:5.1f} dB', '  <-- düşük' if r < 8 else '', s)
wavfile.write(OUT + '/vo.wav', SR, (np.clip(vo, -1, 1) * 32767).astype(np.int16))
