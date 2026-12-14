// ChessLab 3B görünüm: beyaz masa üstünde tahta, gerçek ışık ve gölge, hareket eden kamera.
// Zaman çizelgesi (src/build.js) 2B görünümle aynıdır; her kare t'nin saf bir fonksiyonudur (paralel çizim için).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildPieceGeometries } from './pieces.js';

const W = 1080;
const H = 1920;
const MOVE_DUR = 0.34; // src/render.js ile aynı: ses efekti bu sürenin sonunda
const out = document.getElementById('c');
const ctx = out.getContext('2d');
const glCanvas = document.getElementById('gl');

const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;

// --- renkler ---------------------------------------------------------------------------------------------
const PALETTE = {
  wallTop: '#b9c6d3', wallBottom: '#dfe5ea', table: '#f4f2ee',
  light: '#efe9dc', dark: '#6e957c', frame: '#23272e', frameText: '#c9ced6',
  ivory: '#eadcc0', ebony: '#1c1b1f',
};
const ARROW = { red: '#e8513f', green: '#2fa35a', blue: '#3a7fd5', yellow: '#f2c230' };
const WORD = { red: '#e8513f', yellow: '#f2c230', green: '#3fbf6a', plain: '#111318' };

// --- yardımcılar -------------------------------------------------------------------------------------------
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, start, dur) => clamp((t - start) / dur);
const lerp = (a, b, k) => a + (b - a) * k;
const ease = {
  inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  sine: (p) => -(Math.cos(Math.PI * p) - 1) / 2,
  out: (p) => 1 - Math.pow(1 - p, 3),
  outBack: (p, s = 1.7) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2),
};
let ORIENT = 'white';
function sqXZ(sq) {
  const f = sq.charCodeAt(0) - 97;
  const r = +sq[1] - 1;
  const x = f - 3.5;
  const z = 3.5 - r;
  return ORIENT === 'white' ? { x, z } : { x: -x, z: -z };
}
function parseFen(fen) {
  const map = {};
  const rows = fen.split(' ')[0].split('/');
  rows.forEach((row, i) => {
    let f = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) { f += +ch; continue; }
      map[String.fromCharCode(97 + f) + (8 - i)] = { type: ch.toLowerCase(), color: ch === ch.toUpperCase() ? 'w' : 'b' };
      f++;
    }
  });
  return map;
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { tex, canvas: c };
}
function noise(g, w, h, amount, alpha) {
  const img = g.getImageData(0, 0, w, h);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * amount;
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
  if (alpha) g.globalAlpha = 1;
}

// --- masa, duvar, tahta --------------------------------------------------------------------------------------
const table = new THREE.Mesh(
  new THREE.PlaneGeometry(80, 80),
  new THREE.MeshStandardMaterial({
    map: canvasTex(512, 512, (g, w, h) => { g.fillStyle = PALETTE.table; g.fillRect(0, 0, w, h); noise(g, w, h, 6); }).tex,
    roughness: 0.85,
  }),
);
table.rotation.x = -Math.PI / 2;
table.position.y = -0.3;
table.receiveShadow = true;
scene.add(table);

const wall = new THREE.Mesh(
  new THREE.PlaneGeometry(120, 60),
  new THREE.MeshBasicMaterial({
    map: canvasTex(4, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, PALETTE.wallTop); gr.addColorStop(1, PALETTE.wallBottom);
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }).tex,
  }),
);
wall.position.set(0, 10, -30);
scene.add(wall);
scene.background = new THREE.Color(PALETTE.wallTop);
scene.fog = new THREE.Fog(new THREE.Color(PALETTE.wallBottom), 40, 70);

