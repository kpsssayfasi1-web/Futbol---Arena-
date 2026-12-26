// Işık demosu: çizim. Her kare N alt karenin ortalamasıdır; alt karelerde mercek, ışık kaynağı, pürüz ve zaman kaydırılır:
// gerçek alan derinliği, yumuşak gölge, bulanık cila yansıması ve hareket bulanıklığı.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildPieceGeometries, finerKing } from '../renderer3d/pieces.js';
import { W, H, sqXZ, parseFen, makeCanvas, rng, GOLD, clamp } from '../renderer3d/util.js';
import { drawSubtitle, drawWatermark, setSubtitleArea } from '../renderer3d/overlay.js';
import { drawHost } from '../renderer3d/host.js';
import { T, FEN, LINES, MOODS, FLY, bishop, shot, lights, smooth } from './story.mjs';

await Promise.all(['900 86px Poppins', '800 62px Poppins', '700 54px Poppins', '600 64px Poppins'].map((f) => document.fonts.load(f)));
const out = document.getElementById('c');
const ctx = out.getContext('2d');
const R = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: false, preserveDrawingBuffer: true });
R.setPixelRatio(1); R.setSize(W, H, false);
R.outputColorSpace = THREE.SRGBColorSpace;
R.toneMapping = THREE.NoToneMapping;
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#030304');

// --- ortam yansımaları: karanlık salon, uzakta şerit ışıklar (abanozda ince parıltı)
{
  const s = new THREE.Scene(); s.background = new THREE.Color('#07080b');
  const box = (c, p, w, h, pos) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(p), side: THREE.DoubleSide })); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); };
  box('#ffd9a8', 9, 3, 3, [-3, 10, 3]);
  box('#9fc0ff', 7, 1.2, 9, [9, 5, -6]);
  box('#9fc0ff', 5, 1.0, 9, [-10, 5, -4]);
  box('#ffc98a', 3, 10, 0.8, [0, 3, -11]);
  scene.environment = new THREE.PMREMGenerator(R).fromScene(s, 0.02).texture;
}

// --- dokular
const tex = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
const FRAME = 0.62, SIZE = 8 + 2 * FRAME, BH = 0.42;
function boardTextures() {
  const n = 4096, c = makeCanvas(n, n), g = c.getContext('2d'), s = n / SIZE, o = FRAME * s, r = rng(9);
  const rc = makeCanvas(1024, 1024), rg = rc.getContext('2d'), k = 1024 / n;
  g.fillStyle = '#0d0c0d'; g.fillRect(0, 0, n, n);
  rg.fillStyle = 'rgb(0,95,0)'; rg.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const dark = (x + y) % 2 === 1, v = (r() - 0.5) * 8, X = o + x * s, Y = o + y * s;
    g.fillStyle = dark ? `rgb(${88 + v},${106 + v},${88 + v})` : `rgb(${222 + v},${208 + v},${178 + v})`;
    g.fillRect(X, Y, s, s);
    // taşın kumlu dokusu: çok ince benekler ve yumuşak bulutlar, damar yok
    for (let i = 0; i < 26; i++) { const bx = X + r() * s, by = Y + r() * s, br = s * (0.1 + r() * 0.25); const gr = g.createRadialGradient(bx, by, 0, bx, by, br); const a = 0.05 * r(); gr.addColorStop(0, r() < 0.5 ? `rgba(255,245,220,${a})` : `rgba(20,20,10,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.beginPath(); g.rect(X, Y, s, s); g.clip(); g.fillStyle = gr; g.fillRect(bx - br, by - br, 2 * br, 2 * br); g.restore(); }
    rg.fillStyle = `rgb(0,${(dark ? 72 : 88) + v},0)`; rg.fillRect(X * k, Y * k, s * k, s * k);
  }
  const img = g.getImageData(0, 0, n, n);
  for (let i = 0; i < img.data.length; i += 4) { const q = (r() - 0.5) * 9; img.data[i] += q; img.data[i + 1] += q; img.data[i + 2] += q; }
  g.putImageData(img, 0, 0);
  g.strokeStyle = 'rgba(8,8,6,0.55)'; g.lineWidth = s * 0.012;
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(o + i * s, o); g.lineTo(o + i * s, o + 8 * s); g.moveTo(o, o + i * s); g.lineTo(o + 8 * s, o + i * s); g.stroke(); }
  const m = s * 0.06;
  g.strokeStyle = '#d9a94e'; g.lineWidth = s * 0.03; g.strokeRect(o - m, o - m, 8 * s + 2 * m, 8 * s + 2 * m);
  g.fillStyle = '#a98a52'; g.font = `600 ${s * 0.25}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 8; i++) { g.fillText('ABCDEFGH'[i], o + (i + 0.5) * s, n - o * 0.47); g.fillText(String(8 - i), o * 0.47, o + (i + 0.5) * s); }
  return { map: tex(c), rough: tex(rc, false) };
}
const BT = boardTextures();
const topMat = new THREE.MeshPhysicalMaterial({ map: BT.map, roughnessMap: BT.rough, roughness: 1, envMapIntensity: 0.35, specularIntensity: 0.6 });
const side = new THREE.MeshPhysicalMaterial({ color: '#0d0c0d', roughness: 0.3, clearcoat: 0.6, envMapIntensity: 0.6 });
const board = new THREE.Mesh(new RoundedBoxGeometry(SIZE, BH, SIZE, 6, 0.07), [side, side, topMat, side, side, side]);
board.position.y = -BH / 2; board.receiveShadow = true; board.castShadow = true; scene.add(board);
const table = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: '#2a1a10', roughness: 0.55, envMapIntensity: 0.25 }));
table.rotation.x = -Math.PI / 2; table.position.y = -BH; table.receiveShadow = true; scene.add(table);

