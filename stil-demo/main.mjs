// index.html?stil=1|2|3 — bir kareyi çizer: N alt kare toplanır (yumuşak gölge, pürüzsüz kenar), renk ayarı, yazılar.
import * as THREE from 'three';
import * as Y from './hikaye.mjs';
const W = 1080, H = 1920;
await Promise.all(['400 40px Anton', '700 40px Poppins', '800 40px Poppins', '400 40px "DM Serif Display"'].map((f) => document.fonts.load(f, 'AŞĞİış?')));
const [{ STILLER }, { taslarKoy }, { oklarKur, duvarKur, isikYaz }, { sonKur }, { katman }] = await Promise.all(['stiller', 'taslar', 'isaret', 'son', 'katman'].map((a) => import(`./${a}.mjs`)));
const S = STILLER[+(new URLSearchParams(location.search).get('stil') ?? 1) - 1], c = Object.assign(document.getElementById('c'), { width: W, height: H }), g = c.getContext('2d'), logo = await new Promise((ok, ret) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ret; i.src = 'yazi/logo.png'; });
const R = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: false, stencil: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false); R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
const s = new THREE.Scene(), dekor = S.kur(s); s.environment = new THREE.PMREMGenerator(R).fromScene(S.ortam(), 0.02).texture; s.environmentIntensity = S.isik.env;
const [ar, ak, ap] = S.isik.ana, ana = new THREE.SpotLight(ar, ak, 0, 0.62, 0.5, 0); ana.castShadow = true; ana.shadow.mapSize.set(2048, 2048); Object.assign(ana.shadow, { bias: -0.0004, normalBias: 0.02, radius: 2 }); Object.assign(ana.shadow.camera, { near: 3, far: 45 });
const dolgu = new THREE.DirectionalLight('#ffffff', S.isik.dolgu); dolgu.castShadow = true; dolgu.shadow.mapSize.set(1024, 1024); Object.assign(dolgu.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 32 }); Object.assign(dolgu.shadow, { bias: -0.0006, normalBias: 0.03 }); s.add(ana, ana.target, dolgu, new THREE.HemisphereLight('#ffffff', '#b9a08c', S.isik.gok));
dekor(Y.BAS); const taslar = taslarKoy(s, S), oklar = oklarKur(s, S), duvar = duvarKur(s, S), son = sonKur(R, W, H, S.son), cam = new THREE.PerspectiveCamera(S.kamera.gorus, W / H, 3, 120);
function kare(t, N = 4) {
  const p = Y.kamera(t, S.kamera); son.basla(N); dekor(t); isikYaz(t); oklar.guncelle(t); taslar.guncelle(t); duvar.guncelle(t, p); cam.position.set(...Y.goz(p)); cam.lookAt(0, 0, 0);
  for (let i = 0; i < N; i++) { cam.updateProjectionMatrix(); const e = cam.projectionMatrix.elements; e[8] += -p.kx + (2 * (((i * 0.618034 + 0.3) % 1) - 0.5)) / W; e[9] += -p.ky + (2 * (((i * 0.754878 + 0.6) % 1) - 0.5)) / H; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); const r = S.isik.dagil * Math.sqrt((i + 0.5) / N), a = i * 2.399963; ana.position.set(ap[0] + r * Math.cos(a), ap[1] + r * 0.3 * Math.sin(a * 2), ap[2] + r * Math.sin(a)); const y = 1 - (0.75 * (i + 0.5)) / N, q = Math.sqrt(1 - y * y), b = i * 2.399963 + 0.7; dolgu.position.set(q * Math.cos(b) * 15, y * 15, q * Math.sin(b) * 15); R.setRenderTarget(son.alt); R.setClearColor(0, 1); R.render(s, cam); son.ekle(); }
  son.bitir(t); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(R.domElement, 0, 0); katman(g, t, logo, S, p);
}
window.FILM = { T: Y.T, BAS: Y.BAS, FPS: Y.FPS, kare };
