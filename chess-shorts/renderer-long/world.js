// Uzun video dünyası "sinema" (2026-12-15): Shorts'un krem masa görünümünden (renderer3d/) bağımsız.
// Kalın lake ahşap çerçeveli tahta, çerçevede oyma altın harf ve rakamlar, kareler arasında ince altın derz.
// Arkada derinlik için bulanık bir salon: renkli duvar, pencere ışığı, büyük yapraklı bitkiler, ışık noktaları.
// Taşlar: Blender'da modellenen "sinema" takımı (blender/sinema_seti.py → assets/long3d/sinema.glb), parlak seramik.
import * as THREE from 'three';
import { buildPieceGeometries } from '../renderer3d/pieces.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeCanvas, rng, orient } from '../renderer3d/util.js';

export const FRAME = 0.78; // çerçeve genişliği (kare)
export const LIP = 0.07; // çerçevenin karelerden yüksekliği

// renk takımları: tahta, taşlar ve hamle ışıkları birlikte seçilir (taşlar tahtadan belirgin ayrışır)
export const LOOKS = {
  // kanal sahibi, 2026-12-15: yeşil tahtalı referansın düzeni (mat Staunton taşlar, ceviz çerçeve), bizim renklerimizle
  lab: {
    board: { light: '#e4e8ec', dark: '#6f95b4', groove: '#d9b65e', frame: '#3a2517', text: '#f0c766' },
    pieces: { matte: true, w: { color: '#ead3a8', sheen: '#fff4e0' }, b: { color: '#26252b', sheen: '#b9c8ff' } },
    room: { wall0: '#16242f', wall1: '#34505f', glow: '#ffd59a', leaf: '#163a2e', table: '#6b4429' },
    side: { w: '#4fb3ff', b: '#ff7a5c' },
  },
  zumrut: {
    board: { light: '#f3e6c6', dark: '#1f7d78', groove: '#e2bb5c', frame: '#4a2818', text: '#f0c766' },
    pieces: { w: { color: '#f6f0e4', sheen: '#fff4e0' }, b: { color: '#1a1d24', sheen: '#9fe8ff' } },
    room: { wall0: '#0d3b45', wall1: '#21606a', glow: '#ffd59a', leaf: '#123d2e', table: '#6a3d24' },
    side: { w: '#ffc845', b: '#ff6f9c' },
  },
  bordo: {
    board: { light: '#f2e5c8', dark: '#7d2338', groove: '#e2bb5c', frame: '#2c1a14', text: '#f0c766' },
    pieces: { w: { color: '#f6f0e4', sheen: '#fff4e0' }, b: { color: '#0f3c4a', sheen: '#7fe6ff' } },
    room: { wall0: '#2a1630', wall1: '#5a2b4a', glow: '#ffcf8f', leaf: '#16382c', table: '#5a3522' },
    side: { w: '#ffc845', b: '#3fd6ff' },
  },
};
// anlamı sabit renkler (FORMATLAR.md ev kuralı 13): kırmızı saldırı, yeşil iyi/koruma, mavi plan, sarı dikkat
export const INK = { red: '#ff3b4e', green: '#33f08a', blue: '#3d9dff', yellow: '#ffd23a' };

