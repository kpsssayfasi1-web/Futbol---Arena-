// Uzun video dünyası: iki ayrı görünüm. Shorts'un krem masa / laboratuvar görünümünden (renderer3d/) bağımsızdır.
//   gece   : loş çalışma odası. Ceviz masa, deri altlık, kakmalı ahşap tahta, sıcak masa lambası, kitaplar.
//   studyo : yayın stüdyosu. Koyu parlak zemin, siyah lake tahta, kenarında turkuaz ışık şeridi, renkli arka ışıklar.
// Taşlar: Blender'da modellenen "turnuva" takımı (blender/turnuva_seti.py → assets/long3d/turnuva.glb).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeCanvas, rng, orient } from '../renderer3d/util.js';

export const BOARD = 8;
export const FRAME = 0.7;

export const STYLES = {
  gece: {
    name: 'gece',
    bg: '#0b0907',
    fog: ['#0b0907', 16, 42],
    exposure: 1.0,
    pieces: {
      w: { color: '#ead9b4', roughness: 0.36, clearcoat: 0.55, grain: '#d9c193' },
      b: { color: '#3a2519', roughness: 0.3, clearcoat: 0.8, grain: '#2a1a12' },
      felt: '#173a22',
    },
    board: { light: '#dcbc8c', dark: '#7a4b2b', frame: '#4a2c1a', inlay: '#c9a25a', text: '#e9d2a6', font: 'italic 700 {s}px "Playfair Display"' },
    last: 'rgba(255,214,140,0.38)',
    ink: { red: '#d2492f', green: '#4f9a4e', blue: '#4a7fc4', yellow: '#d6a531', you: '#f3e6c8', opp: '#e9b08a' },
  },
  studyo: {
    name: 'studyo',
    bg: '#05070c',
    fog: ['#05070c', 20, 50],
    exposure: 0.9,
    pieces: {
      w: { color: '#e9e6e0', roughness: 0.2, clearcoat: 1.0 },
      b: { color: '#15171d', roughness: 0.14, clearcoat: 1.0 },
      felt: '#0d0f14',
    },
    board: { light: '#4c5466', dark: '#232833', frame: '#0b0d12', inlay: '#2fe0d2', text: '#8fa3b8', font: '600 {s}px Poppins' },
    last: 'rgba(47,224,210,0.30)',
    ink: { red: '#ff4560', green: '#38f2a0', blue: '#41a8ff', yellow: '#ffc23f', you: '#2fe0d2', opp: '#ff9d4a' },
  },
};

function texOf(canvas, repeat) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); }
  return t;
}
function noise(g, w, h, amount, seed) {
  const r = rng(seed);
  const img = g.getImageData(0, 0, w, h);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * amount;
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
}
// ahşap damarı: dalgalı ince çizgiler ve yıllık halkalar
export function grain(g, x, y, w, h, base, seed, vertical = true) {
  const r = rng(seed);
  g.save();
  g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = base;
  g.fillRect(x, y, w, h);
  const n = Math.round((vertical ? w : h) / 3);
  for (let i = 0; i < n; i++) {
    const p = r() * (vertical ? w : h);
    const amp = 2 + r() * 6;
    const freq = 0.004 + r() * 0.012;
    const ph = r() * 10;
    g.strokeStyle = r() < 0.5 ? `rgba(0,0,0,${0.05 + r() * 0.1})` : `rgba(255,240,210,${0.03 + r() * 0.06})`;
    g.lineWidth = 0.6 + r() * 2.2;
    g.beginPath();
    for (let k = 0; k <= (vertical ? h : w); k += 6) {
      const o = Math.sin(k * freq + ph) * amp + Math.sin(k * freq * 3.1 + ph) * amp * 0.3;
      if (vertical) g.lineTo(x + p + o, y + k); else g.lineTo(x + k, y + p + o);
    }
    g.stroke();
  }
  g.restore();
}

