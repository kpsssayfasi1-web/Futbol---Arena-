// ChessLab 3B görünüm (2026-12-14): masa üstünde tahta, duvar önünde; dik açıdan bakan, hamleyi izleyen kamera.
// Hamle dili: önce ince yol çizgisi, kaynak ve hedef kare hardal, taş kayar, çevresinde halka yayılır;
// alınan taş devrilip savrulur (şah hiç devrilmez); kavram etiketleri tahtanın üstüne yatık yazılır.
// Zaman çizelgesi (src/build.js) 2B görünümle aynıdır; her kare t'nin saf bir fonksiyonudur (paralel çizim için).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildPieceGeometries } from './pieces.js';

const W = 1080;
const H = 1920;
const MOVE_DUR = 0.34; // src/render.js ile aynı: taş sesi bu sürenin sonunda
const out = document.getElementById('c');
const ctx = out.getContext('2d');
const glCanvas = document.getElementById('gl');

const INK = '#1d1f24';
const MUSTARD = '#e0a92e';
const TERRA = '#c8553d';
const SALMON = '#e8937a';
const ARROW = { red: TERRA, green: '#3b8f5a', blue: '#3f6fb0', yellow: MUSTARD };

const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;

// --- yardımcılar -------------------------------------------------------------------------------------------
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, start, dur) => clamp((t - start) / dur);
const lerp = (a, b, k) => a + (b - a) * k;
const ease = {
  inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  out: (p) => 1 - Math.pow(1 - p, 3),
  outBack: (p, s = 1.7) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2),
};
const upperTr = (s) => s.toLocaleUpperCase('tr-TR');
const lowerTr = (s) => s.toLocaleLowerCase('tr-TR');
let ORIENT = 'white';
function sqXZ(sq) {
  const x = sq.charCodeAt(0) - 97 - 3.5;
  const z = 3.5 - (+sq[1] - 1);
  return ORIENT === 'white' ? { x, z } : { x: -x, z: -z };
}
function parseFen(fen) {
  const map = {};
  fen.split(' ')[0].split('/').forEach((row, i) => {
    let f = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) { f += +ch; continue; }
      map[String.fromCharCode(97 + f) + (8 - i)] = { type: ch.toLowerCase(), color: ch === ch.toUpperCase() ? 'w' : 'b' };
      f++;
    }
  });
  return map;
}
function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function texOf(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
// sabit tohumlu gürültü: aynı video her çizimde aynı dokuyu alsın (paralel çizen sayfalar arasında fark olmasın)
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function noise(g, w, h, amount, seed = 7) {
  const r = rng(seed);
  const img = g.getImageData(0, 0, w, h);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * amount;
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
}
function woodGrain(g, x, y, w, h, base, seed) {
  const r = rng(seed);
  g.fillStyle = base;
  g.fillRect(x, y, w, h);
  g.save();
  g.beginPath(); g.rect(x, y, w, h); g.clip();
  for (let i = 0; i < 26; i++) {
    const yy = y + r() * h;
    g.strokeStyle = `rgba(${r() < 0.5 ? '60,30,10' : '255,240,210'},${0.05 + r() * 0.08})`;
    g.lineWidth = 1 + r() * 3;
    g.beginPath();
    g.moveTo(x, yy);
    for (let k = 1; k <= 8; k++) g.lineTo(x + (w * k) / 8, yy + Math.sin(k * 0.9 + r() * 2) * h * 0.02);
    g.stroke();
  }
  g.restore();
}

// --- masa, duvar, tahta (görünüm init'te kurulur) --------------------------------------------------------------
const BOARD = 8;
const FRAME = 0.62;
const BOARD_H = 0.28;
const WALL_Z = -(BOARD / 2 + FRAME + 1.6);
let LOOK = null;
let LOOKS = null;
const table = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ roughness: 0.85 }));
table.rotation.x = -Math.PI / 2;
table.position.set(0, -BOARD_H, WALL_Z + 20);
table.receiveShadow = true;
scene.add(table);
const wall = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshBasicMaterial({ toneMapped: false }));
wall.position.set(0, 20 - BOARD_H, WALL_Z);
scene.add(wall);
const frameMat = new THREE.MeshStandardMaterial({ roughness: 0.5 });
const topMat = new THREE.MeshStandardMaterial({ roughness: 0.6 });
const boardMesh = new THREE.Mesh(
  new THREE.BoxGeometry(BOARD + 2 * FRAME, BOARD_H, BOARD + 2 * FRAME),
  [frameMat, frameMat, topMat, frameMat, frameMat, frameMat],
);
boardMesh.position.y = -BOARD_H / 2;
boardMesh.castShadow = true;
boardMesh.receiveShadow = true;
scene.add(boardMesh);

