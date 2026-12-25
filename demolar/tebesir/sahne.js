// 3B okul tahtası sahnesi. window.kur(ayar) sahneyi kurar, window.kare(durum) bir kare çizer.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ciz, kaynat, rastgele, RENK } from './tebesir.js';
import { PARCALAR } from './gemi.js';

const PPU = 200; // tahta birimi başına piksel
export const TEMA = {
  yesil: { tahta: '#24503f', toz: '#cfe0d2', duvar: '#cfc4ae', ahsap: '#8a5a33', gunes: [1.15, '#ffe9c4'], gok: 1.35, arka: '#cfc4ae', pencere: true },
  siyah: { tahta: '#1b2229', toz: '#c9ced4', duvar: '#2b2723', ahsap: '#4a2f1d', gunes: [4.8, '#fff0dc'], gok: 1.25, arka: '#120f0d', pencere: false },
};
let S; // kurulu sahne

const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };

// Tahtanın pürüzü: eşit dağılımlı gürültü (tebeşir yalnızca tümseklere tutunur)
function puruz() {
  const N = 512; const r = rastgele(77); const a = new Float32Array(N * N); const b = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) a[i] = r();
  const v = (x, y) => a[((y + N) % N) * N + ((x + N) % N)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) b[y * N + x] = v(x, y) * 2.2 + v(x + 1, y) + v(x - 1, y) + v(x, y + 1) + v(x, y - 1) + 0.6 * (v(x + 1, y + 1) + v(x - 1, y - 1));
  const s = Array.from(b.keys()).sort((i, j) => b[i] - b[j]); const d = new Uint8Array(N * N * 4);
  s.forEach((i, k) => { const q = (k / s.length) * 255; d[i * 4] = q; d[i * 4 + 1] = q; d[i * 4 + 2] = q; d[i * 4 + 3] = 255; });
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

// Silgi izleri ve eski tebeşir tozu
function tozTuvali(W, H, tohum) {
  const c = tuval(W * 60, H * 60); const x = c.getContext('2d'); const r = rastgele(tohum);
  x.filter = 'blur(9px)'; x.lineCap = 'round';
  for (let i = 0; i < 95; i++) {
    const a = -0.5 + r() * 0.9; const L = (1.2 + r() * 4) * 60; const X = r() * c.width; const Y = r() * c.height;
    x.strokeStyle = `rgba(255,255,255,${0.02 + r() * 0.085})`; x.lineWidth = 22 + r() * 40;
    x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.cos(a) * L * 0.5, Y + Math.sin(a) * L * 0.5 - 26, X + Math.cos(a) * L, Y + Math.sin(a) * L); x.stroke();
  }
  return c;
}

function doku(c, renkli = true) {
  const t = new THREE.CanvasTexture(c); t.premultiplyAlpha = false; t.anisotropy = 8;
  t.colorSpace = renkli ? THREE.SRGBColorSpace : THREE.NoColorSpace; return t;
}