// --- tahtanın üst yüzü -----------------------------------------------------------------------------------------
function drawBoardTop(g, size, S) {
  const B = S.board;
  const s = size / (BOARD + 2 * FRAME);
  const o = FRAME * s;
  if (S.name === 'gece') grain(g, 0, 0, size, size, B.frame, 5, false);
  else { g.fillStyle = B.frame; g.fillRect(0, 0, size, size); }
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const x = o + f * s;
      const y = o + r * s;
      const dark = (r + f) % 2 === 1;
      if (S.name === 'gece') grain(g, x, y, s + 1, s + 1, dark ? B.dark : B.light, 200 + r * 8 + f, (r + f) % 2 === 0);
      else {
        const gr = g.createLinearGradient(x, y, x + s, y + s);
        gr.addColorStop(0, dark ? B.dark : B.light);
        gr.addColorStop(1, dark ? '#232833' : '#4f5667');
        g.fillStyle = gr;
        g.fillRect(x, y, s + 1, s + 1);
      }
    }
  }
  if (S.name === 'gece') {
    // kakma: karelerin çevresinde ince pirinç çizgi, dışında ikinci ince çizgi
    g.strokeStyle = B.inlay;
    g.lineWidth = s * 0.03;
    g.strokeRect(o - s * 0.06, o - s * 0.06, 8 * s + s * 0.12, 8 * s + s * 0.12);
    g.lineWidth = s * 0.012;
    g.strokeRect(o - s * 0.2, o - s * 0.2, 8 * s + s * 0.4, 8 * s + s * 0.4);
    noise(g, size, size, 6, 9);
  } else {
    // ızgara: karelerin arasında ince turkuaz çizgi
    g.strokeStyle = 'rgba(47,224,210,0.28)';
    g.lineWidth = 2;
    for (let i = 0; i <= 8; i++) {
      g.beginPath(); g.moveTo(o + i * s, o); g.lineTo(o + i * s, o + 8 * s); g.stroke();
      g.beginPath(); g.moveTo(o, o + i * s); g.lineTo(o + 8 * s, o + i * s); g.stroke();
    }
    g.strokeStyle = B.inlay;
    g.lineWidth = s * 0.025;
    g.strokeRect(o - s * 0.08, o - s * 0.08, 8 * s + s * 0.16, 8 * s + s * 0.16);
  }
  g.fillStyle = B.text;
  g.font = B.font.replace('{s}', Math.round(s * 0.3));
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let i = 0; i < 8; i++) {
    const fl = 'abcdefgh'[orient() === 'white' ? i : 7 - i];
    const rk = orient() === 'white' ? 8 - i : i + 1;
    g.fillText(fl, o + (i + 0.5) * s, size - o * 0.45);
    g.fillText(String(rk), o * 0.45, o + (i + 0.5) * s);
  }
}

// --- dünya ----------------------------------------------------------------------------------------------------
export function buildWorld(scene, S) {
  scene.background = new THREE.Color(S.bg);
  scene.fog = new THREE.Fog(...S.fog);
  const W = BOARD + 2 * FRAME;
  // tahta gövdesi: yuvarlak kenarlı kalın kutu
  const frameMat = new THREE.MeshPhysicalMaterial({ color: S.board.frame, roughness: S.name === 'gece' ? 0.45 : 0.2, clearcoat: S.name === 'gece' ? 0.4 : 1 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(W, 0.42, W, 4, 0.09), frameMat);
  body.position.y = -0.21;
  body.receiveShadow = true;
  body.castShadow = true;
  scene.add(body);
  const topC = makeCanvas(2048, 2048);
  drawBoardTop(topC.getContext('2d'), 2048, S);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.02, W - 0.02), new THREE.MeshPhysicalMaterial({ map: texOf(topC), roughness: S.name === 'gece' ? 0.42 : 0.28, clearcoat: S.name === 'gece' ? 0.5 : 0.8, clearcoatRoughness: 0.3 }));
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.001;
  top.receiveShadow = true;
  scene.add(top);
  return S.name === 'gece' ? buildStudy(scene, S) : buildStudio(scene, S, W);
}