function buildLook(boardName, pieceName) {
  const B = LOOKS.boards[boardName] || LOOKS.boards[LOOKS.default.board];
  LOOK = { board: B, pieces: LOOKS.pieces[pieceName] || LOOKS.pieces[LOOKS.default.pieces] };
  const tc = makeCanvas(512, 512);
  const tg = tc.getContext('2d');
  tg.fillStyle = B.table; tg.fillRect(0, 0, 512, 512); noise(tg, 512, 512, 5, 3);
  table.material.map = texOf(tc);
  table.material.needsUpdate = true;
  const wc = makeCanvas(8, 256);
  const wg = wc.getContext('2d');
  const gr = wg.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, B.wall); gr.addColorStop(1, B.wallLight);
  wg.fillStyle = gr; wg.fillRect(0, 0, 8, 256);
  wall.material.map = texOf(wc);
  wall.material.needsUpdate = true;
  scene.background = new THREE.Color(B.wall);
  const top = makeCanvas(2048, 2048);
  drawBoardTop(top.getContext('2d'), 2048, B);
  topMat.map = texOf(top);
  topMat.needsUpdate = true;
  frameMat.color = new THREE.Color(B.frame);
}
function drawBoardTop(g, w, B) {
  const s = w / (BOARD + 2 * FRAME);
  const o = FRAME * s;
  if (B.pattern === 'grain') woodGrain(g, 0, 0, w, w, B.frame, 11);
  else { g.fillStyle = B.frame; g.fillRect(0, 0, w, w); }
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const x = o + f * s;
      const y = o + r * s;
      const dark = (r + f) % 2 === 1;
      if (B.pattern === 'grain') { woodGrain(g, x, y, s + 1, s + 1, dark ? B.dark : B.light, 100 + r * 8 + f); continue; }
      g.fillStyle = dark ? B.dark : B.light;
      g.fillRect(x, y, s + 1, s + 1);
      if (dark && B.pattern === 'hatch') {
        // koyu karelerde ince çapraz tarama
        g.save();
        g.beginPath(); g.rect(x, y, s, s); g.clip();
        g.strokeStyle = 'rgba(255,255,255,0.16)';
        g.lineWidth = 2;
        for (let k = -s; k < s * 2; k += 9) { g.beginPath(); g.moveTo(x + k, y); g.lineTo(x + k - s, y + s); g.stroke(); }
        g.restore();
      }
    }
  }
  noise(g, w, w, 4, 5);
  g.fillStyle = B.frameText;
  g.font = `700 ${Math.round(s * 0.3)}px Poppins`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let i = 0; i < 8; i++) {
    const fl = 'ABCDEFGH'[ORIENT === 'white' ? i : 7 - i];
    const rk = ORIENT === 'white' ? 8 - i : i + 1;
    g.fillText(fl, o + (i + 0.5) * s, w - o / 2);
    g.fillText(String(rk), o / 2, o + (i + 0.5) * s);
  }
  // kanal adı: sağ kenarda, yukarıdan aşağı
  g.save();
  g.translate(w - o / 2, w / 2);
  g.rotate(Math.PI / 2);
  g.font = `800 ${Math.round(s * 0.26)}px Poppins`;
  const cw = g.measureText('CHESS').width;
  const lw = g.measureText('LAB').width;
  g.textAlign = 'left';
  g.fillStyle = B.frameText;
  g.fillText('CHESS', -(cw + lw) / 2, 0);
  g.fillStyle = MUSTARD;
  g.fillText('LAB', -(cw + lw) / 2 + cw, 0);
  g.restore();
}

// işaretler katmanı: tahtadan taşan halkalar için tahtadan geniş (12 x 12 birim)
const MARK_UNITS = 12;
const MPX = 128;
const marksCanvas = makeCanvas(MARK_UNITS * MPX, MARK_UNITS * MPX);
const mctx = marksCanvas.getContext('2d');
const marksTex = texOf(marksCanvas);
const marksMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(MARK_UNITS, MARK_UNITS),
  new THREE.MeshBasicMaterial({ map: marksTex, transparent: true, depthWrite: false, toneMapped: false }),
);
marksMesh.rotation.x = -Math.PI / 2;
marksMesh.position.y = 0.004;
marksMesh.renderOrder = 1;
scene.add(marksMesh);

// --- ışıklar -------------------------------------------------------------------------------------------------
scene.add(new THREE.HemisphereLight('#ffffff', '#cfc8b8', 0.32));
const key = new THREE.DirectionalLight('#fff4e2', 2.9);
key.position.set(-6, 14, 7);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
key.shadow.bias = -0.0004;
key.shadow.normalBias = 0.02;
key.shadow.radius = 3;
scene.add(key);
const fill = new THREE.DirectionalLight('#dfe8ff', 0.5);
fill.position.set(8, 6, 10);
scene.add(fill);
// arkadan ışık: taşların kenarını parlatır, açık taş açık karede de ayrışır
const rim = new THREE.DirectionalLight('#ffffff', 0.9);
rim.position.set(2, 6, -12);
scene.add(rim);

