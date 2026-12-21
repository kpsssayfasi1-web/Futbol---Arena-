"""Üç demonun özgün ses tasarımı: her şey burada sentezlenir (telifsiz). python sound.py"""
import numpy as np, sys
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.io import wavfile
import timeline as T
SR=48000; N=int(T.DUR*SR); rg=np.random.default_rng(3)
tt=lambda d:np.arange(int(d*SR))/SR
def filt(x,f,k='low',o=2): return sosfilt(butter(o,np.array(f)/(SR/2),k,output='sos'),x)
def nz(d): return rg.standard_normal(int(d*SR))
def adsr(d,a,r): t=tt(d); return np.minimum(1,t/a)*np.minimum(1,(d-t)/r).clip(0)
class Bus:
    def __init__(s): s.b=np.zeros((N,2))
    def add(s,x,at,g=1,pan=0):
        i=int(at*SR); 
        if i<0: x=x[-i:]; i=0
        x=x[:max(0,N-i)]; th=(pan+1)*np.pi/4; s.b[i:i+len(x),0]+=x*g*np.cos(th)*1.2; s.b[i:i+len(x),1]+=x*g*np.sin(th)*1.2
def reverb(b,d,wet,lp=5000):
    t=tt(d); ir=np.stack([filt(nz(d),lp)*np.exp(-t*6.5/d) for _ in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); return b+wet*np.stack([fftconvolve(b[:,k],ir[:,k])[:N] for k in(0,1)],1)
def boom(f0=95,f1=32,d=2.2): t=tt(d); f=f1+(f0-f1)*np.exp(-t*9); return np.tanh(2.2*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*2.3))+.35*filt(nz(d),260)*np.exp(-t*9)
def riser(d,lo=200,hi=7000,p=2.2):
    x=nz(d); out=np.zeros(len(x)); n=24; L=len(x)//n+1; t=tt(d)
    for i in range(n):
        f=lo*(hi/lo)**(i/n); y=filt(x,[f*.7,min(f*1.4,SR*.45)],'band'); w=np.interp(np.arange(len(x)),[(i-1)*L,i*L,(i+1)*L],[0,1,0]); out+=y*w
    return out*(t/d)**p
def whoosh(d,c=900,p=.5): t=tt(d); e=np.sin(np.pi*(t/d)**p)**2; return filt(nz(d),[c*.4,c*2.4],'band')*e
def glass(d=2.4,n=70):
    out=np.zeros(int(d*SR)); out[:int(.09*SR)]+=filt(nz(.09),2500,'high')*np.exp(-tt(.09)*45)*2.2
    for i in range(n):
        a=rg.exponential(.28) if i>12 else rg.uniform(0,.02); f=rg.uniform(1900,8800); dd=rg.uniform(.05,.4); t=tt(dd); x=np.sin(2*np.pi*f*t+rg.uniform(0,6))*np.exp(-t*rg.uniform(12,40))*rg.uniform(.05,.3)
        j=int(a*SR)
        if j<len(out): x=x[:len(out)-j]; out[j:j+len(x)]+=x
    return out
def note(f,d,h=(1,.5,.25,.12),k=4,a=.004): t=tt(d); return sum(g*np.sin(2*np.pi*f*(i+1)*t) for i,g in enumerate(h))*np.exp(-t*k)*np.minimum(1,t/a)
def pad(fr,d,cut=900,det=.004):
    t=tt(d); x=sum(((f*(1+s*det)*t+rg.random())%1)*2-1 for f in fr for s in(-1,0,1)); return filt(x/len(fr)/3,cut,o=3)
def wood(p=1): t=tt(.16); return sum(a*np.sin(2*np.pi*f*p*t)*np.exp(-t*k) for f,a,k in((520,1,55),(1180,.5,80),(2100,.35,120),(160,.5,50)))+filt(nz(.16),3000)*np.exp(-t*400)
def stone(p=1): t=tt(.35); return sum(a*np.sin(2*np.pi*f*p*t)*np.exp(-t*k) for f,a,k in((210,1,28),(940,.5,45),(2730,.35,70),(4100,.2,90)))+filt(nz(.35),2200)*np.exp(-t*120)
def slide(d): t=tt(d); return filt(nz(d),[300,1800],'band')*np.sin(np.pi*t/d)*(.7+.3*np.sin(t*180))
def rustle(d=.22,b=3800): 
    t=tt(d); e=np.zeros(len(t)); 
    for _ in range(7): c=rg.uniform(0,d); e+=np.exp(-((t-c)/rg.uniform(.006,.03))**2)*rg.uniform(.3,1)
    return filt(nz(d),[b*.35,b*2],'band')*e*np.minimum(1,(d-t)/.02)
