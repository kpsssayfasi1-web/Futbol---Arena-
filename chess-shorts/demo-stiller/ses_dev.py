# Dev heykeller: rüzgâr, koro, davul ve taş gümbürtüsü. Işın yandığı sürece havada bir uğultu var; kapı kapanınca susar.
import sys; from ses_ortak import *
fx=bus(); mus=bus()
def koro(ms,d,a=.8,z=1.2,oo=0.):  # hafif akortsuz sesler + ünlü süzgeçleri
    x=tt(d); L=np.zeros(len(x)); Rr=np.zeros(len(x))
    for m in ms:
        for k in range(5):
            f=hz(m)*(1+rs.uniform(-.005,.005)); v=1+.004*np.sin(2*np.pi*rs.uniform(4.2,5.6)*x+rs.uniform(0,6)); ph=2*np.pi*np.cumsum(f*v)/SR+rs.uniform(0,6)
            s=sum(np.sin(h*ph)/h**1.15 for h in range(1,13) if f*h<7000); p=rs.uniform(.15,.85); L+=s*p; Rr+=s*(1-p)
    e=np.clip(x/a,0,1)**1.4*np.clip((d-x)/z,0,1)**1.2
    def v(s): return bp(s,300 if oo else 520,560 if oo else 980)*1.0+bp(s,760 if oo else 1050,1000 if oo else 1450)*.6+bp(s,2500,3300)*.12+lp(s,260)*.35
    return np.stack([v(L)*e,v(Rr)*e],1)/np.sqrt(len(ms))*.22
def koy(b,s,t,g): i=int(t*SR); n=min(len(s),N-i); b[i:i+n]+=s[:n]*g
def tel(m,d,a=.5,z=.8):  # derin yaylı
    x=tt(d); f=hz(m); s=sum(np.sign(np.sin(2*np.pi*f*q*x+q*9))*.0+((f*q*x+q)%1-.5) for q in (.996,1.,1.004)); return lp(s,420)*np.clip(x/a,0,1)*np.clip((d-x)/z,0,1)*.6
def davul(g=1.): x=tt(1.6); return (np.sin(2*np.pi*(48*x+80*(1-np.exp(-x*22))/22))*np.exp(-x*3.6)+.35*lp(noise(1.6),420)*np.exp(-x*9))*g
def tas(d,g=1.,seed=3): x=tt(d); return (lp(noise(d),130)*2.6*(.5+.5*np.abs(lp(noise(d),9)*30).clip(0,1.5))+bp(noise(d),200,900)*.35+crackle(d,int(26*d),seed,500)*.5)*np.sin(np.pi*x/d)**.6*g
def carpma(t,g=1.,s=1): put(fx,davul(),t-.02,1.2*g); put(fx,lp(noise(1.2),700)*np.exp(-tt(1.2)*6),t-.02,.8*g); put(fx,debris(26,.9,s,500,3800),t+.03,.35*g); put(fx,wood(.35),t-.01,.6*g)
# zemin: rüzgâr + pedal
w=np.stack([bp(noise(DUR),180,900),bp(noise(DUR),180,900)],1); fx+=w*((.055+.03*np.sin(2*np.pi*.13*np.arange(N)/SR))*ramp([(0,1),(T['d1'],1),(T['d1']+.6,1.9),(T['ac'],1.9),(T['ac']+.6,1),(DUR,1)]))[:,None]
for t0,d,ms in ((0,3.55,(26,38,45)),(5.2,5.4,(26,38,45)),(10.55,6.6,(25,37,44)),(17.0,3.0,(31,43,50))): [put(mus,tel(m,d,.35,.5),t0,.5) for m in ms]
koy(mus,koro([50,57,62],3.4,.25,.5),0,.8); koy(mus,koro([50,57,62,65],5.2,.9,.9),5.3,.75); koy(mus,koro([49,56,61,64],6.4,1.3,1.,1),10.6,.62); koy(mus,koro([55,62,67,71],2.7,.5,.5),17.1,.95)
B=T['mat']/24
for t0,t1 in ((0,3.3),(5.5,10.1),(17.1,19.6)):
    for k in range(48):
        t=k*B/1; 
        if t0<=t<t1: put(mus,davul(),t,.55 if k%2==0 else .32,-.2+.4*(k%2))