// --- taşlar --------------------------------------------------------------------------------------------------
let GEO = null;
const MAT = {};
function woodTexture(base, seed) {
  const c = makeCanvas(256, 512);
  woodGrain(c.getContext('2d'), 0, 0, 256, 512, base, seed);
  const t = texOf(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function buildPieces() {
  const P = LOOK.pieces;
  GEO = buildPieceGeometries(P.shape);
  ['w', 'b'].forEach((c) => {
    const spec = P[c];
    MAT[c] = new THREE.MeshPhysicalMaterial({
      color: P.wood ? '#ffffff' : spec.color,
      map: P.wood ? woodTexture(spec.color, c === 'w' ? 21 : 37) : null,
      roughness: spec.roughness ?? 0.35,
      metalness: spec.metalness ?? 0,
      clearcoat: spec.clearcoat ?? 0.5,
      clearcoatRoughness: 0.25,
    });
  });
  MAT.hot = new THREE.MeshPhysicalMaterial({ color: TERRA, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.25 });
}
const SCALE = { p: 0.95, r: 1, n: 1, b: 1, q: 1, k: 1 };
const pool = {};
function meshFor(kind, i) {
  pool[kind] = pool[kind] || [];
  while (pool[kind].length <= i) {
    const m = new THREE.Mesh(GEO[kind[0]], MAT.w);
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
    pool[kind].push(m);
  }
  return pool[kind][i];
}

// --- etiketler: tahtanın üstüne yatık yazılan kavramlar ("AÇMAZ", "ŞAH MAT") --------------------------------
const labelCache = {};
function labelMesh(text, big, bg = TERRA) {
  const keyName = text + (big ? '!' : '') + bg;
  if (labelCache[keyName]) return labelCache[keyName];
  const fontPx = big ? 150 : 84;
  const font = `${big ? 900 : 800} ${fontPx}px Poppins`;
  const tmp = makeCanvas(10, 10).getContext('2d');
  tmp.font = font;
  const spacing = big ? 4 : 14;
  const label = upperTr(text);
  const textW = [...label].reduce((a, ch) => a + tmp.measureText(ch).width + spacing, -spacing);
  const padX = fontPx * 0.55;
  const cw = Math.ceil(textW + padX * 2);
  const ch = Math.ceil(fontPx * 1.55);
  const c = makeCanvas(cw + 24, ch + 24);
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(0,0,0,0.28)';
  g.fillRect(18, 18, cw, ch); // yere düşen gölge
  g.fillStyle = bg;
  g.fillRect(6, 6, cw, ch);
  g.font = font;
  g.fillStyle = '#f7efe1';
  g.textBaseline = 'middle';
  let x = 6 + padX;
  for (const chr of label) {
    g.fillText(chr, x, 6 + ch / 2 + fontPx * 0.04);
    x += g.measureText(chr).width + spacing;
  }
  const unitsH = big ? 1.25 : 0.62;
  const geo = new THREE.PlaneGeometry((unitsH * c.width) / c.height, unitsH);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: texOf(c), transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));
  mesh.renderOrder = 10; // etiket taşların üstünde okunur
  mesh.visible = false;
  scene.add(mesh);
  labelCache[keyName] = mesh;
  return mesh;
}

// --- zaman çizelgesi --------------------------------------------------------------------------------------------
let TL = null;
let YOU = 'w';
let watermark = null;
function stepAt(t) {
  let s = TL.steps[0];
  for (const st of TL.steps) if (st.t0 <= t + 1e-6) s = st;
  return s;
}
function kingSquare(map, color) {
  return Object.keys(map).find((s) => map[s].type === 'k' && map[s].color === color);
}
function landing(m) { return m.at + MOVE_DUR; }
function mateInfo(t) {
  for (const st of TL.steps) {
    for (const m of st.moves) {
      if (m.mate && t >= landing(m)) return { t: landing(m), king: kingSquare(parseFen(m.fen), m.color === 'w' ? 'b' : 'w'), move: m };
    }
  }
  return null;
}
function rookCastle(m) {
  if (!/[kq]/.test(m.flags)) return null;
  const r = m.color === 'w' ? '1' : '8';
  return m.flags.includes('k') ? { from: 'h' + r, to: 'f' + r } : { from: 'a' + r, to: 'd' + r };
}
function captureSquare(m) { return m.flags.includes('e') ? m.to[0] + m.from[1] : m.to; }
function boardAt(t) {
  const st = stepAt(t);
  let map = parseFen(st.fenStart);
  let anim = null;
  let last = null;
  const tumbling = [];
  for (const m of st.moves) {
    if (t >= landing(m)) {
      map = parseFen(m.fen);
      last = m;
      if (m.captured && t < landing(m) + 0.75) tumbling.push({ m, pc: parseFen(m.fenBefore)[captureSquare(m)] });
      continue;
    }
    if (t >= m.at) { anim = { m, p: (t - m.at) / MOVE_DUR }; map = parseFen(m.fenBefore); }
    break;
  }
  if (!last && !anim) {
    const i = TL.steps.indexOf(st);
    for (let k = i - 1; k >= 0 && !last; k--) if (TL.steps[k].moves.length) last = TL.steps[k].moves[TL.steps[k].moves.length - 1];
    if (last && last.fen.split(' ')[0] !== st.fenStart.split(' ')[0]) last = null;
  }
  return { st, map, anim, last, tumbling };
}

