// Demo C: "Hologram, tek çekim". Kamera hiç kesilmez; taşlar parçacıklardan oluşur, alınan piyon ŞAH MAT yazısına dönüşür.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const FEN = '4nrn1/pp1p1kbp/2p3p1/4P3/7Q/2P5/PP3PPP/3B2K1';
const sq = (s) => V(s.charCodeAt(0) - 97, 0, -(+s[1] - 1));
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const pr = (t, a, b) => clamp((t - a) / (b - a));
const ease = (x) => x * x * (3 - 2 * x), eout = (x) => 1 - (1 - x) ** 3, lerp = (a, b, x) => a + (b - a) * x;
let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
Math.random = rnd;
const q = new URLSearchParams(location.search), W = +(q.get('w') || 1080), H = +(q.get('h') || 1920);
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.setSize(W, H); R.setPixelRatio(1); document.body.append(R.domElement); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.sortObjects = true;
const S = new THREE.Scene(); S.background = new THREE.Color(0x02030a);
const cam = new THREE.PerspectiveCamera(50, W / H, 0.02, 200);
const PX = H / 1920;
const CW = new THREE.Color(0.38, 0.95, 1.12), CB = new THREE.Color(0.74, 0.32, 1.15), RED = new THREE.Color(1.0, 0.16, 0.07);
const U = { t: { value: 0 }, px: { value: PX } };
const add = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false };

