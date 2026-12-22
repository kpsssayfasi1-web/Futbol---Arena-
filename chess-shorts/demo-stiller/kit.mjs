// Üç stil demosunun ortak parçaları: çizici, taş geometrileri, başlangıç konumu, örnek titreşimi, altyazı zamanları.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { halton, sq } from '../demo-sinema/util.mjs';
export const Q = new URLSearchParams(location.search);
export const OW = 1080, OH = 1920, K = parseFloat(Q.get('k') || '0.5'), W = Math.round(OW * K / 2) * 2, H = Math.round(OH * K / 2) * 2, NS = parseInt(Q.get('n') || '4', 10), FPS = 30;
export const out = document.getElementById('out'); out.width = OW; out.height = OH; export const X = out.getContext('2d');
export const R = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: false, preserveDrawingBuffer: true, alpha: false });
R.setPixelRatio(1); R.setSize(W, H, false); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
import { FEN } from './hikaye.mjs';
export function board() { const L = []; FEN.split('/').forEach((row, ri) => { let f = 0; for (const ch of row) { if (/\d/.test(ch)) { f += +ch; continue; } const s = 'abcdefgh'[f] + (8 - ri), dark = ch === ch.toLowerCase(); L.push({ type: ch.toLowerCase(), s, dark, name: ch + s, pos: sq(s) }); f++; } }); return L; }
export async function loadPieces() { const G = {}, gl = await new GLTFLoader().loadAsync('/assets/long3d/sinema.glb'); gl.scene.updateMatrixWorld(true); gl.scene.traverse((o) => { if (o.isMesh) G[(o.name || o.parent.name).replace(/[^a-z].*/, '')] = o.geometry.clone().applyMatrix4(o.matrixWorld); }); return G; }
export const isDark = (x, z) => (Math.round(x + 3.5) + Math.round(3.5 - z)) % 2 === 0;
export const jit = Array.from({ length: 64 }, (_, i) => [2, 3, 5, 7, 11, 13, 17, 19].map((b) => halton(i + 1, b)));
export const HF = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
const fsS = new THREE.Scene(), fsC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); fsq.frustumCulled = false; fsS.add(fsq);
export const pass = (m, rt) => { fsq.material = m; R.setRenderTarget(rt); R.render(fsS, fsC); };
export const mk = (uni, frag, o = {}) => new THREE.ShaderMaterial({ uniforms: uni, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 vUv;' + frag, depthTest: false, depthWrite: false, ...o });
export const ADD = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, transparent: true };
// mercek ve piksel titreşimli kamera; mir: y=0 düzleminde ayna
export function setCam(c, C, lx = 0, ly = 0, jx = 0, jy = 0, mir = false, asp = W / H) {
  const p = new THREE.Vector3(...C.pos), tg = new THREE.Vector3(...C.tgt), f = tg.clone().sub(p), fd = f.length(); f.normalize();
  const r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(r, f), cr = Math.cos(C.roll || 0), sr = Math.sin(C.roll || 0);
  const r2 = r.clone().multiplyScalar(cr).addScaledVector(up, sr), u2 = up.clone().multiplyScalar(cr).addScaledVector(r, -sr), ap = C.ap || 0;
  p.addScaledVector(r2, lx * ap).addScaledVector(u2, ly * ap); if (mir) { p.y *= -1; tg.y *= -1; u2.y *= -1; }
  c.position.copy(p); c.up.copy(u2); if (mir) c.up.negate(); c.lookAt(tg); c.fov = C.fov; c.aspect = asp; c.updateProjectionMatrix();
  if (!mir) { c.projectionMatrix.elements[8] += jx * 2 / W; c.projectionMatrix.elements[9] += jy * 2 / H; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); }
  c.updateMatrixWorld(true); return fd;
}
// anahtar kareler arasında yumuşak geçiş: [t, [değerler]]
export function track(Ks, t) {
  let i = 0; while (i < Ks.length - 2 && Ks[i + 1][0] <= t) i++; const b = Ks[i], c = Ks[i + 1], a = Ks[Math.max(0, i - 1)], d = Ks[Math.min(Ks.length - 1, i + 2)], h = c[0] - b[0], u = Math.min(1, Math.max(0, (t - b[0]) / h)), u2 = u * u, u3 = u2 * u;
  return b[1].map((_, k) => { const m1 = (c[1][k] - a[1][k]) / Math.max(1e-6, c[0] - a[0]) * h, m2 = (d[1][k] - b[1][k]) / Math.max(1e-6, d[0] - b[0]) * h; return (2 * u3 - 3 * u2 + 1) * b[1][k] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * c[1][k] + (u3 - u2) * m2; });
}
export const camOf = (v) => ({ pos: v.slice(0, 3), tgt: v.slice(3, 6), fov: v[6], roll: v[7] || 0, ap: v[8] || 0 });
export function curCaption(CH, t) { let i = -1; CH.forEach((c, k) => { if (t >= c[0].s - 0.04) i = k; }); if (i < 0) return null; const c = CH[i], end = c[c.length - 1].e + 0.16; return t > end + 0.14 ? null : { words: c, end, t0: c[0].s, i }; }
export const tr = (s) => s.toLocaleUpperCase('tr-TR');
export const img = async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; };
export function publish(draw) { window.renderFrame = (t, ns = NS) => { const a = performance.now(); draw(t, ns); const u = out.toDataURL('image/jpeg', 0.96).split(',')[1]; window.lastMs = performance.now() - a; return u; }; window.READY = true; }
