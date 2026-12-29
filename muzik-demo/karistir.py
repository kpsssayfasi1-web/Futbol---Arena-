import json,subprocess,sys,numpy as np,soundfile as sf
SR=48000
def dec(f): 
    r=subprocess.check_output(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-']); return np.frombuffer(r,np.float32).reshape(-1,2).copy()
rms=lambda x:10*np.log10((x**2).mean()+1e-12)
def smooth(e,up,dn):
    o=np.empty_like(e);y=0
    for i,v in enumerate(e): y+=(v-y)*(up if v>y else dn); o[i]=y
    return o
def mix(v,mus,out,sus,under=-13.5,duck=.55,tail=2.0,start=0,end=None):
    J=json.load(open(v+'.json')); n=int((J['total']+tail)*SR); V=np.zeros((n,2),np.float32)
    for f,t in J['parts']:
        a=dec(f); i=int(t*SR); V[i:i+len(a)]+=a[:n-i]
    V*=.8/np.abs(V).max(); M=dec(mus)[:n]; M=np.pad(M,((0,n-len(M)),(0,0)))
    act=np.abs(V).max(1)>.02; M*=10**((rms(V[act])+under-rms(M))/20)
    H=480; e=np.abs(V[:n//H*H]).reshape(-1,H,2).max((1,2))>.02
    g=1-(1-duck)*smooth(e.astype(float),.12,.02)
    G=np.interp(np.arange(n),np.arange(len(g))*H,g)
    t=np.arange(n)/SR
    for a,b in sus: # sessizlik: a'da 0,15 sn'de iner, b'de geri gelir
        G*=np.interp(t,[a-.15,a,b,b+.08],[1,0,0,1])
    G*=np.interp(t,[0,.05,n/SR-1.5,n/SR],[0,1,1,0])
    X=V+M*G[:,None]; X=X/max(1,np.abs(X).max())*.97
    a=int(start*SR); b=int(end*SR) if end else n
    sf.write('t.wav',X[a:b],SR); subprocess.run(['ffmpeg','-y','-v','error','-i','t.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000','-b:a','192k',out],check=True)
    print(out,round(rms((M*G[:,None])[act])-rms(V[act]),1),'dB (konusurken muzik-ses farki)')
if __name__=='__main__':
    s=sys.argv[1] if len(sys.argv)>1 else '1'; s2=sys.argv[2] if len(sys.argv)>2 else s
    mix('olta-tuzagi',f'ham/tuzak-{s}.wav','1-tuzak-gerilim.mp3',[(41.6,42.1),(55.2,55.7)])
    mix('altin-yagmuru',f'ham/hikaye-{s2}.wav','2-hikaye-duygusal.mp3',[(37.8,38.3),(47.6,48.2)])
