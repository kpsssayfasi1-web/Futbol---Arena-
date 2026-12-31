// Stüdyo: tek renk fon, lake tahta, ana ışık + yumuşak dolgu
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { SETLER, clamp } from './hikaye.mjs';
import { DENEME } from './deneme.mjs';
const VURGU = Object.fromEntries(Object.entries({ safran: '#17868f', kirmizi: '#5b0d2a', zumrut: '#35b6cc', kobalt: '#45cfe8', bordo: '#f3e6d6' }).map(([k, h]) => [k, new THREE.Color(h)])); // sıradan hamlenin kare rengi
export const W = 1080, H = 1920, KAT = +(new URLSearchParams(globalThis.location?.search).get('kat') || 1), GW = Math.round(W * KAT), GH = Math.round(H * KAT); // W, H: tasarım ölçüsü; GW, GH: çizilen piksel
export const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const zar = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const dogrusal = (h) => new THREE.Color(h);
const RENK = Object.fromEntries(Object.entries(SETLER).map(([k, v]) => [k, v.map((h) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); })]));
const KAT_SAYISI = 5; // kare dokusunun katları: durum [-, odak, çıkış, -], alt renk+ilerleme, alt yön+saydamlık+halka, üst renk+ilerleme, üst yön+saydamlık+halka
const kareDoku = () => { const t = new THREE.DataTexture(new Uint16Array(8 * 8 * KAT_SAYISI * 4), 8, 8 * KAT_SAYISI, THREE.RGBAFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };
export const U = { uFon: { value: new THREE.Vector3() }, uAcik: { value: new THREE.Vector3() }, uKoyu: { value: new THREE.Vector3() }, uDerin: { value: new THREE.Vector3() }, uKare: { value: kareDoku() }, uAyna: { value: null }, uOlcu: { value: new THREE.Vector2(GW, GH) }, uTit: { value: new THREE.Vector2() }, uHat: { value: new THREE.Vector3() }, uKis: { value: 0 }, uVur: { value: new THREE.Vector3() }, uVurgu: { value: new THREE.Color() }, };
export const KREM = 'vec3(1.0,0.90,0.76)';
const FON = `uniform vec3 uFon,uDerin; uniform vec2 uOlcu; vec3 fon(vec2 f){ vec2 p=(f/uOlcu-vec2(0.5,0.60))*vec2(0.92,1.05); float r=length(p); vec3 c=mix(uFon*1.22+0.015,uFon,smoothstep(0.0,0.34,r)); return mix(c,uDerin,smoothstep(0.26,0.86,r)); }`;
// ana ışık (spot) parlar; dolgu ışıkları (yönlü) yalnızca yayınık aydınlatır, parlama noktası üretmez
export function isikYamasi(sh, ao) {
  const k = THREE.ShaderChunk.lights_fragment_begin, a = k.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), b = k.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )'); if (a < 0 || b < 0) throw new Error('three ışık bölümü değişmiş');
  Object.assign(sh.uniforms, U); sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', `${k.slice(0, a)}\nvec3 _p=reflectedLight.directSpecular;\n${k.slice(a, b)}\nreflectedLight.directSpecular=_p;\n${k.slice(b)}`)
    .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse*=0.5*(${ao}); reflectedLight.directDiffuse*=mix(1.0,${ao},0.45); reflectedLight.indirectSpecular*=mix(0.25,1.0,${ao});`).replace('#include <common>', `#include <common>\nvarying vec3 vDw; ${FON}`);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDw;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec4 dw=vec4(position,1.0);\n#ifdef USE_INSTANCING\n dw=instanceMatrix*dw;\n#endif\n vDw=(modelMatrix*dw).xyz; }');
}
// karelerin boyası. d: [renk (x<0: setin vurgu rengi), ilerleme], e: [yön açısı, saydamlık, halka kalınlığı]. Işığı tahtayla birlikte alır, parlamaz
const BOYA = `vec3 boyaRenk(vec4 d){ return d.r<0.0?uVurgu:d.rgb; } float boyunca(float a){ vec2 y=vec2(cos(a),sin(a)); return dot(yp,y)/(abs(y.x)+abs(y.y))+0.5; } /* 0: karenin geldiği yandaki ucu, 1: gittiği yandaki */
void cikis(inout vec3 kare, vec4 d, float aci, float k, inout float boyali){ if(k<=0.001) return; float u=boyunca(aci), w=mix(0.16,0.94,smoothstep(0.08,0.82,u))*smoothstep(0.0,0.25,k*1.25-(1.0-u)*0.25)*k; kare=mix(kare,boyaRenk(d),w); boyali=max(boyali,w); }
/* a: ilerleme 0..1 */
void dalga(inout vec3 kare, vec4 d, float aci, float k, float a, inout float boyali){ if(k<=0.001||a<=0.0) return; vec2 y=vec2(cos(aci),sin(aci)); float yan=dot(yp,vec2(-y.y,y.x)), u=boyunca(aci), s=1.0-a, g=1.0-s*s*s; /* renk dalga gibi gidilen yöne akar, kenara çarpıp durulur */
  float kabarik=0.055*s*sin(yan*9.0+a*9.0)+0.03*s*sin(yan*17.0-a*14.0), on=u-(g*1.35-0.12)+kabarik, dolu=smoothstep(0.012,-0.012,on), kuyruk=mix(1.0,mix(0.10,0.95,smoothstep(0.05,0.85,u)),smoothstep(0.35,1.0,a)), kopuk=smoothstep(0.045,0.0,abs(on+0.02))*s; float w=dolu*kuyruk*k; vec3 r=boyaRenk(d);
  float bant=0.10*smoothstep(0.30,0.0,abs(fract(u*2.2-g*2.4+kabarik*2.0)-0.5))*s; kare=mix(kare,mix(r,vec3(1.0),0.55*kopuk+bant),max(w,kopuk*dolu*k)); boyali=max(boyali,w); }
void cukur(inout vec3 kare, vec4 d, float k, float a, inout float boyali){ if(a<=0.0) return; if(a<1.0){ kare=uKoyu*0.10; boyali=1.0; return; } float w=min(0.94,1.2*k); kare=mix(kare,boyaRenk(d),w); boyali=max(boyali,w); }
void cerceve(inout vec3 kare, vec4 d, float aci, float k, float a, inout float boyali){ if(k<=0.001||a<=0.0) return; float u=boyunca(aci), ke=max(abs(yp.x),abs(yp.y)), cz=smoothstep(0.0,0.6,a), ic2=smoothstep(0.35,1.0,a); /* iki çizgi kenarlardan koşup gidilen yanda birleşir, sonra içi dolar */
  float h=smoothstep(0.006,-0.006,abs(ke-0.425)-0.042)*smoothstep(0.02,-0.02,u-cz*1.05), ici=smoothstep(0.386,0.378,ke)*mix(0.12,0.74,smoothstep(0.0,1.0,u))*smoothstep(0.0,0.3,ic2*1.3-(1.0-u)*0.3); float w=max(h*0.98,ici)*k; kare=mix(kare,boyaRenk(d),w); boyali=max(boyali,w); }
void kat(inout vec3 kare, vec4 d, vec4 e, inout float boyali){ if(e.y<=0.001) return; vec3 r=boyaRenk(d);
  if(e.z>0.0){ /* hedef halkası: okun değdiği yerden iki yana açılıp arkada kapanır */ vec2 y=vec2(cos(e.x),sin(e.x)); float uz=length(yp), acik=acos(clamp(dot(yp/max(uz,1e-4),-y),-1.0,1.0))/3.14159, h=smoothstep(0.005,-0.005,abs(uz-0.415)-e.z)*smoothstep(0.01,-0.01,acik-d.a*1.02)*e.y; kare=mix(kare,r,max(h,smoothstep(0.415,0.405,uz)*0.34*e.y*d.a)); boyali=max(boyali,h); return; }
  float uc=d.a*1.16-0.08, u=boyunca(e.x), w=smoothstep(uc+0.05,uc-0.05,u)*e.y; kare=mix(kare,r,w); boyali=max(boyali,w); }`;
