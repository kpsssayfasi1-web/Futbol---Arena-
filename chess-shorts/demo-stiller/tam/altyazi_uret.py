# Senaryo metni + Whisper zamanları -> tek satırlık altyazı parçaları (altyazi.mjs)
import json,re,os
K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); ID='gecerken-mat'
S=[.2,6.5,11.55,16.75,21.35,25.0,27.6,32.2,37.65,41.1]  # sahne sesinin başladığı an
sc=json.load(open(f'{K}/scripts/{ID}.json'))['scenes']; out=[]
RED={'mat','şah','geçerken','şahına','mat.','kapı','kapıyı'}
for i,s in enumerate(sc):
    d=json.load(open(f'{K}/vo/{ID}/{i+1:02d}.words.json')); w=d if isinstance(d,list) else d['words']; m=[]
    for x in w:
        a,b,c=x.get('w',x.get('word')).strip(),x.get('s',x.get('start')),x.get('e',x.get('end'))
        if m and a[0] in "'’": m[-1][2]=c
        else: m.append([a,b,c])
    tk=s['say'].split(); assert len(tk)==len(m),(i,len(tk),len(m),tk,m)
    cur=[]
    for t,(a,b,c) in zip(tk,m):
        cur.append([t.replace("'",'’'),round(b+S[i],2),round(c+S[i],2)]+([1] if re.sub(r'[.,?:]','',t.lower()) in RED else []))
        n=sum(len(q[0])+1 for q in cur); nx=len(cur)
        if t[-1] in '.,?:' or n>=15 or nx==3: out.append(cur); cur=[]
    if cur: out.append(cur)
# tek kelimelik artık parçaları öncekiyle birleştir
r=[]
for c in out:
    if r and len(c)==1 and r[-1][-1][0][-1] not in '.,?:' and sum(len(q[0])+1 for q in r[-1]+c)<=24: r[-1]+=c
    else: r.append(c)
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'altyazi.mjs'),'w').write('// altyazi_uret.py üretir: [kelime, başlangıç, bitiş, vurgu]\nexport const S = '+json.dumps(S)+';\nexport const CH = '+json.dumps(r,ensure_ascii=False)+'.map((c) => c.map(([w, s, e, k]) => ({ w, s, e, c: k })));\n')
for c in r: print(c[0][1],' '.join(q[0] for q in c))