def final(b,name,vg=1.):
    v=T.voice(); env=filt(np.abs(v),6); env=np.clip(env/ .07,0,1); b=b*(1-.72*env)[:,None]
    m=b+np.stack([v,v],1)*vg; fd=np.minimum(1,(T.DUR-np.arange(N)/SR)/.7).clip(0); m=np.tanh(m*1.02)*.96*fd[:,None]
    wavfile.write(name,SR,(m*32767).astype(np.int16)); print(name,'tepe',round(float(np.abs(m).max()),2),'rms ses/fon',round(float(np.sqrt((v**2).mean())),3),round(float(np.sqrt((b**2).mean())),3))
D2=73.42
def A():
    s=Bus(); t=tt(T.DUR)
    dr=pad([D2/2,D2,D2*1.5],T.DUR,260)*(.55+.2*np.sin(t*.7)); s.add(dr,0,.50); s.add(pad([D2*4,D2*4.76],T.DUR,700)*np.interp(t,[0,4,12,15,17.6,20.6,23.6],[.2,.3,.25,.8,.35,1,.5]),0,.16)
    for k in np.arange(7.4,15.3,.92):                      # kalp atışı
        for o,g in((0,1),(.2,.65)): s.add(boom(70,42,.4),k+o,.34*g)
    s.add(boom(),0.0,.62); s.add(glass(),0.0,.34,-.2); s.add(whoosh(.9,500),1.45,.55); s.add(boom(80,34),1.95,.4)
    s.add(slide(.7),5.3,.30,-.3); s.add(stone(),5.98,.42,-.3)
    s.add(riser(.55,400,9000),5.72,.30); s.add(boom(150,38),6.42,.62); s.add(pad([D2,D2*1.06,D2*2],1.4,1500)*np.exp(-tt(1.4)*2.4),6.42,.8)
    hum=(filt(np.sign(np.sin(2*np.pi*98*t))+.5*np.sign(np.sin(2*np.pi*98.7*t)),1400)*(.7+.3*np.sin(t*39))); g=np.interp(t,[6.19,6.3,10.3,10.5,16.2,16.3,17.5,19.1,19.2,21,23.6],[0,.10,.09,.045,.045,.03,.05,.16,.12,.05,0]); s.add(hum*g,0)
    s.add(slide(.75),9.75,.34); s.add(stone(.8),10.36,.8); s.add(boom(120,36),10.38,.7); s.add(filt(nz(1.2),4000,'high')*np.exp(-tt(1.2)*4),10.38,.10)
    for i in range(60): a=10.4+rg.exponential(1.4); s.add(filt(nz(.012),5000,'high')*np.exp(-tt(.012)*300),min(a,16),.16*rg.random(),rg.uniform(-.8,.2))
    s.add(riser(1.3,150,6000),14.93,.34); s.add(slide(.4),15.8,.3); s.add(boom(170,30,3),16.23,.95); s.add(glass(3,110),16.23,.5,-.15); s.add(np.interp(np.arange(int(2.4*SR))*.42,np.arange(len(gl:=glass(2.4,90))),gl),16.3,.30,.3)
    s.add(riser(1.5,120,8000),17.62,.42); s.add(boom(150,33,2.6),19.12,.9); s.add(filt(glass(1.8,40),3000),19.2,.4)
    s.add(boom(95,27,3.2),20.65,1.0); s.add(pad([D2/2,D2,D2*1.5,D2*2,D2*2.378],2.9,1300)*np.exp(-tt(2.9)*.8)*np.minimum(1,tt(2.9)/.02),20.65,1.0)
    final(reverb(s.b*.62,2.6,.34),'A/ses.wav')
