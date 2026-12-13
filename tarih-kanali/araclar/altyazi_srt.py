import json, textwrap
p = json.load(open('montaj/plan.json')); S = json.load(open('kit_sentences.json'))
EN = open('kit/en.txt').read().strip().split('\n'); assert len(EN) == len(S), (len(EN), len(S))
def ts(t):
    t = max(0.0, t); ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02}:{m:02}:{s:02},{ms:03}'
def write(path, cues):
    cues = sorted(cues)
    for i in range(len(cues) - 1):
        if cues[i][1] > cues[i + 1][0] - 0.02: cues[i] = (cues[i][0], cues[i + 1][0] - 0.02, cues[i][2])
    open(path, 'w').write(''.join(f'{i + 1}\n{ts(a)} --> {ts(b)}\n{t}\n\n' for i, (a, b, t) in enumerate(cues)))
# Turkish: the same lines as the burned-in subtitles
write('kit/derinkuyu_tr.srt', [(max(0, s['start']), s['end'], s['text']) for s in p['subs']])
# English: each sentence split into <= 2-line chunks, time shared by length
cues = []
for s, en in zip(S, EN):
    words = en.split(); chunks = []; cur = ''
    for w in words:
        if len(cur) + len(w) + 1 > 84 and cur: chunks.append(cur); cur = w
        else: cur = (cur + ' ' + w).strip()
    chunks.append(cur)
    a, b = max(0, s['start']), s['end']; tot = sum(len(c) for c in chunks); t = a
    for c in chunks:
        d = (b - a) * len(c) / tot
        cues.append((t, t + d, '\n'.join(textwrap.wrap(c, 44)))); t += d
write('kit/derinkuyu_en.srt', cues)
# chapter helpers: start times of a few key sentences
for i in (11, 22, 43, 69, 103, 123, 137, 141, 147, 152):
    t = S[i]['start']; print(i, f'{int(t // 60)}:{int(t % 60):02}', S[i]['text'][:50])
print([ (c['title'], f"{int(c['start']//60)}:{int(c['start']%60):02}") for c in p['chapters']])
