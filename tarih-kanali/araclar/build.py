# Build narration fix, timeline plan, subtitles, music/SFX mix.
import json, subprocess, wave, re, numpy as np
from align import norm

ROOT = '/tmp/claude-0/s/744081443849/scratchpad'
M = ROOT + '/montaj'
VID = '/home/user/Futbol---Arena-/tarih-kanali/videolar/01-derinkuyu'
NARR = VID + '/ses/derinkuyu_seslendirme.mp3'
CLIP = '/root/.claude/uploads/1cd5c336-4d0d-5ae7-9146-d1ee6df6c315/b51c619e-ElevenLabs_2026-12-12T14_34_49_Han_-_Neutral__Clear_and_Balanced_pvc_s50_sim75_v4.mp3'
SR = 44100

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()

def save_wav(path, x, ch=1):
    x = np.clip(x, -1, 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(ch); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())

def rms_db(x):
    fr = 1024; x = x[:len(x) // fr * fr].reshape(-1, fr); e = np.sqrt((x ** 2).mean(1)); e = e[e > 0.01]
    return 20 * np.log10(np.sqrt((e ** 2).mean()))

# ---------- 1. narration fix (0:30 line) ----------
narr = load(NARR); clip = load(CLIP)
A, B = 30.47, 32.43              # old "Nevşehir'in Derinkuyu ilçesi." (measured from the level curve)
CLIP_END = 2.04
old_seg = narr[int(A * SR):int(B * SR)]; new_seg = clip[:int(CLIP_END * SR)]
gain = 10 ** ((rms_db(old_seg) - rms_db(new_seg)) / 20)
new_seg = new_seg * gain
fade = int(0.008 * SR)
new_seg[:fade] *= np.linspace(0, 1, fade); new_seg[-fade:] *= np.linspace(1, 0, fade)
narr2 = np.concatenate([narr[:int(A * SR)], new_seg, narr[int(B * SR):]])
SHIFT = CLIP_END - (B - A)
save_wav(VID + '/ses/derinkuyu_seslendirme_duzeltilmis.wav', narr2)
print('narration fixed: gain %.2f dB, shift %+.3f s, length %.2f s' % (20 * np.log10(gain), SHIFT, len(narr2) / SR))

# ---------- 2. word times (whisper-medium on the fixed narration + energy-onset refinement) ----------
words = json.load(open(M + '/aligned_v2o.json'))
fix = {"Nevşehir'in": (A, A + 0.76), 'Derinkuyu': (A + 0.76, A + 1.42), 'ilçesi.': (A + 1.42, A + 1.94)}
for w in words:
    if w['scene'] == 8 and w['w'] in fix: w['s'], w['e'] = fix[w['w']]
num = [w for w in words if w['scene'] == 8][:5]  # Bin dokuz yüz altmış üç. (measured 29.05-30.22)
for k, w in enumerate(num):
    w['s'] = round(29.05 + (30.22 - 29.05) * k / 5, 3); w['e'] = round(29.05 + (30.22 - 29.05) * (k + 1) / 5, 3)
for k in range(1, len(words)):   # keep monotonic
    if words[k]['s'] < words[k - 1]['s']: words[k]['s'] = words[k - 1]['s']
json.dump(words, open(M + '/words_final.json', 'w'), ensure_ascii=False)

# ---------- 3. scenes ----------
scenes = json.load(open(VID + '/sahneler.json'))
first = {}; last = {}
for i, w in enumerate(words):
    first.setdefault(w['scene'], w['s']); last[w['scene']] = w['e']
END_HOLD = 12.0
last_word_end = words[-1]['e']
TOTAL = last_word_end + 0.8 + END_HOLD
ANIM = {13: 'pan_down', 21: 'pan_x', 32: 'pan_x_rev', 33: 'dots', 37: 'question', 61: 'floors_light', 69: 'door_zoom',
        70: 'map_reveal', 71: 'roads', 73: 'arrows_flow', 76: 'frontier', 78: 'frontier_zoom', 91: 'soldiers_exit',
        93: 'look_up', 100: 'descend', 125: 'doors_close', 133: 'dots_two', 142: 'clock', 148: 'greece', 160: 'visitable',
        167: 'fade_end'}
plan_sc = []
offs = [(0, 0), (40, -20), (-40, 20), (40, 20), (-40, -20)]
for i, sc in enumerate(scenes):
    st = 0.0 if i == 0 else max(0.0, first[i] - 0.06)
    d = {'no': sc['no'], 'img': sc['img'], 'start': round(st, 3), 'sec': sc['sec'],
         'anim': ANIM.get(sc['no'], ''), 
         'dx': offs[i % 5][0], 'dy': offs[i % 5][1]}
    plan_sc.append(d)
for i, d in enumerate(plan_sc):
    d['end'] = plan_sc[i + 1]['start'] if i + 1 < len(plan_sc) else TOTAL
    d['dur'] = round(d['end'] - d['start'], 3)
    d['mt0'], d['mdur'] = d['start'], d['dur']   # motion clock spans split shots
# ---------- info tablets: each part appears when its keyword is spoken ----------
LABELS = {1: [('MS ~800', None), ('KAPADOKYA', None)], 2: [('−85 METRE', None)],
          9: [('1963', 'Bin'), ('DERİNKUYU', 'Derinkuyu')], 13: [('~20.000 KİŞİ', 'yirmi bin')], 14: [('KİM?', 'kim')],
          15: [('NEDEN?', 'neden')], 21: [('ERCİYES', 'Erciyes'), ('HASANDAĞI', 'Hasandağı')],
          23: [('SIKIŞMIŞ VOLKAN KÜLÜ', 'sıkıştı'), ('= TÜF', 'tüf')], 30: [('MALAKOPİA', 'Malakopia')],
          31: [('"YUMUŞAK"', 'yumuşak')], 32: [('KAYSERİ', 'Kayseri'), ('NEVŞEHİR', 'Nevşehir')],
          33: [('200+ YERALTI YERLEŞİMİ', 'iki yüzü')], 36: [('NASIL?', 'nasıl', 'check')], 37: [('NEDEN?', 'Neden', 'q')],
          42: [('İNŞA DEĞİL', 'inşa'), ('OYMA', 'Oyuldu')], 48: [('FRİGLER', 'Frigler')], 49: [('~2.700 YIL ÖNCE', 'iki bin yedi yüz')],
          50: [('KRAL MİDAS', 'Midas')], 52: [('HİTİTLER?', 'Hititlere')], 54: [('YAZ KIŞ SERİN', 'yaz')],
          61: [('NESİLDEN NESİLE', 'nesilden')], 63: [('~MÖ 400', 'iki bin dört yüz'), ('KSENOFON', 'Ksenofon')],
          70: [('KAPADOKYA', 'Kapadokya')], 71: [('ORDULARIN YOLU', 'yolların')], 76: [('~780–1180', 'yedi yüz seksen')],
          77: [('ARAP–BİZANS SAVAŞLARI', 'Bizans'), ('400 YIL', 'dört yüz')], 81: [('KAÇ', 'Kaçmak'), ('SAVAŞ', 'savaşmak')],
          85: [('KAÇ', None), ('SAVAŞ', None), ('KAYBOL', 'Kaybolmak')], 95: [('14. YÜZYIL', 'On dördüncü'), ('TİMUR', 'Timur')],
          101: [('AHIR', 'ahırlar')], 103: [('ŞARAP İŞLİĞİ', 'şarap')], 104: [('TANDIR', 'tandırların')], 108: [('OKUL?', 'okul')],
          109: [('KİLİSE', 'kilise')], 114: [('HAVALANDIRMA BACASI', 'bacalar')], 116: [('~55 M KUYU', 'elli beş')],
          117: [('DERİN', 'derin'), ('+ KUYU', 'kuyulardan'), ('= DERİNKUYU', 'Derinkuyu')],
          120: [('1 M+', 'bir metreyi'), ('YÜZLERCE KİLO', 'yüzlerce')], 121: [('SÜRGÜ TAŞI', 'sürgü')],
          123: [('SADECE İÇERİDEN', 'sadece')], 131: [('600+ GİRİŞ', 'altı yüzden')], 134: [('KAYMAKLI', 'Kaymaklı')],
          135: [('~8–9 KM TÜNEL', 'sekiz')], 141: [('2.700 YIL', 'iki bin yedi yüz'), ('= 1 GÜN', 'tek bir güne')],
          142: [('SON KULLANIM: 23.00', 'gece')], 145: [('1909', 'Bin')], 147: [('1923', 'bin')], 148: [('NÜFUS MÜBADELESİ', 'nüfus')],
          151: [('~40 YIL', 'kırk')], 152: [('KİM?', 'kim')], 154: [('NESİLLER BOYU', 'nesiller')], 156: [('NEDEN?', 'Neden')],
          160: [('8 KAT GEZİLEBİLİR', 'sekiz')], 162: [('2014', 'İki'), ('NEVŞEHİR', 'Nevşehir')]}
def anchor_time(i, phrase):
    ws = [w for w in words if w['scene'] == i]; ph = [norm(x) for x in phrase.split()]
    for k in range(len(ws) - len(ph) + 1):
        if all(norm(ws[k + j]['w']).startswith(ph[j]) for j in range(len(ph))): return ws[k]['s']
    raise SystemExit(f'label anchor not found: scene {i + 1} {phrase}')
labels = []
for i, d in enumerate(plan_sc):
    parts = LABELS.get(d['no'])
    if not parts: continue
    out = []
    for pt in parts:
        t = d['start'] + (0.0 if d['no'] == 1 else 0.2) if pt[1] is None else anchor_time(i, pt[1]) - 0.08
        out.append({'text': pt[0], 'icon': pt[2] if len(pt) > 2 else None, 't': round(max(t, d['start']), 3)})
    labels.append({'scene': d['no'], 'start': d['start'], 'end': d['end'], 'big': d['no'] == 1, 'parts': out})
missing = [s['no'] for s in scenes if s.get('label') and s['no'] not in LABELS]
print('labels', len(labels), 'unlabelled (by choice):', missing)

# split long static shots into wide + punch-in (same image, new framing) at a word boundary near the middle
split = []
for i, d in enumerate(plan_sc):
    split.append(d)
    if d['anim'] or i == len(plan_sc) - 1 or d['dur'] <= 4.8: continue
    ws = [w for w in words if w['scene'] == i]
    best = None
    for k in range(1, len(ws)):
        tcut = ws[k]['s'] - 0.04
        a, b = tcut - d['start'], d['end'] - tcut
        if a < 1.8 or b < 1.8: continue
        score = abs(a - b) - (1.2 if ws[k - 1]['w'][-1] in ',:;' else 0)
        if best is None or score < best[0]: best = (score, tcut)
    if best:
        tcut = best[1]
        e = dict(d); e['start'] = round(tcut, 3); e['end'] = d['end']; e['anim'] = 'punch'
        e['dx'], e['dy'] = d['dx'] * 4, d['dy'] * 3
        d['end'] = e['start']
        for x in (d, e): x['dur'] = round(x['end'] - x['start'], 3)
        split.append(e)
plan_sc = split
lastsc = plan_sc[-1]
lastsc['fade_start'] = round(last_word_end + 0.8 - lastsc['start'], 3); lastsc['fade_to'] = 0.6

# ---------- 4. chapters ----------
def tr_upper(x): return x.replace('i', 'İ').replace('ı', 'I').upper()
TITLES = {'b1': ('BÖLÜM 1', 'Gökten yağan taş'), 'b2': ('BÖLÜM 2', 'İlk kazma darbesi'), 'b3': ('BÖLÜM 3', 'Kaybolmanın sanatı'),
          'b4': ('BÖLÜM 4', 'Taşın içindeki şehir'), 'son': ('KAPANIŞ', 'Neden unutuldu?')}
TITLES = {k: (a, tr_upper(b)) for k, (a, b) in TITLES.items()}
chapters = []; seen = set()
for d in plan_sc:
    if d['sec'] in TITLES and d['sec'] not in seen:
        seen.add(d['sec']); chapters.append({'num': TITLES[d['sec']][0], 'title': TITLES[d['sec']][1], 'start': d['start']})

# ---------- 5. subtitles (script text, numbers as digits) ----------
NUMS = [("bin dokuz yüz altmış üçteki", "1963'teki"), ('bin dokuz yüz altmış üç', '1963'), ('bin dokuz yüz yirmi üç', '1923'),
        ('bin dokuz yüz dokuz', '1909'), ('iki bin on dört', '2014'), ('iki bin yedi yüz', '2.700'), ('iki bin dört yüz', '2.400'),
        ('yedi yüz seksen', '780'), ('bin yüz seksen', '1180'), ('seksen beş metrelik', '85 metrelik'), ('seksen beş', '85'),
        ('yirmi bin', '20.000'), ('yirmi katlı', '20 katlı'), ('iki yüzü', "200'ü"), ('dört yüz', '400'),
        ('on dördüncü', '14.'), ('elli beş', '55'), ('altı yüzden', "600'den"), ('sekiz dokuz', '8-9'), ('kırk yıl', '40 yıl'),
        ('sekiz katı', '8 katı'), ('yirminci', '20.'), ('yüz yıl', '100 yıl')]
toks = []  # (display, start, end)
i = 0
while i < len(words):
    hit = None
    for phrase, disp in NUMS:
        ph = phrase.split(); n = len(ph)
        cand = [norm(w['w']) for w in words[i:i + n]]
        if cand == [norm(p) for p in ph]:
            tail = re.sub(r"^[\wçğıöşüÇĞİÖŞÜ']+", '', words[i + n - 1]['w'])  # trailing punctuation
            lead = words[i]['w'][0].isupper()
            dd = disp
            hit = (dd + tail, words[i]['s'], words[i + n - 1]['e'], n); break
    if hit:
        toks.append(hit[:3]); i += hit[3]
    else:
        toks.append((words[i]['w'], words[i]['s'], words[i]['e'])); i += 1
# sentences -> balanced single-line chunks (<=46 chars, >=2 words, prefer commas)
def is_end(tok): return tok[-1] in '.?!' and not re.match(r'^\d+\.$', tok)
sents = []; cur = []
for k, t in enumerate(toks):
    cur.append(t)
    gap = toks[k + 1][1] - t[2] if k + 1 < len(toks) else 9
    if is_end(t[0]) or gap > 0.6: sents.append(cur); cur = []
if cur: sents.append(cur)
def chunk(sent, LIM=46):
    n = len(sent); txt = lambda i, j: ' '.join(x[0] for x in sent[i:j])
    if len(txt(0, n)) <= LIM + 4: return [(0, n)]
    INF = 1e18; best = [INF] * (n + 1); prv = [0] * (n + 1); best[0] = 0
    for j in range(1, n + 1):
        for i in range(0, j):
            L = len(txt(i, j)); w = j - i
            if L > LIM or (w < 2 and n > 1): continue
            pen = (L - 30) ** 2
            if j < n: pen += 0 if sent[j - 1][0][-1] in ',:;' else 220
            c = best[i] + pen
            if c < best[j]: best[j], prv[j] = c, i
    if best[n] >= INF: return [(0, n)]
    out = []; j = n
    while j > 0: out.append((prv[j], j)); j = prv[j]
    return out[::-1]
subs = []
for sent in sents:
    for i, j in chunk(sent):
        subs.append({'text': ' '.join(x[0] for x in sent[i:j]), 'start': sent[i][1], 'wend': sent[j - 1][2]})
for k, s in enumerate(subs):
    nxt = subs[k + 1]['start'] if k + 1 < len(subs) else s['wend'] + 1
    s['end'] = round(min(nxt, s['wend'] + 0.5) if nxt - s['wend'] > 0.6 else nxt, 3)
    s['start'] = round(s['start'] - 0.04, 3)
    del s['wend']

# ---------- 6. SFX + music mix ----------
def find(phrase, after=0.0, use_end=False):
    ph = [norm(p) for p in phrase.split()]
    for k in range(len(words)):
        if words[k]['s'] >= after and [norm(w['w']) for w in words[k:k + len(ph)]] == ph:
            return words[k + len(ph) - 1]['e'] if use_end else words[k]['s']
    raise SystemExit('phrase not found: ' + phrase)
SFX = [('alev', find('titreyen bir kandilin') - 0.3, 0.10),
       ('adimlar', find('yabancı askerler') - 0.2, 0.30),
       ('duvar', find('yıkıyor'), 0.30),
       ('volkan', find('Her şey milyonlarca') - 0.4, 0.38),
       ('kazma', find('demir bir kazmayla') + 0.1, 0.22),
       ('akinci', find('Ufukta bir toz') + 0.2, 0.32),
       ('adimlar_uzaklasan', find('Yukarıdan ayak sesleri') - 0.1, 0.40),
       ('ruzgar', find('dikey bacalar') - 0.3, 0.22),
       ('tas_kapi', find('içeriden yuvarlanıp') + 0.1, 0.30),
       ('boom', last_word_end + 0.25, 0.42)]
N = int(TOTAL * SR) + SR
mixL = np.zeros(N); mixR = np.zeros(N)
mixL[:len(narr2)] += narr2; mixR[:len(narr2)] += narr2
sfx_bus = np.zeros(N)
for name, t, g in SFX:
    x = load(f'{M}/audio/sfx_{name}.wav'); i0 = int(t * SR)
    sfx_bus[i0:i0 + len(x)] += x[:N - i0] * g
mixL += sfx_bus * 0.95; mixR += sfx_bus * 1.0
# music
subprocess.run(['python3', M + '/muzik.py', f'{TOTAL + 1:.2f}', M + '/audio/muzik.wav'], check=True, cwd=M)
with wave.open(M + '/audio/muzik.wav') as w:
    mus = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(np.float32) / 32767
mus = mus[:N]; mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
narr_db = rms_db(narr2)
mus_db = rms_db(mus.mean(1))
base = 10 ** ((narr_db - 19 - mus_db) / 20)
t = np.arange(N) / SR
env = np.full(N, base)
hook_end = chapters[0]['start']
close_start = [c['start'] for c in chapters if c['num'] == 'KAPANIŞ'][0]
def ramp(t0, t1, g):  # boost by g dB from t0 to t1 with 2 s ramps
    m = np.clip((t - t0) / 2.0, 0, 1) * np.clip((t1 - t) / 2.0, 0, 1)
    return 10 ** (g * m / 20)
env *= ramp(-2, hook_end, 4) * ramp(close_start, last_word_end + 1, 3) * ramp(last_word_end + 0.5, TOTAL + 5, 9)
mixL += mus[:, 0] * env; mixR += mus[:, 1] * env
fo = int(2.5 * SR); end_i = int(TOTAL * SR)
for ch in (mixL, mixR):
    ch[end_i - fo:end_i] *= np.linspace(1, 0, fo); ch[end_i:] = 0
st = np.stack([mixL[:end_i], mixR[:end_i]], 1)
save_wav(M + '/audio/mix_raw.wav', st.reshape(-1), ch=2)
# two-pass loudnorm to -14 LUFS
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', M + '/audio/mix_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
js = json.loads(r[r.rfind('{'):r.rfind('}') + 1])
af = ('loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}:measured_thresh={input_thresh}:offset={target_offset}:linear=true').format(**js)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', M + '/audio/mix_raw.wav', '-af', af, '-ar', '48000', M + '/audio/mix_final.wav'], check=True)
plan = {'total': round(TOTAL, 3), 'audio': M + '/audio/mix_final.wav', 'scenes': plan_sc, 'labels': labels, 'subs': subs, 'chapters': chapters, 'sfx': SFX}
json.dump(plan, open(M + '/plan.json', 'w'), ensure_ascii=False, indent=1)
durs = [d['dur'] for d in plan_sc[:-1]]
print('total %.2f s, scenes %d, avg %.2f s, min %.2f, max %.2f, subs %d' % (TOTAL, len(plan_sc), np.mean(durs), min(durs), max(durs), len(subs)))
print('chapters', [(c['num'], round(c['start'], 1)) for c in chapters])
print('sfx', [(n, round(t, 1)) for n, t, g in SFX])
