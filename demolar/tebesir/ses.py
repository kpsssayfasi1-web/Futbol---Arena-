# Tebeşir, silgi, rüzgâr ve su sesini tamamen kodla üretir -> cikti/ses.wav
# Kullanım: python3 ses.py [olay.json] [çıktı.wav]
import json, sys, numpy as np, wave
GIRIS=sys.argv[1] if len(sys.argv)>1 else 'cikti/olay.json'; CIKTI=sys.argv[2] if len(sys.argv)>2 else 'cikti/ses.wav'
SR=48000; d=json.load(open(GIRIS)); S=d.get('sure',14); N=int(SR*S); r=np.random.default_rng(4); Z=d['Z']; t=np.arange(N)/SR
def bant(x,a,b,yum=.25):
    F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); lf=np.log2(np.maximum(f,1)); F*=1/(1+np.exp(-(lf-np.log2(a))/yum*3))/(1+np.exp((lf-np.log2(b))/yum*3)); y=np.fft.irfft(F,len(x)); return y/np.abs(y).max()
g=r.standard_normal(N); surt=bant(g,1500,6500); govde=bant(r.standard_normal(N),250,900); tane=np.repeat(r.random(N//160+1),160)[:N]; tane=np.convolve(tane,np.ones(90)/90,'same')
zarf=np.zeros(N); tik=np.zeros(N); son=-1
for a,b,w in sorted(d['olay']):
    i,j=int(max(a,0)*SR),int(min(b,S)*SR)
    if j-i<40: continue
    e=np.sin(np.linspace(0,np.pi,j-i))**.45*(.45+.03*min(w,18)); zarf[i:j]=np.maximum(zarf[i:j],e)
    if a>0 and a-son>.045:
        n=int(.018*SR); k=min(n,N-i); tik[i:i+k]+=(r.standard_normal(n)*np.exp(-np.arange(n)/SR/.0028))[:k]*r.uniform(.4,1); son=a
zarf=np.convolve(zarf,np.ones(200)/200,'same')
x=surt*zarf*(.35+.9*tane)*.30+govde*zarf*.16+bant(tik,500,5000)*.42
def ez(a,b,ya=.3,yb=.3): return np.clip((t-a)/ya,0,1)*np.clip((b-t)/yb,0,1)
# tahtadan kalkış: alçaktan yükselen hava
if 'kalkis' in Z: x+=bant(r.standard_normal(N),120,700)*ez(Z['kalkis'][0],Z['kalkis'][1]+.5,1.1,.7)**2*.22
x+=bant(r.standard_normal(N),180,1100)*ez(*d.get('ruzgar',(6.3,10.2)),1.2,1.2)*(.55+.45*np.sin(2*np.pi*.55*t))*.28   # rüzgâr
su=bant(r.standard_normal(N),90,1400)*(.6+.4*np.sin(2*np.pi*.5*t+1)); x+=su*ez(*d.get('su',(4.8,10.8)),1.4,.8)*.17; x+=su*ez(*d.get('bat',(8.6,10.3)),.9,1.0)*.4
a,b=Z['silgi']; x+=bant(r.standard_normal(N),300,2600)*ez(a,b,.08,.1)*(np.abs(np.sin(np.pi*(6 if 'kral' in Z else 3)*(t-a)/(b-a)))**.6)*.34
gic=sum(np.sin(2*np.pi*f*t+f)*np.exp(-np.maximum(t-8.7,0)*1.3)*(t>8.7) for f in (55,82,110))*np.clip((t-8.7)/.03,0,1); x+=gic*.09
# sınıf yankısı
n=int(.5*SR); ir=r.standard_normal(n)*np.exp(-np.arange(n)/SR/.11); ir/=np.sqrt((ir**2).sum()); M=N+n
x=x+.22*np.fft.irfft(np.fft.rfft(x,M)*np.fft.rfft(ir,M),M)[:N]
x*=np.clip(t/.02,0,1)*np.clip((S-t)/.25,0,1); x=np.tanh(x/np.abs(x).max()*1.3)*.72
w=wave.open(CIKTI,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
for k in range(int(S)): print(k, round(20*np.log10(np.sqrt((x[k*SR:(k+1)*SR]**2).mean())+1e-9),1), end=' | ')