const BOARD = 8;
const FRAME = 0.55;
const BOARD_H = 0.3;
function drawBoardTop(g, w) {
  const s = w / (BOARD + 2 * FRAME);
  const o = FRAME * s;
  g.fillStyle = PALETTE.frame;
  g.fillRect(0, 0, w, w);
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      g.fillStyle = (r + f) % 2 === 0 ? PALETTE.light : PALETTE.dark;
      g.fillRect(o + f * s, o + r * s, s + 1, s + 1);
    }
  }
  noise(g, w, w, 5);
  g.strokeStyle = 'rgba(255,255,255,0.08)';
  g.lineWidth = 4;
  g.strokeRect(o - 6, o - 6, BOARD * s + 12, BOARD * s + 12);
  g.fillStyle = PALETTE.frameText;
  g.font = `700 ${Math.round(s * 0.3)}px Poppins`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const files = 'abcdefgh'.split('');
  for (let i = 0; i < 8; i++) {
    const fl = ORIENT === 'white' ? files[i] : files[7 - i];
    const rk = ORIENT === 'white' ? 8 - i : i + 1;
    g.fillText(fl.toUpperCase(), o + (i + 0.5) * s, w - o / 2);
    g.fillText(String(rk), o / 2, o + (i + 0.5) * s);
  }
}
const boardTop = canvasTex(2048, 2048, drawBoardTop);
const frameMat = new THREE.MeshStandardMaterial({ color: PALETTE.frame, roughness: 0.45, metalness: 0.0 });
const topMat = new THREE.MeshStandardMaterial({ map: boardTop.tex, roughness: 0.55 });
const boardMesh = new THREE.Mesh(
  new THREE.BoxGeometry(BOARD + 2 * FRAME, BOARD_H, BOARD + 2 * FRAME),
  [frameMat, frameMat, topMat, frameMat, frameMat, frameMat],
);
boardMesh.position.y = -BOARD_H / 2;
boardMesh.castShadow = true;
boardMesh.receiveShadow = true;
scene.add(boardMesh);

// işaretler katmanı: son hamle, şah, oklar (her karede yeniden çizilir)
const marks = canvasTex(1024, 1024, () => {});
marks.tex.anisotropy = 8;
const marksMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(BOARD, BOARD),
  new THREE.MeshBasicMaterial({ map: marks.tex, transparent: true, depthWrite: false, toneMapped: false }),
);
marksMesh.rotation.x = -Math.PI / 2;
marksMesh.position.y = 0.004;
scene.add(marksMesh);
const mctx = marks.canvas.getContext('2d');

// --- ışıklar -------------------------------------------------------------------------------------------------
scene.add(new THREE.HemisphereLight('#ffffff', '#cfc8b8', 0.35));
const key = new THREE.DirectionalLight('#fff4e2', 2.8);
key.position.set(-7, 14, 6);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -8; key.shadow.camera.right = 8;
key.shadow.camera.top = 8; key.shadow.camera.bottom = -8;
key.shadow.camera.near = 1; key.shadow.camera.far = 40;
key.shadow.bias = -0.0004;
key.shadow.normalBias = 0.02;
key.shadow.radius = 3;
scene.add(key);
const fill = new THREE.DirectionalLight('#dfe8ff', 0.6);
fill.position.set(8, 6, 10);
scene.add(fill);

// --- taşlar --------------------------------------------------------------------------------------------------
const GEO = buildPieceGeometries();
const MAT = {
  w: new THREE.MeshPhysicalMaterial({ color: PALETTE.ivory, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.28, sheen: 0.3, sheenColor: '#fff' }),
  b: new THREE.MeshPhysicalMaterial({ color: PALETTE.ebony, roughness: 0.32, clearcoat: 0.9, clearcoatRoughness: 0.18 }),
  check: new THREE.MeshPhysicalMaterial({ color: '#d8432f', roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2, emissive: '#5a0d05', emissiveIntensity: 0.25 }),
  mated: new THREE.MeshPhysicalMaterial({ color: '#8b8f96', roughness: 0.5, clearcoat: 0.3 }),
};
const SCALE = { p: 0.95, r: 1, n: 1, b: 1, q: 1, k: 1 };
const pool = {};
function meshFor(kind, i) {
  pool[kind] = pool[kind] || [];
  while (pool[kind].length <= i) {
    const [type] = kind;
    const m = new THREE.Mesh(GEO[type], MAT.w);
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
    pool[kind].push(m);
  }
  return pool[kind][i];
}

// --- kamera ----------------------------------------------------------------------------------------------------
const camera = new THREE.PerspectiveCamera(26, W / H, 0.5, 200);
const VIEW_SHIFT = 210; // tahta karenin alt kısmında dursun, üstte altyazıya yer kalsın
camera.setViewOffset(W, H, 0, -VIEW_SHIFT, W, H);
const BASE = { tx: 0, tz: 0.2, dist: 31.5, azim: 0, elev: 60 };

let TL = null;
let camKeys = [];
let watermark = null;

