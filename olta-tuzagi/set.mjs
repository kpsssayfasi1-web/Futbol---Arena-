// Stüdyo: tek renk fon, lake tahta, ana ışık + yumuşak dolgu
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { SETLER } from './hikaye.mjs';
import { STIL } from './stil.mjs';
const VURGU = Object.fromEntries(Object.entries({ safran: '#17868f', kirmizi: '#5b0d2a', zumrut: '#35b6cc', kobalt: '#45cfe8', bordo: '#f3e6d6' }).map(([k, h]) => [k, new THREE.Color(h)])); // sıradan hamlenin kare rengi
export const W = 1080, H = 1920, KAT = +(new URLSearchParams(globalThis.location?.search).get('kat') || 1), GW = Math.round(W * KAT), GH = Math.round(H * KAT); // W, H: tasarım ölçüsü; GW, GH: çizilen piksel
export const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const zar = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const dogrusal = (h) => new THREE.Color(h);
const RENK = Object.fromEntries(Object.entries(SETLER).map(([k, v]) => [k, v.map((h) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); })]));
const KAT_SAYISI = 5; // kare dokusunun katları: durum [iz, odak, yuva, -], alt renk+dolum, alt yön+saydamlık+köşebent/çerçeve, üst renk+dolum, üst yön+saydamlık+çerçeve
const kareDoku = () => { const t = new THREE.DataTexture(new Uint16Array(8 * 8 * KAT_SAYISI * 4), 8, 8 * KAT_SAYISI, THREE.RGBAFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };
export const U = { uFon: { value: new THREE.Vector3() }, uAcik: { value: new THREE.Vector3() }, uKoyu: { value: new THREE.Vector3() }, uDerin: { value: new THREE.Vector3() }, uKare: { value: kareDoku() }, uAyna: { value: null }, uOlcu: { value: new THREE.Vector2(GW, GH) }, uTit: { value: new THREE.Vector2() }, uHat: { value: new THREE.Vector3() }, uKis: { value: 0 }, uVur: { value: new THREE.Vector3() }, uVurgu: { value: new THREE.Color() }, uIzA: { value: new THREE.Vector4() }, uIzC: { value: new THREE.Vector2() }, uIzP: { value: new THREE.Vector3() }, uIzR: { value: new THREE.Vector3() } };
export const KREM = 'vec3(1.0,0.90,0.76)';
const FON = `uniform vec3 uFon,uDerin; uniform vec2 uOlcu; vec3 fon(vec2 f){ vec2 p=(f/uOlcu-vec2(0.5,0.60))*vec2(0.92,1.05); float r=length(p); vec3 c=mix(uFon*1.22+0.015,uFon,smoothstep(0.0,0.34,r)); return mix(c,uDerin,smoothstep(0.26,0.86,r)); }`;
// ana ışık (spot) parlar; dolgu ışıkları (yönlü) yalnızca yayınık aydınlatır, parlama noktası üretmez
export function isikYamasi(sh, ao) {
  const k = THREE.ShaderChunk.lights_fragment_begin, a = k.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), b = k.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )'); if (a < 0 || b < 0) throw new Error('three ışık bölümü değişmiş');
  Object.assign(sh.uniforms, U); sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', `${k.slice(0, a)}\nvec3 _p=reflectedLight.directSpecular;\n${k.slice(a, b)}\nreflectedLight.directSpecular=_p;\n${k.slice(b)}`)
    .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse*=0.5*(${ao}); reflectedLight.directDiffuse*=mix(1.0,${ao},0.45); reflectedLight.indirectSpecular*=mix(0.25,1.0,${ao});`).replace('#include <common>', `#include <common>\nvarying vec3 vDw; ${FON}`);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDw;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec4 dw=vec4(position,1.0);\n#ifdef USE_INSTANCING\n dw=instanceMatrix*dw;\n#endif\n vDw=(modelMatrix*dw).xyz; }');
}
// mine kakma kare. d: [renk, dolum ilerlemesi], e: [yön açısı, saydamlık, köşebent, çerçeve]. Işığı tahtayla birlikte alır, parlamaz
const MINE = `float yuvar(vec2 p, float k, float r){ vec2 q=abs(p)-(k-r); return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r; }
// yuva: taşın kalktığı yer. Kare, tabanın altından dışa açılan koyu bir oyuğa döner; ortasında taşın ince taban izi kalır
void yuva(inout vec3 kare, vec4 d, float a, float uYonA, inout float mine){
  if(a<=0.001) return; { vec3 c=d.r<0.0?uVurgu:d.rgb; float w=0.0; ${STIL.kare===1?'w=0.62*a;':STIL.kare===2?'{ vec2 y=vec2(cos(uYonA),sin(uYonA)); float u=dot(yp,y)/(abs(y.x)+abs(y.y))+0.5; w=0.88*a*smoothstep(0.02,0.95,u); }':'w=smoothstep(0.004,-0.004,abs(yuvar(yp,0.430,0.06))-0.026)*a;'} kare=mix(kare,c,w); mine=max(mine,w); return; } float s=yuvar(yp,0.452,0.05), r=length(yp), ac=smoothstep(0.0,-0.03,r-(0.24+0.46*a)), m=smoothstep(0.004,-0.004,s)*ac; vec3 dip=d.r<0.0?mix(uKoyu,uDerin,0.72):d.rgb*0.42;
  vec2 isikYon=normalize(vec2(0.85,-0.53)); float duvar=smoothstep(-0.13,0.0,s), g=dot(normalize(yp+1e-4),isikYon); /* oyuğun ışığa yakın duvarı gölgede, karşı duvarı aydınlık */
  vec3 ton=dip*(1.0-0.55*duvar*max(g,0.0)+0.75*duvar*max(-g,0.0)); float iz=smoothstep(0.014,0.004,abs(r-0.31)); vec3 izR=d.r<0.0?uVur:mix(d.rgb*1.5+0.08,vec3(1.0,0.965,0.90),0.35); ton=mix(ton*(1.0-0.22*smoothstep(0.31,0.27,r)),izR,iz*0.9);
  float dis=smoothstep(0.004,-0.002,abs(s+0.012)-0.009); ton=mix(ton,izR,dis*0.75); kare=mix(kare,ton,m); mine=max(mine,m); }
// hamle izi: taşın ardından tahtaya işlenen, kuyruğu incelen çizgi; iniş bitince hedefe toplanır
float parcaIz(vec2 p, vec2 a, vec2 b, float s0, inout float boyu){ vec2 e=b-a; float l=max(length(e),1e-4), k=dot(p-a,e)/l, u=clamp(k,max(0.0,uIzP.x-s0),max(0.0,min(l,uIzP.y-s0))); boyu=s0+u; return uIzP.y<=s0||uIzP.x>=s0+l?9.0:length(p-a-e/l*u); }
void hamleIzi(inout vec3 kare, inout float mine){ if(uIzP.z<=0.001) return; float b1,b2,l1=length(uIzA.zw-uIzA.xy); vec2 p=vDw.xz; float d1=parcaIz(p,uIzA.xy,uIzA.zw,0.0,b1), d2=parcaIz(p,uIzA.zw,uIzC,l1,b2), bo=d1<d2?b1:b2, d=min(d1,d2), en=mix(0.035,0.12,clamp((bo-uIzP.x)/max(uIzP.y-uIzP.x,0.05),0.0,1.0)); vec3 r=uIzR.r<0.0?uVur:uIzR; float m=smoothstep(0.004,-0.004,d-en)*uIzP.z, c=smoothstep(0.004,-0.002,abs(d-en+0.012)-0.008)*uIzP.z; kare=mix(kare,r,m); kare=mix(kare,vec3(1.0,0.965,0.90),c*(uIzR.r<0.0?0.0:0.8)); mine=max(mine,m); }
void kat(inout vec3 kare, vec4 d, vec4 e, inout float mine){
  if(e.z>1.5){ /* hedef halkası: taşın tabanını çevreler */ float r=length(yp), h=smoothstep(0.004,-0.004,abs(r-0.425)-0.035)*step(fract(atan(yp.y,yp.x)/6.28318+0.5),d.a)*e.y, ic2=smoothstep(0.40,0.39,r)*0.30*e.y*d.a; kare=mix(kare,d.rgb,max(h,ic2)); mine=max(mine,h); return; }
  if(e.y+e.z+e.w<=0.001) return; vec2 y=vec2(cos(e.x),sin(e.x)); float s=${STIL.kare===3?'yuvar(yp,0.452,0.06)':'yuvar(yp,0.52,0.0)'}, boy=abs(y.x)+abs(y.y), u=dot(yp,y)/boy+0.5, uc=d.a*1.16-0.08; vec3 renk=d.r<0.0?uVurgu:d.rgb, cizgi=vec3(1.0,0.965,0.90), cerc=d.r<0.0?mix(uKoyu,uDerin,0.35):cizgi; /* açık karenin çerçevesi koyudur, açık tahtada da seçilir */
  float dolu=smoothstep(0.004,-0.004,s)*smoothstep(uc+0.03,uc-0.03,u)*e.y;
  float pah=smoothstep(-0.05,0.0,s); vec2 n=abs(yp.x)>abs(yp.y)?vec2(sign(yp.x),0.0):vec2(0.0,sign(yp.y)); vec3 ton=renk; /* ince pah: mine kareye oturur */
  ton+=cizgi*0.12*smoothstep(0.10,0.0,abs(u-uc))*step(d.a,0.995); /* dolarken önünde giden aydınlık kenar */
  kare=mix(kare,ton,dolu); mine=max(mine,dolu);
  float bant=smoothstep(0.004,-0.002,abs(s+0.030)-0.0125), aci=fract(atan(yp.x,-yp.y)/6.28318+0.5), kose=step(0.20,min(abs(yp.x),abs(yp.y)));
  float c=0.0*bant*max(kose*e.z,step(aci,e.w)*step(0.002,e.w)*e.y); kare=mix(kare,e.w>0.002?cerc:cizgi,c*0.92); mine=max(mine,c); }`;