for k in range(5): put(mus,davul(),11.6+k*1.2,.22)     # gecede kalp atışı
# ışın uğultusu
x=np.arange(N)/SR; isin=(np.sin(2*np.pi*587.3*x)+.6*np.sin(2*np.pi*881*x+np.sin(x*3))+.4*np.sin(2*np.pi*1174.7*x))*(.75+.25*np.sin(2*np.pi*6*x))*.06+bp(noise(DUR),2200,5200)[:N]*.05
env=ramp([(0,.8),(1.5,.8),(1.7,.05),(2.6,.05),(2.95,.8),(4.4,.6),(5.2,0),(6.2,0),(6.6,1),(7.6,.55),(10.4,.55),(10.55,0),(17.06,0),(18.4,1),(19.9,.7),(20.4,.8),(22.6,0),(DUR,0)]); fx+=(isin*env)[:,None]*np.array([1.,.92])
def yan(t,g=1.): put(fx,rev_(whoosh(.7,300,5200,.8)),t-.55,.5*g); [put(fx,np.sin(2*np.pi*hz(m)*tt(2.2))*np.exp(-tt(2.2)*2.1),t+i*.03,.08*g,-.4+.27*i) for i,m in enumerate((74,81,86,93))]
def rev_(a): return a
def pata(t,g=1.,s=9): put(fx,debris(70,1.6,s,300,5200),t,.75*g); put(fx,lp(noise(1.),2400)*np.exp(-tt(1.)*8),t,.7*g); carpma(t,.8*g,s+1)
def kus(t,g=1.):  # havalanan kuşlar
    r=np.random.default_rng(int(t*10))
    for i in range(34): u=r.uniform(0,1.3); put(fx,bp(noise(.05),700,3200)*np.hanning(int(.05*SR)),t+.08+u,.22*g*(1-u/1.6),r.uniform(-.8,.8))
put(fx,tas(.8,.8,2),T['hd0'],.55); carpma(T['hd1'],.9,2); put(fx,whoosh(.65,200,2400,.8),T['hx0'],.4); pata(T['hx1'],.9,4)
def mat(t,g=1.): carpma(t,1.35*g,6); put(fx,davul(),t+.02,1.*g); put(fx,lp(noise(2.4),220)*np.exp(-tt(2.4)*1.9),t,1.7*g); kus(t,1.2*g)
mat(T['hmat'],.5); koy(mus,koro([50,57,62,66,69],1.4,.04,.7),T['hmat'],.8)
fx=rev(fx,2.4,.26,5200,90); geri(fx,g=.7); mus*=ramp([(0,1),(4.36,1),(4.42,0),(5.15,0),(5.3,1)])[:,None]
put(fx,tas(.85,.9,7),T['b0'],.6,-.2); carpma(T['b1'],.8,8); yan(T['sah'],1.)
put(fx,tas(.75,1.,9),T['d0'],.7); carpma(T['d1'],1.6,10); put(fx,lp(noise(2.),180)*np.exp(-tt(2.)*2.4),T['d1'],1.6); kus(T['d1'],.8)
[put(mus,np.sin(2*np.pi*hz(m)*tt(3))*np.exp(-tt(3)*1.5),T['yan']+.35+i*.12,.09) for i,m in enumerate((68,73,76))]
put(fx,tas(.8,.8,12),T['e0'],.6); put(fx,whoosh(.7,200,2600,.85),T['e0'],.4); pata(T['e1'],1.05,13); yan(T['ac']+.1,1.1); yan(T['sah2'],.9); carpma(T['sah2'],.6,14)
for i in range(3): carpma(T['kac']+i*.25,.42+.1*i,20+i)
mat(T['mat'],1.25); koy(mus,koro([38,50,57,62,66,69,74],3.2,.05,1.9),T['mat'],1.7); [put(mus,tel(m,3.1,.05,1.8),T['mat'],.75) for m in (26,38,45)]
put(fx,davul(),T['logo'],.6); yan(T['logo']+.1,.6)
mus=rev(mus,2.6,.34,5600,70); bitir(sys.argv[1],sys.argv[2],fx,mus,.34,.42,float(sys.argv[3]) if len(sys.argv)>3 else 3.4,2.2)
