// ChessLab 3B görünüm (2026-12-14): masa üstünde tahta, duvar önünde; hamleyi izleyen yaylı kamera (camera.js).
// ChessLab hamle dili ("laboratuvar"): senin hamlen mavi, rakibinki mercan. Hamleden önce hedefte köşeli nişangâh
// kapanır ve noktalı yol uzanır; taş yay çizerek zıplar, inince köşeli dalga yayılır. Alınan taş küçülüp kıvılcımla
// kaybolur (şah hiç devrilmez). Tehdit ve şahta dönen kırmızı nişangâh. Etiketler taşın üstünde ayakta duran
// lacivert-altın kartlar; hamlenin üstünde değerlendirme simgesi (icons.js).
// Zaman çizelgesi (src/build.js) 2B görünümle aynıdır; her kare t'nin saf bir fonksiyonudur (paralel çizim için).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildPieceGeometries, finerKing, REAL_SIZE } from './pieces.js';
import { makeCameraPath, BASE, configureCamera } from './camera.js';
import { buildSvgPieceGeometries } from './svgpieces.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { drawIcon, ICON_STYLE } from './icons.js';
import { W, H, setCanvasSize, INK, MUSTARD, NAVY, GOLD, DANGER, SIDE, ARROW, clamp, prog, lerp, ease, upperTr, setOrient, orient, sqXZ, parseFen, makeCanvas, rng } from './util.js';
import { glowSq, MARK_UNITS, MPX, marksCanvas, mctx, px, line, ring, roundSq, reticle, fuseLine, heatSquare, shockwave, dotPath, burst, ringSpec, drawLights } from './marks.js';
import { drawSubtitle, drawDim, drawWatermark, drawOutro, drawMateBanner, setSubtitleArea, setWholeSentences } from './overlay.js';
import { drawHost, hostMoods, HOST } from './host.js';
import { setupCoins, placeCoins } from './coins.js';
import { Q2, studioEnvironment, tableTexture, boardGeometry, drawInlay, contactShadow, placeContact, BoardReflection, drawVignette } from './quality.js';
import { Cinema, Q3, FLIGHT, trayPieces, drawMist } from './sinema.js';
import { makeCinePath } from './sinema-kamera.js';
import { LESSON, chapterSpans, drawLessonPanel, drawChapterCard, drawRewind, drawProgressBar } from './lesson.js';


let HQ = false; // "kalite": 2 ve 3 (quality.js)
let CINE = null; // "kalite": 3 (sinema.js, demo)
let REFLECT = null;
const contacts = [];
let MOVE_DUR = 0.56; // build.js'teki meta.moveDur (init'te okunur): taş sesi bu sürenin sonunda
const out = document.getElementById('c');
const ctx = out.getContext('2d');
const glCanvas = document.getElementById('gl');