function buildStudy(scene, S) {
  // ceviz masa
  const dc = makeCanvas(1024, 1024);
  grain(dc.getContext('2d'), 0, 0, 1024, 1024, '#3b2414', 31, false);
  const desk = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), new THREE.MeshStandardMaterial({ map: texOf(dc, 6), roughness: 0.5 }));
  desk.rotation.x = -Math.PI / 2;
  desk.position.y = -0.43;
  desk.receiveShadow = true;
  scene.add(desk);
  // deri altlık
  const lc = makeCanvas(512, 512);
  const lg = lc.getContext('2d');
  lg.fillStyle = '#1d3326'; lg.fillRect(0, 0, 512, 512); noise(lg, 512, 512, 14, 4);
  lg.strokeStyle = 'rgba(201,162,90,0.55)'; lg.lineWidth = 3; lg.setLineDash([10, 8]); lg.strokeRect(18, 18, 476, 476);
  const mat = new THREE.Mesh(new RoundedBoxGeometry(15, 0.03, 12.5, 2, 0.015), new THREE.MeshStandardMaterial({ map: texOf(lc), roughness: 0.75 }));
  mat.position.y = -0.415;
  mat.receiveShadow = true;
  scene.add(mat);
  // kitap yığını: sol arkada
  const books = [['#5b1d1d', 1.0, 6.4, 4.4], ['#1d2c4a', 0.8, 6.0, 4.1], ['#2f3d22', 0.9, 6.6, 4.6]];
  let y = -0.4;
  books.forEach(([col, h, w, d], i) => {
    const c = makeCanvas(256, 64);
    const g = c.getContext('2d');
    g.fillStyle = col; g.fillRect(0, 0, 256, 64);
    g.fillStyle = '#c9a25a'; g.fillRect(0, 14, 256, 4); g.fillRect(0, 46, 256, 4);
    noise(g, 256, 64, 10, 40 + i);
    const m = new THREE.MeshStandardMaterial({ map: texOf(c), roughness: 0.7 });
    const pages = new THREE.MeshStandardMaterial({ color: '#e8dcc0', roughness: 0.9 });
    const b = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.06), [m, m, pages, pages, m, m]);
    b.position.set(-10.2 + i * 0.2, y + h / 2, -6.4 + i * 0.3);
    b.rotation.y = 0.35 - i * 0.18;
    b.castShadow = b.receiveShadow = true;
    scene.add(b);
    y += h;
  });
  // masa lambası: sağ arkada, abajur tahtaya eğik
  const brass = new THREE.MeshStandardMaterial({ color: '#b8893e', roughness: 0.3, metalness: 0.9 });
  const green = new THREE.MeshStandardMaterial({ color: '#1f4a33', roughness: 0.35, metalness: 0.2, side: THREE.DoubleSide });
  const lamp = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 0.25, 48), brass);
  base.position.y = -0.3;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 6, 16), brass);
  pole.position.y = 2.7;
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.5, 1.4, 48, 1, true), green);
  shade.position.set(-0.9, 5.6, 0.6);
  shade.rotation.set(0.35, 0, 0.55);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff1c8' }));
  bulb.position.copy(shade.position).add(new THREE.Vector3(0.1, -0.3, 0));
  lamp.add(base, pole, shade, bulb);
  lamp.position.set(9.5, 0, -6.5);
  lamp.children.forEach((c) => { c.castShadow = c !== bulb; });
  scene.add(lamp);
  // ışıklar: lambadan sıcak koni ışık, odada çok az genel ışık, arkadan soğuk ince ışık
  scene.add(new THREE.HemisphereLight('#ffe7c4', '#120c08', 0.18));
  const spot = new THREE.SpotLight('#ffd9a0', 900, 40, 0.6, 0.7, 1.6);
  spot.position.set(6.5, 11, -4.5);
  spot.target.position.set(-0.4, 0, 0.6);
  spot.castShadow = true;
  spot.shadow.mapSize.set(2048, 2048);
  spot.shadow.bias = -0.0003;
  spot.shadow.radius = 4;
  scene.add(spot, spot.target);
  const fill = new THREE.DirectionalLight('#ffcf99', 0.35);
  fill.position.set(-6, 8, 9);
  scene.add(fill);
  const rim = new THREE.DirectionalLight('#9fb6ff', 0.55);
  rim.position.set(-4, 5, -12);
  scene.add(rim);
  return { lights: { spot, rim, fill } };
}

