# Çizgi roman: ajan filmi havasında davul + kontrbas + bakır vuruşlar. Vuruş aralığı mata göre: şah 12., hamle 19., mat 36. vuruşta.
import sys; from ses_ortak import *
B=T['mat']/36; fx=bus(); mus=bus(); r=np.random.default_rng(3)
kick=np.tanh(1.6*thump(54,.32,13)); x=tt(.22); snare=(bp(noise(.22),900,7500)*np.exp(-x*24)*.8+np.sin(2*np.pi*190*x)*np.exp(-x*30)*.6); hat=lambda d=.05:hp(noise(d),7500)*np.exp(-tt(d)*(3.2/d)); rim=wood(1.7)
def brass(ms,d=.4,g=1.):
    x=tt(d); o=0
    for i,m in enumerate(ms):
        f=hz(m)*(1-.03*np.exp(-x*35)); ph=2*np.pi*np.cumsum(f*(1+.002*np.sin(2*np.pi*5.4*x+i)))/SR; w=sum(np.sin(ph*h)/h**.9*np.exp(-x*(h*1.1)) for h in range(1,11)); o=o+w
    return lp(np.tanh(o*.42),5200)*np.minimum(1,x*90)*np.minimum(1,(d-x)*22)*g
bass=[38,38,41,43, 44,43,41,36]  # Re minör, kromatik gerilim
def groove(b0,b1,lead=False,lite=False):
    for k in range(b0,b1):
        t=k*B; q=k%4; n=bass[k%8]
        put(mus,lp(pluck(hz(n),.62,.32,.993,k),1500),t,.95,-.05); 
        if q in(1,3): put(mus,lp(pluck(hz(n+(7 if q==1 else -1)),.3,.3,.99,k+50),1500),t+B*.66,.6,-.05)
        put(mus,hat(.05),t,.13,.3); put(mus,hat(.035),t+B*.66,.10,.3)
        if not lite:
            if q in(0,2): put(mus,kick,t,.75)
            if q==2: put(mus,kick,t+B*.66,.5)
            if q in(1,3): put(mus,snare,t,.42,.06)
        elif q in(1,3): put(mus,rim,t,.3,.2)
        if lead and q in(0,1,3): put(mus,hp(pluck(hz([62,65,68,67,62,61,65,57][k%8]),.9,.75,.997,k+9),250),t+(B*.66 if q==1 else 0),.26,-.35)
groove(0,6,lite=True,lead=True); groove(10,18,lite=True,lead=True); groove(18,27,lead=True)
for i in range(16): put(mus,snare,31*B+i*B/4+B,.08+.30*(i/16)**1.5,.06)     # mata doğru trampet yükselişi
groove(27,32,lite=True); 
for i in range(4): put(mus,brass([50+i*2,56+i*2,62+i*2],.3),(32+i)*B,.10+.045*i)
# sayfa ve kalem
def sayfa(t,g=.5):
    put(fx,whoosh(.42,700,6500,.55),t,g,-.2); x=tt(.3); put(fx,bp(noise(.3),1200,7000)*(np.sin(2*np.pi*17*x)**2)*np.exp(-x*9),t+.18,g*.6,.3)
def kalem(t,d,g=.16):  # taslak mürekkeplenirken
    x=tt(d); put(fx,bp(noise(d),2300,6500)*(.35+.65*np.abs(np.sin(2*np.pi*9.5*x+2*np.sin(7*x))))*np.sin(np.pi*x/d)**.6,t,g,.15)
for t in (5.0,T['p1']-.12,T['p2']-.12,T['p3']-.12): sayfa(t)
for t,d in ((5.2,.4),(T['p1'],.4),(T['p2'],.4),(T['p3'],.4)): kalem(t,d)
def kay(a,b,p=0.): d=b-a; x=tt(d)/d; put(fx,bp(noise(d),500,2300)*np.sin(np.pi*x)**1.5,a,.1,p)
def isin(t,d=.5,g=.2): x=tt(d); put(fx,(np.sin(2*np.pi*np.cumsum(900+2600*np.exp(-x*9))/SR)*.5+crackle(d,60,8,900)*.8)*np.exp(-x*5),t,g)
def vur(t,p,sd,g=1.,kir=0):
    put(fx,thump(66*p,.55,8),t-.02,1.1*g); put(fx,snare,t-.02,1.0*g); put(fx,wood(.9*p),t-.02,.9*g)
    if kir: put(fx,debris(46,.5,sd,700,4200),t,.8*g,.1)
isin(.02,.5,.2); put(mus,brass([50,53,56,62],.4),.02,.13)
kay(T['hd0'],T['hd1']); vur(T['hd1'],1.1,2,.7); put(fx,whoosh(.6,250,3600,.8),T['hx0'],.45,.3); vur(T['hx1'],1.,3,.8,1)
M=T['hmat']; boom(M,fx,.45); put(mus,brass([38,50,57,62,65,69],.85),M,.26); put(fx,snare,M,.9)
fx=rev(fx,.8,.14,7000); geri(fx,g=.75); mus*=ramp([(0,1),(4.38,1),(4.42,0),(5.23,0),(5.25,1)])[:,None]
x=tt(.8); put(fx,np.sin(2*np.pi*np.cumsum(300+2100*(np.abs(np.sin(2*np.pi*6*x))))/SR)*.5*np.sin(np.pi*x/.8),T['hr0'],.09)
kay(T['b0'],T['b1'],-.2); put(fx,wood(1.1),T['b1']-.05,1.); isin(T['sah'],.5,.22); vur(T['sah'],1.05,1,.6); put(mus,brass([50,53,56,62],.45),T['sah'],.16)
put(fx,whoosh(.72,160,1800,.9),T['d0'],.45); vur(T['d1'],.75,5,1.3); put(mus,brass([38,45,50,53],.6),T['d1'],.24)
put(mus,brass([57,62,65],.25),T['yan']+.55,.14); put(mus,brass([59,64,67,71],.45),T['yan']+.8,.17)
put(fx,whoosh(.75,250,3600,.8),T['e0'],.5); vur(T['e1'],1.,8,1.2,1); put(mus,brass([50,57,62,65],.4),T['e1'],.22)
put(fx,whoosh(.7,300,5200,.4),T['ac']-.05,.35); x=tt(.7); put(fx,bp(noise(.7),180,700)*np.sin(np.pi*x/.7)*(1+.6*np.sin(2*np.pi*23*x)),T['ac'],.35)
isin(T['sah2']-.1,.6,.26); vur(T['sah2'],1.05,1,.9); put(mus,brass([50,56,62,68],.5),T['sah2'],.2)
for i in range(3): put(fx,wood(1.5+i*.15),T['kac']+i*.25,.55,-.3+i*.3)
M=T['mat']; boom(M,fx,.8); put(mus,brass([38,45,50,57,62,65,69,74],1.1),M,.36); put(fx,snare,M,1.2); put(fx,debris(60,1.,11,500,5200),M+.02,.5,-.2); put(mus,kick,M,1.)
E=T['logo']; put(fx,whoosh(.55,300,5000,.95),E-.55,.4); put(mus,brass([38,50,57,62,66,69],1.0),E,.24); put(fx,snare,E,.6); put(mus,kick,E,.9); put(mus,brass([62,66,69,74],.35),E+.28,.13)
mus=rev(mus,.8,.13,6000,200); bitir(sys.argv[1],sys.argv[2],fx,mus,.33,.33,float(sys.argv[3]) if len(sys.argv)>3 else 3.2,2.6)