// --- arka plan: derin mavi-mor nebula
const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { t: U.t, red: { value: 0 } }, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform float t,red; varying vec3 p; float h(vec3 q){return fract(sin(dot(q,vec3(12.98,78.23,37.7)))*43758.5);} float n(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fb(vec3 q){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(q);q=q*2.1+3.;a*=.5;}return s;}
  void main(){ float f=fb(p*2.6+vec3(t*.02,0.,0.)); float g=fb(p*4.+f*2.); float hz=exp(-abs(p.y)*5.); vec3 c=vec3(.006,.010,.032)+mix(vec3(.05,.10,.34),vec3(.26,.07,.36),g)*pow(f,2.4)*1.25+vec3(.03,.13,.26)*hz*.8; c=mix(c,c.brg*vec3(1.5,.5,.45)+vec3(.05,.0,.0)*hz,red*.55); c+=(h(p*400.)-.5)*.006; gl_FragColor=vec4(c,1.); }` })); sky.position.set(3.5, 0, -3.5); sky.renderOrder = -10; S.add(sky);
// --- taş hologramı
const pieceMat = (col) => new THREE.ShaderMaterial({ ...add, uniforms: { t: U.t, col: { value: col.clone() }, hot: { value: new THREE.Color(1, 0.3, 0.05) }, heat: { value: 0 }, rev: { value: 0 }, dim: { value: 1 }, glitch: { value: 0 } },
  vertexShader: `uniform float t,glitch; varying vec3 n,v; varying float y; varying vec3 lp; float h(float x){return fract(sin(x*91.7)*4375.5);}
  void main(){ vec3 p=position; float b=floor(p.y*16.); float g=step(.72,h(b+floor(t*24.)))*glitch; p.x+=g*(h(b*3.1+floor(t*24.))-.5)*.5; lp=p; y=p.y; vec4 m=modelViewMatrix*vec4(p,1.); v=normalize(-m.xyz); n=normalize(normalMatrix*normal); gl_Position=projectionMatrix*m; }`,
  fragmentShader: `uniform float t,heat,rev,dim; uniform vec3 col,hot; varying vec3 n,v; varying float y; varying vec3 lp;
  float h3(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5);} float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  void main(){ if(y>rev*1.75) discard; float nv=abs(dot(normalize(n),v)); float f=pow(1.-nv,2.1); float s=.5+.5*sin(y*150.-t*5.); float band=smoothstep(.06,0.,abs(fract(y*.5-t*.28)-.5)); float edge=smoothstep(.07,0.,rev*1.75-y)*step(rev,.999);
   float key=pow(max(0.,dot(normalize(n),normalize(vec3(-.35,.8,.45)))),3.);
   vec3 c=mix(col,hot,heat); float veins=heat*smoothstep(.09,.0,abs(ns(lp*7.+vec3(0,-t*.6,0))-.5)); 
   vec3 o=c*(.085+.10*s*(1.-nv*.5)+f*1.15+key*.42+band*.22)+vec3(1.)*(pow(f,3.)*.35+edge*1.2)+vec3(1.,.55,.2)*veins*.9; gl_FragColor=vec4(o*dim,1.); }` });
const pre = new THREE.MeshBasicMaterial({ colorWrite: false });

// --- tahta: çizgiler, dolgu, halkalar, kaçış kareleri
const boardMat = (mirror) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: U.t, rev: { value: 0 }, w1: { value: V(0, 0, 9) }, w2: { value: V(0, 0, 9) }, w3: { value: V(0, 0, 9) }, warn: { value: 0 }, king: { value: new THREE.Vector2(5, -6) } },
  vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform float t,rev,warn; uniform vec3 w1,w2,w3; uniform vec2 king; varying vec3 p;
  float ring(vec3 w){ float d=distance(p.xz,w.xy); return smoothstep(.16,0.,abs(d-w.z*4.5))*exp(-w.z*2.6)*step(w.z,3.); }
  void main(){ vec2 g=p.xz+.5; vec2 f=abs(fract(g)-.5); float inb=step(-.5,p.x)*step(p.x,7.5)*step(p.z,.5)*step(-7.5,p.z); float d=distance(p.xz,vec2(3.5,-3.5)); float rv=smoothstep(rev*9.,rev*9.-1.2,d);
   float e=max(f.x,f.y); float aa=fwidth(e)*1.2; float ln=smoothstep(.487-aa,.487+aa*.5,e); float gl=smoothstep(.36,.5,e); float dark=mod(floor(g.x)+floor(g.y)+20.,2.);
   vec3 c=mix(vec3(.006,.012,.032),vec3(.06,.17,.27),dark); c+=vec3(.10,.42,.62)*ln*.95+vec3(.03,.14,.24)*gl*.5; float sweep=smoothstep(1.2,0.,abs(d-mod(t*2.2,14.)))*.5; c+=vec3(.05,.22,.32)*sweep*(ln+.12);
   vec2 od=max(vec2(-.5,-7.5)-p.xz,p.xz-vec2(7.5,.5)); float o=max(od.x,od.y); vec3 fl=vec3(.004,.007,.018)+vec3(.12,.5,.72)*smoothstep(.05,.0,abs(o-.12))+vec3(.02,.08,.13)*exp(-max(o,0.)*1.1);
   c=mix(fl,c,inb); float a=mix(.80,.84,inb); c+=vec3(1.,.42,.14)*ring(w1)*1.6+vec3(.45,.35,1.)*ring(w2)*1.6+vec3(1.,.3,.1)*ring(w3)*2.;
   c+=vec3(1.,.08,.03)*warn*exp(-distance(p.xz,king)*.9)*.55; float fade=smoothstep(26.,7.,d); gl_FragColor=vec4(c*rv*fade,a*fade); }` });
