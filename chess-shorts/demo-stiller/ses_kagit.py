# Kâğıt dünya: kalimba + pizzicato + kâğıt hışırtıları. Gece bölümünde tek nota ninni, kapı açılınca neşeli tema geri gelir.
import sys; from ses_ortak import *
B=T['mat']/36; fx=bus(); mus=bus()
def kal(m,d=1.1): x=tt(d); f=hz(m); return (np.sin(2*np.pi*f*x)*np.exp(-x*4.2)+.32*np.sin(2*np.pi*f*2.01*x)*np.exp(-x*9)+.16*np.sin(2*np.pi*f*5.4*x)*np.exp(-x*34))*np.minimum(1,x*700)+.10*bp(noise(d),1500,5000)*np.exp(-x*160)
def piz(m,d=.5): return lp(pluck(hz(m),d,.45,.985,int(m)),2600)
def cel(m,d=2.2): x=tt(d); f=hz(m); return sum(np.sin(2*np.pi*f*h*x)*np.exp(-x*(1.6+h*1.3))*a for h,a in ((1,1),(3,.25),(4,.12)))
def kagit(d,lo=1500,hi=8000,seed=1,n=60):  # hışırtı
    x=tt(d); return (bp(noise(d),lo,hi)*(.35+.65*np.abs(lp(noise(d),30)*18).clip(0,1.4))*.5+crackle(d,n,seed,lo)*.9)*np.sin(np.pi*x/d)**.7
def pat(p=1.): x=tt(.16); return bp(noise(.16),350*p,2600*p)*np.exp(-x*42)*1.2+np.sin(2*np.pi*150*p*x)*np.exp(-x*36)*.8   # karton değmesi
C=[(50,[66,69,74,78]),(47,[66,71,74,78]),(43,[67,71,74,79]),(45,[64,69,73,76])]; PT=[0,2,1,3,2,1,3,2]
def tema(b0,b1,g=1.,ritim=True):
    for k in range(b0,b1):
        t=k*B; r,ch=C[(k//4)%4]; put(mus,piz(r if k%2==0 else r+7),t,.62*g,-.15)
        for h in (0,1): put(mus,kal(ch[PT[(k*2+h)%8]]+(12 if (k*2+h)%8==3 else 0)),t+h*B/2,.24*g,.25-.5*(h))
        if ritim: put(mus,hp(noise(.05),5000)*np.exp(-tt(.05)*70),t+B/2,.10*g,.3); (k%2) and put(mus,wood(1.9),t,.18*g,.2)
tema(0,6); tema(10,18)
for k in range(19,30): put(mus,cel([62,69,65,74,62,69,67,72,62,69,65][k-19]),k*B,.17,.2*(-1)**k); (k%2) and put(mus,piz([38,38,41,36,38,38][(k-19)//2],.9),k*B,.55)  # gece
tema(31,34,1.); 
for i in range(8): put(mus,kal([62,66,69,74,78,81,86,90][i]),(34+i/4)*B,.16+.02*i,-.4+.1*i)
# hareketler
def kurdele(t,d,g=.35): x=tt(d); put(fx,bp(noise(d),900,5200)*(.55+.45*np.sin(2*np.pi*np.cumsum(20+26*x/d)/SR))*np.sin(np.pi*x/d)**.5,t,g,.1)
put(mus,kal(74),.02,.3); put(mus,kal(78),.02,.24)
put(fx,kagit(.6,1200,6000,1),T['hd0'],.22); put(fx,pat(.9),T['hd1']-.03,.9); put(fx,thump(70,.35,12),T['hd1']-.03,.6)
put(fx,whoosh(.6,500,3800,.8),T['hx0'],.28); put(fx,pat(1.2),T['hx1']-.04,.9); put(fx,kagit(.5,1500,9000,3,90),T['hx1'],.55)
def yelpaze(t,g=1.):
    for i in range(22): put(fx,pat(1.4+i*.05),t+.30*(i/22)**.8,.30*g*(.6+.4*i/22),-.5+i/22)
    put(fx,whoosh(.45,400,5200,.6),t-.02,.5*g); put(fx,kagit(1.3,2500,9500,9,240),t+.12,.45*g); put(fx,thump(62,.7,7),t,1.*g)
    for m in (50,57,62,66,69,74): put(mus,piz(m,1.2),t,.38*g); 
    for i,m in enumerate((74,78,81,86)): put(mus,cel(m),t+i*.045,.15*g,-.3+.2*i)
M=T['hmat']; yelpaze(M,.75); kurdele(M,.5,.4)
fx=rev(fx,.6,.10,7000,250); geri(fx,g=.85); mus*=ramp([(0,1),(4.38,1),(4.42,0),(5.23,0),(5.25,1)])[:,None]; put(fx,kagit(.85,900,7000,21,150),T['hr0'],.4)
put(fx,kagit(.75,1000,5200,5),T['b0'],.26,-.2); put(fx,pat(.95),T['b1']-.04,.9,-.1); kurdele(T['sah']-.15,.5,.45); put(fx,pat(1.3),T['sah']+.1,.7,.2)
put(fx,kagit(.7,900,4600,6),T['d0'],.3); put(fx,pat(.7),T['d1']-.03,1.3); put(fx,thump(55,.7,7),T['d1']-.03,1.2)
def dalga(t,seed,g=1.):  # kareler çevrilirken
    r=np.random.default_rng(seed)
    for i in range(46): u=i/46; put(fx,pat(r.uniform(.8,1.9)),t+.08+u*1.15+r.uniform(0,.05),r.uniform(.12,.34)*g,r.uniform(-.8,.8))
    put(fx,whoosh(1.3,300,3000,.45),t,.38*g)
dalga(T['d1'],3); put(mus,cel(38,3),T['d1']+.05,.5); [put(mus,cel(m,2.6),T['d1']+.9+i*.09,.06,.5-.25*i) for i,m in enumerate((86,93,90,98))]
[put(mus,kal(m),T['yan']+.38+i*.1,.24) for i,m in enumerate((69,74,77))]
put(fx,whoosh(.75,500,3800,.8),T['e0'],.32); put(fx,pat(1.),T['e1']-.04,1.1); put(fx,kagit(.7,1500,9000,8,140),T['e1'],.6); put(fx,thump(66,.4,10),T['e1']-.02,.7)
dalga(T['ac'],5,.95); [put(mus,kal(m),T['ac']+.05+i*.075,.22,-.3+.1*i) for i,m in enumerate((62,66,69,74,78,81))]
kurdele(T['sah2']-.4,.5,.5); put(fx,pat(1.3),T['sah2'],.9,.2); put(fx,thump(68,.4,10),T['sah2'],.7)
for i in range(3): put(fx,pat(1.5+i*.12),T['kac']+i*.25,.7,-.3+i*.3); put(mus,piz(62+i*4),T['kac']+i*.25,.4)
M=T['mat']; yelpaze(M,1.25); kurdele(M,.55,.4); put(fx,thump(46,1.1,4),M,1.)
E=T['logo']; put(fx,whoosh(.7,300,3600,.6),E-.55,.28); put(fx,pat(.9),E+.12,.8); [put(mus,kal(m,1.6),E+i*.07,.26,-.2+.1*i) for i,m in enumerate((62,69,74,78,86))]; put(mus,piz(38,1.3),E,.8); put(fx,pat(1.3),E+.4,.6)
mus=rev(mus,1.3,.2,7000,180); bitir(sys.argv[1],sys.argv[2],fx,mus,.35,.36,float(sys.argv[3]) if len(sys.argv)>3 else 4.2,2.4)