function stepAt(t) {
  let s = TL.steps[0];
  for (const st of TL.steps) if (st.t0 <= t + 1e-6) s = st;
  return s;
}
function centroid(sqs) {
  const p = sqs.map(sqXZ);
  return { x: p.reduce((a, q) => a + q.x, 0) / p.length, z: p.reduce((a, q) => a + q.z, 0) / p.length };
}
function buildCamKeys() {
  camKeys = [];
  TL.steps.forEach((st) => {
    st.moves.forEach((m) => {
      const c = centroid([m.from, m.to]);
      camKeys.push({ t: m.at - 0.25, pose: { tx: c.x * 0.32, tz: BASE.tz + (c.z - BASE.tz) * 0.32, dist: BASE.dist * 0.94, azim: clamp(c.x * 2.6, -9, 9), elev: BASE.elev } });
    });
  });
}
function camPose(t) {
  let pose = { ...BASE };
  for (const k of camKeys) {
    if (k.t > t) break;
    const e = ease.sine(prog(t, k.t, 1.4));
    pose = Object.fromEntries(Object.keys(pose).map((n) => [n, lerp(pose[n], k.pose[n], e)]));
  }
  // anlatıcının önemli kareden söz ettiği an: yaklaşma
  const st = stepAt(t);
  const f = st.focus;
  if (f) {
    const at = st.t0 + (f.at ?? 0.3);
    const k = ease.inOut(prog(t, at, 0.8)) * (1 - ease.inOut(prog(t, at + 0.8 + (f.hold ?? 2), 0.7)));
    if (k > 0) {
      const c = centroid(f.squares || [f.square]);
      const fp = { tx: c.x, tz: c.z, dist: BASE.dist / (f.zoom ?? 1.7), azim: clamp(c.x * 3, -12, 12), elev: BASE.elev + 4 };
      pose = Object.fromEntries(Object.keys(pose).map((n) => [n, lerp(pose[n], fp[n], k)]));
    }
  }
  // mat: kamera şaha yaklaşır
  const mate = mateInfo(t);
  if (mate) {
    const k = ease.inOut(prog(t, mate.t, 1.2));
    const c = centroid([mate.king, mate.king, mate.move.to]);
    const mp = { tx: c.x, tz: c.z + 0.4, dist: BASE.dist / 1.6, azim: clamp(c.x * 3, -14, 14), elev: BASE.elev - 6 };
    pose = Object.fromEntries(Object.keys(pose).map((n) => [n, lerp(pose[n], mp[n], k)]));
  }
  // nefes alan kamera: hiç durmayan hafif kayma
  pose.azim += 3.2 * Math.sin(t * 0.31);
  pose.elev += 1.6 * Math.sin(t * 0.23 + 1.1);
  pose.dist *= 1 + 0.018 * Math.sin(t * 0.27 + 0.4);
  return pose;
}
function applyCamera(t) {
  const p = camPose(t);
  const az = THREE.MathUtils.degToRad(p.azim);
  const el = THREE.MathUtils.degToRad(p.elev);
  const sgn = ORIENT === 'white' ? 1 : -1;
  camera.position.set(p.tx + sgn * p.dist * Math.sin(az) * Math.cos(el), p.dist * Math.sin(el), p.tz + sgn * p.dist * Math.cos(az) * Math.cos(el));
  camera.lookAt(p.tx, 0, p.tz);
}

// --- tahtadaki durum -------------------------------------------------------------------------------------------
function kingSquare(map, color) {
  return Object.keys(map).find((s) => map[s].type === 'k' && map[s].color === color);
}
function mateInfo(t) {
  for (const st of TL.steps) {
    for (const m of st.moves) {
      if (m.mate && t >= m.at + MOVE_DUR) {
        const map = parseFen(m.fen);
        return { t: m.at + MOVE_DUR, king: kingSquare(map, m.color === 'w' ? 'b' : 'w'), move: m };
      }
    }
  }
  return null;
}
function rookCastle(m) {
  if (!/[kq]/.test(m.flags)) return null;
  const r = m.color === 'w' ? '1' : '8';
  return m.flags.includes('k') ? { from: 'h' + r, to: 'f' + r } : { from: 'a' + r, to: 'd' + r };
}
function boardAt(t) {
  const st = stepAt(t);
  let map = parseFen(st.fenStart);
  let anim = null;
  let last = null;
  for (const m of st.moves) {
    if (t >= m.at + MOVE_DUR) { map = parseFen(m.fen); last = m; continue; }
    if (t >= m.at) { anim = { m, p: (t - m.at) / MOVE_DUR }; map = parseFen(m.fenBefore); }
    break;
  }
  if (!last && !anim) {
    // sahnenin başı: önceki sahnenin son hamlesi işaretli kalır
    const i = TL.steps.indexOf(st);
    for (let k = i - 1; k >= 0 && !last; k--) if (TL.steps[k].moves.length) last = TL.steps[k].moves[TL.steps[k].moves.length - 1];
    if (last && last.fen.split(' ')[0] !== st.fenStart.split(' ')[0]) last = null;
  }
  return { st, map, anim, last };
}