// --- kamera ----------------------------------------------------------------------------------------------------
const camera = new THREE.PerspectiveCamera(28, W / H, 0.5, 200);
const BASE = { tx: 0, tz: -0.75, dist: 27, azim: 0, elev: 60 };
let camKeys = [];
function centroid(sqs) {
  const p = sqs.map(sqXZ);
  return { x: p.reduce((a, q) => a + q.x, 0) / p.length, z: p.reduce((a, q) => a + q.z, 0) / p.length };
}
// sqXZ dünyayı izleyicinin tarafına göre kurar (siyahta aynalı); kamera hep +z tarafında
const whiteView = (c) => c;
function buildCamKeys() {
  camKeys = [];
  let flip = 1;
  TL.steps.forEach((st) => {
    if (st.index > 0 && st.transition) camKeys.push({ t: st.t0, dur: 0.9, pose: { ...BASE } });
    st.moves.forEach((m) => {
      const c = whiteView(centroid([m.from, m.to]));
      flip = -flip;
      camKeys.push({
        t: m.at - 0.55,
        dur: 0.85,
        pose: { tx: c.x * 0.35, tz: BASE.tz + (c.z - BASE.tz) * 0.3, dist: BASE.dist * 0.9, azim: clamp(c.x * 1.1 + flip * 2.5, -6, 6), elev: BASE.elev + 2 },
      });
    });
  });
}
const blend = (a, b, k) => Object.fromEntries(Object.keys(a).map((n) => [n, lerp(a[n], b[n], k)]));
function camPose(t) {
  let pose = { ...BASE };
  for (const k of camKeys) {
    if (k.t > t) break;
    pose = blend(pose, k.pose, ease.inOut(prog(t, k.t, k.dur)));
  }
  const st = stepAt(t);
  const f = st.focus;
  if (f) {
    const at = st.t0 + (f.at ?? 0.3);
    const k = ease.inOut(prog(t, at, 0.7)) * (1 - ease.inOut(prog(t, at + 0.7 + (f.hold ?? 2), 0.6)));
    if (k > 0) {
      const c = whiteView(centroid(f.squares || [f.square]));
      pose = blend(pose, { tx: c.x * 0.8, tz: c.z - 0.4, dist: BASE.dist / Math.min(f.zoom ?? 1.4, 1.6), azim: clamp(c.x * 2.5, -12, 12), elev: BASE.elev + 2 }, k);
    }
  }
  // kareye dalış (ev kuralı 15): önceki sahnenin son 0,45 sn'sinde kamera kareye dalar, yeni sahne aynı kareden açılır
  const next = TL.steps[st.index + 1];
  const diveTo = (sq) => { const c = sqXZ(sq); return { tx: c.x, tz: c.z, dist: BASE.dist / 3.4, azim: 0, elev: 82 }; };
  if (next && next.transition === 'dive' && next.dive) pose = blend(pose, diveTo(next.dive), ease.inOut(prog(t, st.t1 - 0.45, 0.45)));
  if (st.transition === 'dive' && st.dive) pose = blend(pose, diveTo(st.dive), 1 - ease.out(prog(t, st.t0, 0.7)));
  // mat: kamera geri çekilip tahtanın tamamını hafif dönük gösterir
  const mate = mateInfo(t);
  if (mate) pose = blend(pose, { tx: 0, tz: BASE.tz, dist: BASE.dist * 1.04, azim: -6, elev: BASE.elev + 5 }, ease.inOut(prog(t, mate.t + 0.1, 1.3)));
  pose.azim += 1.0 * Math.sin(t * 0.37);
  pose.elev += 0.8 * Math.sin(t * 0.29 + 1.1);
  return pose;
}
function applyCamera(t) {
  const p = camPose(t);
  const az = THREE.MathUtils.degToRad(p.azim);
  const el = THREE.MathUtils.degToRad(p.elev);
  camera.position.set(p.tx + p.dist * Math.sin(az) * Math.cos(el), p.dist * Math.sin(el), p.tz + p.dist * Math.cos(az) * Math.cos(el));
  camera.lookAt(p.tx, 0, p.tz);
}

