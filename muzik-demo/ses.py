import json,subprocess,os
R='/home/user/Futbol---Arena-'
g=lambda p:subprocess.check_output(['git','-C',R,'show','origin/main:'+p])
for v in ['olta-tuzagi','altin-yagmuru']:
    s=json.loads(g(f'chess-shorts/scripts/{v}.json')); os.makedirs('vo/'+v,exist_ok=True); t=0
    parts=[]
    for i,sc in enumerate(s['scenes'],1):
        f=f'vo/{v}/{i:02d}.mp3'
        try: open(f,'wb').write(g(f'chess-shorts/{f}'))
        except Exception: continue
        d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
        p=float(sc.get('pause',0) or 0); print(v,i,round(t,1),'p',p,sc.get('say','')[:90]); parts.append((f,t)); t+=d+0.12+p
    print(v,'toplam',round(t,1)); json.dump(dict(parts=parts,total=t),open(v+'.json','w'))
