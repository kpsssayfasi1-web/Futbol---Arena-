// index.html?kadraj=dikey|yatay — her kare N alt karenin ortalamasıdır: odak derinliği, yumuşak gölge, ortam gölgesi, kısa pozlama (iz bırakmayan akıcı hareket)
import * as THREE from 'three';
import * as Y from './hikaye.mjs';
import { STIL } from './stil.mjs';
const AD = new URLSearchParams(location.search).get('kadraj') ?? 'dikey', K = Y.KADRAJ[AD], { W, H } = K, POZ = 0.4 / Y.FPS;
await Promise.all(['700 40px Poppins', '800 40px Poppins', '400 40px Anton'].map((f) => document.fonts.load(f, 'AŞĞİış?')));
const [{ setKur, U }, { taslarKoy }, { oklarKur }, { sonKur }, { katman }] = await Promise.all(['set', 'taslar', 'oklar', 'son', 'katman'].map((a) => import(`./${a}.mjs`)));
const g = Object.assign(document.getElementById('c'), { width: W, height: H }).getContext('2d'), logo = await new Promise((ok, ret) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ret; i.src = 'yazi/logo.png'; });
const R = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false); R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
const sahne = new THREE.Scene(), set = setKur(sahne, R), taslar = [0, 1].map((p) => taslarKoy(sahne, p)), oklar = oklarKur(sahne), son = sonKur(R), cam = new THREE.PerspectiveCamera(K.gorus, W / H, 0.8, 90), acam = new THREE.PerspectiveCamera(), sag = new THREE.Vector3(), ust = new THREE.Vector3(), yon = new THREE.Vector3(), RT = new THREE.WebGLRenderTarget(W >> 1, H >> 1, { type: THREE.HalfFloatType }); acam.layers.set(1);
const kaydir = (c, dx, dy) => { const e = c.projectionMatrix.elements; e[8] += dx; e[9] += dy; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); };
function yerles(p, lx, ly, jx, jy) { cam.position.set(...Y.goz(p)); cam.lookAt(p.x, p.y, p.z); cam.updateMatrixWorld(); sag.setFromMatrixColumn(cam.matrixWorld, 0); ust.setFromMatrixColumn(cam.matrixWorld, 1); cam.position.addScaledVector(sag, lx).addScaledVector(ust, ly); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); const e = cam.projectionMatrix.elements; kaydir(cam, -p.kx - (e[0] * lx) / p.d + jx, -p.kay - (e[5] * ly) / p.d + jy); }
function yansit(p) { // cilalı tahta: aynadaki görüntü kare başına bir kez çizilir
  yerles(p, 0, 0, 0, 0); cam.getWorldDirection(yon); ust.setFromMatrixColumn(cam.matrixWorld, 1); const c = cam.position; acam.position.set(c.x, -c.y, c.z); acam.up.set(ust.x, -ust.y, ust.z); acam.lookAt(c.x + yon.x, -c.y - yon.y, c.z + yon.z); acam.updateMatrixWorld(); acam.projectionMatrix.copy(cam.projectionMatrix); acam.projectionMatrix.elements[8] *= -1; acam.projectionMatrixInverse.copy(acam.projectionMatrix).invert();
  U.uAyna.value = null; R.shadowMap.autoUpdate = false; R.setRenderTarget(RT); R.setClearColor(0, 0); R.clear(); R.render(sahne, acam); R.shadowMap.autoUpdate = true; U.uAyna.value = RT.texture;
}
function kare(t, taban = 8) {
  const p0 = Y.kamera(AD, t), N = Math.round(taban * (1 + 1.5 * Math.min(1, p0.ap * 1.3))), odak = Y.odak(t); set.renk(STIL ? ['stil', 'stil', 1] : Y.renkGecisi(t)); set.kareler(Y.kareler(t), Y.SQUARES); U.uKis.value = 0.62 * odak[0]; oklar(t); taslar.forEach((q) => q.guncelle(t, cam)); set.isik(0, N, 0, 0); yansit(p0); son.basla(N);
  for (let i = 0; i < N; i++) {
    const r = Math.sqrt((i + 0.5) / N), a = i * 2.399963, k = (i * 7) % N, r2 = Math.sqrt((k + 0.5) / N) * 0.62, a2 = k * 2.399963 + 1.3, ts = Math.max(0, t + POZ * ((((i * 5) % N) + 0.5) / N - 0.5)), p = Y.kamera(AD, ts), ap = 0.05 * p.ap;
    yerles(p, r * Math.cos(a) * ap, r * Math.sin(a) * ap, (2 * (((i * 0.618034 + 0.3) % 1) - 0.5)) / W, (2 * (((i * 0.754878 + 0.6) % 1) - 0.5)) / H); set.isik(i, N, r2 * Math.cos(a2), r2 * Math.sin(a2)); taslar.forEach((q) => q.guncelle(ts, cam)); U.uTit.value.set(0.0016 * r2 * Math.cos(a2 * 2), 0.0016 * r2 * Math.sin(a2 * 2)); R.setRenderTarget(son.alt); R.setClearColor(0, 1); R.render(sahne, cam); son.ekle();
  }
  son.bitir(t); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(R.domElement, 0, 0); katman(g, t, logo, AD, p0);
}
window.FILM = { T: Y.T, FPS: Y.FPS, W, H, kare };
