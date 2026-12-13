# Speech-onset refinement: snap the start of words that follow a pause to the real energy onset.
import json, subprocess, numpy as np
WAV = '/home/user/Futbol---Arena-/tarih-kanali/videolar/01-derinkuyu/ses/derinkuyu_seslendirme_duzeltilmis.wav'
SR = 16000; HOP = 160  # 10 ms
def envelope():
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', WAV, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32)
    n = len(x) // HOP; fr = x[:n * HOP].reshape(n, HOP)
    db = 10 * np.log10((fr ** 2).mean(1) + 1e-10)
    return db
def silent_runs(db, thr, min_len=12):
    s = db < thr; runs = []; i = 0
    while i < len(s):
        if s[i]:
            j = i
            while j < len(s) and s[j]: j += 1
            if j - i >= min_len: runs.append((i, j))
            i = j
        else: i += 1
    return runs
def refine(words, db, thr):
    runs = silent_runs(db, thr)
    ends = np.array([r[1] for r in runs]) * HOP / SR   # silence end = speech onset
    starts = np.array([r[0] for r in runs]) * HOP / SR
    out = [dict(w) for w in words]; moved = []
    for i, w in enumerate(out):
        # a pause precedes this word if a silent run ends within +-0.6 s of its start
        if i > 0 and not (words[i - 1]['w'][-1] in '.,:;?!' or w['s'] - words[i - 1]['e'] > 0.15): continue
        cand = [k for k in range(len(ends)) if abs(ends[k] - w['s']) < 0.55 and starts[k] <= w['s'] + 0.2
                and (i == 0 or starts[k] >= out[i - 1]['s'] + 0.08)]
        if not cand: continue
        k = min(cand, key=lambda k: abs(ends[k] - w['s']))
        if True:
            new = ends[k]
            moved.append((i, w['w'], w['s'], round(new, 3)))
            w['s'] = round(new, 3)
            if w['e'] <= w['s']: w['e'] = round(w['s'] + 0.15, 3)
            if i > 0 and out[i - 1]['e'] > starts[k]: out[i - 1]['e'] = round(max(out[i - 1]['s'] + 0.1, starts[k]), 3)
    return out, moved
if __name__ == '__main__':
    import sys
    db = envelope()
    floor = np.percentile(db, 8); speech = np.percentile(db, 70)
    thr = floor + 0.35 * (speech - floor)
    print('floor %.1f speech %.1f thr %.1f' % (floor, speech, thr))
    words = json.load(open(sys.argv[1]))
    out, moved = refine(words, db, thr)
    print('moved', len(moved))
    for m in moved[:400]:
        if abs(m[3] - m[2]) > 0.12: print(m)
    json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False)
