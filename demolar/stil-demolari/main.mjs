// Ortak çizim motoru: stil dosyası yalnızca görünümü verir (malzeme, tahta, ışık, fon, yazı, son işlem).
// Alt karelerin ortalaması kenar yumuşatma, yumuşak gölge ve hareket bulanıklığı üretir.
import * as THREE from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { halton, clamp, lerp, rng, ss, seg } from './util.mjs'; import { kur, sq, BASE, FPS } from './zaman.mjs'; import { oyuncak } from './taslar.mjs'; import { loadHud, drawHud } from './hud.mjs';
const q = new URLSearchParams(location.search), OW = 1080, OH = 1920, K = +(q.get('k') || .5), W = Math.round(OW * K / 2) * 2, H = Math.round(OH * K / 2) * 2;
const stil = (await import(`./stil/${q.get('stil')}.mjs`)).default, NS = +(q.get('n') || 5), KUR = kur(stil.tam); window.DUR = KUR.DUR; window.ADIM = stil.adim || 1;
const out = document.getElementById('out'); out.width = OW; out.height = OH; const octx = out.getContext('2d', { willReadFrequently: true });
const R = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.autoClear = false;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(22, W / H, 1, 160); scene.add(cam);
const bin = (f) => fetch(`uretim/${f}.bin`).then((r) => r.arrayBuffer()).then((b) => new Float32Array(b)), json = (f) => fetch(`uretim/${f}.json`).then((r) => r.json());
const [tCN, dA, dB, mA, mB] = await Promise.all([new THREE.TextureLoader().loadAsync('assets/sikke_norm.png'), bin('altinA'), bin('altinB'), json('altinA'), json('altinB'), loadHud(stil)]);
let staunton = null; if (stil.tas === 'staunton') { const g = await new GLTFLoader().loadAsync('assets/sinema.glb'); staunton = {}; g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if (o.isMesh) { const h = o.geometry.clone().applyMatrix4(o.matrixWorld); h.scale(1.16, 1, 1.16); staunton[(o.name || o.parent.name).replace(/[^a-z].*/, '')] = h; } }); }
const U = { uT: { value: 0 }, uRes: { value: new THREE.Vector2(W, H) }, uMat: { value: 0 }, uHit: { value: 9 }, uSeed: { value: 0 }, uGuc: { value: 0 } };
const ctx = { THREE, R, scene, cam, U, W, H, KUR, tCN, sq, BASE, live: {}, clamp, lerp, ss, seg, rng };
const gorunum = stil.kur(ctx); // { beyaz, siyah, altin, isik(j), fon(t, bolum), sonra(t, L), parca }
// taşlar
const [GW, GB] = stil.taslar ? stil.taslar(THREE) : staunton ? [staunton, staunton] : [oyuncak(stil.renk.beyaz), oyuncak(stil.renk.siyah)];
for (const p of BASE) { const m = new THREE.Mesh((p.dark ? GB : GW)[p.type], p.dark ? gorunum.siyah : gorunum.beyaz); m.castShadow = m.receiveShadow = true; m.userData.ry = p.type === 'n' ? -.62 : p.type === 'k' ? .15 : 0; scene.add(m); ctx.live[p.id] = m; }
gorunum.taslarHazir?.();
// sikkeler
const NC = mB.N; let coins; { const r = mB.RAD, h = mB.HT, pr = [[0, h * .62], [r * .80, h * .62], [r * .85, h], [r * .95, h], [r, h * .6], [r, -h * .6], [r * .95, -h], [r * .85, -h], [r * .80, -h * .62], [0, -h * .62]].reverse(), g = new THREE.LatheGeometry(pr.map((p) => new THREE.Vector2(...p)), 28), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, .5 + p.getX(i) / r / 2, .5 + (p.getY(i) > 0 ? -1 : 1) * p.getZ(i) / r / 2); const f = stil.sikkeG?.(THREE, r, h) || g.toNonIndexed(); if (!stil.sikkeG) f.computeVertexNormals(); coins = new THREE.InstancedMesh(f, gorunum.altin, NC); coins.castShadow = coins.receiveShadow = true; coins.frustumCulled = false; scene.add(coins); }
const cp = new THREE.Vector3(), cq = new THREE.Quaternion(), cq2 = new THREE.Quaternion(), sc = new THREE.Vector3(), mm = new THREE.Matrix4();
function altinlar(t) { const s = KUR.altinSaat(t); coins.visible = !!s; if (!s) return; const [D, M] = s[0] === 'A' ? [dA, mA] : [dB, mB], N = M.N, f = clamp(s[1] * M.HZ, 0, M.F - 1.001), a = Math.floor(f), u = f - a; coins.count = N;
  for (let i = 0; i < N; i++) { const o = (a * N + i) * 7, z = o + N * 7, j = Math.abs(D[z + 1] - D[o + 1]) > 5 ? 0 : u; cp.set(lerp(D[o], D[z], j), lerp(D[o + 1], D[z + 1], j), lerp(D[o + 2], D[z + 2], j)); cq.set(D[o + 3], D[o + 4], D[o + 5], D[o + 6]); cq2.set(D[z + 3], D[z + 4], D[z + 5], D[z + 6]); cq.slerp(cq2, j); const k = cp.distanceTo(cam.position) < 7 ? .001 : 1; coins.setMatrixAt(i, mm.compose(cp, cq, sc.setScalar(k))); } coins.instanceMatrix.needsUpdate = true; }