// --- taşlar
const GEO = finerKing(buildPieceGeometries('klasik'));
const MAT = {
  w: new THREE.MeshPhysicalMaterial({ color: '#efe0c2', roughness: 0.36, clearcoat: 0.7, clearcoatRoughness: 0.14, sheen: 0.4, sheenColor: new THREE.Color('#ffcf9a'), sheenRoughness: 0.6, envMapIntensity: 0.55, side: THREE.DoubleSide, shadowSide: THREE.BackSide }),
  b: new THREE.MeshPhysicalMaterial({ color: '#141012', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.7, side: THREE.DoubleSide, shadowSide: THREE.BackSide }),
};
// taş dibi: tahtaya değdiği yerde ışık söner (yansımada da)
const RIM = { uRim: { value: 1 } };
Object.values(MAT).forEach((m) => { m.onBeforeCompile = (sh) => { sh.uniforms.uRim = RIM.uRim;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vWy;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWy = vec2((modelMatrix * vec4(position, 1.0)).y, position.y);');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uRim;\nvarying vec2 vWy;').replace('#include <opaque_fragment>', `
    { vec3 V = normalize(vViewPosition); float fr = pow(1.0 - clamp(dot(normal, V), 0.0, 1.0), 3.2);
      vec3 cool = normalize((viewMatrix * vec4(-0.75, 0.45, -0.7, 0.0)).xyz), warm = normalize((viewMatrix * vec4(0.8, 0.35, -0.6, 0.0)).xyz);
      outgoingLight += uRim * fr * (vec3(0.34, 0.52, 1.0) * smoothstep(-0.1, 0.8, dot(normal, cool)) + vec3(1.0, 0.58, 0.28) * 0.7 * smoothstep(-0.1, 0.8, dot(normal, warm)));
      outgoingLight *= cameraPosition.y < 0.0 ? smoothstep(0.05, 0.22, vWy.y) : mix(0.3, 1.0, smoothstep(0.0, 0.1, vWy.y)); }
    #include <opaque_fragment>`); }; });