function tex(canvas, { repeat, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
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
// lake ahşap: koyu zemin, uzun akan damarlar, hafif parlak bantlar
function woodCanvas(base, seed, w = 1024, h = 256) {
  const c = makeCanvas(w, h);
  const g = c.getContext('2d');
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  const r = rng(seed);
  for (let i = 0; i < 140; i++) {
    const y0 = r() * h;
    const amp = 2 + r() * 8;
    const fr = 0.003 + r() * 0.01;
    const ph = r() * 9;
    g.strokeStyle = r() < 0.6 ? `rgba(0,0,0,${0.06 + r() * 0.12})` : `rgba(255,220,180,${0.03 + r() * 0.05})`;
    g.lineWidth = 0.6 + r() * 2.4;
    g.beginPath();
    for (let x = 0; x <= w; x += 8) g.lineTo(x, y0 + Math.sin(x * fr + ph) * amp + Math.sin(x * fr * 2.7) * amp * 0.4);
    g.stroke();
  }
  noise(g, w, h, 8, seed + 1);
  return c;
}

// --- tahta --------------------------------------------------------------------------------------------------------
function squaresTexture(L) {
  const N = 2048;
  const s = N / 8;
  const c = makeCanvas(N, N);
  const g = c.getContext('2d');
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const dark = (r + f) % 2 === 1;
      const x = f * s;
      const y = r * s;
      const gr = g.createLinearGradient(x, y, x + s, y + s);
      const base = dark ? L.board.dark : L.board.light;
      gr.addColorStop(0, base);
      gr.addColorStop(1, shade(base, dark ? -0.08 : -0.05));
      g.fillStyle = gr;
      g.fillRect(x, y, s, s);
    }
  }
  noise(g, N, N, 5, 3);
  // ince altın derz: karelerin arasında
  g.strokeStyle = L.board.groove;
  g.lineWidth = s * 0.028;
  for (let i = 0; i <= 8; i++) {
    g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, N); g.stroke();
    g.beginPath(); g.moveTo(0, i * s); g.lineTo(N, i * s); g.stroke();
  }
  return tex(c);
}
function shade(hex, k) {
  const c = new THREE.Color(hex);
  const hsl = {};
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l + k)));
  return '#' + c.getHexString();
}
// oyma harf: altın yüz, koyu iç gölge (tahtanın çerçevesine yatık)
function letterTexture(ch, L) {
  const c = makeCanvas(256, 256);
  const g = c.getContext('2d');
  g.font = '800 190px Poppins';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = 'rgba(0,0,0,0.55)';
  g.fillText(ch, 128 + 6, 140 + 8);
  const gr = g.createLinearGradient(0, 40, 0, 230);
  gr.addColorStop(0, '#fff1b8');
  gr.addColorStop(0.45, L.board.text);
  gr.addColorStop(1, '#a8701e');
  g.fillStyle = gr;
  g.fillText(ch, 128, 140);
  return tex(c);
}
function buildBoard(scene, L) {
  const group = new THREE.Group();
  const SIZE = 8 + 2 * FRAME;
  const wood = tex(woodCanvas(L.board.frame, 11), { repeat: [2, 1] });
  const frameMat = new THREE.MeshPhysicalMaterial({ map: wood, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.22 });
  // gövde: tahtanın altında kalın blok, üstünde dört çerçeve çıtası (kareler içeride, çerçeve biraz yüksekte)
  const slab = new THREE.Mesh(new RoundedBoxGeometry(SIZE, 0.55, SIZE, 4, 0.12), frameMat);
  slab.position.y = -0.275 - 0.002;
  slab.receiveShadow = true;
  slab.castShadow = true;
  group.add(slab);
  const bar = (w, d, x, z) => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, LIP + 0.1, d, 3, 0.045), frameMat);
    m.position.set(x, (LIP + 0.1) / 2 - 0.1, z);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  };
  const off = 4 + FRAME / 2;
  bar(SIZE, FRAME, 0, off); bar(SIZE, FRAME, 0, -off);
  bar(FRAME, 8, off, 0); bar(FRAME, 8, -off, 0);
  // iç kenarda altın çıta
  const gold = new THREE.MeshStandardMaterial({ color: '#d9ad4f', metalness: 1, roughness: 0.28 });
  [[8.06, 0.035, 0, 4.015], [8.06, 0.035, 0, -4.015], [0.035, 8.06, 4.015, 0], [0.035, 8.06, -4.015, 0]].forEach(([w, d, x, z]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), gold);
    m.position.set(x, 0.012, z);
    group.add(m);
  });
  // kareler
  const sq = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshPhysicalMaterial({ map: squaresTexture(L), roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.25 }));
  sq.rotation.x = -Math.PI / 2;
  if (orient() === 'black') sq.rotation.z = Math.PI;
  sq.receiveShadow = true;
  group.add(sq);
  // çerçevede büyük oyma harfler ve rakamlar (beyazın tarafında ve solunda; karşıda da tekrar)
  const files = 'ABCDEFGH';
  const flip = orient() === 'black' ? -1 : 1;
  const place = (ch, x, z, rot) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshStandardMaterial({ map: letterTexture(ch, L), transparent: true, metalness: 0.6, roughness: 0.35, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = rot;
    m.position.set(x, LIP + 0.002, z);
    group.add(m);
  };
  for (let i = 0; i < 8; i++) {
    const c = (i - 3.5) * flip;
    place(files[i], c, off * flip, flip > 0 ? 0 : Math.PI);
    place(files[i], c, -off * flip, flip > 0 ? Math.PI : 0);
    place(String(i + 1), -off * flip, -c, flip > 0 ? 0 : Math.PI);
    place(String(i + 1), off * flip, -c, flip > 0 ? Math.PI : 0);
  }
  scene.add(group);
  return group;
}