// patlamalar: alınan taşın topları ve mattaki konfeti
const PG = stil.parca || { n: 18, alinan: true, konfeti: ['#ffcf1a', '#ff5f8f', '#ffffff', '#8f7bf7', '#ff9a4d'] };
const e3 = new THREE.Euler(), bursts = []; const topG = stil.parcaG?.(THREE) || new THREE.SphereGeometry(1, 14, 10), konG = stil.konfetiG?.(THREE) || new THREE.BoxGeometry(.17, .022, .10);
if (PG.alinan) KUR.alinan.forEach((o, k) => { const m = new THREE.InstancedMesh(topG, o.dark ? gorunum.topS || gorunum.siyah : gorunum.topB || gorunum.beyaz, PG.n), r = rng(31 + k * 7); bursts.push({ m, o, L: .66, v: Array.from({ length: PG.n }, () => { const a = r() * 6.283, s = 1.6 + r() * 2.6; return [Math.cos(a) * s, 2.4 + r() * 3.4, Math.sin(a) * s, .055 + r() * .09]; }) }); });
if (PG.konfeti) KUR.mat.forEach((o, k) => { const N = 90, m = new THREE.InstancedMesh(konG, gorunum.konfeti, N), r = rng(7 + k * 13), c = PG.konfeti.map((h) => new THREE.Color(h)); const v = Array.from({ length: N }, (_, i) => { m.setColorAt(i, c[i % c.length]); const a = r() * 6.283, s = .8 + r() * 3.2; return { vx: Math.cos(a) * s - .9, vz: Math.sin(a) * s * .8 - .6, vy: 4.4 + r() * 5, rx: r() * 6, ry: r() * 6, wx: 4 + r() * 9, wy: 2 + r() * 6, k: .8 + r() * .6 }; }); bursts.push({ m, o, kon: true, L: 9, v }); });
bursts.forEach((b) => { b.m.castShadow = !b.kon; b.m.frustumCulled = false; scene.add(b.m); });
function patlama(t) { for (const { m, o, v, kon, L } of bursts) { const w = t - o.t; m.visible = w > 0 && w < L && t < o.t1; if (!m.visible) continue; const [X, Z] = sq(o.at);
  v.forEach((a, i) => { if (kon) { const d = (1 - Math.exp(-2.6 * w)) / 2.6, y = 1.2 + a.vy * d * 1.15 - 1.9 * w * w * a.k; mm.compose(cp.set(X + a.vx * d * 1.3 + .10 * Math.sin(w * 6 + a.rx), y, Z + a.vz * d * 1.3), cq.setFromEuler(e3.set(a.rx + a.wx * w, a.ry + a.wy * w, 0)), sc.setScalar(y < .05 ? 0 : Math.min(1, w * 14))); } else { const s = a[3] * (1 - ss(.34, L, w)), y = Math.max(.06, .5 + a[1] * w - 7 * w * w); mm.makeScale(s, s, s).setPosition(X + a[0] * w * .8, y, Z + a[2] * w * .8); } m.setMatrixAt(i, mm); }); m.instanceMatrix.needsUpdate = true; } }