const blobTex = (() => { const c = makeCanvas(128, 128), g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 26, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,0.85)'); gr.addColorStop(0.4, 'rgba(0,0,0,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tex(c); })();
const pieces = Object.entries(parseFen(FEN)).map(([sq, pc]) => {
  const m = new THREE.Mesh(GEO[pc.type], MAT[pc.color]); m.castShadow = m.receiveShadow = true; m.layers.enable(1);
  const p = sqXZ(sq); m.position.set(p.x, 0.004, p.z); m.rotation.y = pc.type === 'b' ? -0.35 : pc.type === 'k' ? 0.12 * (p.x > 1 ? 1 : -1) : 0;
  scene.add(m);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
  blob.position.set(p.x, 0.0035, p.z); blob.scale.setScalar({ p: 0.8, b: 0.86, k: 0.98 }[pc.type]); blob.renderOrder = 2; scene.add(blob);
  return { sq, pc, m, blob };
});
const hero = pieces.find((p) => p.sq === 'f5');

// --- ışıklar
function spot(color, angle, pen, shadow) {
  const l = new THREE.SpotLight(color, 0, 0, angle, pen, 0); l.layers.enable(1);
  if (shadow) { l.castShadow = true; l.shadow.mapSize.set(1536, 1536); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.02; l.shadow.radius = 2; l.shadow.camera.near = 2; l.shadow.camera.far = 30; }
  scene.add(l, l.target); return l;
}
const key = spot('#ffd7a3', 0.27, 0.75, true);
const back = spot('#ffe0b4', 0.34, 0.6, true);
const pool = Object.fromEntries(['king', 'e4', 'wking', 'f2', 'e3'].map((n) => [n, spot('#ffcf92', 0.062, 0.55, false)]));
const POOL_AT = { king: 'e6', e4: 'e4', wking: 'g1', f2: 'f2', e3: 'e3' };
Object.entries(pool).forEach(([n, l]) => { const p = sqXZ(POOL_AT[n]); l.position.set(p.x - 0.6, 12, p.z + 1.2); l.target.position.set(p.x, 0, p.z); if (n.includes('king')) l.angle = 0.085; });
const amb = new THREE.DirectionalLight('#bcd0ff', 0); amb.position.set(-5, 12, 6); amb.layers.enable(1); scene.add(amb);

const ALL_LIGHTS = [key, back, ...Object.values(pool)];

// görünür huzme: ışık konisi, kenarı ve ucu yumuşak
function beam(r0, r1, h) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 64, 1, true), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide,
    uniforms: { k: { value: 0 }, c: { value: new THREE.Color('#ffc98c') } },
    vertexShader: 'varying vec3 n; varying vec3 v; varying float h; void main(){ n = normalize(normalMatrix*normal); vec4 p = modelViewMatrix*vec4(position,1.0); v = -normalize(p.xyz); h = uv.y; gl_Position = projectionMatrix*p; }',
    fragmentShader: 'uniform float k; uniform vec3 c; varying vec3 n; varying vec3 v; varying float h; void main(){ float f = pow(abs(dot(normalize(n),v)),2.2); gl_FragColor = vec4(c*k*f*pow(1.0-h,1.6)*smoothstep(0.0,0.04,h),1.0); }',
  }));
  m.renderOrder = 5; scene.add(m); return m;
}
const beamE4 = beam(0.42, 0.62, 5); { const p = sqXZ('e4'); beamE4.position.set(p.x - 0.12, 2.5, p.z + 0.25); }

// havadaki toz: ışığın içinden geçerken parlar
const DUST = 420; const dr = rng(33);
const dust = Array.from({ length: DUST }, () => [dr() * 9 - 3.5, dr() * 3.4 + 0.1, dr() * 9 - 4, dr() * 6.28, 0.4 + dr()]);
const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DUST * 3), 3)); dustGeo.setAttribute('a', new THREE.BufferAttribute(new Float32Array(DUST), 1));
const dustPts = new THREE.Points(dustGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'attribute float a; varying float va; void main(){ va=a; vec4 p=modelViewMatrix*vec4(position,1.0); gl_PointSize = 62.0/-p.z; gl_Position=projectionMatrix*p; }',
  fragmentShader: 'varying float va; void main(){ float d=length(gl_PointCoord-0.5); gl_FragColor=vec4(vec3(1.0,0.82,0.58)*va*smoothstep(0.5,0.1,d),1.0); }' }));
