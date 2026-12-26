// Olta Tuzağı, stüdyo filmi. Her kare N alt karenin ortalamasıdır: odak derinliği, yumuşak gölge, ortam gölgesi, hareket bulanıklığı.
import * as THREE from 'three';
import * as Y from './hikaye.mjs';
import { W, H, U, setKur } from './set.mjs';
const { T, MOVES, CEKIM, smooth, clamp } = Y, FOV = 26, FPS = 60, RAD = Math.PI / 180, ACI = Math.PI * (3 - Math.sqrt(5));
await Promise.all(['700 40px Poppins', '800 40px Poppins', '400 40px Anton'].map((f) => document.fonts.load(f, 'AŞĞİış?')));
const { taslarKur } = await import('./taslar.mjs'), { esyaKur } = await import('./esya.mjs'), { sonKur } = await import('./son.mjs'), { katmanKur, katman } = await import('./katman.mjs');
const ctx = document.getElementById('c').getContext('2d'), logo = await new Promise((ok, ret) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ret(new Error('logo yüklenemedi')); i.src = 'yazi/logo.png'; }), zarf = await fetch('cikti/zarf.json').then((r) => (r.ok ? r.json() : null));
const R = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false); R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
const sahne = new THREE.Scene(), set = setKur(sahne, R), taslar = taslarKur(sahne), esya = esyaKur(sahne, FOV), son = sonKur(R); katmanKur(ctx);
const aynaRT = new THREE.WebGLRenderTarget(W / 2, H / 2, { type: THREE.HalfFloatType }), aynaCam = new THREE.PerspectiveCamera(); aynaCam.layers.set(1);
const cam = new THREE.PerspectiveCamera(FOV, W / H, 1.2, 90), goz = new THREE.Vector3(), sag = new THREE.Vector3(), ust = new THREE.Vector3(), yon = new THREE.Vector3(), VP = new THREE.Matrix4();
const vurus = (s) => MOVES.reduce((q, m) => { const x = s - m.land; if (x <= 0 || x > 0.5 || m.style === 'push') return q; const k = m.amp * (m.fast ? 0.3 : 1) * Math.exp(-x * 11); return [q[0] + k * Math.sin(x * 55), q[1] + (m.takes || m.mate ? 0.16 : 0) * m.amp * Math.exp(-x * 16)]; }, [0, 0]);
function kamera(t, no, lx, ly, ax, ay) {
  const p = Y.kamera(t, no), ap = 0.026 * (p.el > 50 ? 0.2 : 1), az = p.az * RAD, el = (p.el + 0.3 * vurus(Y.storyTime(t))[0]) * RAD; cam.position.set(p.x + p.d * Math.sin(az) * Math.cos(el), p.y + p.d * Math.sin(el), p.z + p.d * Math.cos(az) * Math.cos(el)); cam.lookAt(p.x, p.y, p.z); cam.updateMatrixWorld(); goz.copy(cam.position);
  const kaydir = (dx, dy) => { cam.updateProjectionMatrix(); const e = cam.projectionMatrix.elements; e[8] += dx; e[9] += dy; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }, jx = (2 * ax) / W, jy = (2 * ay) / H; kaydir(jx, p.kay + jy); VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  sag.setFromMatrixColumn(cam.matrixWorld, 0); ust.setFromMatrixColumn(cam.matrixWorld, 1); cam.position.addScaledVector(sag, lx * ap).addScaledVector(ust, ly * ap); cam.updateMatrixWorld(); const e = cam.projectionMatrix.elements; kaydir(jx - (e[0] * lx * ap) / p.d, p.kay + jy - (e[5] * ly * ap) / p.d); return p;
}
function yansima() {
  cam.getWorldDirection(yon); ust.setFromMatrixColumn(cam.matrixWorld, 1); aynaCam.position.set(cam.position.x, -cam.position.y, cam.position.z); aynaCam.up.set(ust.x, -ust.y, ust.z); aynaCam.lookAt(cam.position.x + yon.x, -cam.position.y - yon.y, cam.position.z + yon.z); aynaCam.updateMatrixWorld(); aynaCam.projectionMatrix.copy(cam.projectionMatrix); aynaCam.projectionMatrix.elements[8] *= -1; aynaCam.projectionMatrixInverse.copy(aynaCam.projectionMatrix).invert();
  U.uAyna.value = null; R.shadowMap.autoUpdate = false; R.setRenderTarget(aynaRT); R.setClearColor(0, 0); R.clear(); R.render(sahne, aynaCam); R.shadowMap.autoUpdate = true; U.uAyna.value = aynaRT.texture;
}
function kare(t, taban = 10) {
  const no = Y.cekimNo(t), a = Y.kamera(t, no), b = Y.kamera(t + 1 / FPS, no), hiz = Math.abs(b.az - a.az) / 0.7 + Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / 0.07, s0 = Y.storyTime(t), s1 = Y.storyTime(t + 1 / FPS), tasHizi = Math.max(...taslar.taslar.map((p) => { const q = Y.pose(p, s0), w = Y.pose(p, s1); return q.air ? Math.hypot(w.x - q.x, w.y - q.y, w.z - q.z) : 0; })), N = Math.round(taban * clamp(Math.max(hiz, tasHizi / 0.07), 1, 1.8)), bit = (CEKIM[no + 1]?.at ?? T) - 1e-4; set.renk(CEKIM[no].set); son.basla(N);
  for (let i = 0; i < N; i++) {
    const r = Math.sqrt((i + 0.5) / N), q = i * ACI, k = (i * 7) % N, r2 = Math.sqrt((k + 0.5) / N), a2 = k * ACI + 1.3, ts = Math.min(bit, t + ((((i * 3 + 1) % N) + 0.5) / N) * (0.7 / FPS)), s = Y.storyTime(ts);
    const p = kamera(ts, no, r * Math.cos(q), r * Math.sin(q), ((i * 0.618) % 1) - 0.5, ((i * 0.7549) % 1) - 0.5); U.uHat.value.set(...Y.hat(s)); set.kareler(Y.squares(s), Y.SQUARES);
    set.isik(p, i, N, 0.55 * r2 * Math.cos(a2), 0.55 * r2 * Math.sin(a2), Math.max(smooth(s, Y.HAT.kale, Y.HAT.kale + 0.15) * (1 - smooth(s, 11.5, 11.58)), smooth(s, Y.KALE_ISIK, Y.KALE_ISIK + 0.12))); taslar.guncelle(s, cam, no); esya.guncelle(ts, no, p, goz, VP);
    U.uTit.value.set(0.0016 * r2 * Math.cos(a2 * 2), 0.0016 * r2 * Math.sin(a2 * 2)); yansima(); R.setRenderTarget(son.alt); R.setClearColor(0, 1); R.render(sahne, cam); son.ekle();
  }
  const s = Y.storyTime(t); son.fin.uniforms.vur.value = vurus(s)[1]; son.bitir(t); ctx.globalAlpha = 1; ctx.drawImage(R.domElement, 0, 0); katman(ctx, t, Y.moveNo(s), CEKIM[no].set, logo, zarf);
}
window.OLTA = { T, kare };