const board = new THREE.Mesh(new THREE.PlaneGeometry(70, 70).rotateX(-Math.PI / 2).translate(3.5, 0, -3.5), boardMat()); board.renderOrder = 5; S.add(board);
const colGeo = new THREE.BoxGeometry(0.86, 1, 0.86).translate(0, 0.5, 0);
const colMat = (c) => new THREE.ShaderMaterial({ ...add, side: THREE.DoubleSide, uniforms: { t: U.t, col: { value: c.clone() }, a: { value: 0 } }, vertexShader: 'varying vec3 p; varying vec2 u; void main(){ p=position; u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform float t,a; uniform vec3 col; varying vec3 p; varying vec2 u; void main(){ float e=max(abs(p.x),abs(p.z)); float corner=smoothstep(.395,.43,min(abs(p.x),abs(p.z))); float bot=smoothstep(.05,.0,p.y)*.9; float s=.6+.4*sin(p.y*46.-t*7.); gl_FragColor=vec4(col*a*((1.-p.y)*(1.-p.y)*.17*s+corner*(1.-p.y)*.9+bot*.34),1.); }` });
const cols = [['e8', 'b'], ['f8', 'b'], ['g8', 'b'], ['g7', 'b'], ['g6', 'b'], ['f6', 'w'], ['e7', 'w'], ['e6', 'w']].map(([s, k], i) => { const m = new THREE.Mesh(colGeo, colMat(k === 'b' ? CB : k === 'w' ? CW : RED)); m.position.copy(sq(s)); m.position.y = 0.004; m.renderOrder = 20; S.add(m); return { m, i, k, base: (k === 'b' ? CB : CW).clone() }; });

// --- ışın
const beamMat = (r) => new THREE.ShaderMaterial({ ...add, uniforms: { t: U.t, a: { value: 0 }, len: { value: 1 } }, vertexShader: 'varying vec3 n,v; varying float z; uniform float len; void main(){ z=position.z*len; vec4 m=modelViewMatrix*vec4(position,1.); v=normalize(-m.xyz); n=normalize(normalMatrix*normal); gl_Position=projectionMatrix*m; }',
  fragmentShader: `uniform float t,a; varying vec3 n,v; varying float z; void main(){ float c=abs(dot(normalize(n),v)); float p=.75+.25*sin(z*16.-t*46.); gl_FragColor=vec4(${r ? 'vec3(1.,.93,.82)*1.2' : 'vec3(1.,.24,.05)*pow(c,2.6)*.85*p'}*a,1.); }` });
const cyl = (r) => new THREE.CylinderGeometry(r, r, 1, 24, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5);
const beam = new THREE.Group(); [[0.0085, 1], [0.095, 0]].forEach(([r, c]) => { const m = new THREE.Mesh(cyl(r), beamMat(c)); m.renderOrder = 30; beam.add(m); }); S.add(beam);
const BH = 0.66, B0 = sq('b3'), KP = sq('f7'), D5 = sq('d5'), DIR = KP.clone().sub(B0).normalize(), LK = KP.distanceTo(B0) - 0.13, L5 = D5.distanceTo(B0) - 0.16;
beam.position.copy(B0).addScaledVector(DIR, 0.12).setY(BH); beam.lookAt(KP.x, BH, KP.z);
// kalkan (kapı): altıgen örgülü enerji yüzeyi
const shield = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.ShaderMaterial({ ...add, side: THREE.DoubleSide, uniforms: { t: U.t, a: { value: 0 }, r: { value: 0 }, hit: { value: 0 } }, vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform float t,a,r,hit; varying vec2 p; float hx(vec2 q){ q*=7.5; vec2 s=vec2(1.,1.732); vec2 a1=mod(q,s)-s*.5,b1=mod(q-s*.5,s)-s*.5; vec2 g=dot(a1,a1)<dot(b1,b1)?a1:b1; g=abs(g); return .5-max(dot(g,normalize(s)),g.x); }
  void main(){ float d=length(p); if(d>r*.82) discard; float h=smoothstep(.07,.0,hx(p)); float rim=smoothstep(.09,0.,r*.82-d); float w=smoothstep(.09,0.,abs(d-fract(t*1.7)*.9))*.8; vec3 c=vec3(.52,.33,1.)*(h*.75+.07+w*(.25+h))+vec3(.8,.7,1.)*rim*1.1+vec3(1.,.45,.15)*exp(-d*9.)*(1.2+hit*3.); gl_FragColor=vec4(c*a,1.); }` }));
shield.position.copy(D5).addScaledVector(DIR, -0.2).setY(BH); shield.lookAt(B0.x, BH, B0.z); shield.renderOrder = 31; S.add(shield);

// --- parçacıklar
function points(n, fill, vs, fs, extra = {}) {
  const g = new THREE.BufferGeometry(), a = { position: 3, src: 3, col: 3, rn: 4 }, arr = {};
  for (const k in a) arr[k] = new Float32Array(n * a[k]);
  for (let i = 0; i < n; i++) { const o = fill(i); for (const k in a) o[k].forEach((v, j) => { arr[k][i * a[k] + j] = v; }); }
  for (const k in a) g.setAttribute(k, new THREE.BufferAttribute(arr[k], a[k]));
  const m = new THREE.ShaderMaterial({ ...add, uniforms: { t: U.t, px: U.px, ...extra }, vertexShader: vs, fragmentShader: fs || 'varying vec3 c; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.0,d); gl_FragColor=vec4(c*a*a,1.); }' });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 40; return p;
}
const NOISE = `vec3 curl(vec3 p,float t){ return vec3(sin(p.y*2.3+t)+cos(p.z*1.9-t*.7),sin(p.z*2.1+t*.8)+cos(p.x*1.7+t),sin(p.x*2.5-t*.9)+cos(p.y*2.2+t*.6)); }`;
const P = {}, MESH = {};
let form, pawnDust, sparks, kingDust; const FORM = { value: 0 };
const TXT = []; // yazı noktaları
async function textPoints(n) {
  const f = new FontFace('PB', 'url(/fonts/Poppins-Black.ttf)'); await f.load(); document.fonts.add(f);
  const c = document.createElement('canvas'); c.width = 1400; c.height = 400; const x = c.getContext('2d'); x.font = '900 270px PB'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText('ŞAH MAT', 700, 280);
  const d = x.getImageData(0, 0, 1400, 400).data, hit = []; for (let y = 0; y < 400; y += 2) for (let i = 0; i < 1400; i += 2) if (d[(y * 1400 + i) * 4 + 3] > 128) hit.push([i, y]);
  for (let i = 0; i < n; i++) { const [a, b] = hit[Math.floor(rnd() * hit.length)]; TXT.push([(a + rnd() * 2 - 700) / 1400, (200 - b - rnd() * 2) / 1400]); }
}
const TC = V(4.62, 2.95, -6.6), TW = 4.15; // yazının yeri ve genişliği

async function init() {
  const gl = await new GLTFLoader().loadAsync('/glb/sinema.glb'); const geo = {}; gl.scene.traverse((o) => { if (o.isMesh) geo[o.name] = o.geometry; });
  await textPoints(26000);
  const dust = [];
  FEN.split('/').forEach((row, r) => { let x = 0; for (const c of row) { if (+c) { x += +c; continue; }
    const t = c.toLowerCase(), w = c !== t, s = String.fromCharCode(97 + x) + (8 - r), g = new THREE.Group(); const m = pieceMat(w ? CW : CB);
    const a = new THREE.Mesh(geo[t], pre), b = new THREE.Mesh(geo[t], m); a.renderOrder = 10; b.renderOrder = 11; g.add(a, b);
    const mm = pieceMat(w ? CW : CB), mir = new THREE.Mesh(geo[t], mm); mir.scale.y = -1; mm.side = THREE.BackSide; mm.uniforms.dim.value = 0.55; mir.renderOrder = 2; g.add(mir);
    g.position.copy(sq(s)); if (t === 'n') g.rotation.y = s === 'e8' ? 3.5 : -0.4; if (t === 'b') g.rotation.y = w ? -0.8 : 2.2; S.add(g); P[s] = { g, mats: [m, mm], pre: a, t, w };
    const sm = new MeshSurfaceSampler(new THREE.Mesh(geo[t])).build(), p = V(0, 0, 0); g.updateMatrixWorld(true);
    for (let i = 0; i < 2300; i++) { sm.sample(p); dust.push([p.clone().applyMatrix4(g.matrixWorld), w ? CW : CB]); } x++; } });
  for (let i = 0; i < 16000; i++) { const a = rnd() < 0.5, k = Math.floor(rnd() * 9) - 0.5, l = rnd() * 8 - 0.5; dust.push([V(a ? k : l, 0.01, -(a ? l : k)), new THREE.Color(0.15, 0.55, 0.8)]); }
  form = points(dust.length, (i) => { const [p, c] = dust[i]; const arm = Math.floor(rnd() * 3), rr = 0.6 + 9.5 * Math.pow(rnd(), 0.75), an = arm * 2.094 + rr * 0.62 + (rnd() - 0.5) * 0.9, th = (rnd() - 0.5) * 1.6 * Math.exp(-rr * 0.25);
    return { position: p.toArray(), src: [3.5 + rr * Math.cos(an), 2.4 + th + (rnd() - 0.5) * 0.5, -3.5 + rr * Math.sin(an)], col: c.toArray(), rn: [rnd(), rnd(), rnd(), rnd()] }; },
  `${NOISE} attribute vec3 src,col; attribute vec4 rn; uniform float t,px,f,fade; varying vec3 c; void main(){ float k=clamp((f*1.75-rn.x*.75),0.,1.); k=k*k*(3.-2.*k);
    vec3 s=src-vec3(3.5,0,-3.5); float a=t*.55*(2.6/(1.+length(s.xz)*.25)); s.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*s.xz; s+=vec3(3.5,0,-3.5);
    vec3 p=mix(s,position,k); float mid=k*(1.-k)*4.; p+=curl(p*.7+rn.yzw,t*1.5)*.38*mid; p.y+=mid*.8*rn.y; vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m;
    float sz=mix(.05+.07*rn.z*rn.z,.016,k); gl_PointSize=clamp(sz*px*2100./-m.z,1.4,46.); vec3 hot=mix(vec3(1.,.62,.32),vec3(.35,.6,1.),smoothstep(1.,7.,length(src.xz-vec2(3.5,-3.5)))); c=mix(hot,col,k)*(mix(.62,.34,k)+mid*.45)*fade*(.55+.9*rn.w); }`, null, { f: FORM, fade: { value: 1 } }); S.add(form);
  // alınan piyon: yüzeyden kopan toz, ışınla şaha akar, sonra yazıya dizilir
  const ps = new MeshSurfaceSampler(new THREE.Mesh(geo.p)).build(), ks = new MeshSurfaceSampler(new THREE.Mesh(geo.k)).build(), pp = V(0, 0, 0), kk = V(0, 0, 0);
  pawnDust = points(TXT.length, (i) => { ps.sample(pp); ks.sample(kk); const a = rnd() * 6.283; return { position: pp.toArray(), src: [TC.x + TXT[i][0] * TW, TC.y + TXT[i][1] * TW, TC.z + (rnd() - 0.5) * 0.08], col: [kk.x + KP.x, kk.y, kk.z + KP.z], rn: [rnd(), rnd(), rnd(), a] }; },
    `${NOISE} attribute vec3 src,col; attribute vec4 rn; uniform float t,px,d,s,x,vis; uniform vec3 o; varying vec3 c; void main(){ vec3 w=position+o; float h=position.y/.9; float k=clamp(d*1.6-(.6*rn.x*.6+.24*(1.-h)),0.,1.6);
      vec3 rad=normalize(vec3(position.x,.25,position.z)+vec3(-.25,0.,.18)); vec3 p=w+rad*k*(.35+1.1*rn.y)*1.1+curl(w*1.6+rn.xyz,t*.7)*.22*k+vec3(0.,.35*k*rn.z,0.);
      float q=clamp(s*1.6-rn.x*.6,0.,1.); q=q*q*(3.-2.*q); float an=rn.w+q*14.; vec3 mid=mix(p,col,q); mid+=(vec3(.7071,0.,.7071)*cos(an)+vec3(0.,1.,0.)*sin(an))*.34*sin(3.1416*q); p=mix(p,mid,step(.0001,s));
      float z=clamp(x*1.7-rn.y*.7,0.,1.); z=z*z*(3.-2.*z); p=mix(p,src,z)+curl(src*.9+rn.xyz,t)*.5*4.*z*(1.-z)*.6+vec3(0.,0.,1.2*z*(1.-z)); p+=vec3(sin(t*3.+rn.w),cos(t*2.6+rn.w*2.),0.)*.007*z;
      vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=clamp((.010+.017*rn.z*rn.z+.006*z)*px*2100./-m.z,1.5,34.);
      vec3 vi=vec3(.62,.36,1.),ho=vec3(1.,.42,.12); c=mix(mix(vi*1.1,ho,clamp(k*.6+q,0.,1.)),vec3(1.,.50,.18),z)*(.55+.8*rn.y)*vis*mix(.75,.95,z); }`, null, { d: { value: 0 }, s: { value: 0 }, x: { value: 0 }, vis: { value: 0 }, o: { value: D5.clone() } }); S.add(pawnDust);
  sparks = points(420, () => { const a = rnd() * 6.283, v = 0.5 + 2.2 * rnd(); return { position: [0, 0, 0], src: [Math.cos(a) * v * 0.8 - DIR.x * v * 0.9, rnd() * 2.6, Math.sin(a) * v * 0.8 - DIR.z * v * 0.9], col: [1, 0.5, 0.2], rn: [rnd(), rnd(), rnd(), rnd()] }; },
    `attribute vec3 src,col; attribute vec4 rn; uniform float t,px,age,on; uniform vec3 o; varying vec3 c; void main(){ float L=.3+.5*rn.x; float u=age<.45*rn.y? age : mod(age+rn.y*L,L); float live=step(rn.z,age<.5?1.:.34); vec3 p=o+src*u-vec3(0.,4.6*u*u,0.); vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=clamp(.024*px*2100./-m.z*(1.-u/L),1.,26.); c=mix(vec3(1.,.85,.6),vec3(1.,.3,.08),u/L)*on*live*step(0.,p.y)*step(u,L); }`, null, { age: { value: 0 }, on: { value: 0 }, o: { value: D5.clone().addScaledVector(DIR, -0.22).setY(BH) } }); S.add(sparks);
  const am = points(2600, () => ({ position: [rnd() * 26 - 9.5, rnd() * 9, -rnd() * 30 + 8], src: [0, 0, 0], col: rnd() < 0.7 ? [0.25, 0.5, 0.9] : [0.8, 0.45, 0.9], rn: [rnd(), rnd(), rnd(), rnd()] }),
    `attribute vec3 col; attribute vec4 rn; uniform float t,px; varying vec3 c; void main(){ vec3 p=position+vec3(sin(t*.3+rn.x*6.),cos(t*.25+rn.y*6.),sin(t*.2+rn.z*6.))*.3; vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=clamp((.008+.03*rn.z*rn.z*rn.z)*px*2100./-m.z,1.,20.); c=col*(.15+.4*rn.w)*smoothstep(.3,2.2,-m.z); }`); S.add(am);
}
// --- tek çekim kamera: [t, konum, hedef, yatıklık]
const CAM = [[0, 3.0, 13.5, 4.5, 3.5, 0.5, -3.6, -0.9], [1.5, 6.5, 8.6, 4.4, 3.6, 0.5, -3.5, -0.35], [2.9, 7.6, 3.9, 3.4, 4.5, 0.3, -4.0, 0], [4.15, 5.1, 2.5, 1.7, 4.75, 0.5, -5.2, 0.03], [5.25, 2.7, 1.35, 2.5, 2.6, 0.62, -0.8, 0], [6.05, -0.45, 1.55, 0.35, 1.9, 0.65, -2.8, -0.05], [6.45, -0.15, 1.62, -0.35, 3.2, 0.7, -4.2, -0.04],
  [7.35, 3.45, 1.28, -4.0, 5, 0.85, -6, 0.05], [8.4, 3.75, 2.35, -3.15, 5.0, 0.7, -6.05, 0.0], [9.35, 4.9, 2.2, -2.3, 4.6, 0.6, -5.9, 0], [10.1, 4.5, 1.35, -1.0, 3.35, 0.5, -4.7, 0], [11.0, 4.0, 1.05, -0.2, 3.3, 0.45, -4.1, 0], [12.4, 3.45, 0.82, -0.2, 3.42, 0.5, -4.0, 0], [14.7, 4.4, 0.85, -0.5, 3.42, 0.50, -4.0, 0], [15.7, 5.15, 1.05, -1.7, 3.35, 0.58, -4.2, 0.03],
  [16.4, 4.3, 1.0, -1.15, 2.95, 0.62, -4.3, 0], [17.5, 2.5, 1.15, -1.35, 2.95, 0.72, -4.4, -0.05], [18.45, 1.75, 1.12, -2.35, 4.0, 0.75, -5.0, -0.03], [19.2, 3.85, 1.2, -4.45, 5, 0.95, -6, 0.04], [20.1, 3.95, 1.4, -4.0, 5, 1.0, -6, 0.02], [21.2, 4.55, 2.0, 0.6, 4.62, 1.75, -6.2, 0], [23.6, 4.62, 2.25, 1.7, 4.62, 1.82, -6.2, 0]];
function pchip(j) { const x = CAM.map((k) => k[0]), y = CAM.map((k) => k[j]), n = x.length, h = [], d = [], m = Array(n).fill(0); for (let i = 0; i < n - 1; i++) { h[i] = x[i + 1] - x[i]; d[i] = (y[i + 1] - y[i]) / h[i]; }
  for (let i = 1; i < n - 1; i++) { m[i] = (d[i - 1] * h[i] + d[i] * h[i - 1]) / (h[i] + h[i - 1]); if (d[i - 1] * d[i] <= 0) m[i] *= 0.35; } m[n - 1] = d[n - 2] * 0.5;
  return (t) => { let i = 0; while (i < n - 2 && t > x[i + 1]) i++; const u = clamp((t - x[i]) / h[i]), a = u * u * (3 - 2 * u), b = u * (1 - u) * (1 - u), c = u * u * (u - 1); return y[i] * (1 - a) + y[i + 1] * a + h[i] * (m[i] * b + m[i + 1] * c); }; }
const path = [1, 2, 3, 4, 5, 6, 7].map(pchip);
const env = (t, t0, k) => (t < t0 ? 0 : Math.exp(-(t - t0) * k));

window.frame = (t) => {
  sky.material.uniforms.red.value = t < 19 ? 0 : ease(pr(t, 19.12, 20.2));
  U.t.value = t; FORM.value = pr(t, 0.15, 2.9); form.material.uniforms.fade.value = 1 - ease(pr(t, 2.7, 4.6)); board.material.uniforms.rev.value = eout(pr(t, 1.0, 3.0));
  const beamOn = t >= 6.25, hitK = t >= 6.42 && t < 10.4, re = t >= 19.12;
  for (const s in P) { const p = P[s], r = ease(pr(t, 1.9 + rndOf(s) * 0.5, 3.0 + rndOf(s) * 0.5)); p.mats.forEach((m) => { m.uniforms.rev.value = r; m.uniforms.glitch.value = 0; m.uniforms.heat.value = 0; }); p.pre.visible = r > 0.98; }
  P.d1.g.position.lerpVectors(sq('d1'), sq('b3'), ease(pr(t, 5.25, 6.0)));
  P.d7.g.position.lerpVectors(sq('d7'), sq('d5'), ease(pr(t, 9.75, 10.45)));
  const w = ease(pr(t, 15.75, 16.5)); P.e5.g.position.lerpVectors(sq('e5'), sq('d6'), w); P.e5.g.position.y = 0.18 * Math.sin(Math.PI * w); P.e5.mats[1].visible = true;
  P.f7.mats.forEach((m) => { m.uniforms.heat.value = hitK ? 0.55 * pr(t, 6.42, 6.6) : t < 10.8 && t >= 10.4 ? 0.55 * (1 - pr(t, 10.4, 10.8)) : re ? eout(pr(t, 19.12, 19.6)) : 0; m.uniforms.glitch.value = Math.max(env(t, 6.42, 2.4), env(t, 19.12, 1.6), t > 20.6 ? 0.03 : 0); });
  const dt = t - 16.25; P.d7.g.visible = dt < 0.0; P.d7.mats.forEach((m) => { m.uniforms.glitch.value = env(t, 10.45, 5) * 0.7; });
  const pd = pawnDust.material.uniforms; pd.vis.value = dt >= 0 ? 1 : 0; pd.d.value = dt < 0 ? 0 : 0.62 * (1 - Math.exp(-dt * 2.1)) + dt * 0.10; pd.s.value = ease(pr(t, 17.7, 19.7)); pd.x.value = pr(t, 20.35, 21.5);
  // ışın
  const L = t < 10.36 ? lerp(0.05, LK, eout(pr(t, 6.25, 6.45))) : t < 17.62 ? L5 : lerp(L5, LK, ease(pr(t, 17.62, 19.12)));
  beam.visible = beamOn; beam.scale.set(1, 1, Math.max(0.01, L - 0.12)); beam.children.forEach((m) => { m.material.uniforms.a.value = 0.9 + 0.1 * Math.sin(t * 60) + env(t, 6.25, 6) + env(t, 19.12, 3); m.material.uniforms.len.value = L; });
  const shOn = t >= 10.3 && t < 16.7; shield.visible = shOn; shield.material.uniforms.r.value = eout(pr(t, 10.4, 11.0)) + (t > 16.25 ? (t - 16.25) * 1.2 : 0); shield.material.uniforms.a.value = (0.62 + env(t, 10.95, 3) * 0.9) * (1 - pr(t, 16.25, 16.7)) * (t > 12 ? 0.75 : 1); shield.material.uniforms.hit.value = env(t, 10.4, 3);
  const sp = sparks.material.uniforms; sp.age.value = Math.max(0, t - 10.38); sp.on.value = t >= 10.38 && t < 16.25 ? 1 : 0;
  cols.forEach(({ m, i, k, base }) => { const a1 = eout(pr(t, 7.45 + i * 0.13, 7.95 + i * 0.13)) * (1 - ease(pr(t, 9.5, 9.9))), a2 = eout(pr(t, 19.3 + i * 0.06, 19.7 + i * 0.06)); const on = k === 'e' && t < 12 ? a1 : Math.max(a1, a2); m.visible = on > 0.001; m.scale.y = 0.02 + on * (0.75 + 0.05 * Math.sin(t * 3 + i)); m.material.uniforms.a.value = on * (a2 > 0 ? 0.8 : 1); m.material.uniforms.col.value.copy(a2 > 0 ? RED : k === 'e' ? RED : base); });
  const bu = board.material.uniforms; const wv = (u, p, t0) => u.value.set(p.x, p.z, t < t0 ? 9 : t - t0); wv(bu.w1, KP, t < 15 ? 6.42 : 19.12); wv(bu.w2, D5, t < 14 ? 10.45 : 16.25); wv(bu.w3, t < 15 ? B0 : sq('d6'), t < 15 ? 6.0 : 16.5);
  bu.warn.value = Math.max(hitK ? 0.8 : 0, re ? 1.1 * pr(t, 19.12, 19.3) * (0.8 + 0.2 * Math.sin(t * 8)) : 0);
  const c = path.map((f) => f(t)); const sh = 0.05 * env(t, 6.42, 8) + 0.05 * env(t, 10.45, 7) + 0.05 * env(t, 16.25, 6) + 0.07 * env(t, 19.12, 6); const j = (k) => Math.sin(t * k) * sh;
  cam.position.set(c[0] + j(71) + 0.02 * Math.sin(t * 0.9), c[1] + j(83) + 0.015 * Math.sin(t * 1.2 + 1), c[2] + j(67)); cam.up.set(0, 1, 0); cam.lookAt(c[3] + j(59), c[4] + j(77), c[5]); cam.rotateZ(c[6]);
  // hızlandıkça geniş açı (dalış hissi)
  const v = Math.hypot(...[0, 1, 2].map((k) => path[k](Math.min(23.6, t + 0.05)) - path[k](Math.max(0, t - 0.05)))) * 10; cam.fov = 50 + Math.min(16, Math.max(0, v - 1.5) * 2.4); cam.updateProjectionMatrix();
  R.render(S, cam);
};
const cache = {}; function rndOf(s) { if (cache[s] === undefined) { const p = sq(s); cache[s] = clamp(Math.hypot(p.x - 3.5, p.z + 3.5) / 5); } return cache[s]; }
init().then(() => { window.ready = true; }).catch((e) => { window.err = e.stack; console.error(e.stack); });