dustPts.frustumCulled = false; dustPts.renderOrder = 6; scene.add(dustPts);

// kareye işlenen "e4": ışıkla birlikte yanan ince yazı
const e4mark = (() => { const c = makeCanvas(256, 256), g = c.getContext('2d'); g.font = '700 118px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('e4', 128, 134);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex(c), color: '#4a2405', transparent: true, depthWrite: false })); const p = sqXZ('e4'); m.position.set(p.x, 0.005, p.z); m.renderOrder = 3; scene.add(m); return m; })();

// --- cilalı tahta yansıması
const refRT = new THREE.WebGLRenderTarget(W / 2, H / 2, { type: THREE.HalfFloatType });
const refCam = new THREE.PerspectiveCamera(); refCam.layers.set(1); refCam.matrixAutoUpdate = true;
const refMesh = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
  uniforms: { r: { value: refRT.texture }, res: { value: new THREE.Vector2(W, H) }, j: { value: new THREE.Vector2() } },
  vertexShader: 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.0); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
  fragmentShader: 'uniform sampler2D r; uniform vec2 res,j; varying vec3 w; void main(){ vec2 uv=gl_FragCoord.xy/res; uv.x=1.0-uv.x; vec4 c=texture2D(r,uv+j); vec3 v=normalize(cameraPosition-w); float f=0.16+0.5*pow(1.0-v.y,2.5); gl_FragColor=vec4(c.a>0.01?c.rgb/c.a:vec3(0.0),c.a*f); }' }));
refMesh.rotation.x = -Math.PI / 2; refMesh.position.y = 0.003; refMesh.renderOrder = 1; scene.add(refMesh);

// --- kamera: yaylı, döngüsel (iki tur benzetim, ikinci tur kullanılır)
const cam = new THREE.PerspectiveCamera(28, W / H, 4, 80);
const HZ = 240, KEYS = ['x', 'y', 'z', 'd', 'az', 'el', 'ap'], OM = 3.1;
const path = (() => {
  const n = Math.round(T * HZ), cur = { ...shot(0) }, vel = Object.fromEntries(KEYS.map((k) => [k, 0])), mid = { ...cur }, P = KEYS.map(() => new Float32Array(n + 1));
  for (let i = 0; i <= 3 * n; i++) {
    const g = shot(((i % n) / HZ));
    KEYS.forEach((k, q) => {
      mid[k] += (g[k] - mid[k]) * (6 / HZ); // hedef de yumuşatılır: ivme sıçramaz
      vel[k] += (OM * OM * (mid[k] - cur[k]) - 2 * OM * vel[k]) / HZ; cur[k] += vel[k] / HZ;
      if (i >= 2 * n) P[q][i - 2 * n] = cur[k];
    });
  }
  return (t) => { const x = (((t % T) + T) % T) * HZ, i = Math.min(n - 1, Math.floor(x)), f = x - i; return Object.fromEntries(KEYS.map((k, q) => [k, P[q][i] + (P[q][i + 1] - P[q][i]) * f])); };
})();
const v1 = new THREE.Vector3(), rt = new THREE.Vector3(), up = new THREE.Vector3(), dirv = new THREE.Vector3();
function placeCamera(t, lx, ly, ax, ay) {
  const p = path(t);
  const age = t - FLY.land; const sh = age > 0 && age < 0.4 ? Math.exp(-age / 0.09) * 0.22 : 0;
  const az = (p.az + Math.sin((2 * Math.PI * t) / T) * 0.6) * Math.PI / 180, el = (p.el + sh * Math.sin(age * 62)) * Math.PI / 180;
  cam.position.set(p.x + p.d * Math.sin(az) * Math.cos(el), p.y + p.d * Math.sin(el), p.z + p.d * Math.cos(az) * Math.cos(el));
  cam.up.set(0, 1, 0); cam.lookAt(p.x, p.y, p.z); cam.updateMatrixWorld();
  rt.setFromMatrixColumn(cam.matrixWorld, 0); up.setFromMatrixColumn(cam.matrixWorld, 1);
  cam.position.addScaledVector(rt, lx * p.ap).addScaledVector(up, ly * p.ap); cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  const e = cam.projectionMatrix.elements;
  const f = p.d; // netlik düzlemi: bakılan nokta
  e[8] += -(e[0] * lx * p.ap) / f + (2 * ax) / W; e[9] += -(e[5] * ly * p.ap) / f + (2 * ay) / H;
  // balon ve maskot üstte: sahne hafifçe aşağı kayar
  e[9] += 0.07;
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
}
function renderReflection() {
  cam.getWorldDirection(dirv); up.setFromMatrixColumn(cam.matrixWorld, 1);
  refCam.position.set(cam.position.x, -cam.position.y, cam.position.z); refCam.up.set(up.x, -up.y, up.z);
  refCam.lookAt(v1.set(cam.position.x + dirv.x, -cam.position.y - dirv.y, cam.position.z + dirv.z)); refCam.updateMatrixWorld();
  refCam.projectionMatrix.copy(cam.projectionMatrix); refCam.projectionMatrix.elements[8] *= -1; refCam.projectionMatrixInverse.copy(refCam.projectionMatrix).invert();
  const bg = scene.background; scene.background = null; R.shadowMap.autoUpdate = false;
  R.setRenderTarget(refRT); R.setClearColor(0, 0); R.clear(); R.render(scene, refCam); scene.background = bg; R.shadowMap.autoUpdate = true;
}