// --- salon: masa, kavisli arka duvar, bitkiler ve ışık noktaları (alan derinliği bunları yumuşatır) ---------------
function wallTexture(L) {
  const w = 4096;
  const h = 1024;
  const c = makeCanvas(w, h);
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, L.room.wall0);
  gr.addColorStop(0.65, L.room.wall1);
  gr.addColorStop(1, L.room.wall0);
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  // pencereler: sıcak, yumuşak ışık panelleri
  [0.22, 0.5, 0.78].forEach((px, i) => {
    const x = px * w;
    const rg = g.createRadialGradient(x, h * 0.42, 20, x, h * 0.42, 520);
    rg.addColorStop(0, 'rgba(255,236,200,0.75)');
    rg.addColorStop(0.35, 'rgba(255,210,150,0.28)');
    rg.addColorStop(1, 'rgba(255,200,140,0)');
    g.fillStyle = rg;
    g.fillRect(x - 600, 0, 1200, h);
    g.fillStyle = 'rgba(255,244,222,0.5)';
    g.fillRect(x - 150, h * 0.18, 300, h * 0.5);
    g.fillStyle = L.room.wall0;
    g.fillRect(x - 6, h * 0.18, 12, h * 0.5);
    g.fillRect(x - 150, h * 0.42, 300, 10);
    void i;
  });
  // ışık noktaları (bokeh): sıcak lambalar ve uzaktaki ışıklar
  const r = rng(41);
  for (let i = 0; i < 90; i++) {
    const x = r() * w;
    const y = h * (0.15 + r() * 0.6);
    const rad = 10 + r() * 34;
    const warm = r() < 0.7;
    const a = 0.25 + r() * 0.45;
    const rg = g.createRadialGradient(x, y, 0, x, y, rad);
    rg.addColorStop(0, warm ? `rgba(255,214,150,${a})` : `rgba(160,230,255,${a})`);
    rg.addColorStop(0.7, warm ? `rgba(255,190,120,${a * 0.6})` : `rgba(120,200,255,${a * 0.6})`);
    rg.addColorStop(1, 'rgba(255,200,140,0)');
    g.fillStyle = rg;
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  return tex(c);
}
// büyük yapraklı bitki silueti (monstera / muz yaprağı)
function plantTexture(L, seed) {
  const c = makeCanvas(1024, 1024);
  const g = c.getContext('2d');
  const r = rng(seed);
  for (let i = 0; i < 9; i++) {
    const ang = -Math.PI / 2 + (r() - 0.5) * 2.2;
    const len = 220 + r() * 200;
    const bx = 512 + (r() - 0.5) * 120;
    const by = 1024;
    const tx = bx + Math.cos(ang) * len;
    const ty = by + Math.sin(ang) * len;
    const col = new THREE.Color(L.room.leaf).offsetHSL(0, 0, (r() - 0.3) * 0.12);
    // sap: kalın ve yaprak renginde (ince sap uzaktan kablo gibi görünüyordu)
    g.strokeStyle = '#' + col.getHexString();
    g.lineWidth = 26;
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo((bx + tx) / 2 + (r() - 0.5) * 80, (by + ty) / 2, tx, ty); g.stroke();
    g.save();
    g.translate(tx, ty);
    g.rotate(ang + Math.PI / 2);
    g.fillStyle = '#' + col.getHexString();
    const lw = 130 + r() * 90;
    const lh = 220 + r() * 120;
    g.beginPath();
    g.moveTo(0, 30);
    g.bezierCurveTo(lw, 10, lw * 0.9, -lh * 0.8, 0, -lh);
    g.bezierCurveTo(-lw * 0.9, -lh * 0.8, -lw, 10, 0, 30);
    g.fill();
    // yaprak yarıkları
    g.globalCompositeOperation = 'destination-out';
    g.lineWidth = 12;
    for (let k = 0; k < 6; k++) {
      const yy = -lh * (0.15 + k * 0.13);
      [-1, 1].forEach((sd) => { g.beginPath(); g.moveTo(sd * lw * 0.95, yy - 10); g.lineTo(sd * lw * 0.25, yy + 16); g.stroke(); });
    }
    g.globalCompositeOperation = 'source-over';
    g.restore();
  }
  return tex(c);
}
function buildRoom(scene, L) {
  // masa: geniş, sıcak ahşap
  const tableTex = tex(woodCanvas(L.room.table, 23, 2048, 512), { repeat: [3, 6] });
  const table = new THREE.Mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshPhysicalMaterial({ map: tableTex, roughness: 0.55, clearcoat: 0.15, clearcoatRoughness: 0.4, envMapIntensity: 0.4 }));
  table.rotation.x = -Math.PI / 2;
  table.position.y = -0.56;
  table.receiveShadow = true;
  scene.add(table);
  // kavisli arka duvar (kamera hangi açıdan bakarsa baksın arkada salon görünür)
  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(30, 30, 26, 96, 1, true, Math.PI * 0.55, Math.PI * 0.9),
    new THREE.MeshBasicMaterial({ map: wallTexture(L), side: THREE.BackSide, toneMapped: true, fog: false }),
  );
  wall.position.y = 6;
  scene.add(wall);
  // bitkiler: masanın gerisinde iki yanda, kameradan uzak
  const plantMat = (seed) => new THREE.MeshBasicMaterial({ map: plantTexture(L, seed), transparent: true, depthWrite: false, fog: false, color: '#9fb8a8' });
  [[-11, -13, 10, 0.25, 5], [12, -12, 11, -0.2, 9], [-17, -4, 8, 0.9, 13], [18, -2, 9, -0.95, 17]].forEach(([x, z, s, ry, seed]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), plantMat(seed));
    m.position.set(x, s / 2 - 0.6, z);
    m.rotation.y = ry;
    scene.add(m);
  });
  scene.background = new THREE.Color(L.room.wall0);
}
function buildLights(scene) {
  scene.add(new THREE.HemisphereLight('#fff4e6', '#4a3020', 0.38));
  const key = new THREE.DirectionalLight('#fff1dc', 1.65);
  key.position.set(-7, 14, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 4;
  scene.add(key);
  const rim = new THREE.DirectionalLight('#bfe4ff', 1.0);
  rim.position.set(6, 7, -11);
  scene.add(rim);
  const fill = new THREE.DirectionalLight('#ffd8b0', 0.3);
  fill.position.set(9, 4, 6);
  scene.add(fill);
  return { key, rim, fill };
}
export function buildWorld(scene, L) {
  buildBoard(scene, L);
  buildRoom(scene, L);
  return { lights: buildLights(scene) };
}

// --- taşlar -------------------------------------------------------------------------------------------------------
// parlak seramik: iki kat cila, kenarda hafif renkli parıltı (sheen). Her taşın kendi malzemesi var, çünkü
// hamle ve tehdit anlarında taşın kenarında renkli bir ışık hâlesi yanar (uGlow).
function pieceMaterial(p, matte) {
  const m = new THREE.MeshPhysicalMaterial(matte ? {
    color: p.color, roughness: 0.5, metalness: 0, clearcoat: 0.3, clearcoatRoughness: 0.35,
    sheen: 0.25, sheenColor: new THREE.Color(p.sheen), sheenRoughness: 0.6,
  } : {
    color: p.color, roughness: 0.26, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06,
    sheen: 0.5, sheenColor: new THREE.Color(p.sheen), sheenRoughness: 0.4,
  });
  m.userData.glow = { value: new THREE.Color(0, 0, 0) };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uGlow = m.userData.glow;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uGlow;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float fr = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.2); totalEmissiveRadiance += uGlow * (0.06 + 1.5 * fr); }');
  };
  return m;
}
export async function loadPieces(url, L) {
  // mat takımda Shorts'un klasik Staunton taşları (renderer3d/pieces.js, gerçek boylar)
  if (L.pieces.matte) return { geos: buildPieceGeometries('klasik'), L };
  const gltf = await new GLTFLoader().loadAsync(url);
  const geos = {};
  const TYPES = ['p', 'r', 'n', 'b', 'q', 'k'];
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    let node = o;
    while (node.parent && !TYPES.includes(node.name) && node.parent !== gltf.scene) node = node.parent;
    if (!TYPES.includes(node.name)) return;
    o.updateWorldMatrix(true, false);
    geos[node.name] = o.geometry.clone().applyMatrix4(o.matrixWorld);
  });
  return { geos, L };
}
export function pieceMesh(lib, type, color) {
  const m = new THREE.Mesh(lib.geos[type], pieceMaterial(lib.L.pieces[color], lib.L.pieces.matte));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
