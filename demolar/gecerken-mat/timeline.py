"""Ortak zaman çizelgesi: mevcut seslendirmeden kesilen cümleler ve kelime zamanları."""
import json, subprocess, os
import numpy as np
SR=48000
VO=os.environ['CHESSLAB'].rstrip('/')+'/chess-shorts/vo/gecerken-mat/'
# (dosya, kesit başı, kesit sonu, videodaki yeri, kelime aralığı)
CUTS=[('01',0.0,4.42,0.25,(0,11)),('06',0.0,None,4.95,None),('07',0.0,None,7.35,None),
      ('09',0.0,None,12.0,None),('10',0.0,1.84,15.2,(0,4)),('10',1.86,4.52,17.35,(4,10)),('10',7.02,None,20.55,(17,19))]
FIX={'B3':None,"'e":"b3'e",'var.':'var:','alıyor,':'alıyor.','açılıyor,':'açılıyor,'}
DUR=23.6
def words():
    out=[]
    for f,a,b,at,rng in CUTS:
        w=json.load(open(f'{VO}{f}.words.json'))
        if rng: w=w[rng[0]:rng[1]]
        line=[]
        for i,x in enumerate(w):
            t=x['w']
            if t=='B3': continue
            s=x['s']
            if t=="'e": t="b3'e"; s=w[i-1]['s']
            t={'var.':'var:','Piyonunu':'piyonunu' if f=='07' else 'Piyonunu','alıyor,':'alıyor.'}.get(t,t)
            if f=='10' and t=='kapı': t='Kapı'
            line.append((t,round(s-a+at,3),round(x['e']-a+at,3)))
        out.append(line)
    return out
def dec(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-af','loudnorm=I=-15:TP=-1.5:LRA=11','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32)
def voice():
    v=np.zeros(int(DUR*SR),np.float32)
    for f,a,b,at,_ in CUTS:
        x=dec(f'{VO}{f}.mp3'); x=x[int(a*SR):int(b*SR) if b else None].copy()
        n=int(.02*SR); x[:n]*=np.linspace(0,1,n); x[-n*2:]*=np.linspace(1,0,n*2)
        i=int(at*SR); x=x[:len(v)-i]; v[i:i+len(x)]+=x
    return v
if __name__=='__main__':
    for l in words(): print(l)
    v=voice(); e=[float(np.sqrt((v[i:i+4800]**2).mean())) for i in range(0,len(v)-4800,4800)]
    print(' '.join(f'{x*99:.0f}' for x in e))
    np.save('voice.npy',v)