// --- işaretler: kareler, yol çizgileri, oklar, halkalar ---------------------------------------------------------
function px(sq) {
  const { x, z } = sqXZ(sq);
  return { x: (x + MARK_UNITS / 2) * MPX, y: (z + MARK_UNITS / 2) * MPX };
}
function fillSq(sq, color, a) {
  const p = px(sq);
  mctx.globalAlpha = a;
  mctx.fillStyle = color;
  mctx.fillRect(p.x - MPX / 2, p.y - MPX / 2, MPX, MPX);
  mctx.globalAlpha = 1;
}
function hatchSq(sq, color, a = 0.85) {
  const p = px(sq);
  const g = mctx;
  g.save();
  g.beginPath(); g.rect(p.x - 64, p.y - 64, 128, 128); g.clip();
  g.globalAlpha = a; g.fillStyle = color; g.fillRect(p.x - 64, p.y - 64, 128, 128);
  g.globalAlpha = 0.35; g.strokeStyle = '#ffffff'; g.lineWidth = 5;
  for (let k = -128; k < 256; k += 18) { g.beginPath(); g.moveTo(p.x - 64 + k, p.y - 64); g.lineTo(p.x - 64 + k - 128, p.y + 64); g.stroke(); }
  g.restore();
}
function line(a, b, color, k, width = 9, alpha = 1) {
  if (k <= 0) return;
  const p = px(a);
  const q = px(b);
  const ex = lerp(p.x, q.x, k);
  const ey = lerp(p.y, q.y, k);
  const ang = Math.atan2(q.y - p.y, q.x - p.x);
  const g = mctx;
  g.save();
  g.globalAlpha = alpha;
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(ex - Math.cos(ang) * 16, ey - Math.sin(ang) * 16); g.stroke();
  g.beginPath();
  g.moveTo(ex, ey);
  g.lineTo(ex - Math.cos(ang - 0.45) * 34, ey - Math.sin(ang - 0.45) * 34);
  g.lineTo(ex - Math.cos(ang + 0.45) * 34, ey - Math.sin(ang + 0.45) * 34);
  g.closePath(); g.fill();
  g.restore();
}
function ring(sq, color, age, maxR = 2.6) {
  if (!sq || age < 0 || age > 1) return;
  const p = px(sq);
  mctx.save();
  mctx.globalAlpha = 0.75 * (1 - age);
  mctx.strokeStyle = color;
  mctx.lineWidth = lerp(30, 12, age);
  mctx.beginPath();
  mctx.arc(p.x, p.y, lerp(0.45, maxR, ease.out(age)) * MPX, 0, Math.PI * 2);
  mctx.stroke();
  mctx.restore();
}
// "rings": "d7", ["d7", "green"] ya da { square, color }
function ringSpec(r) {
  if (typeof r === 'string') return { sq: r, col: null };
  if (Array.isArray(r)) return { sq: r[0], col: r[1] };
  return { sq: r && r.square, col: r && r.color };
}
// ışıklar (ev kuralı 14) tahtanın üstünde: hüzme parlayan çizgi, hat sırayla yanan kareler, spot çevreyi karartır
function glowLine(a, b, color, k, alpha) {
  if (k <= 0 || alpha <= 0) return;
  const p = px(a);
  const q = px(b);
  const g = mctx;
  g.save();
  g.lineCap = 'round';
  [[34, 0.18], [18, 0.35], [7, 1]].forEach(([w, al]) => {
    g.globalAlpha = al * alpha;
    g.strokeStyle = w === 7 ? '#fff6dc' : color;
    g.lineWidth = w;
    g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(lerp(p.x, q.x, k), lerp(p.y, q.y, k)); g.stroke();
  });
  g.restore();
}
function laneSquares(a, b) {
  const f0 = a.charCodeAt(0); const r0 = +a[1]; const f1 = b.charCodeAt(0); const r1 = +b[1];
  const n = Math.max(Math.abs(f1 - f0), Math.abs(r1 - r0));
  const out = [];
  for (let k = 0; k <= n; k++) out.push(String.fromCharCode(f0 + Math.sign(f1 - f0) * k) + (r0 + Math.sign(r1 - r0) * k));
  return out;
}
function drawLights(st, t) {
  const fadeOut = 1 - prog(t, st.t1 - 0.35, 0.35);
  (st.beams || []).forEach(([a, b, col], i) => {
    const at = st.t0 + (st.beamsAt ? st.beamsAt[i] : 0.3);
    const k = ease.out(prog(t, at, 0.35));
    glowLine(a, b, ARROW[col] || col, k, fadeOut);
    const flash = prog(t, at + 0.35, 0.5);
    if (flash > 0 && flash < 1) ring(b, ARROW[col] || col, flash, 1.2);
  });
  (st.lanes || []).forEach(([a, b, col], i) => {
    const at = st.t0 + (st.lanesAt ? st.lanesAt[i] : 0.3);
    laneSquares(a, b).forEach((sq, k) => fillSq(sq, ARROW[col] || col, 0.55 * prog(t, at + k * 0.08, 0.2) * fadeOut));
  });
  if ((st.spotlight || []).length) {
    const k = prog(t, st.t0 + 0.2, 0.4) * fadeOut;
    const lit = new Set(st.spotlight);
    for (let f = 0; f < 8; f++) for (let r = 1; r <= 8; r++) {
      const sq = String.fromCharCode(97 + f) + r;
      if (!lit.has(sq)) fillSq(sq, '#1e2026', 0.42 * k);
    }
  }
}
function drawMarks(state, t) {
  mctx.clearRect(0, 0, marksCanvas.width, marksCanvas.height);
  const { st, anim, last } = state;
  // son hamle: kaynak açık, hedef koyu hardal (bir sonraki hamleye kadar kalır)
  const lm = anim ? anim.m : last;
  if (lm) {
    const a = anim ? clamp(anim.p * 2) : 1;
    fillSq(lm.from, MUSTARD, 0.38 * a);
    fillSq(lm.to, MUSTARD, 0.78 * a);
  }
  (st.highlights || []).forEach(([sq, col]) => fillSq(sq, ARROW[col] || col || MUSTARD, 0.55));
  (st.threat || []).forEach((sq, i) => fillSq(sq, SALMON, 0.6 * prog(t, st.t0 + (st.threatAt ? st.threatAt[i] : 0.3), 0.25)));
  const mate = mateInfo(t);
  if (mate && mate.t >= st.t0 - 0.01) hatchSq(mate.king, TERRA);
  else if (last && last.check && !anim) hatchSq(kingSquare(parseFen(last.fen), last.color === 'w' ? 'b' : 'w'), TERRA);
  // hamle yolu: taş kalkmadan ince bir çizgi hedefe uzanır
  st.moves.forEach((m) => {
    const k = ease.out(prog(t, m.at - 0.45, 0.3));
    const fade = 1 - prog(t, landing(m) + 0.25, 0.35);
    if (k > 0 && fade > 0) line(m.from, m.to, INK, k, 8, 0.9 * fade);
  });
  // senaryodaki oklar (renk anlamı aynı: kırmızı saldırı, yeşil iyi hamle/koruma, mavi plan, sarı dikkat)
  (st.arrows || []).forEach(([a, b, col], i) => {
    const at = st.arrowsAt ? st.t0 + st.arrowsAt[i] : st.t0 + 0.2;
    line(a, b, ARROW[col] || col, ease.out(prog(t, at, 0.4)), 10, 0.95);
  });
  // halkalar: senin hamlende hardal, rakibinkinde kiremit; alışta ve şahta ek halka
  st.moves.forEach((m) => {
    ring(m.from, m.color === YOU ? MUSTARD : TERRA, (t - m.at + 0.1) / 1.0);
    if (m.captured) ring(m.to, '#3a3d44', (t - landing(m)) / 0.8, 1.8);
    if (m.check) ring(kingSquare(parseFen(m.fen), m.color === 'w' ? 'b' : 'w'), TERRA, (t - landing(m) - 0.05) / 1.0, 2.2);
  });
  (st.rings || []).forEach((r, i) => {
    const { sq, col } = ringSpec(r);
    ring(sq, ARROW[col] || MUSTARD, (t - st.t0 - (st.ringsAt ? st.ringsAt[i] : 0.3)) / 1.0);
  });
  drawLights(st, t);
  marksTex.needsUpdate = true;
}