const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: !new URLSearchParams(window.location.search).has('altkare'), preserveDrawingBuffer: true });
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
function texOf(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
// sabit tohumlu gürültü: aynı video her çizimde aynı dokuyu alsın (paralel çizen sayfalar arasında fark olmasın)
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
  let B = LOOKS.boards[boardName] || LOOKS.boards[LOOKS.default.board];
  if (CINE) B = { ...B, light: Q3.light, dark: Q3.dark };
  LOOK = { board: B, pieces: LOOKS.pieces[pieceName] || LOOKS.pieces[LOOKS.default.pieces] };
  const tc = CINE ? null : makeCanvas(512, 512);
  if (!CINE) {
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
  }
  scene.background = new THREE.Color(B.wall);
  const top = makeCanvas(2048, 2048);
  drawBoardTop(top.getContext('2d'), 2048, B);
  topMat.map = texOf(top);
  topMat.needsUpdate = true;
  frameMat.color = new THREE.Color(B.frame);
  if (HQ) {
    if (!CINE) {
      table.material.map = texOf(tableTexture(B.table));
      table.geometry = new THREE.PlaneGeometry(40, 40);
      table.position.z = 0;
    }
    boardMesh.geometry = boardGeometry(BOARD + 2 * FRAME, BOARD_H);
    topMat.roughness = 0.42;
    frameMat.roughness = 0.35;
  }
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
  if (HQ) drawInlay(g, o, s);
  g.fillStyle = B.frameText;
  g.font = `700 ${Math.round(s * 0.3)}px Poppins`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let i = 0; i < 8; i++) {
    const fl = 'ABCDEFGH'[orient() === 'white' ? i : 7 - i];
    const rk = orient() === 'white' ? 8 - i : i + 1;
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
const hemi = new THREE.HemisphereLight('#ffffff', '#cfc8b8', 0.32);
scene.add(hemi);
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
async function buildPieces() {
  const P = LOOK.pieces;
  // "svg": 2B taş setimizin 3B hâli (svgpieces.js); yoksa elle modellenmiş takım (pieces.js)
  GEO = P.svg ? await buildSvgPieceGeometries(P.svg) : buildPieceGeometries(P.shape);
  if (HQ && P.shape === 'klasik') GEO = finerKing(GEO);
  ['w', 'b'].forEach((c) => {
    const spec = P[c];
    MAT[c] = new THREE.MeshPhysicalMaterial({
      color: P.wood ? '#ffffff' : CINE ? (c === 'w' ? Q3.ivory : Q3.ebony) : spec.color,
      map: P.wood ? woodTexture(spec.color, c === 'w' ? 21 : 37) : null,
      roughness: spec.roughness ?? 0.35,
      metalness: spec.metalness ?? 0,
      clearcoat: spec.clearcoat ?? 0.5,
      clearcoatRoughness: HQ ? 0.16 : 0.25,
    });
    if (HQ) Object.assign(MAT[c], { side: THREE.DoubleSide, shadowSide: THREE.BackSide }); // filin yarığından arkası görünmesin
  });
  // tehdit altındaki taş kendi renginde kalır, yalnızca çevresinde nabız gibi atan ince kırmızı hale
  OUTLINE.hot = outlineMaterial(DANGER, 0.03);
  // ince kontur (ters yüz, normal boyunca şişirilmiş): açık renkli taşlar açık karelerde kaybolmasın
  OUTLINE.w = outlineMaterial(P.w.outline || (HQ ? '#6b5a42' : '#3b342b'), P.w.outlineWidth ?? (HQ ? Q2.outlineW : 0.014));
  if (CINE) OUTLINE.w = null; // ışık ve gölge ayırır, çizgi film konturu yok
  OUTLINE.b = P.b.outline ? outlineMaterial(P.b.outline, P.b.outlineWidth ?? 0.01) : null;
}
const OUTLINE = {};
function outlineMaterial(color, width) {
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide, toneMapped: false, transparent: true });
  m.userData.width = { value: width };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWidth = m.userData.width;
    sh.vertexShader = 'uniform float uWidth;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal) * uWidth;');
  };
  return m;
}
const CONTACT_R = { p: 0.27, r: 0.32, n: 0.31, b: 0.29, q: 0.32, k: 0.33 }; // taban yarıçapları (pieces.js)
const SCALE = { p: 1, r: 1, n: 1, b: 1, q: 1, k: 1 }; // boyutlar pieces.js içinde gerçek ölçüde
const pool = {};
// kontur için pürüzsüz normaller: köşeli yüzeylerde (at başı, haç) kontur kesik kesik görünmesin
const OUTLINE_GEO = {};
function outlineGeo(type) {
  if (OUTLINE_GEO[type]) return OUTLINE_GEO[type];
  let g = GEO[type].clone();
  g.deleteAttribute('normal');
  g.deleteAttribute('uv');
  g = mergeVertices(g, 1e-3);
  g.computeVertexNormals();
  OUTLINE_GEO[type] = g;
  return g;
}
function meshFor(kind, i) {
  pool[kind] = pool[kind] || [];
  while (pool[kind].length <= i) {
    const m = new THREE.Mesh(GEO[kind[0]], MAT.w);
    m.castShadow = true;
    m.receiveShadow = true;
    if (HQ) m.layers.enable(1); // yansımada yalnızca taşlar
    const ol = new THREE.Mesh(outlineGeo(kind[0]), OUTLINE.w || OUTLINE.hot);
    m.add(ol);
    m.userData.outline = ol;
    scene.add(m);
    pool[kind].push(m);
  }
  return pool[kind][i];
}