function setState(t, jx, jz) {
  t = ((t % T) + T) % T;
  const b = bishop(t); hero.m.position.set(b.x, b.y + 0.004, b.z);
  hero.blob.position.set(b.x, 0.0035, b.z); hero.blob.scale.setScalar(0.86 * (1 + b.y)); hero.blob.material.opacity = clamp(1 - b.y * 1.7);
  const L = lights(t);
  key.position.set(L.key.x - 3.2 + jx * 0.55, 10.5, L.key.z - 1.2 + jz * 0.55); key.target.position.set(L.key.x, 0, L.key.z); key.angle = 0.27 + 0.33 * L.key.wide; key.intensity = 5.4 * L.key.k;
  back.position.set(1.5 + 6 + jx * 0.4, 5.3 + jz * 0.4, -0.5 - 6 - jx * 0.2); back.target.position.set(0.9, 0.1, 0.1); back.intensity = 3.9 * L.back;
  Object.entries(pool).forEach(([n, l]) => { l.intensity = 4.6 * L[n]; });
  amb.intensity = 0.34 * L.amb; RIM.uRim.value = 0.75 + 0.25 * L.amb;
  scene.environmentIntensity = 0.5 + 0.35 * L.amb;
  beamE4.material.uniforms.k.value = 0.085 * Math.min(1.2, L.e4);
  e4mark.material.opacity = Math.min(1, L.glyph);
  const pos = dustGeo.attributes.position.array, al = dustGeo.attributes.a.array, tau = (2 * Math.PI * t) / T;
  dust.forEach(([x, y, z, p, s], i) => { // döngüsel sürüklenme
    const X = x + 0.35 * Math.sin(tau + p), Y = y + 0.22 * Math.sin(tau * 1 + p * 2), Z = z + 0.3 * Math.cos(tau + p * 1.7);
    pos[i * 3] = X; pos[i * 3 + 1] = Y; pos[i * 3 + 2] = Z;
    const inKey = Math.exp(-(((X - L.key.x + 0.3 * Y) ** 2 + (Z - L.key.z) ** 2) / 2.2)) * L.key.k, e = sqXZ('e4'), inE4 = Math.exp(-((X - e.x) ** 2 + (Z - e.z) ** 2) / 0.22) * L.e4, inB = Math.exp(-(((X + Z - 1) ** 2) / 1.2)) * L.back * Math.exp(-((Y - 0.9) ** 2));
    al[i] = s * (0.5 + 0.5 * Math.sin(tau * 3 + p * 5)) * 0.55 * (0.5 * inKey + 0.9 * inE4 + 0.35 * inB);
  });
  dustGeo.attributes.position.needsUpdate = true; dustGeo.attributes.a.needsUpdate = true;
  return L;
}
// sönük ışık hesaba girmez (kare boyunca sabit kalır ki gölgelendirici alt kareler arasında değişmesin)
function cullLights(t, span) {
  const max = new Map(ALL_LIGHTS.map((l) => [l, 0]));
  [t - span, t, t + span].forEach((x) => { setState(x, 0, 0); ALL_LIGHTS.forEach((l) => max.set(l, Math.max(max.get(l), l.intensity))); });
  ALL_LIGHTS.forEach((l) => { l.visible = max.get(l) > 0.004; });
}