function tebesirMalzeme(tema, harita, { maske = null, ofset = [0, 0], olcek = [1, 1] } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.93, side: THREE.DoubleSide });
  if (maske) { m.alphaMap = maske; m.alphaTest = 0.5; }
  const u = { cMap: { value: harita }, tMap: { value: S.puruz }, dMap: { value: S.tozDoku }, mMap: { value: maske || S.beyaz }, tahta: { value: new THREE.Color(tema.tahta) }, tozR: { value: new THREE.Color(tema.toz) }, of: { value: new THREE.Vector2(...ofset) }, ol: { value: new THREE.Vector2(...olcek) }, parca: { value: maske ? 1 : 0 }, WH: { value: new THREE.Vector2(S.ayar.W, S.ayar.H) } };
  m.userData.u = u; m.defines = { USE_UV: '' };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D cMap,tMap,dMap,mMap; uniform vec3 tahta,tozR; uniform vec2 of,ol,WH; uniform float parca;`)
      .replace('#include <map_fragment>', `
      if(texture2D(mMap,vUv).g<0.5) discard;
      vec2 b=of+vUv*ol;
      vec4 c=texture2D(cMap,vUv);
      float t=texture2D(tMap,b*vec2(.30,.30)).r;
      float orta=texture2D(tMap,b*.031).r*.6+texture2D(tMap,b*.0113+.3).r*.4;
      float bas=c.a*(.86+.3*orta);
      float a=smoothstep(t-.24,t+.16,bas*1.02-.03)*step(.02,c.a);
      float genis=texture2D(tMap,b*.0041+.17).r;
      float d=texture2D(dMap,b/WH).a;
      vec3 zemin=tahta*(.86+.2*orta+.12*genis);
      zemin=mix(zemin,tozR,(d*(.5+.7*t)+.03+.03*genis)*.5);
      vec3 cr=c.rgb*(.9+.14*orta);
      zemin=mix(zemin,cr,smoothstep(0.,.9,c.a)*.13);
      diffuseColor.rgb=mix(zemin,cr,a);
      diffuseColor.rgb=mix(diffuseColor.rgb,tozR,parca*.03);`);
  };
  return m;
}

// Silueti şişirip kabartmaya çevirir (kenara uzaklığa göre yükseklik)
function kabarikGeometri(parca, kutu, olcek) {
  const nx = Math.min(150, Math.round(kutu.w / 7)); const ny = Math.min(120, Math.round(kutu.h / 7));
  const geo = new THREE.PlaneGeometry(kutu.w * olcek, kutu.h * olcek, nx, ny); const poz = geo.attributes.position;
  const kn = parca.alan; const R = parca.sis;
  if (kn && R) {
    for (let i = 0; i < poz.count; i++) {
      const x = poz.getX(i) / olcek + kutu.x + kutu.w / 2; const y = -poz.getY(i) / olcek + kutu.y + kutu.h / 2;
      let en = 1e9; let ic = false;
      for (let a = 0, b = kn.length - 1; a < kn.length; b = a++) {
        const [xa, ya] = kn[a]; const [xb, yb] = kn[b]; const dx = xb - xa; const dy = yb - ya; const t = Math.max(0, Math.min(1, ((x - xa) * dx + (y - ya) * dy) / (dx * dx + dy * dy || 1)));
        en = Math.min(en, Math.hypot(x - xa - t * dx, y - ya - t * dy)); if ((ya > y) !== (yb > y) && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) ic = !ic;
      }
      const m = Math.min(1, en / (parca.gemi && parca.ad !== 'govde' ? R * 1.7 : R * 1.5)); poz.setZ(i, ic ? R * olcek * Math.sqrt(1 - (1 - m) ** 2) : 0);
    }
  }
  geo.userData.z = Float32Array.from({ length: poz.count }, (_, i) => poz.getZ(i));
  geo.computeVertexNormals();
  return geo;
}

function parcaKur(parca, olcek) {
  const pts = [...(parca.alan || []), ...parca.iz.flatMap((i) => i.n || [])]; const xs = pts.map((p) => p[0]); const ys = pts.map((p) => p[1]);
  const pay = 12; const kutu = { x: Math.min(...xs) - pay, y: Math.min(...ys) - pay }; kutu.w = Math.max(...xs) + pay - kutu.x; kutu.h = Math.max(...ys) + pay - kutu.y;
  const k = olcek * PPU; const c = tuval(kutu.w * k, kutu.h * k); const cx = c.getContext('2d');
  const m = tuval(c.width, c.height); const mx = m.getContext('2d'); mx.fillStyle = '#000'; mx.fillRect(0, 0, m.width, m.height);
  mx.setTransform(k, 0, 0, k, -kutu.x * k, -kutu.y * k); mx.fillStyle = mx.strokeStyle = '#fff'; mx.lineJoin = 'round';
  if (parca.alan) { mx.beginPath(); parca.alan.forEach(([x, y], i) => (i ? mx.lineTo(x, y) : mx.moveTo(x, y))); mx.closePath(); mx.fill(); mx.lineWidth = 11; mx.stroke(); }
  // siluetin dışındaki çizgiler (ip, direk, seren) kendi kalınlığınca maskede
  for (const iz of parca.iz) if (iz.n) { mx.lineWidth = iz.w + 2; mx.beginPath(); iz.n.forEach(([x, y], i) => (i ? mx.lineTo(x, y) : mx.moveTo(x, y))); mx.stroke(); }
  return { parca, kutu, c, cx, m, k };
}

function parcaCiz(p, oran) { p.cx.setTransform(1, 0, 0, 1, 0, 0); p.cx.clearRect(0, 0, p.c.width, p.c.height); p.cx.setTransform(p.k, 0, 0, p.k, -p.kutu.x * p.k, -p.kutu.y * p.k); return ciz(p.cx, p.parca.iz, oran); }

function ahsapDoku(renk) {
  const c = tuval(1024, 128); const x = c.getContext('2d'); x.fillStyle = renk; x.fillRect(0, 0, 1024, 128); const r = rastgele(5);
  for (let i = 0; i < 150; i++) { const y = r() * 128; x.strokeStyle = r() < 0.6 ? `rgba(30,12,2,${0.05 + r() * 0.16})` : `rgba(255,220,170,${0.03 + r() * 0.08})`; x.lineWidth = 0.6 + r() * 2.4; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(300, y + r() * 14 - 7, 700, y + r() * 14 - 7, 1024, y + r() * 8 - 4); x.stroke(); }
  const t = doku(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

function cerceve(g, W, H, tema) {
  const d = ahsapDoku(tema.ahsap); const mal = new THREE.MeshStandardMaterial({ map: d, roughness: 0.55 }); const e = 0.42; const kal = 0.34;
  const kutu = (w, h, dd, x, y, z, dik) => { const k = new THREE.Mesh(new RoundedBoxGeometry(w, h, dd, 4, 0.06), mal.clone()); k.material.map = d.clone(); k.material.map.repeat.set(1, 1); if (dik) { k.material.map.rotation = Math.PI / 2; } k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; g.add(k); return k; };
  kutu(W + e * 2, e, kal, 0, H / 2 + e / 2, 0.05); kutu(W + e * 2, e, kal, 0, -H / 2 - e / 2, 0.05); kutu(e, H, kal, -W / 2 - e / 2, 0, 0.05, 1); kutu(e, H, kal, W / 2 + e / 2, 0, 0.05, 1);
  const ty = -H / 2 - e - 0.02; kutu(W * 0.92, 0.13, 0.95, 0, ty, 0.5); kutu(W * 0.92, 0.24, 0.1, 0, ty + 0.08, 0.95);
  const r = rastgele(12); const renkler = Object.values(RENK);
  for (let i = 0; i < 9; i++) { const L = 0.35 + r() * 0.5; const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, L, 6, 16), new THREE.MeshStandardMaterial({ color: renkler[i % 6], roughness: 1 })); s.position.set(-W * 0.2 + i * W * 0.052 + r() * 0.1, ty + 0.155, 0.6 + r() * 0.16); s.rotation.set(0, (r() - 0.5) * 0.7, Math.PI / 2); s.castShadow = s.receiveShadow = true; g.add(s); }
  g.add(silgiKur(W * 0.33, ty + 0.27, 0.58, 0.12));
}

function silgiKur(x, y, z, don) {
  const g = new THREE.Group(); const u = new THREE.Mesh(new RoundedBoxGeometry(1.35, 0.2, 0.5, 4, 0.05), new THREE.MeshStandardMaterial({ map: ahsapDoku('#b98046'), roughness: 0.6 })); u.position.y = 0.11;
  const k = new THREE.Mesh(new RoundedBoxGeometry(1.35, 0.2, 0.5, 4, 0.04), new THREE.MeshStandardMaterial({ color: '#4b4a4e', roughness: 1 })); k.position.y = -0.09;
  [u, k].forEach((m) => { m.castShadow = m.receiveShadow = true; g.add(m); }); g.position.set(x, y, z); g.rotation.y = don; return g;
}

// silgi: tahtadakini siler, ardında toz bırakır
function sil2({ yol: sy, oran, w }) {
  const n = Math.max(2, Math.ceil(sy.length * oran)); const cek = (cx, k, stil, kal, al) => { cx.save(); cx.setTransform(k, 0, 0, k, 0, 0); cx.globalCompositeOperation = stil; cx.globalAlpha = al; cx.lineWidth = kal; cx.lineJoin = cx.lineCap = 'round'; cx.strokeStyle = '#fff'; cx.beginPath(); sy.slice(0, n).forEach(([x, y], i) => (i ? cx.lineTo(x, y) : cx.moveTo(x, y))); cx.stroke(); cx.restore(); };
  cek(S.tahta.cx, PPU, 'destination-out', w, 1);
  if (!S.toz0) { S.toz0 = tuval(S.toz.width, S.toz.height); S.toz0.getContext('2d').drawImage(S.toz, 0, 0); }
  const tx = S.toz.getContext('2d'); tx.filter = 'none'; tx.clearRect(0, 0, S.toz.width, S.toz.height); tx.drawImage(S.toz0, 0, 0); tx.filter = 'blur(5px)'; cek(tx, 60, 'source-over', w * 0.9, 0.24); S.tozDoku.needsUpdate = true;
}

window.kur = async (ayar) => {
  const { W, H, en, boy, tema: ad, gemi, yazilar } = ayar; const tema = TEMA[ad];
  await Promise.all(['Patrick Hand', 'Caveat Brush'].map((f) => document.fonts.load(`60px "${f}"`, 'Aşığİçö'))); 
  const rnd = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); rnd.setPixelRatio(1); rnd.setSize(en, boy); document.body.replaceChildren(rnd.domElement);
  rnd.localClippingEnabled = true; rnd.shadowMap.enabled = true; rnd.shadowMap.type = THREE.PCFSoftShadowMap; rnd.toneMapping = THREE.NeutralToneMapping; rnd.toneMappingExposure = 1.0;
  const sahne = new THREE.Scene(); sahne.background = new THREE.Color(tema.arka); const kamera = new THREE.PerspectiveCamera(34, en / boy, 0.1, 100);
  const tek = (v) => { const t = new THREE.DataTexture(new Uint8Array([v, v, v, v]), 1, 1); t.needsUpdate = true; return t; };
  S = { ayar, tema, rnd, sahne, kamera, puruz: puruz(), bos: tek(0), beyaz: tek(255) };
  // tahta
  const c = tuval(W * PPU, H * PPU); S.tahta = { c, cx: c.getContext('2d') }; S.tahta.doku = doku(c); S.toz = tozTuvali(W, H, 9); S.tozDoku = doku(S.toz, false);
  const tm = new THREE.Mesh(new THREE.PlaneGeometry(W, H), tebesirMalzeme(tema, S.tahta.doku, { ofset: [0, 0], olcek: [W, H] })); tm.receiveShadow = true; sahne.add(tm);
  cerceve(sahne, W, H, tema);
  const duvar = new THREE.Mesh(new THREE.PlaneGeometry(70, 50), new THREE.MeshStandardMaterial({ color: tema.duvar, roughness: 1 })); duvar.position.z = -0.14; duvar.receiveShadow = true; sahne.add(duvar);
  // gemi parçaları
  S.grup = new THREE.Group(); S.gemi = new THREE.Group(); S.su = new THREE.Group(); S.grup.add(S.gemi, S.su); sahne.add(S.grup); S.parcalar = [];
  for (const parca of gemi ? PARCALAR : []) {
    const p = parcaKur(parca, gemi.olcek); const { kutu } = p; p.doku = doku(p.c); const md = doku(p.m, false);
    p.x = (kutu.x + kutu.w / 2 - 540) * gemi.olcek; p.y = -(kutu.y + kutu.h / 2 - 420) * gemi.olcek;
    const w = kutu.w * gemi.olcek; const h = kutu.h * gemi.olcek; p.geo = kabarikGeometri(parca, kutu, gemi.olcek);
    p.mesh = new THREE.Mesh(p.geo, tebesirMalzeme(tema, p.doku, { maske: md, ofset: [gemi.x + W / 2 + p.x - w / 2, gemi.y + H / 2 + p.y - h / 2], olcek: [w, h] }));
    p.mesh.castShadow = p.mesh.receiveShadow = true; 
    if (parca.gemi) { S.kes = S.kes || new THREE.Plane(new THREE.Vector3(0, 1, 0), 1e3); p.mesh.material.clippingPlanes = [S.kes]; p.mesh.material.clipShadows = true; }
    (parca.gemi ? S.gemi : S.su).add(p.mesh); S.parcalar.push(p);
  }
  if (gemi) S.grup.position.set(gemi.x, gemi.y, 0);
  // ışık
  const [guc, renk] = tema.gunes; const g = tema.pencere ? new THREE.DirectionalLight(renk, guc) : new THREE.SpotLight(renk, guc * 190, 60, 0.62, 0.85, 1.9);
  g.position.set(tema.pencere ? -9 : -6.5, 9.5, 12); g.castShadow = true; g.shadow.mapSize.set(4096, 4096); g.shadow.bias = -0.0006; g.shadow.normalBias = 0.02; g.shadow.radius = 5;
  if (tema.pencere) Object.assign(g.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 40 });
  sahne.add(g, g.target, new THREE.HemisphereLight('#ffffff', tema.pencere ? '#b7a98f' : '#30343c', tema.gok));
  if (tema.pencere) { const ana = new THREE.DirectionalLight('#fff6e6', 1.35); ana.position.set(-6, 10, 11); ana.castShadow = true; ana.shadow.mapSize.set(4096, 4096); ana.shadow.bias = -0.0006; ana.shadow.normalBias = 0.02; ana.shadow.radius = 7; Object.assign(ana.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 8, far: 40 }); sahne.add(ana); } // near: 8 -> pencere çıtaları bu ışığa gölge düşürmez
  const dolgu = new THREE.DirectionalLight(tema.pencere ? '#dbe8ff' : '#6f8fc4', tema.pencere ? 0.5 : 0.35); dolgu.position.set(8, 2, 9); sahne.add(dolgu);
  if (tema.pencere) { // pencere çıtalarının tahtaya düşen gölgesi
    const pm = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); const yon = g.position.clone().normalize(); const pg = new THREE.Group();
    [-5.2, -1.6, 2.0, 5.6].forEach((x) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.34, 14, 0.05), pm); m.position.x = x; pg.add(m); }); [-3.4, 1.6].forEach((y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(16, 0.3, 0.05), pm); m.position.y = y; pg.add(m); });
    pg.children.forEach((m) => { m.castShadow = true; }); pg.position.copy(yon.multiplyScalar(11)); pg.lookAt(0, 0, 0); S.pencere = pg; if (ayar.pencere !== false) sahne.add(pg);
  }
  // çizen tebeşir ve toz
  S.cubuk = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.75, 6, 18), new THREE.MeshStandardMaterial({ color: '#fff', roughness: 1 })); S.cubuk.castShadow = true; S.cubuk.rotation.set(0.95, 0, -0.55); sahne.add(S.cubuk);
  S.cubuk2 = S.cubuk.clone(); S.cubuk2.material = S.cubuk.material.clone(); sahne.add(S.cubuk2);
  S.silgi = silgiKur(0, 0, 0, 0); S.silgi.scale.setScalar(1.25); S.silgi.visible = false; sahne.add(S.silgi);
  const N = 700; const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); S.zerre = new THREE.Points(tg, new THREE.PointsMaterial({ color: tema.toz, size: 0.028, transparent: true, opacity: 0.55, depthWrite: false })); S.zerre.frustumCulled = false; sahne.add(S.zerre);
};

const kis = (x) => Math.max(0, Math.min(1, x)); const yum = (x) => { const t = kis(x); return t * t * (3 - 2 * t); };

// durum: { zaman, cizim, kalkis, yat, bat, izler:[{iz, oran}], tahtaYazi, kamera:{p,h}, silgi, golge }
window.kare = (d) => {
  const { tahta, rnd, sahne, kamera, grup, gemi, su, ayar } = S; const o = ayar.gemi?.olcek;
  // tahtaya düz çizilenler (yazılar, oklar)
  tahta.cx.setTransform(1, 0, 0, 1, 0, 0); tahta.cx.clearRect(0, 0, tahta.c.width, tahta.c.height); let uc = null;
  const liste = [...(d.tahta || []), ...(d.silme ? [{ silgi: true, oran: 1 }] : []), ...(d.sonra || [])];
  for (const { izler, oran, alan, mat = [1, 0, 0, 1, 0, 0], kirp, canli, silgi } of liste) {
    if (silgi) { sil2(d.silme); continue; } kaynat(canli ? d.adim || 0 : 0);
    if (oran <= 0) continue; const cx = tahta.cx; cx.save(); if (kirp) { cx.beginPath(); cx.rect(...kirp); cx.clip(); } cx.setTransform(...mat);
    if (alan && oran > 0) { cx.globalCompositeOperation = 'destination-out'; cx.globalAlpha = Math.min(1, oran * 3); cx.beginPath(); alan.forEach(([x, y], i) => (i ? cx.lineTo(x, y) : cx.moveTo(x, y))); cx.closePath(); cx.fill(); cx.globalCompositeOperation = 'source-over'; }
    const u = ciz(cx, izler, oran); cx.restore(); if (u) u.p = [mat[0] * u.p[0] + mat[2] * u.p[1] + mat[4], mat[1] * u.p[0] + mat[3] * u.p[1] + mat[5]];
    if (u && oran < 1) uc = { x: u.p[0] / PPU - ayar.W / 2, y: ayar.H / 2 - u.p[1] / PPU, renk: u.renk };
  }
  tahta.doku.needsUpdate = true; const ucYazi = uc; uc = null;
  if (ayar.gemi) {
  // gemi parçaları: çizim sırası, sonra tahtadan kalkış
  const sira = d.cizimSirasi || ['govde', 'direk', 'mizzen', 'ana', 'anaUst', 'on', 'onUst', 'dalgaArka', 'dalgaOrta', 'dalgaOn']; const boy = (p) => p.parca.iz.reduce((s, i) => s + i.boy, 0) ** 0.75;
  const T = S.parcalar.reduce((s, p) => s + boy(p), 0); let kalan = d.cizim * T;
  for (const ad of sira) {
    const p = S.parcalar.find((q) => q.parca.ad === ad); const oran = kis(kalan / boy(p)); kalan -= boy(p);
    if (p.oran !== oran) { const u = parcaCiz(p, oran); p.doku.needsUpdate = true; p.oran = oran; p.uc = u; }
    if (oran > 0 && oran < 1 && p.uc) uc = { x: (p.uc.p[0] - 540) * o + ayar.gemi.x, y: -(p.uc.p[1] - 420) * o + ayar.gemi.y, renk: p.uc.renk };
    p.mesh.visible = oran > 0 && !(d.gizle || []).includes(ad);
    const k = yum((d.kalkis || 0) * 1.35 - (p.parca.z * 0.3)); const sal = p.parca.dalga ? Math.sin(d.zaman * 1.7 + p.parca.z * 5) : 0;
    p.mesh.position.set(p.x + sal * 0.1 * k, p.y + (p.parca.dalga ? Math.cos(d.zaman * 2.1 + p.parca.z * 4) * 0.045 * k : 0), 0.004 + p.parca.z * 0.006 + p.parca.z * k * (d.derinlik || 1.5));
    p.mesh.castShadow = k > 0.01; p.mesh.material.userData.u.parca.value = k;
    if (Math.abs((p.k0 ?? -1) - k) > 1e-4) { const poz = p.geo.attributes.position; for (let i = 0; i < poz.count; i++) poz.setZ(i, p.geo.userData.z[i] * k); poz.needsUpdate = true; p.geo.computeVertexNormals(); p.k0 = k; }
  }
  gemi.rotation.z = d.yat || 0; gemi.rotation.x = d.yatX || 0; S.kes.constant = d.bat > 0.001 ? -(ayar.gemi.y - (690 - 420) * o - 0.35) : 1e3; gemi.position.y = (d.kalkis || 0) * Math.sin(d.zaman * 1.9) * 0.03 - (d.bat || 0); gemi.position.x = d.gemiX || 0;
  if (d.golge === false) S.parcalar.forEach((p) => { p.mesh.castShadow = false; });
  if (d.silme) {
    const { yol: sy, oran, w } = d.silme; const n = Math.max(2, Math.ceil(sy.length * oran)); const cek = (cx, k, ox, oy, stil, kal, al) => { cx.save(); cx.setTransform(k, 0, 0, k, ox, oy); cx.globalCompositeOperation = stil; cx.globalAlpha = al; cx.lineWidth = kal; cx.lineJoin = 'round'; cx.lineCap = 'round'; cx.strokeStyle = '#fff'; cx.beginPath(); sy.slice(0, n).forEach(([x, y], i) => (i ? cx.lineTo(x, y) : cx.moveTo(x, y))); cx.stroke(); cx.restore(); };
    for (const p of S.parcalar) if (p.parca.dalga) { parcaCiz(p, 1); const sol = p.x - p.kutu.w * o / 2 + ayar.gemi.x + ayar.W / 2; const ust = ayar.H / 2 - (p.y + p.kutu.h * o / 2 + ayar.gemi.y); cek(p.cx, PPU, -sol * PPU, -ust * PPU, 'destination-out', w, 0.9); p.doku.needsUpdate = true; p.mesh.visible = oran < 1; }
    if (!S.toz0) { S.toz0 = tuval(S.toz.width, S.toz.height); S.toz0.getContext('2d').drawImage(S.toz, 0, 0); }
    const tx = S.toz.getContext('2d'); tx.filter = 'none'; tx.clearRect(0, 0, S.toz.width, S.toz.height); tx.drawImage(S.toz0, 0, 0); tx.filter = 'blur(5px)'; cek(tx, 60, 0, 0, 'source-over', w * 0.9, 0.3); S.tozDoku.needsUpdate = true;
  }
  }
  // tebeşir çubuğu
  S.cubuk.visible = !!uc && !d.cubukYok; if (uc) { S.cubuk.position.set(uc.x + 0.24, uc.y + 0.28, 0.42); S.cubuk.material.color.set(uc.renk); }
  S.cubuk2.visible = !!ucYazi && !d.cubukYok; if (ucYazi) { S.cubuk2.position.set(ucYazi.x + 0.24, ucYazi.y + 0.28, 0.42); S.cubuk2.material.color.set(ucYazi.renk); }
  if (d.silgi) { S.silgi.visible = true; S.silgi.position.set(...d.silgi.p); S.silgi.rotation.set(Math.PI / 2, d.silgi.a || 0, 0, 'ZXY'); } else S.silgi.visible = false;
  const zp = S.zerre.geometry.attributes.position; const r = rastgele(3);
  for (let i = 0; i < zp.count; i++) { const hiz = 0.05 + r() * 0.16; const x = (r() - 0.5) * ayar.W; const y0 = r() * ayar.H * 1.1; const z = 0.1 + r() * 4; const y = ((y0 - d.zaman * hiz) % (ayar.H * 1.1) + ayar.H * 1.1) % (ayar.H * 1.1) - ayar.H * 0.55; zp.setXYZ(i, x + Math.sin(d.zaman * 0.6 + i) * 0.12, y, z); } zp.needsUpdate = true; S.zerre.visible = !d.zerreYok;
  kamera.fov = d.kamera.fov || 34; kamera.position.set(...d.kamera.p); kamera.lookAt(...d.kamera.h); kamera.updateProjectionMatrix();
  rnd.render(sahne, kamera);
};
window.hazir = true;