// --- etiketler: taşın üstünde ayakta duran kavram kartları ("AÇMAZ", "ŞAH MAT") --------------------------------
const labelCache = {};
// ayakta duran kart: lacivert zemin, altın yazı, solda altın şerit, altta taşı gösteren sivri uç
function labelMesh(text, big, bg = NAVY) {
  const keyName = text + (big ? '!' : '') + bg;
  if (labelCache[keyName]) return labelCache[keyName];
  const fontPx = big ? 132 : 76;
  const font = `${big ? 900 : 800} ${fontPx}px Poppins`;
  const tmp = makeCanvas(10, 10).getContext('2d');
  tmp.font = font;
  const spacing = big ? 6 : 8;
  const label = upperTr(text);
  const textW = [...label].reduce((a, ch) => a + tmp.measureText(ch).width + spacing, -spacing);
  const padX = fontPx * 0.5;
  const bar = big ? 0 : fontPx * 0.18;
  const cw = Math.ceil(textW + padX * 2 + bar);
  const ch = Math.ceil(fontPx * 1.5);
  const tip = big ? 0 : fontPx * 0.32;
  const c = makeCanvas(cw + 16, ch + tip + 22);
  const g = c.getContext('2d');
  const card = (x, y, col) => {
    g.fillStyle = col;
    g.beginPath();
    g.roundRect(x, y, cw, ch, ch * 0.22);
    g.fill();
    if (tip) { g.beginPath(); g.moveTo(x + cw / 2 - tip, y + ch - 1); g.lineTo(x + cw / 2, y + ch + tip); g.lineTo(x + cw / 2 + tip, y + ch - 1); g.fill(); }
  };
  card(8, 14, 'rgba(0,0,0,0.25)');
  card(8, 6, bg);
  if (bar) { g.fillStyle = GOLD; g.beginPath(); g.roundRect(8 + fontPx * 0.22, 6 + ch * 0.24, bar * 0.55, ch * 0.52, bar * 0.3); g.fill(); }
  if (big) { g.strokeStyle = GOLD; g.lineWidth = 7; g.beginPath(); g.roundRect(8 + 14, 6 + 14, cw - 28, ch - 28, ch * 0.16); g.stroke(); }
  g.font = font;
  g.fillStyle = bg === NAVY ? GOLD : '#ffffff';
  g.textBaseline = 'middle';
  let x = 8 + padX + bar;
  for (const chr of label) {
    g.fillText(chr, x, 6 + ch / 2 + fontPx * 0.05);
    x += g.measureText(chr).width + spacing;
  }
  const unitsH = (big ? 1.15 : 0.62) * (c.height / (ch + 12));
  const geo = new THREE.PlaneGeometry((unitsH * c.width) / c.height, unitsH);
  geo.translate(0, unitsH / 2, 0); // alt uç (sivri) taşın tepesine oturur
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: texOf(c), transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));
  mesh.renderOrder = 10;
  mesh.visible = false;
  scene.add(mesh);
  labelCache[keyName] = mesh;
  return mesh;
}