function buildStudio(scene, S, W) {
  // arka plan: lacivertten siyaha, ekranın ortasında hafif ışıma
  const bc = makeCanvas(16, 512);
  const bg = bc.getContext('2d');
  const gr = bg.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#0a1222'); gr.addColorStop(0.55, '#060910'); gr.addColorStop(1, '#030407');
  bg.fillStyle = gr; bg.fillRect(0, 0, 16, 512);
  scene.background = texOf(bc);
  // parlak koyu zemin
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshPhysicalMaterial({ color: '#07090e', roughness: 0.22, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.15 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.43;
  floor.receiveShadow = true;
  scene.add(floor);
  // tahtanın kenarında ışık şeridi
  const strip = new THREE.MeshBasicMaterial({ color: S.board.inlay, toneMapped: false });
  const h = W / 2 + 0.005;
  [[W + 0.02, 0.05, 0.05, 0, -0.08, h], [W + 0.02, 0.05, 0.05, 0, -0.08, -h], [0.05, 0.05, W + 0.02, h, -0.08, 0], [0.05, 0.05, W + 0.02, -h, -0.08, 0]].forEach(([x, y, z, px, py, pz]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x, y, z), strip);
    m.position.set(px, py, pz);
    scene.add(m);
  });
  // arkada dikey ışık panelleri (stüdyo dekoru)
  const panelMat = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, fog: true });
  for (let i = -4; i <= 4; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.35, 9, 0.2), panelMat(i % 2 ? '#1b6f8a' : '#7a3fb0'));
    p.position.set(i * 5.2, 3.6, -24 - Math.abs(i) * 0.6);
    scene.add(p);
  }
  scene.add(new THREE.HemisphereLight('#b9d4ff', '#05060a', 0.25));
  const key = new THREE.DirectionalLight('#ffffff', 1.9);
  key.position.set(3, 14, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
  key.shadow.bias = -0.0004;
  key.shadow.radius = 3;
  scene.add(key);
  const rimA = new THREE.SpotLight('#2fe0d2', 260, 40, 0.7, 0.8, 1.4);
  rimA.position.set(-11, 6, -8);
  scene.add(rimA, rimA.target);
  const rimB = new THREE.SpotLight('#ff8a3c', 110, 40, 0.6, 0.8, 1.4);
  rimB.position.set(11, 6, -8);
  scene.add(rimB, rimB.target);
  return { lights: { key, rimA, rimB } };
}

// --- taşlar ---------------------------------------------------------------------------------------------------
function grainTexture(base, seed) {
  const c = makeCanvas(256, 512);
  grain(c.getContext('2d'), 0, 0, 256, 512, base, seed, true);
  const t = texOf(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
export async function loadPieces(url, S) {
  const gltf = await new GLTFLoader().loadAsync(url);
  const MAT = {};
  ['w', 'b'].forEach((c) => {
    const p = S.pieces[c];
    MAT[c] = new THREE.MeshPhysicalMaterial({
      color: p.grain ? '#ffffff' : p.color,
      map: p.grain ? grainTexture(p.color, c === 'w' ? 17 : 29) : null,
      roughness: p.roughness,
      clearcoat: p.clearcoat,
      clearcoatRoughness: 0.2,
    });
  });
  const felt = new THREE.MeshStandardMaterial({ color: S.pieces.felt, roughness: 1 });
  // her taş türü: gövde ve keçe parçaları (GLB'de malzeme adlarıyla gelir)
  const parts = {};
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    let node = o;
    const TYPES = ['p', 'r', 'n', 'b', 'q', 'k'];
    while (node.parent && !TYPES.includes(node.name) && node.parent !== gltf.scene) node = node.parent;
    const type = node.name;
    if (!TYPES.includes(type)) return;
    o.updateWorldMatrix(true, false);
    const geo = o.geometry.clone().applyMatrix4(o.matrixWorld);
    (parts[type] = parts[type] || []).push({ geo, felt: o.material.name === 'felt' });
  });
  return { parts, MAT, felt };
}
export function pieceMesh(lib, type, color) {
  const g = new THREE.Group();
  lib.parts[type].forEach((pt) => {
    const m = new THREE.Mesh(pt.geo, pt.felt ? lib.felt : lib.MAT[color]);
    m.castShadow = !pt.felt;
    m.receiveShadow = true;
    g.add(m);
  });
  return g;
}