// --- işaretler (son hamle, şah, oklar) --------------------------------------------------------------------------
function squarePx(sq) {
  const { x, z } = sqXZ(sq);
  return { x: (x + 4) * 128, y: (z + 4) * 128 };
}
function drawMarks(state, t) {
  const g = mctx;
  g.clearRect(0, 0, 1024, 1024);
  const fillSq = (sq, color, a) => {
    const p = squarePx(sq);
    g.globalAlpha = a;
    g.fillStyle = color;
    g.fillRect(p.x - 64, p.y - 64, 128, 128);
    g.globalAlpha = 1;
  };
  const stripes = (sq, color) => {
    const p = squarePx(sq);
    g.save();
    g.beginPath(); g.rect(p.x - 64, p.y - 64, 128, 128); g.clip();
    g.fillStyle = color; g.globalAlpha = 0.55; g.fillRect(p.x - 64, p.y - 64, 128, 128);
    g.globalAlpha = 0.5; g.strokeStyle = '#ffffff'; g.lineWidth = 7;
    for (let k = -128; k < 256; k += 22) { g.beginPath(); g.moveTo(p.x - 64 + k, p.y - 64); g.lineTo(p.x - 64 + k - 128, p.y + 64); g.stroke(); }
    g.restore();
  };
  const { st, anim, last } = state;
  const lm = anim ? anim.m : last;
  if (lm) {
    const a = anim ? 0.55 * anim.p : 0.55;
    fillSq(lm.from, '#f2c230', a * 0.75);
    fillSq(lm.to, '#f2c230', a);
  }
  (st.highlights || []).forEach(([sq, col]) => fillSq(sq, ARROW[col] || col || ARROW.yellow, 0.5));
  const mate = mateInfo(t);
  if (mate && mate.t >= st.t0) stripes(mate.king, '#e0412e');
  else if (last && last.check && !anim) stripes(kingSquare(parseFen(last.fen), last.color === 'w' ? 'b' : 'w'), '#e0412e');
  // oklar anlatımla birlikte çizilir
  (st.arrows || []).forEach(([a, b, col], i) => {
    const at = st.arrowsAt ? st.t0 + st.arrowsAt[i] : st.t0 + 0.2;
    const k = ease.out(prog(t, at, 0.45));
    if (k <= 0) return;
    const p = squarePx(a);
    const q = squarePx(b);
    const ex = lerp(p.x, q.x, k);
    const ey = lerp(p.y, q.y, k);
    const ang = Math.atan2(ey - p.y, ex - p.x);
    g.save();
    g.globalAlpha = 0.92;
    g.strokeStyle = ARROW[col] || col;
    g.fillStyle = ARROW[col] || col;
    g.lineWidth = 22;
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(ex - Math.cos(ang) * 40, ey - Math.sin(ang) * 40); g.stroke();
    g.beginPath();
    g.moveTo(ex, ey);
    g.lineTo(ex - Math.cos(ang - 0.5) * 58, ey - Math.sin(ang - 0.5) * 58);
    g.lineTo(ex - Math.cos(ang + 0.5) * 58, ey - Math.sin(ang + 0.5) * 58);
    g.closePath(); g.fill();
    g.restore();
  });
  marks.tex.needsUpdate = true;
}