// dev yazı: tahtanın arkasında, kameraya dönük
const wc = document.createElement('canvas'); wc.width = 1536; wc.height = 640; const wx = wc.getContext('2d'), wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace; wt.generateMipmaps = false; wt.minFilter = THREE.LinearFilter;
const word = new THREE.Mesh(new THREE.PlaneGeometry(1, 640 / 1536), new THREE.MeshBasicMaterial({ color: new THREE.Color().setScalar(stil.yaziIsik || .86), map: wt, transparent: true, depthWrite: false, depthTest: !stil.yaziOnde })); word.renderOrder = stil.yaziOnde ? 50 : 3; cam.add(word);
// bayrak
const BY = new THREE.Group(); { const pole = new THREE.Mesh(new THREE.CapsuleGeometry(.032, 1.15, 6, 14), gorunum.altin2 || gorunum.altin); pole.position.y = .6; BY.add(pole); } const clg = new THREE.BoxGeometry(.72, .46, .03, 16, 1, 1), cloth = new THREE.Mesh(clg, gorunum.topB || gorunum.beyaz), cx0 = clg.attributes.position.array.slice(); cloth.position.set(.38, .96, 0); BY.add(cloth); BY.traverse((o) => { o.castShadow = true; }); { const s = sq('h1'); BY.position.set(s[0], 0, s[1] + .05); } scene.add(BY);
const UP = new THREE.Vector3(0, 1, 0), ax = new THREE.Vector3(), tilt = new THREE.Quaternion(), rgt = new THREE.Vector3(), upv = new THREE.Vector3();
function kameraKur(c, j, w = W, h = H) { cam.aspect = w / h; cam.fov = c.fov; cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.look[0], c.look[1] + (c.kay ?? .055) * c.dist, c.look[2]); cam.updateMatrixWorld(); if (c.sars) { rgt.setFromMatrixColumn(cam.matrixWorld, 0); upv.setFromMatrixColumn(cam.matrixWorld, 1); cam.position.addScaledVector(rgt, c.sars[0]).addScaledVector(upv, c.sars[1]); } if (j) cam.setViewOffset(w, h, j.sx, j.sy, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
function sahne(t) {
  const L = KUR.taslar(t);
  for (const p of L) { const m = ctx.live[p.id]; let s = p.s, y = p.y, sy = p.sy, [x, z] = p.xz, lx = p.lean[0], lz = p.lean[1];
    if (p.alindi) { const w = p.alindi; if (stil.alma === 'ucur') { x += (p.yon[0] * 5 - (Math.abs(p.yon[1]) > .9 ? 4.5 : 0)) * w; z += p.yon[1] * 5 * w - 1.5 * w; y = 6.5 * w - 6 * w * w; lx = p.yon[0] * 8 * w; lz = p.yon[1] * 8 * w; s = w > 1.1 ? 0 : 1; } else { const g = clamp(w / .13); s = Math.max(0, (1 + .25 * Math.sin(Math.PI * g)) * (1 - g * g)); sy = 1 - .45 * g; } }
    m.visible = s > .01; m.position.set(x, y, z); ax.set(lz, 0, -lx); const a = ax.length(); tilt.setFromAxisAngle(a > 1e-6 ? ax.normalize() : UP, a > 1e-6 ? a : 0); m.quaternion.setFromAxisAngle(UP, m.userData.ry).premultiply(tilt); const g = stil.esneme ?? 1, k = lerp(1, sy, g), w = 1.04 / Math.sqrt(Math.max(.3, k)); m.scale.set(w * s, k * s, w * s); }
  const f = KUR.bayrak(t); BY.visible = f > .02; BY.scale.setScalar(Math.max(.01, f)); if (BY.visible) { const P = clg.attributes.position; for (let i = 0; i < P.count; i++) { const x = cx0[i * 3]; P.setZ(i, cx0[i * 3 + 2] + .055 * Math.sin(x * 9 - t * 8) * (x + .36) / .72); } P.needsUpdate = true; clg.computeVertexNormals(); }
  patlama(t); return L;
}
// geçişler
const HF = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType }, rtS = new THREE.WebGLRenderTarget(W, H, HF), rtA = new THREE.WebGLRenderTarget(W, H, { ...HF, type: THREE.FloatType, depthBuffer: false }), rtN = stil.cizgi ? new THREE.WebGLRenderTarget(W, H, { ...HF, depthTexture: new THREE.DepthTexture(W, H) }) : null, bl = stil.parilti ? [0, 1].map(() => new THREE.WebGLRenderTarget(W >> 2, H >> 2, { ...HF, depthBuffer: false })) : null;
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), pass = (fs, uniforms, o = {}) => { const s = new THREE.Scene(), m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: fs, uniforms, depthTest: false, depthWrite: false, ...o })); m.frustumCulled = false; s.add(m); return (rt) => { R.setRenderTarget(rt); R.render(s, ortho); }; };
const acc = pass(stil.cizgi ? `uniform sampler2D t,n,d;uniform float k;uniform vec2 uRes;varying vec2 vUv;
  float z(vec2 u){float a=texture2D(d,u).r*2.-1.;return 2.*160./(161.-a*159.);}
  void main(){vec2 p=vec2(uRes.y/1920.*2.6)/uRes;vec2 X=vec2(p.x,0.),Y=vec2(0.,p.y);vec4 N0=texture2D(n,vUv);float z0=z(vUv),e=0.,g=0.;
   for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 o=vec2(cos(a),sin(a))*p;vec4 Nn=texture2D(n,vUv+o);float zn=z(vUv+o);e=max(e,smoothstep(.55,1.0,length(Nn.xyz-N0.xyz)*step(.5,N0.a+Nn.a)));g=max(g,smoothstep(.020,.035,abs(zn-z0)/min(zn,z0)));}
   vec3 c=texture2D(t,vUv).rgb;c=mix(c,vec3(.012,.010,.022),max(e*.92,g));gl_FragColor=vec4(c*k,1.);}` : 'uniform sampler2D t;uniform float k;varying vec2 vUv;void main(){gl_FragColor=vec4(min(texture2D(t,vUv).rgb,vec3(8.))*k,1.);}',
  { t: { value: rtS.texture }, k: { value: 1 / NS }, n: { value: rtN?.texture }, d: { value: rtN?.depthTexture }, uRes: U.uRes }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
const bU = { t: { value: null }, d: { value: new THREE.Vector2() }, th: { value: 0 } }, blur = pass('uniform sampler2D t;uniform vec2 d;uniform float th;varying vec2 vUv;void main(){vec3 c=vec3(0.);float s=0.;for(int i=-7;i<=7;i++){float w=exp(-float(i*i)/18.);c+=max(texture2D(t,vUv+d*float(i)).rgb-th,0.)*w;s+=w;}gl_FragColor=vec4(c/s,1.);}', bU);
const fin = pass(`uniform sampler2D t,b;uniform float uT,uMat,uSeed,uGuc;uniform vec2 uRes;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}${stil.son || 'vec3 son(vec3 c,vec2 u){c*=1.20;c=mix(c,vec3(.88)+.12*(1.-exp(-(c-.88)/.12)),step(.88,c));return pow(max(c,0.),vec3(1./2.2));}'}
  void main(){gl_FragColor=vec4(son(texture2D(t,vUv).rgb,vUv)+(h(gl_FragCoord.xy)-.5)*.006,1.);}`, { t: { value: rtA.texture }, b: { value: bl?.[1].texture }, ...U });
const J = Array.from({ length: NS }, (_, i) => { const h = (b) => halton(i + 1, b), u = h(3), ph = 6.28318 * h(5), st = Math.sqrt(u); return { sx: h(2) - .5, sy: h(3) - .5, kx: (h(5) - .5) * 2.2, kz: (h(7) - .5) * 2.2, dir: [st * Math.cos(ph), Math.sqrt(1 - u) + .16, st * Math.sin(ph)], tm: NS === 1 ? 0 : (i + .5) / NS - .5 }; });
const nMat = new THREE.MeshNormalMaterial();
function ciz(rt, x, y, w, h) { R.setRenderTarget(rt); if (w) { rt.viewport.set(x, y, w, h); rt.scissor.set(x, y, w, h); rt.scissorTest = true; R.setRenderTarget(rt); } R.render(scene, cam); if (w) { rt.viewport.set(0, 0, W, H); rt.scissorTest = false; } }
window.renderFrame = (tt) => {
  const t0 = performance.now(), AD = (stil.adim || 1) / FPS, t = Math.floor(tt / AD + 1e-6) * AD, s = KUR.bolum(t), panel = stil.paneller?.(t, KUR) || null;
  U.uT.value = t; U.uSeed.value = Math.round(t / AD) % 997; const M = KUR.mat.find((m) => t >= m.t && t < m.t1); U.uMat.value = M ? t - M.t + .001 : 0; const hv = KUR.vurus.filter((v) => t >= v.t && t < v.t1 && v.g > .5).at(-1); U.uHit.value = hv ? t - hv.t : 9;
  const yz = KUR.yazi.find((w) => t >= w.a && t < w.z); wx.clearRect(0, 0, 1536, 640); word.visible = !!yz && !panel; if (word.visible) { stil.yaz(wx, yz, t); wt.needsUpdate = true; }
  R.setClearColor(0, 0); R.setRenderTarget(rtA); R.clear();
  for (const j of J) {
    const tj = stil.adim > 1 ? t : clamp(t + j.tm * .5 / FPS, s.t0, Math.min(s.t1, KUR.DUR) - 1e-3), c0 = KUR.kamera(t), cj = KUR.kamera(tj), c = cj.kes === c0.kes ? cj : c0;
    const L = sahne(tj); kameraKur(c, j); altinlar(tj); gorunum.isik(j, t); gorunum.fon?.(t, s); gorunum.sonra?.(t, L, tj, KUR); const D = c.dist + 11, vh = 2 * D * Math.tan(c.fov * Math.PI / 360); word.position.set(vh * W / H * (stil.yaziX || 0), vh * (stil.yaziY || .222), -D); word.scale.setScalar(vh * W / H * .96);
    R.shadowMap.needsUpdate = true; R.setRenderTarget(rtS); R.clear();
    const hepsi = (rt) => { if (!panel) return ciz(rt); for (const p of panel) { kameraKur(p.cam, j, p.w * W, p.h * H); gorunum.sonra?.(t, L, tj, KUR); ciz(rt, p.x * W, (1 - p.y - p.h) * H, p.w * W, p.h * H); } };
    hepsi(rtS); if (rtN) { const gizli = [word, ...(gorunum.cizgisiz || [])].filter((o) => o.visible); gizli.forEach((o) => { o.visible = false; }); scene.overrideMaterial = nMat; R.setRenderTarget(rtN); R.clear(); hepsi(rtN); scene.overrideMaterial = null; gizli.forEach((o) => { o.visible = true; }); }
    acc(rtA);
  }
  if (bl) { bU.t.value = rtA.texture; bU.th.value = stil.parilti; bU.d.value.set(5 / W, 0); blur(bl[0]); bU.t.value = bl[0].texture; bU.th.value = 0; bU.d.value.set(0, 5 / H); blur(bl[1]); }
  fin(null); octx.imageSmoothingQuality = 'high'; octx.drawImage(R.domElement, 0, 0, OW, OH); octx.getImageData(0, 0, 1, 1);
  if (panel) stil.panelCiz(octx, panel, t); drawHud(octx, tt, stil, KUR); window.lastMs = performance.now() - t0; return out.toDataURL('image/jpeg', .95).split(',')[1];
};
window.READY = true;