export function setKur(sahne, R) {
  // fon: zemin ile duvar dikişsiz; tek renk ışık geçişi
  const fon = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: 'void main(){ gl_Position=vec4(position.xy,1.0,1.0); }', fragmentShader: `${FON} void main(){ gl_FragColor=vec4(fon(gl_FragCoord.xy),1.0); }` })); fon.frustumCulled = false; fon.renderOrder = -10; sahne.add(fon);
  const golge = new THREE.Mesh(new THREE.PlaneGeometry(70, 70).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.62, depthWrite: false })); golge.position.y = -0.5; golge.receiveShadow = true; golge.renderOrder = -9; sahne.add(golge);
  // tahta: lake blok, ince oluk
  const m = new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.2, envMapIntensity: 0.5 });
  m.onBeforeCompile = (sh) => {
    isikYamasi(sh, '1.0');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 uAcik,uKoyu,uHat,uVur; uniform float uKis; uniform sampler2D uKare,uAyna; uniform vec2 uTit; uniform vec3 uVurgu; vec2 yp; vec4 kv; float ic,oluk,boyali;`).replace('void main() {', `${BOYA}\nvoid main() {`)
      .replace('#include <color_fragment>', `vec2 g=vDw.xz+4.0, id=clamp(floor(g),0.0,7.0); yp=g-id-0.5; vec2 al=abs(vDw.xz); ic=step(max(al.x,al.y),4.0)*step(-0.004,vDw.y); float ke=max(abs(yp.x),abs(yp.y)); oluk=smoothstep(0.487,0.4955,ke)*ic; kv=texelFetch(uKare,ivec2(id),0);
        vec3 kare=mix(uAcik,uKoyu,mod(id.x+id.y,2.0)); 
        boyali=0.0; { ivec2 k=ivec2(id); vec4 d=texelFetch(uKare,k+ivec2(0,8),0), e=texelFetch(uKare,k+ivec2(0,16),0); ${['cikis(kare,d,e.x,kv.b,boyali)', 'dalga(kare,d,e.x,kv.b,kv.r,boyali)', 'cukur(kare,d,kv.b,kv.r,boyali)', 'cerceve(kare,d,e.x,kv.b,kv.r,boyali)'][DENEME.kare]}; kat(kare,d,e,boyali); kat(kare,texelFetch(uKare,k+ivec2(0,24),0),texelFetch(uKare,k+ivec2(0,32),0),boyali); }
        diffuseColor.rgb=mix(uKoyu*0.80,kare,ic); diffuseColor.rgb*=1.0-0.55*oluk; { float e=max(al.x,al.y), c=smoothstep(4.045,4.052,e)*smoothstep(4.082,4.075,e)*step(-0.004,vDw.y); diffuseColor.rgb=mix(diffuseColor.rgb,uVur,c*0.8); } /* tahtanın çevresinde ince kakma çizgi */`)
      .replace('#include <opaque_fragment>', `{ float u=step(0.9,normalize((vec4(normal,0.0)*viewMatrix).xyz).y); float fr=0.035+0.55*pow(1.0-clamp(normalize(cameraPosition-vDw).y,0.0,1.0),3.6); vec2 q=gl_FragCoord.xy/uOlcu; q.x=1.0-q.x; vec4 ay=texture2D(uAyna,q+uTit); outgoingLight=mix(outgoingLight,ay.rgb/max(ay.a,0.01),ay.a*fr*u);
        float dx=vDw.x+3.5, on=uHat.z>0.5?smoothstep(uHat.x+0.15,uHat.x-0.5,vDw.z):smoothstep(uHat.x-0.15,uHat.x+0.5,vDw.z); outgoingLight+=mix(diffuseColor.rgb,uAcik,0.45)*${KREM}*uHat.y*on*ic*1.35*smoothstep(0.52,0.47,abs(dx))*(1.0-boyali)*(1.0-0.75*smoothstep(0.3,0.8,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)))); outgoingLight*=1.0-uKis*(1.0-kv.g*ic)*0.52; }\n#include <opaque_fragment>`);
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
    kareler(b, adlar, odakta) { // b: boya.mjs
      const yaz = (kat, i, v) => v.forEach((x, j) => { D.image.data[(kat * 64 + i) * 4 + j] = h(x); }), YOK = [0, 0, 0, 0];
      adlar.forEach((n, i) => { const q = b[n]; yaz(0, i, [DENEME.kare === 2 ? q?.don ?? 0 : clamp(((q?.yas ?? 0) - 0.35 * (q?.sure ?? 1)) / 0.85), +odakta(n), q?.cikis ?? 0, 0]); [q?.alt, q?.ust].forEach((k, j) => { if (!k) { yaz(1 + 2 * j, i, YOK); yaz(2 + 2 * j, i, YOK); return; } const c = k.renk ? dogrusal(k.renk) : null; yaz(1 + 2 * j, i, [...(c ? [c.r, c.g, c.b] : [-1, 0, 0]), k.sil]); yaz(2 + 2 * j, i, [Math.atan2(k.yon[1], k.yon[0]), k.dolu, k.halka, 0]); }); }); D.needsUpdate = true;
    },
  };
}
