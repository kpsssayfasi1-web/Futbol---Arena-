// Film motoru. Her kare N alt karenin ortalamasıdır: odak derinliği, yumuşak gölge, ortam gölgesi, hareket bulanıklığı.
import * as THREE from 'three';
import * as Y from './hikaye.mjs';
import { AD, okuJson } from './video.mjs';
import { boya } from './boya.mjs';
import { GW as W, GH as H, KAT, U, setKur } from './set.mjs';
const { T, FOV } = Y, RAD = Math.PI / 180, ACI = Math.PI * (3 - Math.sqrt(5));
await Promise.all(['700 40px Poppins', '800 40px Poppins', '400 40px Anton'].map((f) => document.fonts.load(f, 'AŞĞİış?')));
const { taslarKur, tekTas } = await import('./taslar.mjs'), { esyaKur } = await import('./esya.mjs'), { sonKur } = await import('./son.mjs'), { katmanKur, katman } = await import('./katman.mjs'), { okKur } = await import('./ok.mjs'), { ikonKur } = await import('./ikon.mjs'), { aboneKur } = await import('./abone.mjs');
['c', 'gl'].forEach((k) => Object.assign(document.getElementById(k), { width: W, height: H }));
const ctx = document.getElementById('c').getContext('2d'), logo = await new Promise((ok, ret) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ret(new Error('logo yüklenemedi')); i.src = 'yazi/logo.png'; }), zarf = await okuJson(`cikti/${AD}/zarf.json`).catch(() => { console.warn('zarf.json yok: maskotun dudakları oynamaz (önce ses.py)'); return null; });
const R = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false); R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
const sahne = new THREE.Scene(), set = setKur(sahne, R), taslar = taslarKur(sahne), esya = esyaKur(sahne, FOV), ok = okKur(sahne), ikon = ikonKur(sahne, taslar.taslar), son = sonKur(R), abone = await aboneKur(sahne, FOV, tekTas); katmanKur(ctx);
const aynaRT = new THREE.WebGLRenderTarget(W / 2, H / 2, { type: THREE.HalfFloatType }), aynaCam = new THREE.PerspectiveCamera(); aynaCam.layers.set(1);
const cam = new THREE.PerspectiveCamera(FOV, W / H, 1.2, 90), goz = new THREE.Vector3(), sag = new THREE.Vector3(), ust = new THREE.Vector3(), yon = new THREE.Vector3(), VP = new THREE.Matrix4();
function kamera(t, lx, ly, ax, ay) {
  const p = Y.kamera(t), ap = 0.024, az = p.az * RAD, el = p.el * RAD; cam.position.set(p.x + p.d * Math.sin(az) * Math.cos(el), p.y + p.d * Math.sin(el), p.z + p.d * Math.cos(az) * Math.cos(el)); cam.lookAt(p.x, p.y, p.z); cam.updateMatrixWorld(); goz.copy(cam.position);
  const kaydir = (dx, dy) => { cam.updateProjectionMatrix(); const e = cam.projectionMatrix.elements; e[8] += dx; e[9] += dy; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }, jx = (2 * ax) / W, jy = (2 * ay) / H; kaydir(jx, p.kay + jy); VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  sag.setFromMatrixColumn(cam.matrixWorld, 0); ust.setFromMatrixColumn(cam.matrixWorld, 1); cam.position.addScaledVector(sag, lx * ap).addScaledVector(ust, ly * ap); cam.updateMatrixWorld(); const e = cam.projectionMatrix.elements; kaydir(jx - (e[0] * lx * ap) / p.d, p.kay + jy - (e[5] * ly * ap) / p.d); return p;
}
function yansima() {
  cam.getWorldDirection(yon); ust.setFromMatrixColumn(cam.matrixWorld, 1); aynaCam.position.set(cam.position.x, -cam.position.y, cam.position.z); aynaCam.up.set(ust.x, -ust.y, ust.z); aynaCam.lookAt(cam.position.x + yon.x, -cam.position.y - yon.y, cam.position.z + yon.z); aynaCam.updateMatrixWorld(); aynaCam.projectionMatrix.copy(cam.projectionMatrix); aynaCam.projectionMatrix.elements[8] *= -1; aynaCam.projectionMatrixInverse.copy(aynaCam.projectionMatrix).invert();
  U.uAyna.value = null; R.shadowMap.autoUpdate = false; R.setRenderTarget(aynaRT); R.setClearColor(0, 0); R.clear(); R.render(sahne, aynaCam); R.shadowMap.autoUpdate = true; U.uAyna.value = aynaRT.texture;
}
const V = new THREE.Vector3();
function kare(t, N = 10) {
  const c = Y.renk(t), gecis = c.g < 1, B = Y.XZ(c.kare); son.basla(N); set.kareler(boya(t), Y.SQUARES, (q) => Y.odaktaMi(q, t)); U.uHat.value.set(...Y.hat(t)); U.uKis.value = Y.kis(t);
  set.renk(c.yeni);
  for (let i = 0; i < N; i++) {
    const r = Math.sqrt((i + 0.5) / N), q = i * ACI, k = (i * 7) % N, r2 = Math.sqrt((k + 0.5) / N), a2 = k * ACI + 1.3, p = kamera(t, r * Math.cos(q), r * Math.sin(q), ((i * 0.618) % 1) - 0.5, ((i * 0.7549) % 1) - 0.5);
    set.isik(i, N, 0.6 * r2 * Math.cos(a2), 0.6 * r2 * Math.sin(a2), Y.hatTasi(t)); taslar.guncelle(t, cam, 0); esya.guncelle(t, p, VP); ok.guncelle(t); ikon.guncelle(t, cam); abone.guncelle(t, p); U.uTit.value.set(0.0016 * r2 * Math.cos(a2 * 2), 0.0016 * r2 * Math.sin(a2 * 2));
    const ciz = (daire) => { yansima(); R.setRenderTarget(son.alt); R.setClearColor(0, 1); R.render(sahne, cam); son.ekle(daire); };
    if (!gecis) { ciz(); continue; } V.set(B.x, 0.3, B.z).applyMatrix4(VP); const d = [V.x / 2 + 0.5, V.y / 2 + 0.5, c.g * 1.25]; set.renk(c.once); ciz([...d, -1]); set.renk(c.yeni); ciz([...d, 1]); // iki renk de çizilir, yayılan daire ayırır
  }
  son.bitir(t); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(R.domElement, 0, 0); ctx.setTransform(KAT, 0, 0, KAT, 0, 0); katman(ctx, t, Y.moveNo(t), c.g < 0.5 ? c.once : c.yeni, logo, zarf);
}
window.FILM = { T, kare };