def B():
    s=Bus(); C=261.63; st=lambda n:C*2**(n/12); bt=60/112
    ch=[[0,4,7],[9-12,0,4],[5,9,12],[7,11,14]]; mel=[12,16,19,16,14,17,21,17,16,12,9,12,14,11,7,11]
    k=0; x=1.0
    while x<20.2:
        c=ch[(k//4)%4]; s.add(note(st(c[0]-12),.5,(1,.4,.2),7),x,.20,-.2)
        for j,n in enumerate(c[1:]): s.add(note(st(n),.35,(1,.35,.15),11),x+bt/2,.10,.25)
        if not 9.7<x<11.4 and not 15.6<x<17.6: s.add(note(st(mel[k%16]+12),.9,(1,0,.28,0,.1),5),x,.075,.35); s.add(note(st(mel[(k*3+1)%16]+12),.7,(1,0,.25),6),x+bt/2,.045,.45)
        s.add(filt(nz(.05),6000,'high')*np.exp(-tt(.05)*90),x+bt/2,.09,.4); k+=1; x+=bt
    s.add(slide(1.3)*.7,.05,.30); s.add(rustle(1.2,2600),.2,.5); s.add(wood(.45),1.5,.75); s.add(filt(nz(.3),500)*np.exp(-tt(.3)*16),1.52,1.2)
    for i in range(19): s.add(rustle(.16,3000+1500*rg.random()),1.35+i*.075,.30,rg.uniform(-.7,.7)); s.add(note(st(rg.choice([12,14,16,19,21,24])),.15,(1,.2),24),1.5+i*.075,.10,rg.uniform(-.6,.6))
    def tap(a,b,n): 
        for i in range(n): s.add(wood(1.25+.1*i),a+(b-a)*(i+1)/n,.30); s.add(rustle(.1),a+(b-a)*i/n,.25)
    tap(5.3,6.02,3); tap(9.75,10.55,3)
    def zipz(a,d,u=1):
        for i in range(16): y=i/16; s.add(rustle(.04,2500+3000*(y if u else 1-y)),a+d*y,.42,-.4+.8*y)
        tq=tt(d); s.add(np.sin(2*np.pi*np.cumsum(np.interp(tq,[0,d],[280,900] if u else [800,300]))/SR)*np.sin(np.pi*tq/d)**.5,a,.10)
    zipz(6.15,.42); s.add(note(st(19),.6,(1,.6,.4),7),6.6,.16); s.add(note(st(18),.6,(1,.6,.4),7),6.68,.14)
    zipz(10.2,.35,0); s.add(rustle(.4,2400),9.95,.6); 
    for a in(10.98,11.03): s.add(wood(.5),a,1.0); s.add(filt(nz(.25),420)*np.exp(-tt(.25)*18),a,1.3)
    sn=lambda d:filt(nz(d),[900,6000],'band')
    for i in range(26): s.add(sn(.04)*np.exp(-tt(.04)*70),14.95+i*.05,.05+.007*i)
    s.add(whoosh(.5,1400),15.75,.35); s.add(rustle(.5,3600),16.2,.95); s.add(wood(1.),16.5,.6); s.add(whoosh(1.2,1900),16.35,.30,.2)
    tq=tt(.55); s.add(filt(np.sign(np.sin(2*np.pi*np.cumsum(np.interp(tq,[0,.3,.55],[190,330,240])+18*np.sin(tq*90))/SR)),[500,2600],'band')*np.sin(np.pi*tq/.55),17.55,.16)
    zipz(18.7,.45); s.add(note(st(24),.5,(1,.7,.5),8),19.12,.25); s.add(boom(180,60,.7),19.15,.55); s.add(rustle(.3,3500),19.12,.8)
    for i in range(14): s.add(rustle(.07,2600+200*i),20.4+i*.035,.5)
    for i,n in enumerate((0,4,7,12,16,19,24)): s.add(note(st(n),2.4,(1,.5,.3,.15),1.7),20.68+i*.022,.17,-.5+i*.16)
    s.add(filt(nz(1.8),5000,'high')*np.exp(-tt(1.8)*2.6),20.68,.16); s.add(boom(120,55,.9),20.68,.5)
    for i in range(12): s.add(note(st(24+rg.choice([0,2,4,7,9,12])),.6,(1,0,.3),7),21.1+i*.13,.05,rg.uniform(-.8,.8))
    final(reverb(s.b*.80,1.1,.20,7000),'B/ses.wav')
def C():
    s=Bus(); t=tt(T.DUR); F=87.31; st=lambda n:F*2**(n/12)
    prog=[[0,7,15],[-4,8,15],[3,10,19],[-2,5,14]]; side=np.ones(N); bt=60/124
    for i in range(int(T.DUR/bt)):
        x=i*bt; 
        if 2.9<x<15.4 or x>19.1:
            j=int(x*SR); e=1-.55*np.exp(-tt(.4)*9); side[j:j+len(e)]*=e[:max(0,N-j)]; s.add(boom(130,44,.35),x,.30)
            s.add(filt(nz(.05),8000,'high')*np.exp(-tt(.05)*80),x+bt/2,.10,.3)
    pd=np.zeros(N)
    for i in range(6): c=prog[i%4]; d=min(4*bt*2+.3,T.DUR-i*8*bt); 
    for i in range(int(T.DUR/(8*bt))+1):
        x=i*8*bt; d=min(8*bt+.25,T.DUR-x)
        if d<.6: break
        y=pad([st(n) for n in prog[i%4]]+[st(prog[i%4][0]-12)],d,1100)*adsr(d,.25,.25); j=int(x*SR); pd[j:j+len(y)]+=y[:N-j]
    s.add(pd*side,0,.55)
    for i in range(int(T.DUR/(bt/4))):
        x=i*bt/4
        if x<2.6 or 15.6<x<19.1: continue
        n=prog[int(x/(8*bt))%4][i%3]+24+(12 if i%8>4 else 0); s.add(filt(note(st(n),.22,(1,.6,.4,.3,.2),16),3400),x,.085,np.sin(i*.9)*.7)
    sh=filt(nz(3.2),[3000,9000],'band')*np.interp(tt(3.2),[0,2.2,2.9,3.2],[.15,1,.6,0])*(.6+.4*np.sin(tt(3.2)*50)); s.add(sh,0,.13); s.add(riser(2.7,120,6000),.15,.32); s.add(boom(110,36),2.9,.75)
    for i in range(19): s.add(note(st(24+[0,3,7,10,12][i%5]),.25,(1,.3),14),2.0+i*.055,.07,rg.uniform(-.8,.8))
    s.add(whoosh(1.0,700),4.7,.40); tq=tt(.7); s.add(np.sin(2*np.pi*np.cumsum(np.interp(tq,[0,.7],[180,420]))/SR)*np.sin(np.pi*tq/.7),5.25,.14); s.add(stone(1.6),5.98,.25)
    def zap(d=.5): q=tt(d); return np.tanh(3*np.sin(2*np.pi*np.cumsum(90+2400*np.exp(-q*16))/SR))*np.exp(-q*5)
    s.add(zap(),6.25,.42); s.add(boom(170,36),6.42,.75); s.add(whoosh(.9,1300),6.45,.55)
    hum=filt(((t*110)%1*2-1)*(1+.5*np.sign(np.sin(t*2*np.pi*31))),1900); s.add(hum*np.interp(t,[6.24,6.3,10.35,10.5,16.2,16.3,17.6,19.1,19.2,21,23.4],[0,.09,.08,.04,.04,.02,.05,.13,.10,.04,0]),0)
    for i in range(8): s.add(note(st(31+i),.18,(1,.5,.3),20),7.45+i*.13,.13,(-1)**i*.5); s.add(note(st(24+i),.2,(1,.7,.5),14),19.3+i*.06,.12,(-1)**i*.5)
    s.add(whoosh(.7,500),9.7,.4); s.add(zap(.8),10.4,.4); s.add(boom(130,38),10.42,.85); q=tt(1.6); s.add((np.sin(2*np.pi*620*q)+np.sin(2*np.pi*933*q)+.6*np.sin(2*np.pi*1407*q))*np.exp(-q*3.2)*(.6+.4*np.sin(q*70)),10.42,.14)
    s.add(riser(1.2,200,9000),15.05,.36); s.add(boom(180,28,3),16.25,1.0)
    g=np.zeros(int(3.6*SR))
    for i in range(420):
        a=min(3.4,rg.exponential(1.0)); d=rg.uniform(.02,.09); y=np.sin(2*np.pi*rg.uniform(1500,7500)*tt(d))*np.hanning(len(tt(d))); j=int(a*SR); y=y[:len(g)-j]; g[j:j+len(y)]+=y*rg.uniform(.1,.5)
    s.add(g,16.25,.20,-.2); s.add(g[::-1],16.0,.16,.3)
    s.add(riser(1.5,150,9000),17.62,.45); s.add(zap(.9),19.1,.45); s.add(boom(170,30,3),19.12,1.0)
    s.add(riser(.95,500,5000),19.7,.18); s.add(boom(100,29,3),20.65,.95); s.add(pad([st(0),st(7),st(12),st(15),st(22)],2.9,2400)*np.exp(-tt(2.9)*.8),20.65,.95)
    final(reverb(s.b*.60,1.9,.26,7000),'C/ses.wav')
for k in (sys.argv[1:] or 'ABC'): globals()[k]()
