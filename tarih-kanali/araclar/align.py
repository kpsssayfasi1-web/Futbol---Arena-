# Align script words (from sahneler.json frags) to whisper word timestamps.
import json, re, difflib, sys
def norm(w):
    w = w.replace('İ','i').replace('I','ı').lower()
    w = re.sub(r"[^\wçğıöşüâîû]", "", w)
    return w
def script_words(scenes):
    out = []
    for si, sc in enumerate(scenes):
        for w in sc['frag'].split():
            out.append({'w': w, 'n': norm(w), 'scene': si})
    return out
def align(sw, ww):
    # split whisper tokens that merge, and join pieces: compare on character streams per word
    a = [x['n'] for x in sw]; b = [norm(x['w']) for x in ww]
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    times = [None]*len(sw)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == 'equal':
            for k in range(i2-i1): times[i1+k] = (ww[j1+k]['s'], ww[j1+k]['e'])
        elif op == 'replace' and j2 > j1:
            # spread script words i1..i2 over whisper span j1..j2 by character length
            s0, e0 = ww[j1]['s'], ww[j2-1]['e']
            L = [max(1, len(x['n'])) for x in sw[i1:i2]]; tot = sum(L); acc = 0
            for k, l in enumerate(L):
                times[i1+k] = (s0 + (e0-s0)*acc/tot, s0 + (e0-s0)*(acc+l)/tot); acc += l
    # interpolate remaining gaps
    n = len(times); i = 0
    while i < n:
        if times[i] is None:
            j = i
            while j < n and times[j] is None: j += 1
            s0 = times[i-1][1] if i > 0 else 0.0
            e0 = times[j][0] if j < n else s0 + 0.4*(j-i)
            L = [max(1, len(x['n'])) for x in sw[i:j]]; tot = sum(L); acc = 0
            for k, l in enumerate(L):
                times[i+k] = (s0 + (e0-s0)*acc/tot, s0 + (e0-s0)*(acc+l)/tot); acc += l
            i = j
        else: i += 1
    for x, t in zip(sw, times): x['s'], x['e'] = round(t[0],3), round(t[1],3)
    eq = sum(b.size for b in sm.get_matching_blocks())
    return sw, eq
if __name__ == '__main__':
    scenes = json.load(open(sys.argv[1])); ww = json.load(open(sys.argv[2]))
    sw, eq = align(script_words(scenes), ww)
    print('script words', len(sw), 'whisper words', len(ww), 'matched', eq)
    json.dump(sw, open(sys.argv[3],'w'), ensure_ascii=False)
