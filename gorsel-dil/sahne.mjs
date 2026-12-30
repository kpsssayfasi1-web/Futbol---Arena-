// Chesslab görsel dili: tek kare çizer. Her kare N alt karenin ortalamasıdır (yumuşak gölge, köşe karartması, kenar yumuşatma, odak).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { takim } from './taslar.mjs';
import { katman } from './katman.mjs';
import { KARELER, PALET, ISARET } from './kareler.mjs';
const RAD = Math.PI / 180, ALTIN = Math.PI * (3 - Math.sqrt(5));
await Promise.all(['700 40px Poppins', '800 40px Poppins'].map((f) => document.fonts.load(f, 'AŞĞİış')));
const logo = await new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = 'yazi/logo.png'; });
const TAS = await takim(), R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
R.setPixelRatio(1); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace;
const TAKIM_GEO = new Set(Object.values(TAS).flatMap((t) => [t.govde, t.pirinc]));
export const KAMERA = { az: 0, el: 63, d: 44, x: 0, y: 0, z: 0, kay: 0, kayX: 0, ap: 0 };
const renk = (h) => new THREE.Color(h);
{ // three'nin yönlü ışık döngüsünde ilk ışık (ana) parlar, dolgu ışıkları yalnız yayınık aydınlatır
  const k = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );', b = THREE.ShaderChunk.lights_fragment_begin, i = b.indexOf('NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), j = b.indexOf(k, i); if (i < 0 || j < 0) throw new Error('three ışık bölümü değişmiş');
  THREE.ShaderChunk.lights_fragment_begin = b.slice(0, j) + `
		#if UNROLLED_LOOP_INDEX > 0
			{ vec3 _s=reflectedLight.directSpecular;
#ifdef USE_CLEARCOAT
vec3 _c=clearcoatSpecularDirect;
#endif
 ${k} reflectedLight.directSpecular=_s;
#ifdef USE_CLEARCOAT
clearcoatSpecularDirect=_c;
#endif
 }
		#else
			${k}
		#endif` + b.slice(j + k.length);
}