// --- taşları yerleştir -----------------------------------------------------------------------------------------
function placePieces(state, t) {
  Object.values(pool).forEach((list) => list.forEach((m) => { m.visible = false; }));
  const used = {};
  const mate = mateInfo(t);
  const { st, map, anim, last, tumbling } = state;
  const hot = new Set();
  if (!anim && last && last.check) hot.add(kingSquare(parseFen(last.fen), last.color === 'w' ? 'b' : 'w'));
  if (mate && mate.t >= st.t0 - 0.01) hot.add(mate.king);
  (st.threat || []).forEach((sq, i) => { if (t >= st.t0 + (st.threatAt ? st.threatAt[i] : 0.3)) hot.add(sq); });
  const put = (sq, pc, pos, o = {}) => {
    const kind = pc.type + pc.color;
    used[kind] = used[kind] || 0;
    const mesh = meshFor(kind, used[kind]++);
    mesh.visible = true;
    mesh.material = sq && hot.has(sq) ? MAT.hot : MAT[pc.color];
    const s = SCALE[pc.type] * (o.scale ?? 1);
    mesh.scale.set(s, s * (o.squash ?? 1), s);
    mesh.position.set(pos.x, pos.y || 0, pos.z);
    // atlar yandan görünsün: beyazınki sola, siyahınki sağa bakar
    const face = pc.type === 'n' ? (pc.color === 'w' ? 0.45 : Math.PI - 0.45) : (pc.color === 'w' ? 0 : Math.PI);
    mesh.rotation.set(o.tiltX || 0, (ORIENT === 'white' ? 0 : Math.PI) + face, o.tiltZ || 0, 'XZY');
  };
  const skip = new Set();
  let capSq = null;
  if (anim) {
    skip.add(anim.m.from);
    const rc = rookCastle(anim.m);
    if (rc) skip.add(rc.from);
    if (anim.m.captured) capSq = captureSquare(anim.m);
  }
  Object.entries(map).forEach(([sq, pc]) => {
    if (skip.has(sq) || sq === capSq) return;
    let squash = 1;
    if (last && sq === last.to && !anim) {
      const a = prog(t, landing(last), 0.25);
      if (a < 1) squash = 1 - Math.sin(a * Math.PI) * 0.06;
    }
    put(sq, pc, sqXZ(sq), { squash });
  });
  // alınan taş: vuran taş değince devrilir ve hamle yönünde tahtadan savrulur (şah hiçbir zaman devrilmez)
  const knock = (m, pc, k) => {
    const a = sqXZ(m.from);
    const c = sqXZ(captureSquare(m));
    const len = Math.hypot(c.x - a.x, c.z - a.z) || 1;
    const dx = (c.x - a.x) / len;
    const dz = (c.z - a.z) / len;
    const e = ease.out(k);
    put(null, pc, { x: c.x + dx * 1.7 * e, z: c.z + dz * 1.7 * e, y: 0.35 * Math.sin(Math.PI * Math.min(1, k * 1.3)) - 0.5 * k * k }, {
      tiltX: dz * 1.5 * e, tiltZ: -dx * 1.5 * e, scale: 1 - 0.25 * k,
    });
  };
  if (anim && anim.m.captured) {
    const pc = parseFen(anim.m.fenBefore)[capSq];
    if (anim.p < 0.82) put(capSq, pc, sqXZ(capSq));
    else knock(anim.m, pc, ((anim.p - 0.82) * MOVE_DUR) / 0.75);
  }
  tumbling.forEach(({ m, pc }) => {
    const k = (t - landing(m) + 0.18 * MOVE_DUR) / 0.75;
    if (k < 1 && pc) knock(m, pc, k);
  });
  if (anim) {
    const { m, p } = anim;
    const a = sqXZ(m.from);
    const b = sqXZ(m.to);
    const e = ease.inOut(p);
    const lift = (m.piece === 'n' ? 0.5 : 0.14) * Math.sin(Math.PI * p);
    put(null, { type: m.piece, color: m.color }, { x: lerp(a.x, b.x, e), z: lerp(a.z, b.z, e), y: lift });
    const rc = rookCastle(m);
    if (rc) {
      const ra = sqXZ(rc.from);
      const rb = sqXZ(rc.to);
      put(null, { type: 'r', color: m.color }, { x: lerp(ra.x, rb.x, e), z: lerp(ra.z, rb.z, e), y: 0.14 * Math.sin(Math.PI * p) });
    }
  }
}