// --- taşları yerleştir -----------------------------------------------------------------------------------------
function placePieces(state, t) {
  Object.values(pool).forEach((list) => list.forEach((m) => { m.visible = false; }));
  const used = {};
  const mate = mateInfo(t);
  const { map, anim, last } = state;
  const checkKing = !anim && last && last.check && !last.mate ? kingSquare(parseFen(last.fen), last.color === 'w' ? 'b' : 'w') : null;
  const put = (sq, pc, pos, opts = {}) => {
    const kind = pc.type + pc.color;
    used[kind] = used[kind] || 0;
    const mesh = meshFor(kind, used[kind]++);
    mesh.visible = true;
    mesh.material = MAT[pc.color];
    if (sq && sq === checkKing) mesh.material = MAT.check;
    if (mate && sq === mate.king && pc.type === 'k') mesh.material = MAT.mated;
    const s = SCALE[pc.type] * (opts.scale ?? 1);
    mesh.scale.set(s, s * (opts.squash ?? 1), s);
    mesh.position.set(pos.x, pos.y || 0, pos.z);
    // atlar yandan görünsün: beyazınki sola, siyahınki sağa bakar, ikisi de karşı tarafa hafif döner
    const face = pc.type === 'n' ? (pc.color === 'w' ? 0.45 : Math.PI - 0.45) : (pc.color === 'w' ? 0 : Math.PI);
    mesh.rotation.set(0, (ORIENT === 'white' ? 0 : Math.PI) + face + (opts.spin || 0), opts.tilt || 0);
  };
  const skip = new Set();
  let captureSq = null;
  if (anim) {
    const { m } = anim;
    skip.add(m.from);
    const rc = rookCastle(m);
    if (rc) skip.add(rc.from);
    if (m.captured) captureSq = m.flags.includes('e') ? m.to[0] + m.from[1] : m.to;
  }
  Object.entries(map).forEach(([sq, pc]) => {
    if (skip.has(sq)) return;
    const pos = sqXZ(sq);
    if (sq === captureSq) {
      // alınan taş: hamle bitmeden aşağı çöker ve kaybolur
      const k = clamp((anim.p - 0.55) / 0.45);
      if (k >= 1) return;
      put(sq, pc, { x: pos.x, z: pos.z, y: -0.9 * k * k }, { scale: 1 - 0.5 * k });
      return;
    }
    // inişte hafif basılma
    let squash = 1;
    if (last && sq === last.to && !anim) {
      const a = prog(t, last.at + MOVE_DUR, 0.25);
      if (a < 1) squash = 1 - Math.sin(a * Math.PI) * 0.06;
    }
    put(sq, pc, pos, { squash });
  });
  if (anim) {
    const { m, p } = anim;
    const pc = { type: m.piece, color: m.color };
    const a = sqXZ(m.from);
    const b = sqXZ(m.to);
    const e = ease.inOut(p);
    const hop = (m.piece === 'n' ? 0.75 : 0.32) * Math.sin(Math.PI * p);
    put(null, pc, { x: lerp(a.x, b.x, e), z: lerp(a.z, b.z, e), y: hop });
    const rc = rookCastle(m);
    if (rc) {
      const ra = sqXZ(rc.from);
      const rb = sqXZ(rc.to);
      put(null, { type: 'r', color: m.color }, { x: lerp(ra.x, rb.x, e), z: lerp(ra.z, rb.z, e), y: 0.3 * Math.sin(Math.PI * p) });
    }
  }
}