function ortam(p) { // stüdyo: geniş yumuşak kutu ışıklar, zemin renginde boşluk
  const s = new THREE.Scene(); s.background = renk(p.zemin).multiplyScalar(0.6);
  const kutu = (c, k, w, h, yer) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: renk(c).multiplyScalar(k), side: THREE.DoubleSide })); q.position.set(...yer); q.lookAt(0, 0, 0); s.add(q); };
  kutu('#fff3e2', 9, 4, 9, [-9, 7, -3]); kutu('#ffffff', 4, 2, 9, [10, 5, 1]); kutu('#ffffff', 3, 8, 2, [0, 7, 9]);
  const pm = new THREE.PMREMGenerator(R), t = pm.fromScene(s, 0.02).texture; pm.dispose(); return t;
}
const gurultu = `float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`;
function tahta(sahne, K, p) {
  const kare = new THREE.DataTexture(new Uint8Array(256), 8, 8); kare.magFilter = kare.minFilter = THREE.NearestFilter;
  (K.son || []).forEach((s, i) => { const [x, z] = yer(s, K.yon); kare.image.data[(Math.round(z + 3.5) * 8 + Math.round(x + 3.5)) * 4] = i % 2 ? 255 : 150; }); kare.needsUpdate = true;
  const m = new THREE.MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.35, envMapIntensity: 0.35 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uA: { value: renk(p.acik) }, uK: { value: renk(p.koyu) }, uC: { value: renk(p.cerceve) }, uSA: { value: renk(p.sonAcik) }, uSK: { value: renk(p.sonKoyu) }, uKare: { value: kare } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vD;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=(modelMatrix*vec4(position,1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vD; uniform vec3 uA,uK,uC,uSA,uSK; uniform sampler2D uKare; ${gurultu}`).replace('#include <color_fragment>', `
      vec2 g=vD.xz+4.0,id=clamp(floor(g),0.0,7.0),yp=g-id-0.5; float ic=step(max(abs(vD.x),abs(vD.z)),4.0)*step(-0.004,vD.y);
      float kk=mod(id.x+id.y,2.0); vec3 c=mix(uA,uK,kk); float l=texelFetch(uKare,ivec2(id),0).r; c=mix(c,mix(uSA,uSK,kk),l);
      float dz=gn(vD.xz*vec2(3.0,38.0)+id*17.0)*0.6+gn(vD.xz*vec2(9.0,120.0)+id*31.0)*0.4; c*=0.965+0.07*dz*(0.5+hh(id+3.0));
      float ke=max(abs(yp.x),abs(yp.y)); c*=1.0-0.35*smoothstep(0.492,0.498,ke)*ic;
      float hat=smoothstep(0.012,0.006,abs(max(abs(vD.x),abs(vD.z))-4.075))*step(-0.004,vD.y);
      diffuseColor.rgb=mix(uC,c,ic); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.72,0.50,0.22),hat);`);
  };
  const b = new THREE.Mesh(new RoundedBoxGeometry(8.62, 0.42, 8.62, 6, 0.06), m); b.position.y = -0.21; b.receiveShadow = b.castShadow = true; sahne.add(b);
  const sonHamle = (eski, yeni, k) => { kare.image.data.fill(0); [[eski, 1 - k], [yeni, k]].forEach(([c, o]) => (c || []).forEach((s, i) => { const [x, z] = yer(s, K.yon), j = (Math.round(z + 3.5) * 8 + Math.round(x + 3.5)) * 4; kare.image.data[j] = Math.min(255, kare.image.data[j] + (i % 2 ? 255 : 150) * o); })); kare.needsUpdate = true; };
  const harf = (s, x, z) => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.font = '700 66px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(s, 48, 52); const q = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: renk(p.acik), transparent: true, opacity: 0.75, depthWrite: false })); q.position.set(x, 0.004, z); sahne.add(q); };
  for (let i = 0; i < 8; i++) { const h = K.yon === 's' ? 7 - i : i; harf('abcdefgh'[h], i - 3.5, 4.19); harf(String(K.yon === 's' ? i + 1 : 8 - i), -4.19, i - 3.5); }
  return sonHamle;
}
const yer = (s, yon) => { const x = 'abcdefgh'.indexOf(s[0]) - 3.5, z = 4.5 - +s[1]; return yon === 's' ? [-x, -z] : [x, z]; };
function taslar(sahne, K, p) {
  const esya = {};
  const G = { w: new THREE.MeshPhysicalMaterial({ color: renk(p.beyaz), roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.18, envMapIntensity: 0.55 }), b: new THREE.MeshPhysicalMaterial({ color: renk(p.siyah), roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.8 }) };
  const pr = new THREE.MeshPhysicalMaterial({ color: renk('#e8b04a'), metalness: 0.35, roughness: 0.34, envMapIntensity: 1.1 });
  const yarikli = Object.fromEntries(['w', 'b'].map((c) => { const m = G[c].clone(); m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvY=position;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vY;').replace('#include <color_fragment>', '#include <color_fragment>\n{ float d=abs((vY.x+(vY.y-1.02))*0.7071); float y=smoothstep(0.030,0.022,d)*step(0.88,vY.y)*step(vY.y,1.17)*step(-0.02,vY.z); diffuseColor.rgb*=1.0-0.93*y; }'); }; m.customProgramCacheKey = () => 'yarik'; return [c, m]; }));
  K.fen.split(' ')[0].split('/').forEach((satir, r) => { let f = 0; for (const h of satir) { if (/\d/.test(h)) { f += +h; continue; } const t = h.toLowerCase(), c = h === t ? 'b' : 'w', s = 'abcdefgh'[f] + (8 - r), [x, z] = yer(s, K.yon), q = new THREE.Group();
    [[TAS[t].govde, TAS[t].yarik ? yarikli[c] : G[c]], [TAS[t].pirinc, pr]].forEach(([g, m]) => { if (!g) return; const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; q.add(o); });
    const kalk = K.kalkan?.[s]; q.position.set(x + (kalk?.[0] || 0), kalk?.[1] || 0, z + (kalk?.[2] || 0)); q.scale.setScalar(t === 'p' ? 1.1 : t === 'n' ? 1.13 : 1.08); q.rotation.y = t === 'n' ? (K.at ?? 0.25) * (f > 3 ? 1 : 1) + (f > 3 ? Math.PI : 0) * (K.atAyna ? 1 : 0) : 0; sahne.add(q); esya[s] = q; f++; } });
  return esya;
}
// işaretler: mat, düz, tahtanın yüzeyine basılı. Taşın altından geçer, ışımaz.
function isaretler(sahne, K) {
  const ekle = (g, c, y, o = 0.94) => { const m = new THREE.Mesh(g.rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: renk(c), transparent: true, opacity: o, depthWrite: false })); m.position.y = y; sahne.add(m); return m; };
  (K.isaret || []).forEach((i, n) => { const c = ISARET[i.tur], y = 0.006 + n * 0.001;
    if (i.ok) { const [a, b] = i.ok.map((s) => yer(s, K.yon)), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), bas = 0.42, son = l - (i.dur ?? 0.42), k = 0.085, u = 0.34, w = 0.215, s = new THREE.Shape(); s.moveTo(bas, -k); s.lineTo(son - u, -k); s.lineTo(son - u, -w); s.lineTo(son, 0); s.lineTo(son - u, w); s.lineTo(son - u, k); s.lineTo(bas, k); s.absarc(bas, 0, k, Math.PI / 2, Math.PI * 1.5, false); const m = ekle(new THREE.ShapeGeometry(s, 16), c, y); m.position.x = a[0]; m.position.z = a[1]; m.rotation.y = Math.atan2(-dz, dx); }
    if (i.kare) { const [x, z] = yer(i.kare, K.yon), d = 0.47, ic = 0.405, s = new THREE.Shape(); s.moveTo(-d, -d); s.lineTo(d, -d); s.lineTo(d, d); s.lineTo(-d, d); s.closePath(); const h = new THREE.Path(); h.moveTo(-ic, -ic); h.lineTo(-ic, ic); h.lineTo(ic, ic); h.lineTo(ic, -ic); h.closePath(); s.holes.push(h); const m = ekle(new THREE.ShapeGeometry(s), c, y); m.position.x = x; m.position.z = z; }
    if (i.hat) { const [a, b] = i.hat.map((s) => yer(s, K.yon)), l = Math.hypot(b[0] - a[0], b[1] - a[1]); const m = ekle(new THREE.PlaneGeometry(l + 0.94, 0.94), c, y, 0.6); m.position.x = (a[0] + b[0]) / 2; m.position.z = (a[1] + b[1]) / 2; m.rotation.y = Math.atan2(a[1] - b[1], b[0] - a[0]); } });
}
const PIS = 'varying vec2 u; void main(){u=uv;gl_Position=vec4(position.xy,0.0,1.0);}';
// Sahneyi bir kez kurar; ciz() aynı sahneyi istenen kamera, bölge ve alt kare hareketiyle çizer.
export function kur(K, p) {
  const [W, H] = K.olcu || [1080, 1920], sahne = new THREE.Scene(); R.setSize(W, H, false);
  sahne.environment = ortam(p); sahne.environmentIntensity = 0.55;
  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: renk(p.zemin) }, b: { value: renk(p.derin) }, o: { value: new THREE.Vector2(W, H) }, m: { value: new THREE.Vector2(...(K.isikMerkez || [0.5, 0.56])) } }, vertexShader: 'void main(){gl_Position=vec4(position.xy,1.0,1.0);}', fragmentShader: 'uniform vec3 a,b; uniform vec2 o,m; void main(){vec2 q=gl_FragCoord.xy/o-m; q.x*=o.x/o.y*1.35; gl_FragColor=vec4(mix(a*1.12,b,smoothstep(0.08,0.75,length(q))),1.0);}' })); zemin.frustumCulled = false; zemin.renderOrder = -10; sahne.add(zemin);
  const golge = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.55, color: renk(p.derin).multiplyScalar(0.3), depthWrite: false })); golge.position.y = -0.42; golge.receiveShadow = true; golge.renderOrder = -9; sahne.add(golge);
  const sonHamle = tahta(sahne, K, p), esya = taslar(sahne, K, p); isaretler(sahne, K);
  const isik = (c, g, s, b) => { const l = new THREE.DirectionalLight(c, g); l.castShadow = true; l.shadow.mapSize.set(s, s); Object.assign(l.shadow.camera, { left: -6.4, right: 6.4, top: 6.4, bottom: -6.4, near: 1, far: 36 }); Object.assign(l.shadow, { bias: -0.0006, normalBias: b, radius: 1.5 }); sahne.add(l, l.target); return l; };
  const ana = isik('#ffedd6', 2.5, 2048, 0.02), dolgu = [0, 1].map(() => isik('#e9f0ff', 0.82, 1024, 0.03));
  const cam = new THREE.PerspectiveCamera(K.fov || 20, W / H, 1, 120), h = { type: THREE.HalfFloatType }, alt = new THREE.WebGLRenderTarget(W, H, h), top = new THREE.WebGLRenderTarget(W, H, { ...h, type: THREE.FloatType, depthBuffer: false });
  const qs = new THREE.Scene(), qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); qm.frustumCulled = false; qs.add(qm); const oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const ek = new THREE.ShaderMaterial({ uniforms: { s: { value: alt.texture }, k: { value: 1 } }, vertexShader: PIS, fragmentShader: 'uniform sampler2D s; uniform float k; varying vec2 u; void main(){gl_FragColor=vec4(min(texture2D(s,u).rgb,vec3(4.0))*k,1.0);}', transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false });
  const son = new THREE.ShaderMaterial({ uniforms: { s: { value: top.texture } }, vertexShader: PIS, depthTest: false, fragmentShader: `uniform sampler2D s; varying vec2 u; ${gurultu} void main(){vec3 c=texture2D(s,u).rgb; c=mix(c,0.7+0.3*(1.0-exp(-(c-0.7)/0.3)),step(0.7,c)); c=pow(max(c,0.0),vec3(1.0/2.2)); c=mix(c,c*c*(3.0-2.0*c),0.12); c+=(hh(gl_FragCoord.xy*0.37)-0.5)*0.016; gl_FragColor=vec4(c,1.0);}` });
  function ciz({ N = 64, kamera = K.kamera, bolge = null, altKare = null } = {}) {
  const C = { ...KAMERA, ...kamera }; ek.uniforms.k.value = 1 / N;
  [alt, top].forEach((t) => { t.scissorTest = !!bolge; if (bolge) t.scissor.set(bolge.x, H - bolge.y - bolge.h, bolge.w, bolge.h); });
  R.setSize(W, H, false); R.setRenderTarget(top); R.setClearColor(0, 1); R.clear();
  const goz = new THREE.Vector3(), sag = new THREE.Vector3(), ust = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    altKare?.(i, N);
    const r = Math.sqrt((i + 0.5) / N), a = i * ALTIN, az = C.az * RAD, el = C.el * RAD; cam.position.set(C.x + C.d * Math.sin(az) * Math.cos(el), C.y + C.d * Math.sin(el), C.z + C.d * Math.cos(az) * Math.cos(el)); cam.lookAt(C.x, C.y, C.z); cam.updateMatrixWorld();
    sag.setFromMatrixColumn(cam.matrixWorld, 0); ust.setFromMatrixColumn(cam.matrixWorld, 1); const lx = r * Math.cos(a) * C.ap, ly = r * Math.sin(a) * C.ap; cam.position.addScaledVector(sag, lx).addScaledVector(ust, ly); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const e = cam.projectionMatrix.elements; e[8] += C.kayX + (2 * (((i * 0.618) % 1) - 0.5)) / W - e[0] * lx / C.d; e[9] += C.kay + (2 * (((i * 0.7549) % 1) - 0.5)) / H - e[5] * ly / C.d; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const k2 = (i * 7) % N, r2 = Math.sqrt((k2 + 0.5) / N) * 0.9, a2 = k2 * ALTIN; ana.position.set(-8.5 + r2 * Math.cos(a2), 13, -6.5 + r2 * Math.sin(a2));
    dolgu.forEach((l, k) => { const j = i * 2 + k, y = Math.sqrt(1 - ((j + 0.5) / (2 * N)) * 0.95), q = Math.sqrt(1 - y * y), b = j * 2.399963; l.position.set(q * Math.cos(b) * 16, y * 16, q * Math.sin(b) * 16); });
    R.setRenderTarget(alt); R.setClearColor(0, 1); R.autoClear = true; R.render(sahne, cam); R.autoClear = false; qm.material = ek; R.setRenderTarget(top); R.render(qs, oc); R.autoClear = true;
  }
  qm.material = son; R.setRenderTarget(null); R.render(qs, oc);
  const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(R.domElement, 0, 0); return c;
  }
  const birak = () => { [alt, top, ana.shadow.map, ...dolgu.map((l) => l.shadow.map), sahne.environment].forEach((t) => t?.dispose()); sahne.traverse((o) => { if (o.isMesh && !TAKIM_GEO.has(o.geometry)) o.geometry.dispose(); }); };
  return { ciz, esya, sonHamle, birak, W, H };
}
function kare(ad, paletAd, N = 64) {
  const K = KARELER[ad], p = PALET[paletAd][K.hava || 'sakin'], S = kur(K, p), c = document.getElementById('c'); c.width = S.W; c.height = S.H; const g = c.getContext('2d'); g.drawImage(S.ciz({ N }), 0, 0); katman(g, K, p, S.W, S.H, logo); S.birak(); return c.toDataURL('image/png').split(',')[1];
}
export const yerXZ = yer;
// Tahta üstündeki bir noktanın ekrandaki yeri (piksel)
export function ekranda([x, y, z], kamera, W = 1080, H = 1920) {
  const C = { ...KAMERA, ...kamera }, cam = new THREE.PerspectiveCamera(20, W / H, 1, 120), az = C.az * RAD, el = C.el * RAD;
  cam.position.set(C.x + C.d * Math.sin(az) * Math.cos(el), C.y + C.d * Math.sin(el), C.z + C.d * Math.cos(az) * Math.cos(el)); cam.lookAt(C.x, C.y, C.z); cam.updateMatrixWorld(); cam.projectionMatrix.elements[8] += C.kayX; cam.projectionMatrix.elements[9] += C.kay;
  const v = new THREE.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H];
}
window.DIL = { kare, adlar: Object.keys(KARELER) };