// --- hamle simgeleri: taşın üstünde, kameraya dönük rozet ------------------------------------------------------
const iconCache = {};
function iconSprite(name) {
  if (iconCache[name]) return iconCache[name];
  const c = makeCanvas(256, 256);
  drawIcon(c.getContext('2d'), name, 256);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texOf(c), depthTest: false, depthWrite: false, toneMapped: false, transparent: true }));
  sp.renderOrder = 12;
  sp.visible = false;
  scene.add(sp);
  iconCache[name] = sp;
  return sp;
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
// mat anı: yeni pozisyon ya da yan yola dönüş gelene kadar geçerli (uzun videoda her bölümün kendi matı var)
function mateInfo(t) {
  let found = null;
  TL.steps.forEach((st, k) => {
    st.moves.forEach((m) => {
      if (!m.mate || t < landing(m)) return;
      const next = TL.steps.find((s, j) => j > k && s.transition);
      if (next && t >= next.t0) return;
      found = { t: landing(m), king: kingSquare(parseFen(m.fen), m.color === 'w' ? 'b' : 'w'), move: m };
    });
  });
  return found;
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

// --- kamera: yaylı yol renderer3d/camera.js'de; kareye dalış ve el titremesi burada ----------------------------
const camera = new THREE.PerspectiveCamera(28, W / H, 0.5, 200);
let pathPose = null;
let HOST_EVENTS = [];
const blend = (a, b, k) => Object.fromEntries(Object.keys(a).map((n) => [n, lerp(a[n], b[n], k)]));
function camPose(t) {
  const st = stepAt(t);
  let pose = pathPose(t);
  // kareye dalış (ev kuralı 15): önceki sahnenin son 0,45 sn'sinde kamera kareye dalar, yeni sahne aynı kareden açılır
  const next = TL.steps[st.index + 1];
  const diveTo = (sq) => { const c = sqXZ(sq); return { tx: c.x, tz: c.z, dist: BASE.dist / 3.4, azim: 0, elev: 82 }; };
  if (next && next.transition === 'dive' && next.dive) pose = blend(pose, diveTo(next.dive), ease.inOut(prog(t, st.t1 - 0.45, 0.45)));
  if (st.transition === 'dive' && st.dive) pose = blend(pose, diveTo(st.dive), 1 - ease.out(prog(t, st.t0, 0.7)));
  // hiç durmayan hafif el hareketi
  pose.azim += 0.9 * Math.sin(t * 0.37) + 0.25 * Math.sin(t * 1.13 + 0.4);
  pose.elev += 0.7 * Math.sin(t * 0.29 + 1.1);
  return pose;
}
function applyCamera(t) {
  const p = camPose(t);
  const az = THREE.MathUtils.degToRad(p.azim);
  const el = THREE.MathUtils.degToRad(p.elev);
  const ty = p.ty || 0;
  camera.position.set(p.tx + p.dist * Math.sin(az) * Math.cos(el), ty + p.dist * Math.sin(el), p.tz + p.dist * Math.cos(az) * Math.cos(el));
  camera.lookAt(p.tx, ty, p.tz);
  camera.userData.focus = p.dist;
}

// --- işaretler: kareler, yol çizgileri, oklar, halkalar ---------------------------------------------------------
const sideColor = (c) => (c === YOU ? (LOOK.board.you || SIDE.you) : (LOOK.board.opp || SIDE.opp));
function drawMarks(state, t) {
  mctx.clearRect(0, 0, marksCanvas.width, marksCanvas.height);
  const { st, anim, last } = state;
  // son hamle: kaynak hafif, hedef dolu (yuvarlak köşeli), bir sonraki hamleye kadar kalır
  const lm = anim ? anim.m : last;
  if (lm) {
    const col = sideColor(lm.color);
    const a = anim ? clamp(anim.p * 2) : 1;
    roundSq(lm.from, col, 0.26 * a, 10);
    if (CINE) glowSq(lm.to, col, a); else roundSq(lm.to, col, 0.62 * a, 6);
  }
  (st.highlights || []).forEach(([sq, col]) => roundSq(sq, ARROW[col] || col || MUSTARD, 0.55));
  (st.threat || []).forEach((sq, i) => {
    const at = st.t0 + (st.threatAt ? st.threatAt[i] : 0.3);
    if (t < at) return;
    const from = (st.threatFrom && st.threatFrom[i]) || [];
    from.forEach((f) => fuseLine(f, sq, DANGER, t, prog(t, at, 0.45)));
    heatSquare(sq, DANGER, t, prog(t, at + (from.length ? 0.35 : 0), 0.3));
  });
  const mate = mateInfo(t);
  if (mate && mate.t >= st.t0 - 0.01) {
    const k = prog(t, mate.t, 0.25);
    (mate.move.checkers || []).forEach((f) => fuseLine(f, mate.king, DANGER, t, 1, k));
    heatSquare(mate.king, DANGER, t, k, true);
    shockwave(mate.king, DANGER, t - mate.t, k);
  } else if (last && last.check && !anim) {
    const ks = kingSquare(parseFen(last.fen), last.color === 'w' ? 'b' : 'w');
    const age = t - landing(last);
    (last.checkers || []).forEach((f) => fuseLine(f, ks, DANGER, t, prog(age, 0, 0.3)));
    heatSquare(ks, DANGER, t, prog(age, 0.1, 0.25));
    shockwave(ks, DANGER, age, 1);
  }
  // hamleden önce: hedefte nişangâh kapanır, noktalı yol uzanır
  st.moves.forEach((m) => {
    const col = sideColor(m.color);
    const k = prog(t, m.at - 0.5, 0.45);
    const fade = 1 - prog(t, landing(m) + 0.2, 0.3);
    reticle(m.to, col, k, fade);
    dotPath(m.from, m.to, col, k, 0.95 * fade);
  });
  // senaryodaki oklar (renk anlamı aynı: kırmızı saldırı, yeşil iyi hamle/koruma, mavi plan, sarı dikkat)
  (st.arrows || []).forEach(([a, b, col], i) => {
    const at = st.arrowsAt ? st.t0 + st.arrowsAt[i] : st.t0 + 0.2;
    line(a, b, ARROW[col] || col, ease.out(prog(t, at, 0.4)), 10, 0.95);
  });
  // iniş: köşeli dalga; alışta kıvılcım; şahta kırmızı dalga; simgenin rengiyle ikinci dalga
  st.moves.forEach((m, i) => {
    const col = sideColor(m.color);
    ring(m.to, col, (t - landing(m)) / 0.8, 1.9);
    if (m.captured) burst(captureSquare(m), col, (t - landing(m) + 0.05) / 0.6, i + 1);
    if (!CINE && m.icon && ICON_STYLE[m.icon]) ring(m.to, ICON_STYLE[m.icon].bg, (t - landing(m) - 0.12) / 0.9, 1.5);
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
  contacts.forEach((m) => { m.visible = false; });
  let nContact = 0;
  const used = {};
  const mate = mateInfo(t);
  const { st, map, anim, last, tumbling } = state;
  const hot = new Set();
  if (!anim && last && last.check) hot.add(kingSquare(parseFen(last.fen), last.color === 'w' ? 'b' : 'w'));
  if (mate && mate.t >= st.t0 - 0.01) hot.add(mate.king);
  (st.threat || []).forEach((sq, i) => { if (t >= st.t0 + (st.threatAt ? st.threatAt[i] : 0.3)) hot.add(sq); });
  // nabız: hale kalınlaşıp incelir, ışıma yanıp söner (matta sabit ve güçlü)
  const pulse = 0.5 + 0.5 * Math.sin(t * 6.5);
  const mated = mate && mate.t >= st.t0 - 0.01;
  OUTLINE.hot.userData.width.value = mated ? 0.022 : 0.012 + 0.008 * pulse;
  OUTLINE.hot.opacity = mated ? 1 : 0.55 + 0.45 * pulse;
  const put = (sq, pc, pos, o = {}) => {
    const kind = pc.type + pc.color;
    used[kind] = used[kind] || 0;
    const mesh = meshFor(kind, used[kind]++);
    mesh.visible = true;
    const isHot = sq && hot.has(sq);
    mesh.material = MAT[pc.color];
    const ol = mesh.userData.outline;
    ol.material = isHot ? OUTLINE.hot : OUTLINE[pc.color] || OUTLINE.w;
    ol.visible = isHot || !!OUTLINE[pc.color];
    const s = SCALE[pc.type] * (o.scale ?? 1);
    mesh.scale.set(s, s * (o.squash ?? 1), s);
    mesh.position.set(pos.x, (pos.y || 0) + (HQ ? Q2.seat : 0), pos.z);
    const ground = o.ground || 0;
    if (HQ) {
      if (!contacts[nContact]) { contacts[nContact] = contactShadow(); scene.add(contacts[nContact]); }
      placeContact(contacts[nContact], pos.x, (pos.y || 0) - ground, pos.z, CONTACT_R[pc.type], o.scale ?? 1);
      contacts[nContact++].position.y += ground;
    }
    // atlar yandan görünsün: beyazınki sola, siyahınki sağa bakar
    const face = pc.type === 'n' ? (pc.color === 'w' ? 0.22 : Math.PI - 0.22) : (pc.color === 'w' || (HQ && 'kb'.includes(pc.type)) ? 0 : Math.PI);
    mesh.rotation.set(o.tiltX || 0, (orient() === 'white' ? 0 : Math.PI) + face + (o.spin || 0), o.tiltZ || 0, 'XZY');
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
      const a = prog(t, landing(last), 0.3);
      if (a < 1) squash = 1 - Math.sin(a * Math.PI) * 0.12 * (1 - a);
    }
    // şah çekilen şah kısa bir an titrer (devrilmez): sarsıntı 0,5 sn içinde söner
    let tiltZ = 0;
    if (last && last.check && !anim && pc.type === 'k' && pc.color !== last.color) {
      const a = t - landing(last);
      if (a >= 0 && a < 0.5) tiltZ = Math.sin(a * 60) * 0.06 * (1 - a / 0.5);
    }
    put(sq, pc, sqXZ(sq), { squash, tiltZ });
  });
  // alınan taş: vuran taş inerken dönerek küçülür ve tahtaya gömülür, yerinde kıvılcım kalır (şah hiç alınmaz)
  const vanish = (sq, pc, k) => {
    const c = sqXZ(sq);
    const e = ease.inOut(clamp(k));
    put(null, pc, { x: c.x, z: c.z, y: -0.15 * e }, { scale: 1 - e, spin: e * Math.PI * 1.5 });
  };
  if (CINE) placeTray(put, t);
  if (anim && anim.m.captured) {
    const pc = parseFen(anim.m.fenBefore)[capSq];
    if (CINE) { if (anim.p < FLIGHT.from) put(capSq, pc, sqXZ(capSq)); } else if (anim.p < 0.7) put(capSq, pc, sqXZ(capSq));
    else vanish(capSq, pc, ((anim.p - 0.7) * MOVE_DUR) / 0.4);
  }
  if (!CINE) tumbling.forEach(({ m, pc }) => {
    const k = (t - landing(m) + 0.3 * MOVE_DUR) / 0.4;
    if (k < 1 && pc) vanish(captureSquare(m), pc, k);
  });
  if (anim) {
    const { m, p } = anim;
    const a = sqXZ(m.from);
    const b = sqXZ(m.to);
    const e = ease.inOut(p);
    // yay çizen zıplama: at daha yüksek, uzun hamlede biraz daha yüksek
    const dist = Math.hypot(b.x - a.x, b.z - a.z);
    const lift = (m.piece === 'n' ? 0.7 : 0.22 + 0.04 * Math.min(dist, 5)) * Math.sin(Math.PI * e);
    put(null, { type: m.piece, color: m.color }, { x: lerp(a.x, b.x, e), z: lerp(a.z, b.z, e), y: lift });
    const rc = rookCastle(m);
    if (rc) {
      const ra = sqXZ(rc.from);
      const rb = sqXZ(rc.to);
      put(null, { type: 'r', color: m.color }, { x: lerp(ra.x, rb.x, e), z: lerp(ra.z, rb.z, e), y: 0.14 * Math.sin(Math.PI * p) });
    }
  }
}

// "kalite": 3: alınan taş yay çizerek uçar, masadaki sıraya konur
function placeTray(put, t) {
  trayPieces(TL, stepAt, landing, MOVE_DUR, YOU, t).forEach((q) => {
    const end = { x: q.slot.x, y: -BOARD_H, z: q.slot.z };
    if (q.flight === null) { put(null, q, end, { ground: -BOARD_H }); return; }
    const a = sqXZ(q.from), k = ease.inOut(q.flight) * 0.6 + q.flight * 0.4;
    const y = lerp(0, -BOARD_H, k) + 2.3 * Math.sin(Math.PI * k);
    put(null, q, { x: lerp(a.x, end.x, k), y, z: lerp(a.z, end.z, k) }, { tiltX: 0.55 * Math.sin(Math.PI * k), ground: -BOARD_H });
  });
}

// --- etiketler ve simgeler: kameraya dönük, taşın üstünde -------------------------------------------------------
const pieceTop = (map, sq) => (map[sq] ? REAL_SIZE[map[sq].type].height : 0);
// bölüm etiketi uzak kenarda durur; kamera yakınken konuşma balonuna binmesin diye balonun altına kadar öne kayar
const TAG_MIN_Y = 405; // px (1920 yükseklikte): balonun alt kenarı (~260) + etiketin boyu (konumu alt kenarı) + boşluk
const TAG_STEP = 0.1; // kare
const _tag = new THREE.Vector3();
function placeTag(mesh, pos) {
  let z = pos.z;
  camera.updateMatrixWorld(); // project() bu karenin kamerasını kullansın
  const screenY = () => (0.5 - _tag.set(pos.x, pos.y, z).project(camera).y * 0.5) * H;
  while (!LESSON_ON && z < 0 && screenY() < TAG_MIN_Y) z += TAG_STEP;
  mesh.position.set(pos.x, pos.y, z);
}
function placeLabels(state, t) {
  Object.values(labelCache).forEach((m) => { m.visible = false; });
  const { st, map } = state;
  const lastMove = st.moves[st.moves.length - 1];
  const items = [];
  const mate = mateInfo(t);
  const mated = mate && mate.t >= st.t0 - 0.01; // matta amblem 2B katmanda (overlay.js drawMateBanner)
  // ara matta ("banner": false) amblem yok, onun yerine etiket çıkar (SHORTS-STANDARDI.md bölüm 1)
  if (mated && st.banner !== false) { /* etiket yok */ } else if (st.label) {
    const L = typeof st.label === 'string' ? { text: st.label } : st.label;
    items.push({ text: L.text, at: st.t0 + (L.at ?? (lastMove ? landing(lastMove) - st.t0 + 0.15 : 0.4)), square: L.square || (lastMove && lastMove.to) || 'd4' });
  } else if (st.banner && lastMove) items.push({ text: st.banner.text, at: landing(lastMove) + 0.15, square: lastMove.to });
  // bölüm etiketi (ev kuralı 15): tahtanın uzak kenarında, sahnenin ilk 2,4 sn'sinde
  if (st.tag && !(mate && mate.t >= st.t0 - 0.01)) items.push({ text: st.tag, at: st.t0 + 0.15, until: st.t0 + 2.4, bg: NAVY, pos: { x: 0, y: 0.15, z: -4.2 } });
  items.forEach((it) => {
    if (t < it.at || (it.until && t > it.until + 0.3)) return;
    const mesh = labelMesh(it.text, it.big, it.bg);
    const p = ease.outBack(prog(t, it.at, 0.35), 2.2) * (it.until ? 1 - prog(t, it.until, 0.3) : 1);
    mesh.visible = true;
    mesh.scale.set(p, p, p);
    mesh.quaternion.copy(camera.quaternion);
    if (it.big) mesh.position.set(0, 0.2, 2.6);
    else if (it.pos) placeTag(mesh, it.pos);
    else {
      const c = sqXZ(it.square);
      // simge de aynı taşın üstündeyse kart simgenin üstüne çıkar
      const lm = state.last;
      const lift = lm && lm.icon && lm.to === it.square && !state.anim ? 0.62 : 0;
      mesh.position.set(clamp(c.x, -3.2, 3.2), pieceTop(map, it.square) + 0.12 + lift + 0.05 * Math.sin(t * 2.2), c.z);
    }
  });
}
const _right = new THREE.Vector3();
function placeIcons(state, t) {
  Object.values(iconCache).forEach((sp) => { sp.visible = false; });
  const { anim, last, map } = state;
  if (anim || !last || !last.icon || !ICON_STYLE[last.icon]) return;
  const age = t - landing(last) - 0.08;
  if (age < 0) return;
  const sp = iconSprite(last.icon);
  const k = ease.outBack(prog(age, 0, 0.32), 2.6);
  const size = 0.66 * k;
  sp.visible = true;
  sp.scale.set(size, size, 1);
  // olumsuz simgeler kısa sallanır, olumlular hafif zıplar
  const neg = !ICON_STYLE[last.icon].positive && last.icon !== 'book';
  sp.material.rotation = neg && age < 0.6 ? Math.sin(age * 32) * 0.35 * (1 - age / 0.6) : 0;
  const bob = neg ? 0 : 0.06 * Math.sin(Math.min(age, 0.6) / 0.6 * Math.PI);
  const c = sqXZ(last.to);
  _right.set(1, 0, 0).applyQuaternion(camera.quaternion);
  sp.position.set(c.x + _right.x * 0.42, pieceTop(map, last.to) + 0.22 + bob, c.z + _right.z * 0.42);
}

// --- 2B katman: altyazı, karartma, kapanış ---------------------------------------------------------------------
// --- dışa açık arayüz (render.js) --------------------------------------------------------------------------------
// "kalite": 3: her kare Q3.samples alt karenin ortalaması (yumuşak gölge, hareket bulanıklığı, hafif odak, pürüzsüz kenar)
const _sag = new THREE.Vector3(), _ust = new THREE.Vector3();
function renderCine(t) {
  const mate = mateInfo(t);
  drawMarks(boardAt(t), t);
  for (let i = 0; i < Q3.samples; i++) {
    const tt = Math.max(0, t + ((i + 0.5) / Q3.samples - 0.5) * Q3.shutter), s = boardAt(tt), last = s.anim ? null : s.last;
    applyCamera(tt);
    camera.updateMatrixWorld();
    const r = Math.sqrt((i + 0.5) / Q3.samples) * Q3.aperture, a = i * 2.399963, lx = r * Math.cos(a), ly = r * Math.sin(a);
    camera.position.addScaledVector(_sag.setFromMatrixColumn(camera.matrixWorld, 0), lx).addScaledVector(_ust.setFromMatrixColumn(camera.matrixWorld, 1), ly);
    camera.updateProjectionMatrix();
    const e = camera.projectionMatrix.elements, f = camera.userData.focus;
    e[8] += (2 * (((i * 0.618) % 1) - 0.5)) / W - (e[0] * lx) / f; e[9] += (2 * (((i * 0.7549) % 1) - 0.5)) / H - (e[5] * ly) / f;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    placePieces(s, tt); placeLabels(s, tt); placeIcons(s, tt); placeCoins(tt);
    if (mate) Object.values(iconCache).forEach((sp) => { sp.visible = false; }); // yakın planda simge şahı örtmesin
    CINE.jitter(i);
    const kingOf = (m) => sqXZ(kingSquare(parseFen(m.fen), m.color === 'w' ? 'b' : 'w'));
    CINE.mate = mate && { ...mate, pos: sqXZ(mate.king) };
    CINE.update(tt, { landed: s.last ? tt - landing(s.last) : 9, to: last && sqXZ(last.to), color: last && sideColor(last.color), check: last && last.check && !mate ? kingOf(last) : null });
    if (REFLECT && i === 0) REFLECT.render(renderer, scene, camera);
    renderer.render(scene, camera);
    ctx.globalAlpha = 1 / (i + 1);
    ctx.drawImage(glCanvas, 0, 0, W, H);
  }
  ctx.globalAlpha = 1;
  drawMist(ctx, W, H);
  drawVignette(ctx, W, H);
}
function renderFrameCine(t) {
  renderCine(t);
  const st = stepAt(t), o = TL.meta.outro;
  drawWatermark(ctx, watermark);
  if (!o || t < o.t) {
    drawSubtitle(ctx, st, t, glCanvas);
    if (TL.meta.host) drawHost(ctx, TL, HOST_EVENTS, t);
  }
  if (o && t >= o.t) { // kapanış: arka plan bulanıklaşır, yazılar üst üste binmez
    ctx.filter = `blur(${(26 * ease.out(prog(t, o.t, 0.35))).toFixed(1)}px)`;
    ctx.drawImage(out, 0, 0);
    ctx.filter = 'none';
  }
  drawOutro(ctx, o, watermark, t);
}
function renderFrame(t) {
  if (CINE) { renderFrameCine(t); return; }
  const state = boardAt(t);
  applyCamera(t);
  drawMarks(state, t);
  placePieces(state, t);
  placeLabels(state, t);
  placeIcons(state, t);
  placeCoins(t);
  if (REFLECT) { camera.updateMatrixWorld(); REFLECT.render(renderer, scene, camera); }
  renderer.render(scene, camera);
  ctx.clearRect(0, 0, W, H);
  if (HQ) {
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(glCanvas, 0, 0, W, H);
    drawVignette(ctx, W, H);
  } else ctx.drawImage(glCanvas, 0, 0);
  const st = stepAt(t);
  drawDim(ctx, st, t);
  drawWatermark(ctx, watermark);
  const mate = mateInfo(t);
  if (LESSON_ON) {
    drawChapterCard(ctx, st, t);
    drawRewind(ctx, st, t);
    drawLessonPanel(ctx, TL, SPANS, st, t, glCanvas, landing);
    drawProgressBar(ctx, TL, SPANS, t);
  }
  if (mate && st.banner !== false) { // "banner": false: ara mat, amblem yalnızca videonun doruğunda
    // amblem şahın üstüne binmez: şah ekranın üst yarısındaysa alta, alt yarısındaysa üste
    const kz = sqXZ(mate.king).z;
    if (LESSON_ON) drawMateBanner(ctx, (st.banner && st.banner.text) || 'Şah mat', t, mate.t + 0.2, kz < 0 ? 760 : 250, LESSON.boardCx, 0.72);
    else drawMateBanner(ctx, (st.banner && st.banner.text) || 'Şah mat', t, mate.t + 0.2, kz < 0 ? 1430 : 640);
  }
  drawSubtitle(ctx, st, t, glCanvas);
  if (TL.meta.host) drawHost(ctx, TL, HOST_EVENTS, t);
  drawOutro(ctx, TL.meta.outro, watermark, t);
}
// yatay ders görünümü (uzun videolar): tuval 1920x1080, tahta solda, sağda ders paneli (lesson.js)
let LESSON_ON = false;
let SPANS = [];
function setupLandscape(tl) {
  setCanvasSize(tl.meta.width, tl.meta.height);
  [out, glCanvas].forEach((c) => { c.width = W; c.height = H; });
  renderer.setSize(W, H, false);
  // tahta ekranın ortasında değil, sol bölgenin ortasında: sanal görüntü sağa ve aşağı genişletilir
  const fw = W + 2 * LESSON.shiftX;
  const fh = H + 2 * LESSON.shiftY;
  camera.aspect = fw / fh;
  camera.setViewOffset(fw, fh, 2 * LESSON.shiftX, 2 * LESSON.shiftY, W, H);
  camera.updateProjectionMatrix();
  Object.assign(HOST, LESSON.host);
  LESSON_ON = true;
  SPANS = chapterSpans(tl);
}
function setupQuality() {
  HQ = true;
  glCanvas.width = W * Q2.ss; glCanvas.height = H * Q2.ss;
  renderer.setSize(W * Q2.ss, H * Q2.ss, false);
  renderer.toneMapping = THREE.NeutralToneMapping; // renk kimliği korunur (ACES açık renkleri griye çekiyordu)
  renderer.toneMappingExposure = Q2.exposure;
  camera.near = 6; camera.far = 90; camera.updateProjectionMatrix(); // taban kenarları tahtayla çakışmasın
  scene.environment = studioEnvironment(renderer);
  scene.environmentIntensity = Q2.env;
  hemi.intensity = Q2.hemi; key.intensity = Q2.key; fill.intensity = Q2.fill; rim.intensity = Q2.rim;
  key.color.set('#fff9f0');
  key.position.set(-7, 12, 5);
  key.shadow.mapSize.set(4096, 4096);
  [hemi, key, fill, rim].forEach((l) => l.layers.enable(1));
  REFLECT = new BoardReflection(BOARD, W * Q2.ss, H * Q2.ss);
  scene.add(REFLECT.mesh);
}
function setupCinema() {
  setupQuality();
  glCanvas.width = W; glCanvas.height = H; renderer.setSize(W, H, false);
  REFLECT.res.set(W, H);
  CINE = new Cinema({ scene, key, hemi, fill, rim, table, wall, boardH: BOARD_H });
}
async function init(tl) {
  TL = tl;
  if (tl.meta.quality === 2) setupQuality();
  if (tl.meta.quality === 3) { setupCinema(); await CINE.loadText(); CINE.setText(upperTr('Şah mat')); }
  const landscape = tl.meta.layout === 'landscape';
  if (landscape) setupLandscape(tl);
  configureCamera(landscape);
  MOVE_DUR = TL.meta.moveDur || 0.34;
  setOrient(tl.meta.orientation);
  YOU = (tl.meta.orientation || 'white') === 'white' ? 'w' : 'b';
  buildLook(tl.meta.board, tl.meta.pieces3d);
  await buildPieces();
  setupCoins(scene, tl.coins);
  HOST_EVENTS = hostMoods(TL, landing, YOU);
  setSubtitleArea(!!TL.meta.host, LESSON_ON ? { cx: LESSON.boardCx, cy: 984, maxW: 1200 } : null);
  setWholeSentences(!!CINE);
  pathPose = (CINE ? makeCinePath : makeCameraPath)({ parseFen, TL, sqXZ, landing, mateInfo, stepAt, clamp, lerp, prog, ease, moveDur: MOVE_DUR });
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
  await Promise.all(['900 86px Poppins', '800 40px Poppins', '700 54px Poppins', '800 64px Poppins', '900 120px Poppins'].map((f) => document.fonts.load(f)));
  LOOKS = await (await fetch('./looks.json')).json();
  watermark = await new Promise((res) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = '../assets/brand/watermark.png';
  });
  window.CS = Object.assign(window.CS || {}, { init, renderFrame, debugShot });
  window.CS3 = { ready: true };
}
boot();