// --- biriktirme ve son renk
const half = { type: THREE.HalfFloatType, depthBuffer: true, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
const sub = new THREE.WebGLRenderTarget(W, H, half);
const acc = new THREE.WebGLRenderTarget(W, H, { ...half, depthBuffer: false });
const bl = [0, 1, 2, 3].map((i) => [0, 1].map(() => new THREE.WebGLRenderTarget(W >> (i + 2), H >> (i + 2), { ...half, depthBuffer: false })));
const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qs.add(quad);
const VS = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.0,1.0); }';
const sm = (uniforms, fragmentShader, extra = {}) => new THREE.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader, depthTest: false, depthWrite: false, ...extra });
const addM = sm({ s: { value: sub.texture }, w: { value: 0 } }, 'uniform sampler2D s; uniform float w; varying vec2 u; void main(){ gl_FragColor=vec4(min(texture2D(s,u).rgb,vec3(12.0))*w,1.0); }', { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
const blurM = sm({ s: { value: null }, d: { value: new THREE.Vector2() }, th: { value: 0 } }, 'uniform sampler2D s; uniform vec2 d; uniform float th; varying vec2 u; void main(){ vec3 c=vec3(0.0); float W=0.0; for(int i=-6;i<=6;i++){ float g=exp(-float(i*i)/14.0); vec3 q=texture2D(s,u+d*float(i)).rgb; float l=max(q.r,max(q.g,q.b)); q*=th>0.0?smoothstep(th,th*2.6,l):1.0; c+=q*g; W+=g; } gl_FragColor=vec4(c/W,1.0); }');
const finM = sm({ a: { value: acc.texture }, b0: { value: bl[0][0].texture }, b1: { value: bl[1][0].texture }, b2: { value: bl[2][0].texture }, b3: { value: bl[3][0].texture }, seed: { value: 0 } }, `
  uniform sampler2D a,b0,b1,b2,b3; uniform float seed; varying vec2 u;
  float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32+seed); return fract(p.x*p.y); }
  vec3 film(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0); }
  void main(){
    vec3 c=texture2D(a,u).rgb;
    c+=0.10*texture2D(b0,u).rgb+0.10*texture2D(b1,u).rgb+0.10*texture2D(b2,u).rgb+0.10*texture2D(b3,u).rgb;
    vec2 q=(u-vec2(0.5,0.48))*vec2(0.86,1.0); c*=1.0-0.62*smoothstep(0.28,0.78,length(q));
    c=film(c*0.92);
    float l=dot(c,vec3(0.2126,0.7152,0.0722));
    c=mix(vec3(l),c,1.08); c=mix(c,c*vec3(0.90,0.98,1.10),(1.0-smoothstep(0.0,0.35,l))*0.55); // gölgeler hafif soğuk
    c=pow(c,vec3(1.0/2.2)); c+=(h(gl_FragCoord.xy*0.37+seed)-0.5)*0.022;
    gl_FragColor=vec4(c,1.0);
  }`);
function pass(m, target) { quad.material = m; R.setRenderTarget(target); R.render(qs, qc); }

// --- 2B katman: balon, maskot, filigran (kanalın kendi çizicileri); her şey bir tur ileride hesaplanır ki döngü başında yeniden belirmesin
setSubtitleArea(true, null);
const STEPS = LINES.map((l, i) => ({ index: i + 1, t0: T + l.at - 0.05, t1: T + (LINES[i + 1] ? LINES[i + 1].at - 0.05 : T + 0.05), speechStart: T + l.at, speechEnd: T + l.at + l.src[2], moves: [],
  words: l.words.map(([text, a, b], k) => ({ text, start: T + l.at + a, end: T + l.at + b, sentence: l.words.slice(0, k).filter((w) => /[.]$/.test(w[0])).length, key: false })) }));
let ENV = null, WM = null;
const EVENTS = [{ t: T - 1.4, mood: 'excited' }, ...MOODS.map(([t, mood]) => ({ t: T + t, mood, look: true, pop: mood === 'shock' }))];
function drawTag(k) {
  if (k <= 0) return; const g = ctx; g.save(); g.globalAlpha = k; g.font = '700 38px Poppins'; g.textAlign = 'left'; g.textBaseline = 'middle';
  const s = 'BİR HAMLE ÖNCE'; g.letterSpacing = '6px'; const w = g.measureText(s).width, x = 412 - w / 2, y = 326;
  g.shadowColor = 'rgba(0,0,0,0.8)'; g.shadowBlur = 16; g.fillStyle = GOLD; g.fillText(s, x + 24, y);
  g.beginPath(); [0, 20].forEach((o) => { g.moveTo(x - 6 - o, y - 13); g.lineTo(x - 26 - o, y); g.lineTo(x - 6 - o, y + 13); }); g.fill(); g.restore();
}

const GA = Math.PI * (3 - Math.sqrt(5));
function renderFrame(t, N = 14, fps = 30) {
  R.setRenderTarget(acc); R.setClearColor(0, 1); R.clear(); addM.uniforms.w.value = 1 / N;
  let L; cullLights(t, 0.5 / fps);
  for (let i = 0; i < N; i++) {
    const r = Math.sqrt((i + 0.5) / N), a = i * GA, k = (i * 7) % N, m = (i * 5) % N; // mercek, ışık ve zaman örnekleri birbirinden bağımsız dizilir
    const r2 = Math.sqrt((k + 0.5) / N), a2 = k * GA + 1.3;
    const ts = t + ((m + 0.5) / N - 0.5) * (0.55 / fps);
    L = setState(ts, r2 * Math.cos(a2), r2 * Math.sin(a2));
    placeCamera(((ts % T) + T) % T, r * Math.cos(a), r * Math.sin(a), (((i * 0.618) % 1) - 0.5), (((i * 0.7549) % 1) - 0.5));
    renderReflection();
    refMesh.material.uniforms.j.value.set(r2 * Math.cos(a2 * 2) * 0.0035, r2 * Math.sin(a2 * 2) * 0.0035);
    R.setRenderTarget(sub); R.setClearColor(0, 1); R.render(scene, cam);
    const ac = R.autoClear; R.autoClear = false; pass(addM, acc); R.autoClear = ac;
  }
  let src = acc.texture;
  bl.forEach(([p, q], i) => { const w = W >> (i + 2), h = H >> (i + 2); blurM.uniforms.th.value = i === 0 ? 0.75 : 0; blurM.uniforms.s.value = src; blurM.uniforms.d.value.set(1.2 / w, 0); pass(blurM, q); blurM.uniforms.th.value = 0; blurM.uniforms.s.value = q.texture; blurM.uniforms.d.value.set(0, 1.2 / h); pass(blurM, p); src = p.texture; });
  finM.uniforms.seed.value = (t * 13.7) % 1; pass(finM, null);
  ctx.globalAlpha = 1; ctx.drawImage(R.domElement, 0, 0);
  const u = t + T, st = STEPS.filter((s) => s.t0 <= u).pop() || { ...STEPS[STEPS.length - 1], words: STEPS[STEPS.length - 1].words.map((w) => ({ ...w, start: w.start - T, end: w.end - T })) };
  drawWatermark(ctx, WM);
  drawTag(L.tag);
  drawSubtitle(ctx, st, u, R.domElement);
  drawHost(ctx, { steps: STEPS, envelope: ENV }, EVENTS, u);
}
async function init(env) {
  WM = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = '../assets/brand/watermark.png'; });
  ENV = env;
}
window.DEMO = { init, renderFrame, T }; window.CS3 = { ready: true };