// --- etiketleri yerleştir ---------------------------------------------------------------------------------------
function placeLabels(state, t) {
  Object.values(labelCache).forEach((m) => { m.visible = false; });
  const { st } = state;
  const lastMove = st.moves[st.moves.length - 1];
  const items = [];
  const mate = mateInfo(t);
  if (mate && mate.t >= st.t0 - 0.01) items.push({ text: (st.banner && st.banner.text) || 'Şah mat', at: mate.t + 0.25, big: true });
  else if (st.label) {
    const L = typeof st.label === 'string' ? { text: st.label } : st.label;
    items.push({ text: L.text, at: st.t0 + (L.at ?? (lastMove ? landing(lastMove) - st.t0 + 0.15 : 0.4)), square: L.square || (lastMove && lastMove.to) || 'd4' });
  } else if (st.banner && lastMove) items.push({ text: st.banner.text, at: landing(lastMove) + 0.15, square: lastMove.to });
  else if (lastMove && lastMove.glyph === '??') items.push({ text: 'Hata', at: landing(lastMove) + 0.1, square: lastMove.to });
  // bölüm etiketi (ev kuralı 15): koyu renkte, tahtanın uzak kenarında, sahnenin ilk 2,4 sn'sinde
  if (st.tag && !(mate && mate.t >= st.t0 - 0.01)) items.push({ text: st.tag, at: st.t0 + 0.15, until: st.t0 + 2.4, bg: INK, pos: { x: 0, z: -3.1 } });
  items.forEach((it) => {
    if (t < it.at || (it.until && t > it.until + 0.3)) return;
    const mesh = labelMesh(it.text, it.big, it.bg);
    const p = ease.outBack(prog(t, it.at, 0.35), 2.2) * (it.until ? 1 - prog(t, it.until, 0.3) : 1);
    mesh.visible = true;
    mesh.scale.set(p, p, p);
    if (it.big) mesh.position.set(-0.4, 0.03, 2.55);
    else if (it.pos) mesh.position.set(it.pos.x, 0.03, it.pos.z);
    else {
      // etiket taşın biraz önünde (kameraya doğru) ve tahtanın içinde durur
      const c = sqXZ(it.square);
      const halfW = mesh.geometry.parameters.width / 2;
      mesh.position.set(clamp(c.x, -4 + halfW, 4 - halfW), 0.03, clamp(c.z + 0.85, -3.4, 3.4));
    }
    mesh.rotation.set(-Math.PI / 2, 0, 0.06);
  });
}