export function setKur(sahne, R) {
  // fon: zemin ile duvar dikişsiz; tek renk ışık geçişi
  const fon = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: 'void main(){ gl_Position=vec4(position.xy,1.0,1.0); }', fragmentShader: `${FON} void main(){ gl_FragColor=vec4(fon(gl_FragCoord.xy),1.0); }` })); fon.frustumCulled = false; fon.renderOrder = -10; sahne.add(fon);
  const golge = new THREE.Mesh(new THREE.PlaneGeometry(70, 70).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.62, depthWrite: false })); golge.position.y = -0.5; golge.receiveShadow = true; golge.renderOrder = -9; sahne.add(golge);
  // tahta: lake blok, ince oluk
  const m = new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.2, envMapIntensity: 0.5 });
  m.onBeforeCompile = (sh) => {
    isikYamasi(sh, '1.0');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 uAcik,uKoyu,uHat,uVur; uniform float uKis; uniform sampler2D uKare,uAyna; uniform vec2 uTit; uniform vec3 uVurgu; uniform vec4 uIzA; uniform vec2 uIzC; uniform vec3 uIzP,uIzR; vec2 yp; vec4 kv; float ic,oluk,mine;`).replace('void main() {', `${MINE}\nvoid main() {`)
      .replace('#include <color_fragment>', `vec2 g=vDw.xz+4.0, id=clamp(floor(g),0.0,7.0); yp=g-id-0.5; vec2 al=abs(vDw.xz); ic=step(max(al.x,al.y),4.0)*step(-0.004,vDw.y); float ke=max(abs(yp.x),abs(yp.y)); oluk=smoothstep(0.487,0.4955,ke)*ic; kv=texelFetch(uKare,ivec2(id),0);
        vec3 kare=mix(uAcik,uKoyu,mod(id.x+id.y,2.0)); 
        mine=0.0; { ivec2 k=ivec2(id); yuva(kare,texelFetch(uKare,k+ivec2(0,8),0),kv.b,texelFetch(uKare,k+ivec2(0,16),0).x,mine); hamleIzi(kare,mine); kat(kare,texelFetch(uKare,k+ivec2(0,8),0),texelFetch(uKare,k+ivec2(0,16),0),mine); kat(kare,texelFetch(uKare,k+ivec2(0,24),0),texelFetch(uKare,k+ivec2(0,32),0),mine); }
        diffuseColor.rgb=mix(uKoyu*0.80,kare,ic); diffuseColor.rgb*=1.0-0.55*oluk; { float e=max(al.x,al.y), c=smoothstep(4.045,4.052,e)*smoothstep(4.082,4.075,e)*step(-0.004,vDw.y); diffuseColor.rgb=mix(diffuseColor.rgb,uVur,c*0.8); } /* tahtanın çevresinde ince kakma çizgi */`)
      .replace('#include <opaque_fragment>', `{ float u=step(0.9,normalize((vec4(normal,0.0)*viewMatrix).xyz).y); float fr=0.035+0.55*pow(1.0-clamp(normalize(cameraPosition-vDw).y,0.0,1.0),3.6); vec2 q=gl_FragCoord.xy/uOlcu; q.x=1.0-q.x; vec4 ay=texture2D(uAyna,q+uTit); outgoingLight=mix(outgoingLight,ay.rgb/max(ay.a,0.01),ay.a*fr*u);
        float dx=vDw.x+3.5, on=uHat.z>0.5?smoothstep(uHat.x+0.15,uHat.x-0.5,vDw.z):smoothstep(uHat.x-0.15,uHat.x+0.5,vDw.z); outgoingLight+=mix(diffuseColor.rgb,uAcik,0.45)*${KREM}*uHat.y*on*ic*1.35*smoothstep(0.52,0.47,abs(dx))*(1.0-mine)*(1.0-0.75*smoothstep(0.3,0.8,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)))); outgoingLight*=1.0-uKis*(1.0-kv.g*ic)*0.52; }\n#include <opaque_fragment>`);
  };
  const blok = new THREE.Mesh(new RoundedBoxGeometry(8.7, 0.5, 8.7, 5, 0.07), m); blok.position.y = -0.25; blok.receiveShadow = blok.castShadow = true; sahne.add(blok);
  const harf = (s, x, z) => { const c = tuval(96, 96), g = c.getContext('2d'); g.font = '700 74px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(s, 48, 53); const q = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, m: { value: new THREE.CanvasTexture(c) } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }', fragmentShader: 'varying vec2 u; uniform sampler2D m; uniform vec3 uAcik; void main(){ gl_FragColor=vec4(uAcik*0.9,texture2D(m,u).a*0.85); }' })); q.position.set(x, 0.003, z); sahne.add(q); return q; };
  for (let i = 0; i < 8; i++) { harf('hgfedcba'[i], i - 3.5, 4.18); harf(String(i + 1), -4.18, i - 3.5); }
  // her set için kendi yansıma ortamı: geniş yumuşak kutu ışıklar, duvarın rengi
  const pm = new THREE.PMREMGenerator(R), ORTAM = Object.fromEntries(Object.entries(SETLER).map(([ad, [f, , , d]]) => { const s = new THREE.Scene(), renk = new THREE.Color(f); s.background = renk.clone().lerp(new THREE.Color(d), 0.35); const kutu = (c, k, w, h, p) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); q.position.set(...p); q.lookAt(0, 0, 0); s.add(q); };
    kutu('#fff6ea', 11, 3.2, 9, [-10, 5, -4]); kutu('#ffffff', 7, 2.0, 9, [10, 5, 3]); kutu('#fff6ea', 5, 7, 3, [2, 11, 2]); kutu('#ffffff', 5, 1.4, 8, [-6, 4, 10]); kutu('#ffffff', 4, 1.4, 8, [7, 4, -9]); const z = new THREE.Mesh(new THREE.CircleGeometry(20, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: renk.clone().multiplyScalar(0.6) })); z.position.y = -3; s.add(z); return [ad, pm.fromScene(s, 0.01).texture]; }));
  // ışıklar
  const ana = new THREE.SpotLight('#fff1de', 4.7, 0, 0.55, 0.7, 0); ana.castShadow = true; ana.shadow.mapSize.set(2048, 2048); Object.assign(ana.shadow, { bias: -0.0004, normalBias: 0.03, radius: 2 }); ana.shadow.camera.near = 5; ana.shadow.camera.far = 32;
  const dolgu = [0, 1].map(() => { const l = new THREE.DirectionalLight('#ffffff', 0.85); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left: -6.6, right: 6.6, top: 6.6, bottom: -6.6, near: 1, far: 30 }); Object.assign(l.shadow, { bias: -0.0012, normalBias: 0.05, radius: 3 }); return l; }); [ana, ...dolgu].forEach((l) => { l.layers.enable(1); sahne.add(l, l.target); });
  const kale = new THREE.SpotLight('#fff0d6', 0, 0, 0.085, 0.6, 0); kale.position.set(-3.5, 14, 4.6); kale.target.position.set(-3.5, 0.4, 3.5); kale.layers.enable(1); sahne.add(kale, kale.target);
  const h = THREE.DataUtils.toHalfFloat, D = U.uKare.value;
  return {
    renk(ad) { const [f, a, k, d, v] = RENK[ad]; U.uFon.value.copy(f); U.uAcik.value.copy(a); U.uKoyu.value.copy(k); U.uDerin.value.copy(d); U.uVur.value.copy(v); U.uVurgu.value.copy(VURGU[ad]); golge.material.color.setRGB(d.x * 0.35, d.y * 0.35, d.z * 0.35); sahne.environment = ORTAM[ad]; sahne.environmentIntensity = 0.95; dolgu.forEach((l) => l.color.setRGB(0.62 + 0.38 * f.x, 0.62 + 0.38 * f.y, 0.62 + 0.38 * f.z)); },
    isik(i, N, jx, jz, kaleK) { const a = 122 * Math.PI / 180, el = 0.80; ana.target.position.set(0, 0, 0); ana.position.set(Math.sin(a) * Math.cos(el) * 19 + jx, 19 * Math.sin(el), Math.cos(a) * Math.cos(el) * 19 + jz); /* ışık dünyada sabit: kamera gezerken gölgeler kaymaz */ kale.intensity = 5 * kaleK;
      dolgu.forEach((l, k) => { const j = i * 2 + k, y = Math.sqrt(1 - ((j + 0.5) / (2 * N)) * 0.93), q = Math.sqrt(1 - y * y), b = j * 2.399963 + 0.4; l.position.set(q * Math.cos(b) * 15, y * 15, q * Math.sin(b) * 15); }); },
    iz(k) { U.uIzP.value.set(0, 0, 0); if (!k) return; const [a, c, d] = k.nokta; U.uIzA.value.set(a.x, a.z, c.x, c.z); U.uIzC.value.set(d.x, d.z); U.uIzP.value.set(k.bas, k.son, k.say); const r = k.renk ? dogrusal(k.renk) : null; U.uIzR.value.set(...(r ? [r.r, r.g, r.b] : [-1, 0, 0])); },
    kareler(b, adlar, odakta) { // b: boya.mjs
      const yaz = (kat, i, v) => v.forEach((x, j) => { D.image.data[(kat * 64 + i) * 4 + j] = h(x); }), YOK = [0, 0, 0, 0];
      adlar.forEach((n, i) => { const q = b[n]; yaz(0, i, [q?.iz ?? 0, +odakta(n), q?.yuva ?? 0, 0]); [q?.alt, q?.ust].forEach((k, j) => { if (!k) { yaz(1 + 2 * j, i, YOK); yaz(2 + 2 * j, i, YOK); return; } const c = k.renk ? dogrusal(k.renk) : null; yaz(1 + 2 * j, i, [...(c ? [c.r, c.g, c.b] : [-1, 0, 0]), k.sil]); yaz(2 + 2 * j, i, [Math.atan2(k.yon[1], k.yon[0]), k.dolu, k.kose, k.cerceve]); }); }); D.needsUpdate = true;
    },
  };
}
