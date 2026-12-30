// Stüdyo: tek renk fon, lake tahta, ana ışık + yumuşak dolgu
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { SETLER as S0, KADRAJ } from './hikaye.mjs';
import { STIL } from './stil.mjs';
const SETLER = STIL ? { ...S0, stil: STIL.set } : S0;
export const DAMAR = 'float dn(vec3 p){ return fract(sin(dot(floor(p),vec3(127.1,311.7,74.7)))*43758.5453); } float dg(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(mix(dn(i),dn(i+vec3(1,0,0)),f.x),mix(dn(i+vec3(0,1,0)),dn(i+vec3(1,1,0)),f.x),f.y),mix(mix(dn(i+vec3(0,0,1)),dn(i+vec3(1,0,1)),f.x),mix(dn(i+vec3(0,1,1)),dn(i+vec3(1,1,1)),f.x),f.y),f.z); } float damar(vec3 p){ float h=dg(p*vec3(3.0,3.0,0.5))*1.6; return 0.74+0.22*(0.5+0.5*sin((p.x*2.2+h)*9.0))+0.20*dg(p*vec3(46.0,46.0,2.2)); }';
export const { W, H } = KADRAJ[new URLSearchParams(location.search).get('kadraj') ?? 'dikey'];
export const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const zar = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const RENK = Object.fromEntries(Object.entries(SETLER).map(([k, v]) => [k, v.map((h) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); })]));
const kareDoku = () => { const t = new THREE.DataTexture(new Uint16Array(256), 8, 8, THREE.RGBAFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };
export const U = { uFon: { value: new THREE.Vector3() }, uAcik: { value: new THREE.Vector3() }, uKoyu: { value: new THREE.Vector3() }, uDerin: { value: new THREE.Vector3() }, uKare: { value: kareDoku() }, uAyna: { value: null }, uOlcu: { value: new THREE.Vector2(W, H) }, uTit: { value: new THREE.Vector2() }, uHat: { value: new THREE.Vector3() }, uKis: { value: 0 }, uVur: { value: new THREE.Vector3() } };
export const KREM = 'vec3(1.0,0.90,0.76)';
const FON = `uniform vec3 uFon,uDerin; uniform vec2 uOlcu; vec3 fon(vec2 f){ vec2 p=(f/uOlcu-vec2(0.5,0.60))*vec2(0.92,1.05); float r=length(p); vec3 c=mix(uFon*1.22+0.015,uFon,smoothstep(0.0,0.34,r)); return mix(c,uDerin,smoothstep(0.26,0.86,r)); }`;
// ana ışık (spot) parlar; dolgu ışıkları (yönlü) yalnızca yayınık aydınlatır, parlama noktası üretmez
export function isikYamasi(sh, ao) {
  const k = THREE.ShaderChunk.lights_fragment_begin, a = k.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), b = k.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )'); if (a < 0 || b < 0) throw new Error('three ışık bölümü değişmiş');
  Object.assign(sh.uniforms, U); sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', `${k.slice(0, a)}\nvec3 _p=reflectedLight.directSpecular;\n${k.slice(a, b)}\nreflectedLight.directSpecular=_p*(1.0-0.88*smoothstep(0.86,0.98,(vec4(normal,0.0)*viewMatrix).y)); // yatay yüzeylerde ışık patlamaz