// --- 2B katman: altyazı, karartma, kapanış ---------------------------------------------------------------------
const RED_WORDS = /^(şah|mat|asla|alma|hata|tehlike|tuzak|feda|çatal|açmaz|kapı|yiyor|alıyor|alır|saldır|bedel)/;
const PIECE_WORDS = /^(vezir|kale|fil|piyon|atın|atı|atıyla|at$|bedava)/;
function wordColor(w) {
  const raw = lowerTr(w.text).replace(/[^\p{L}\p{N}']/gu, '');
  if (w.key) return MUSTARD;
  if (RED_WORDS.test(raw)) return TERRA;
  if (/^[a-h][1-8]/.test(raw) || PIECE_WORDS.test(raw)) return MUSTARD;
  return null;
}
function subtitleChunks(words) {
  const chunks = [];
  let cur = [];
  let len = 0;
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const brk = cur.length && (cur.length >= 4 || len + w.text.length > 20 || /[.,!?:;…]$/.test(prev.text) || prev.sentence !== w.sentence);
    if (brk) { chunks.push(cur); cur = []; len = 0; }
    cur.push(w);
    len += w.text.length + 1;
  });
  if (cur.length) chunks.push(cur);
  return chunks;
}
function drawSubtitle(t) {
  const st = stepAt(t);
  if (!st.words || !st.words.length) return;
  const chunks = st._chunks || (st._chunks = subtitleChunks(st.words));
  let chunk = chunks[0];
  for (const c of chunks) if (c[0].start - 0.05 <= t) chunk = c;
  if (st.index > 0 && t < chunk[0].start - 0.05) return;
  const g = ctx;
  g.font = '700 66px Poppins';
  const padX = 15;
  const gap = 11;
  const items = chunk.map((w) => ({ w, width: g.measureText(w.text).width + padX * 2 }));
  const lines = [[]];
  let lw = 0;
  items.forEach((it) => {
    if (lines[lines.length - 1].length && lw + it.width > 980) { lines.push([]); lw = 0; }
    lines[lines.length - 1].push(it);
    lw += it.width + gap;
  });
  const lineH = 94;
  const y0 = 270 - (lines.length - 1) * 40;
  lines.forEach((ln, li) => {
    const total = ln.reduce((a, it) => a + it.width, 0) + gap * (ln.length - 1);
    let x = (W - total) / 2;
    ln.forEach((it) => {
      const col = wordColor(it.w);
      g.fillStyle = col || '#0e0f12';
      g.fillRect(x, y0 + li * lineH - 42, it.width, 84);
      g.fillStyle = col === MUSTARD ? '#14151a' : '#ffffff';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(it.w.text, x + it.width / 2, y0 + li * lineH + 3);
      x += it.width + gap;
    });
  });
}
function drawDim(t) {
  const st = stepAt(t);
  if (!st.dim) return;
  const k = prog(t, st.t0, 0.3) * (1 - prog(t, st.t1 - 0.25, 0.25));
  ctx.fillStyle = `rgba(30,32,38,${0.42 * k})`;
  ctx.fillRect(0, 0, W, H);
}
function drawWatermark() {
  if (!watermark) return;
  ctx.save();
  ctx.globalAlpha = 0.4;
  const h = 64;
  ctx.drawImage(watermark, 34, 38, (watermark.width / watermark.height) * h, h);
  ctx.restore();
}
function drawOutro(t) {
  const o = TL.meta.outro;
  if (!o || t < o.t) return;
  const k = ease.out(prog(t, o.t, 0.35));
  const g = ctx;
  g.save();
  g.fillStyle = `rgba(22,24,30,${0.78 * k})`;
  g.fillRect(0, 0, W, H);
  g.globalAlpha = k;
  g.translate(W / 2, H / 2 - 60);
  const s = 0.85 + 0.15 * ease.outBack(k, 2);
  g.scale(s, s);
  if (watermark) {
    const h = 150;
    const w = (watermark.width / watermark.height) * h;
    g.drawImage(watermark, -w / 2, -h - 40, w, h);
  }
  g.font = '900 86px Poppins';
  g.textBaseline = 'middle';
  const cw = g.measureText('CHESS').width;
  const lw = g.measureText('LAB').width;
  g.textAlign = 'left';
  g.fillStyle = '#ffffff';
  g.fillText('CHESS', -(cw + lw) / 2, 30);
  g.fillStyle = MUSTARD;
  g.fillText('LAB', -(cw + lw) / 2 + cw, 30);
  g.font = '800 40px Poppins';
  g.textAlign = 'center';
  const bw = g.measureText('ABONE OL').width + 60;
  g.fillStyle = MUSTARD;
  g.fillRect(-bw / 2, 100, bw, 72);
  g.fillStyle = '#14151a';
  g.fillText('ABONE OL', 0, 138);
  g.restore();
}

// --- dışa açık arayüz (render.js) --------------------------------------------------------------------------------
function renderFrame(t) {
  const state = boardAt(t);
  applyCamera(t);
  drawMarks(state, t);
  placePieces(state, t);
  placeLabels(state, t);
  renderer.render(scene, camera);
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(glCanvas, 0, 0);
  drawDim(t);
  drawWatermark();
  drawSubtitle(t);
  drawOutro(t);
}
function init(tl) {
  TL = tl;
  ORIENT = tl.meta.orientation || 'white';
  YOU = ORIENT === 'white' ? 'w' : 'b';
  buildLook(tl.meta.board, tl.meta.pieces3d);
  buildPieces();
  buildCamKeys();
  renderFrame(0);
}
// geliştirme: kamerayı elle konumla (taş yakın çekimleri için)
function debugShot(pose, t = 0) {
  const st = boardAt(t);
  drawMarks(st, t);
  placePieces(st, t);
  const p = { ...BASE, ...pose };
  const az = THREE.MathUtils.degToRad(p.azim);
  const el = THREE.MathUtils.degToRad(p.elev);
  camera.position.set(p.tx + p.dist * Math.sin(az) * Math.cos(el), p.dist * Math.sin(el), p.tz + p.dist * Math.cos(az) * Math.cos(el));
  camera.lookAt(p.tx, 0.4, p.tz);
  renderer.render(scene, camera);
  ctx.drawImage(glCanvas, 0, 0);
}

async function boot() {
  await Promise.all(['900 86px Poppins', '800 40px Poppins', '700 54px Poppins'].map((f) => document.fonts.load(f)));
  LOOKS = await (await fetch('./looks.json')).json();
  watermark = await new Promise((res) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = '../assets/brand/watermark.png';
  });
  window.CS = { init, renderFrame, debugShot };
  window.CS3 = { ready: true };
}
boot();