// --- 2B katman: başlık, altyazı, etiket, çıkartma, kapanış -----------------------------------------------------
function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
const upperTr = (s) => s.toLocaleUpperCase('tr-TR');
const lowerTr = (s) => s.toLocaleLowerCase('tr-TR');
const RED_WORDS = /^(şah|mat|hata|tehlike|feda|açmaz|tuzak)/;
const PIECE_WORDS = /^(vezir|kale|fil|piyon|at|atı|atıyla|atını)$/;
function wordColor(w) {
  const raw = lowerTr(w.text).replace(/[^\p{L}\p{N}']/gu, '');
  if (w.key) return WORD.green;
  if (RED_WORDS.test(raw)) return WORD.red;
  if (/^[a-h][1-8]/.test(raw) || PIECE_WORDS.test(raw)) return WORD.yellow;
  return null;
}
function subtitleChunks(words) {
  const chunks = [];
  let cur = [];
  let len = 0;
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const brk = cur.length && (cur.length >= 3 || len + w.text.length > 15 || /[.,!?:;…]$/.test(prev.text) || prev.sentence !== w.sentence);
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
  for (const c of chunks) if (c[0].start <= t) chunk = c;
  const first = st.index === 0 && t < st.words[0].start;
  const g = ctx;
  g.font = '800 68px Poppins';
  const padX = 16;
  const gap = 12;
  const visible = first || (st.index === 0 && chunk === chunks[0]) ? chunk : chunk.filter((w) => t >= w.start - 0.02);
  if (!visible.length) return;
  const items = visible.map((w) => ({ w, width: g.measureText(w.text).width + padX * 2 }));
  // satırlara böl (genişlik 980'i aşarsa)
  const lines = [[]];
  let lw = 0;
  items.forEach((it) => {
    if (lines[lines.length - 1].length && lw + it.width > 980) { lines.push([]); lw = 0; }
    lines[lines.length - 1].push(it);
    lw += it.width + gap;
  });
  const lineH = 96;
  const y0 = 380 - ((lines.length - 1) * lineH) / 2;
  lines.forEach((line, li) => {
    const total = line.reduce((a, it) => a + it.width, 0) + gap * (line.length - 1);
    let x = (W - total) / 2;
    line.forEach((it) => {
      const { w } = it;
      {
        const age = t < w.start - 0.02 ? 1 : prog(t, w.start - 0.02, 0.14);
        const s = 0.82 + 0.18 * ease.outBack(age, 2.2);
        const active = t >= w.start && t < w.end + 0.05;
        const col = wordColor(w);
        g.save();
        g.translate(x + it.width / 2, y0 + li * lineH);
        g.scale(s * (active ? 1.05 : 1), s * (active ? 1.05 : 1));
        g.globalAlpha = clamp(age * 1.6);
        g.shadowColor = 'rgba(0,0,0,0.25)';
        g.shadowBlur = 14;
        g.shadowOffsetY = 4;
        g.fillStyle = col || WORD.plain;
        roundRect(g, -it.width / 2, -46, it.width, 88, 12);
        g.fill();
        g.shadowColor = 'transparent';
        g.fillStyle = col === WORD.yellow ? '#16181d' : '#ffffff';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(w.text, 0, 2);
        g.restore();
      }
      x += it.width + gap;
    });
  });
}
function drawTitle() {
  const g = ctx;
  const band = g.createLinearGradient(0, 0, 0, 330);
  band.addColorStop(0, 'rgba(246,245,242,0.96)');
  band.addColorStop(0.62, 'rgba(246,245,242,0.82)');
  band.addColorStop(1, 'rgba(246,245,242,0)');
  g.fillStyle = band;
  g.fillRect(0, 0, W, 330);
  g.save();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '900 50px Poppins';
  g.fillStyle = '#1b2230';
  g.fillText(upperTr(TL.meta.title || ''), W / 2, 118);
  g.font = '700 26px Poppins';
  g.fillStyle = 'rgba(27,34,48,0.62)';
  g.fillText(upperTr(TL.meta.subtitle || ''), W / 2, 166);
  g.restore();
  if (watermark) {
    g.save();
    g.globalAlpha = 0.55;
    const h = 74;
    g.drawImage(watermark, 34, 40, (watermark.width / watermark.height) * h, h);
    g.restore();
  }
}
function drawTag(t) {
  let tagStep = null;
  for (const st of TL.steps) if (st.t0 <= t + 1e-6 && st.tag) tagStep = st;
  if (!tagStep) return;
  const age = t - tagStep.t0;
  const p = tagStep.index === 0 ? 1 : ease.outBack(prog(age, 0, 0.35), 2);
  const g = ctx;
  const label = upperTr(tagStep.tag);
  g.save();
  g.font = '800 30px Poppins';
  const w = g.measureText(label).width + 70;
  g.translate(W / 2, 246);
  g.scale(0.6 + 0.4 * p, 0.6 + 0.4 * p);
  g.globalAlpha = clamp(p * 1.5);
  g.fillStyle = 'rgba(255,255,255,0.92)';
  g.shadowColor = 'rgba(20,30,50,0.18)';
  g.shadowBlur = 16;
  roundRect(g, -w / 2, -26, w, 52, 26);
  g.fill();
  g.shadowColor = 'transparent';
  g.fillStyle = '#2fa35a';
  g.beginPath(); g.arc(-w / 2 + 26, 0, 8, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#1b2230';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(label, 10, 2);
  g.restore();
}
function screenOf(sq, y = 0.6) {
  const { x, z } = sqXZ(sq);
  const v = new THREE.Vector3(x, y, z).project(camera);
  return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H };
}
function drawSticker(t) {
  const st = stepAt(t);
  const lastMove = st.moves[st.moves.length - 1];
  let text = null;
  let at = null;
  let big = false;
  if (st.banner && lastMove) { text = st.banner.text; at = lastMove.at + MOVE_DUR + 0.15; big = true; }
  else if (lastMove && lastMove.glyph === '??') { text = 'HATA'; at = lastMove.at + MOVE_DUR + 0.1; }
  if (!text || t < at) return;
  const p = ease.outBack(prog(t, at, 0.4), 2.4);
  const g = ctx;
  g.save();
  const fontPx = big ? 120 : 64;
  g.font = `900 ${fontPx}px Poppins`;
  const label = upperTr(text);
  const w = g.measureText(label).width + fontPx * 0.8;
  const h = fontPx * 1.35;
  let cx = W / 2;
  let cy = 1560;
  if (!big) {
    const s = screenOf(lastMove.to, 0);
    cx = clamp(s.x, w / 2 + 40, W - w / 2 - 40);
    cy = clamp(s.y + 150, 700, 1750);
  }
  g.translate(cx, cy);
  g.rotate(-0.07);
  g.scale(p, p);
  g.shadowColor = 'rgba(0,0,0,0.3)';
  g.shadowBlur = 24;
  g.shadowOffsetY = 8;
  g.fillStyle = '#e0412e';
  roundRect(g, -w / 2, -h / 2, w, h, 10);
  g.fill();
  g.shadowColor = 'transparent';
  g.lineWidth = 6;
  g.strokeStyle = '#ffffff';
  roundRect(g, -w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 6);
  g.stroke();
  g.fillStyle = '#ffffff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(label, 0, fontPx * 0.06);
  g.restore();
}
function drawOutro(t) {
  const o = TL.meta.outro;
  if (!o || t < o.t) return;
  const k = ease.out(prog(t, o.t, 0.35));
  const g = ctx;
  g.save();
  g.fillStyle = `rgba(16,20,28,${0.6 * k})`;
  g.fillRect(0, 0, W, H);
  g.translate(W / 2, H / 2 - 40);
  const s = 0.8 + 0.2 * ease.outBack(k, 2);
  g.scale(s, s);
  g.globalAlpha = k;
  g.font = '900 92px Poppins';
  const w = g.measureText('CHESSLAB').width + 90;
  g.fillStyle = '#f2c230';
  roundRect(g, -w / 2, -70, w, 140, 70);
  g.fill();
  g.fillStyle = '#16181d';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('CHESSLAB', 0, 6);
  g.font = '800 46px Poppins';
  g.fillStyle = '#ffffff';
  g.fillText('ABONE OL', 0, 140);
  g.restore();
}

// --- dışa açık arayüz (render.js) --------------------------------------------------------------------------------
function renderFrame(t) {
  const state = boardAt(t);
  applyCamera(t);
  drawMarks(state, t);
  placePieces(state, t);
  renderer.render(scene, camera);
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(glCanvas, 0, 0);
  drawTitle();
  drawTag(t);
  drawSticker(t);
  drawSubtitle(t);
  drawOutro(t);
}
function init(tl) {
  TL = tl;
  ORIENT = tl.meta.orientation || 'white';
  drawBoardTop(boardTop.canvas.getContext('2d'), 2048);
  boardTop.tex.needsUpdate = true;
  buildCamKeys();
  renderFrame(0);
}

async function boot() {
  await Promise.all(['900 50px Poppins', '800 68px Poppins', '700 26px Poppins', '700 40px Poppins'].map((f) => document.fonts.load(f)));
  watermark = await new Promise((res) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = '../assets/brand/watermark.png';
  });
  // geliştirme: kamerayı elle konumla (taş yakın çekimleri için)
  const debugShot = (pose, t = 0) => { const st = boardAt(t); drawMarks(st, t); placePieces(st, t); const p = { ...BASE, ...pose }; const az = THREE.MathUtils.degToRad(p.azim); const el = THREE.MathUtils.degToRad(p.elev); camera.position.set(p.tx + p.dist * Math.sin(az) * Math.cos(el), p.dist * Math.sin(el), p.tz + p.dist * Math.cos(az) * Math.cos(el)); camera.lookAt(p.tx, 0.4, p.tz); renderer.render(scene, camera); ctx.drawImage(glCanvas, 0, 0); };
  window.CS = { init, renderFrame, debugShot };
  window.CS3 = { ready: true };
}
boot();
