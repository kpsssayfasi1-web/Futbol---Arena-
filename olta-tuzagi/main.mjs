// Olta Tuzağı, stüdyo filmi. Her kare N alt karenin ortalamasıdır: odak derinliği, yumuşak gölge, ortam gölgesi.
import * as THREE from 'three';
import * as Y from './hikaye.mjs';
import { GW as W, GH as H, KAT, U, setKur } from './set.mjs';
const { T, CEKIM, FOV } = Y, RAD = Math.PI / 180, ACI = Math.PI * (3 - Math.sqrt(5));
await Promise.all(['700 40px Poppins', '800 40px Poppins', '400 40px Anton'].map((f) => document.fonts.load(f, 'AŞĞİış?')));
const { taslarKur } = await import('./taslar.mjs'), { esyaKur } = await import('./esya.mjs'), { sonKur } = await import('./son.mjs'), { katmanKur, katman } = await import('./katman.mjs'), { isaretKur, gorunur, durum } = await import('./isaret.mjs'), { ISARETLER } = await import('./isaretler.mjs');
['c', 'gl'].forEach((k) => Object.assign(document.getElementById(k), { width: W, height: H }));
const ctx = document.getElementById('c').getContext('2d'), logo = await new Promise((ok, ret) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ret(new Error('logo yüklenemedi')); i.src = 'yazi/logo.png'; }), zarf = await fetch('cikti/zarf.json').then((r) => (r.ok ? r.json() : null));
const R = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false); R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
const sahne = new THREE.Scene(), set = setKur(sahne, R), taslar = taslarKur(sahne), esya = esyaKur(sahne), isaret = isaretKur(sahne), son = sonKur(R); katmanKur(ctx);
const aynaRT = new THREE.WebGLRenderTarget(W / 2, H / 2, { type: THREE.HalfFloatType }), aynaCam = new THREE.PerspectiveCamera(); aynaCam.layers.set(1);
const cam = new THREE.PerspectiveCamera(FOV, W / H, 1.2, 90), goz = new THREE.Vector3(), sag = new THREE.Vector3(), ust = new THREE.Vector3(), yon = new THREE.Vector3();
function kamera(t, no, lx, ly, ax, ay) {
  const p = Y.kamera(t, no), ap = 0.026 * 0.75, az = p.az * RAD, el = p.el * RAD; cam.position.set(p.x + p.d * Math.sin(az) * Math.cos(el), p.y + p.d * Math.sin(el), p.z + p.d * Math.cos(az) * Math.cos(el)); cam.lookAt(p.x, p.y, p.z); cam.updateMatrixWorld(); goz.copy(cam.position);
  const kaydir = (dx, dy) => { cam.updateProjectionMatrix(); const e = cam.projectionMatrix.elements; e[8] += dx; e[9] += dy; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }, jx = (2 * ax) / W, jy = (2 * ay) / H; kaydir(jx, p.kay + jy);
  sag.setFromMatrixColumn(cam.matrixWorld, 0); ust.setFromMatrixColumn(cam.matrixWorld, 1); cam.position.addScaledVector(sag, lx * ap).addScaledVector(ust, ly * ap); cam.updateMatrixWorld(); const e = cam.projectionMatrix.elements; kaydir(jx - (e[0] * lx * ap) / p.d, p.kay + jy - (e[5] * ly * ap) / p.d); return p;
}
function yansima() {
  cam.getWorldDirection(yon); ust.setFromMatrixColumn(cam.matrixWorld, 1); aynaCam.position.set(cam.position.x, -cam.position.y, cam.position.z); aynaCam.up.set(ust.x, -ust.y, ust.z); aynaCam.lookAt(cam.position.x + yon.x, -cam.position.y - yon.y, cam.position.z + yon.z); aynaCam.updateMatrixWorld(); aynaCam.projectionMatrix.copy(cam.projectionMatrix); aynaCam.projectionMatrix.elements[8] *= -1; aynaCam.projectionMatrixInverse.copy(aynaCam.projectionMatrix).invert();
  U.uAyna.value = null; R.shadowMap.autoUpdate = false; R.setRenderTarget(aynaRT); R.setClearColor(0, 0); R.clear(); R.render(sahne, aynaCam); R.shadowMap.autoUpdate = true; U.uAyna.value = aynaRT.texture;
}
// sahnenin o andaki tam hâli: iki karede aynıysa üç boyutlu resim yeniden çizilmez, yalnız gren ve yazı katmanı yenilenir
function imza(t, no, s) { const kirik = taslar.taslar.some((p) => p.gone?.kir && s >= Y.gidis(p.gone) && s < Y.gidis(p.gone) + Y.KIRIK_OMUR), igne = Y.IGNELER.find((q) => t >= q.at && t < q.son); return JSON.stringify([Y.kamera(t, no), Y.renk(t), taslar.taslar.map((p) => [Y.pose(p, s), p.gone ? Y.silinme(p.gone, s) : 0]), Y.squares(s), ISARETLER.map((i) => gorunur(i, t) && durum(i, t)), kirik && s, igne && [Math.min(t, igne.in_), Math.max(t, igne.cek)], Y.TEPKI.map((k) => Math.min(Math.max(s, k.at), k.at + 0.9))]); }
let onceki = null;
function kare(t, N = 12) {
  const no = Y.cekimNo(t), s = Y.storyTime(t), im = imza(t, no, s) + N, [once, yeni, g] = Y.renk(t);
  if (im !== onceki) { onceki = im; set.renk([once, yeni, g]); set.kareler(Y.squares(s), Y.SQUARES); son.basla(N);
    for (let i = 0; i < N; i++) {
      const r = Math.sqrt((i + 0.5) / N), q = i * ACI, k = (i * 7) % N, r2 = Math.sqrt((k + 0.5) / N), a2 = k * ACI + 1.3, pay = (k + 0.5) / N;
      const p = kamera(t, no, r * Math.cos(q), r * Math.sin(q), ((i * 0.618) % 1) - 0.5, ((i * 0.7549) % 1) - 0.5); set.ortam(pay < g ? yeni : once);
      set.isik(p.isik, i, N, 0.55 * r2 * Math.cos(a2), 0.55 * r2 * Math.sin(a2)); taslar.guncelle(s, cam, no, pay); esya.guncelle(t, p); isaret.guncelle(t, !CEKIM[no].kanca);
      U.uTit.value.set(0.0016 * r2 * Math.cos(a2 * 2), 0.0016 * r2 * Math.sin(a2 * 2)); yansima(); R.setRenderTarget(son.alt); R.setClearColor(0, 1); R.render(sahne, cam); son.ekle();
    } }
  son.bitir(t); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(R.domElement, 0, 0); ctx.setTransform(KAT, 0, 0, KAT, 0, 0); katman(ctx, t, Y.moveNo(s), g < 0.5 ? once : yeni, logo, zarf);
}
window.OLTA = { T, kare };