\n${k.slice(b)}`)
    .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse*=0.5*(${ao}); reflectedLight.directDiffuse*=mix(1.0,${ao},0.45); reflectedLight.indirectSpecular*=mix(0.25,1.0,${ao});`).replace('#include <common>', `#include <common>\nvarying vec3 vDw; ${FON}`);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDw;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec4 dw=vec4(position,1.0);\n#ifdef USE_INSTANCING\n dw=instanceMatrix*dw;\n#endif\n vDw=(modelMatrix*dw).xyz; }');
}
export function setKur(sahne, R) {
  // fon: zemin ile duvar dikişsiz; tek renk ışık geçişi
  const fon = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: 'void main(){ gl_Position=vec4(position.xy,1.0,1.0); }', fragmentShader: `${FON} void main(){ gl_FragColor=vec4(fon(gl_FragCoord.xy),1.0); }` })); fon.frustumCulled = false; fon.renderOrder = -10; sahne.add(fon);
  const golge = new THREE.Mesh(new THREE.PlaneGeometry(70, 70).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.62, depthWrite: false })); golge.position.y = -0.5; golge.receiveShadow = true; golge.renderOrder = -9; sahne.add(golge);
  // tahta: lake blok, ince oluk
  const m = new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.2, envMapIntensity: 0.5 });
  m.onBeforeCompile = (sh) => {
    isikYamasi(sh, '1.0');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uAcik,uKoyu,uHat,uVur; uniform float uKis; uniform sampler2D uKare,uAyna; uniform vec2 uTit; vec2 yp; vec4 kv; float ic,oluk; ' + (STIL?.damar ? DAMAR : ''))
      .replace('#include <color_fragment>', `vec2 g=vDw.xz+4.0, id=clamp(floor(g),0.0,7.0); yp=g-id-0.5; vec2 al=abs(vDw.xz); ic=step(max(al.x,al.y),4.0)*step(-0.004,vDw.y); float ke=max(abs(yp.x),abs(yp.y)); oluk=smoothstep(0.487,0.4955,ke)*ic; kv=texelFetch(uKare,ivec2(id),0);
        vec3 kare=mix(uAcik,uKoyu,mod(id.x+id.y,2.0)); kare=mix(kare,uVur,kv.r*0.86);
        kare=mix(kare,uVur*1.1,kv.b*smoothstep(0.40,0.41,ke)*smoothstep(0.482,0.472,ke));
        diffuseColor.rgb=mix(uKoyu*0.80,kare,ic); diffuseColor.rgb*=1.0-0.55*oluk; ${STIL?.damar ? 'diffuseColor.rgb*=damar(ic>0.5?vec3(yp.x+dn(vec3(id,1.0))*7.0,dn(vec3(id,2.0))*5.0,yp.y+dn(vec3(id,3.0))*9.0):vDw.zyx*vec3(1.0,1.0,0.6));' : ''}`)
      .replace('#include <opaque_fragment>', `{ float u=step(0.9,normalize((vec4(normal,0.0)*viewMatrix).xyz).y); float fr=0.035+0.55*pow(1.0-clamp(normalize(cameraPosition-vDw).y,0.0,1.0),3.6); vec2 q=gl_FragCoord.xy/uOlcu; q.x=1.0-q.x; vec4 ay=texture2D(uAyna,q+uTit); outgoingLight=mix(outgoingLight,ay.rgb/max(ay.a,0.01),ay.a*fr*u);
        float dx=vDw.x+3.5, on=uHat.z>0.5?smoothstep(uHat.x+0.15,uHat.x-0.5,vDw.z):smoothstep(uHat.x-0.15,uHat.x+0.5,vDw.z); outgoingLight+=mix(diffuseColor.rgb,uAcik,0.45)*${KREM}*uHat.y*on*ic*1.35*smoothstep(0.52,0.47,abs(dx))*(1.0-kv.r)*(1.0-0.75*smoothstep(0.3,0.8,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)))); outgoingLight*=1.0-uKis*(1.0-kv.g*ic)*0.52; outgoingLight*=1.0-0.93*kv.a*ic; }\n#include <opaque_fragment>`);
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
  const h = THREE.DataUtils.toHalfFloat, D = U.uKare.value;
  return {
    renk([once, yeni, g]) { const ad = g < 0.5 ? once : yeni, [f, a, k, d, v] = RENK[once].map((c, i) => c.clone().lerp(RENK[yeni][i], g)); U.uFon.value.copy(f); U.uAcik.value.copy(a); U.uKoyu.value.copy(k); U.uDerin.value.copy(d); U.uVur.value.copy(v); golge.material.color.setRGB(d.x * 0.35, d.y * 0.35, d.z * 0.35); sahne.environment = ORTAM[ad]; sahne.environmentIntensity = 0.95; dolgu.forEach((l) => l.color.setRGB(0.62 + 0.38 * f.x, 0.62 + 0.38 * f.y, 0.62 + 0.38 * f.z)); },
    isik(i, N, jx, jz) { ana.position.set(-9.5 + jx, 12.5, -5.5 + jz); // ışık odada sabittir; kamera dönünce gölge dönmez
      dolgu.forEach((l, k) => { const j = i * 2 + k, y = Math.sqrt(1 - ((j + 0.5) / (2 * N)) * 0.93), q = Math.sqrt(1 - y * y), b = j * 2.399963 + 0.4; l.position.set(q * Math.cos(b) * 15, y * 15, q * Math.sin(b) * 15); }); },
    kareler(sq, adlar) { adlar.forEach((n, i) => { D.image.data[i * 4] = h(sq[n][0]); D.image.data[i * 4 + 1] = h(sq[n][1]); D.image.data[i * 4 + 2] = h(sq[n][2]); D.image.data[i * 4 + 3] = h(sq[n][3]); }); D.needsUpdate = true; },
  };
}
