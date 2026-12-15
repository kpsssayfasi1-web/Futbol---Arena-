// ChessLab uzun video çizicisi (2026-12-15): Shorts'tan ayrı, kendine özgü sinematik görünüm.
// Kamera hamle hamle zıplamaz; her sahne bir "çekim"dir: düşük açılı yavaş kaydırma, açıklamada kuşbakışına yakın
// diyagram çekimi, hamlede taşın yanına alçalan takip çekimi, bölüm başında yukarıdan inen vinç çekimi,
// matta şahın çevresinde yavaş dönüş. Hiçbir an tam durmaz. Görünüm: world.js (gece / studyo).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { clamp, prog, lerp, ease, setOrient, sqXZ } from '../renderer3d/util.js';
import { STYLES, buildWorld, loadPieces, pieceMesh } from './world.js';
import * as MK from './marks.js';
import { setupHud, drawHud, LAYOUT } from './hud.js';
import { TLX, setTimeline, stepAt, landing, boardAt, mateInfo, rookCastle, captureSquare, chapterSpans, evalAt } from './timeline.js';

const W = 1920;
const H = 1080;
const SHIFT_X = 260; // tahtanın ortası ekranda W/2 - SHIFT_X: sağda not kâğıdı / analiz paneli
const out = document.getElementById('c');
const ctx = out.getContext('2d');
const glCanvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, (W + 2 * SHIFT_X) / H, 0.3, 200);
camera.setViewOffset(W + 2 * SHIFT_X, H, 2 * SHIFT_X, 0, W, H);

let S = null;
let LIB = null;
let WORLD = null;
let composer = null;
let bokeh = null;
let SPANS = [];
let watermark = null;
let YOU = 'w';

// --- işaret katmanı ---------------------------------------------------------------------------------------------
const marksTex = new THREE.CanvasTexture(MK.canvas);
marksTex.colorSpace = THREE.SRGBColorSpace;
const marksMesh = new THREE.Mesh(new THREE.PlaneGeometry(MK.UNITS, MK.UNITS), new THREE.MeshBasicMaterial({ map: marksTex, transparent: true, depthWrite: false, toneMapped: false }));
marksMesh.rotation.x = -Math.PI / 2;
marksMesh.position.y = 0.004;
marksMesh.renderOrder = 2;

// --- kamera çekimleri -------------------------------------------------------------------------------------------
const KEYS = ['tx', 'tz', 'ty', 'dist', 'azim', 'elev'];
const WIDE = { tx: 0, tz: 0.4, ty: 0, dist: 17.5, azim: 0, elev: 40 };
const mix = (a, b, k) => Object.fromEntries(KEYS.map((n) => [n, lerp(a[n], b[n], k)]));
function centroid(sqs) {
  const p = sqs.map(sqXZ);
  return { x: p.reduce((a, q) => a + q.x, 0) / p.length, z: p.reduce((a, q) => a + q.z, 0) / p.length };
}
function shotFor(t) {
  const { TL } = TLX;
  const st = stepAt(t);
  const age = t - st.t0;
  const dir = st.index % 2 ? -1 : 1;
  const k = clamp(age / Math.max(2, st.t1 - st.t0));
  // açıklama sahnesi: işaretler varsa diyagram çekimi (tahta kuşbakışına yakın), yoksa yavaş kayan geniş çekim
  const marks = [...(st.arrows || []).flatMap((a) => [a[0], a[1]]), ...(st.highlights || []).map((h) => h[0])];
  let pose;
  if (marks.length && !st.moves.length) {
    const c = centroid(marks);
    pose = { tx: c.x * 0.3, tz: c.z * 0.3 + 0.2, ty: 0, dist: 15.5 - 1.2 * k, azim: dir * lerp(-5, 5, k), elev: 62 + 3 * k };
  } else {
    pose = { ...WIDE, dist: WIDE.dist - 1.6 * k, azim: dir * lerp(-16, 16, k), elev: WIDE.elev + 4 * k };
  }
  // hamle: taşın yanına alçalan takip çekimi, iniş sonrası yavaş yaklaşma ve dönme
  const started = st.moves.filter((m) => m.at - 0.7 <= t);
  if (started.length) {
    const m = started[started.length - 1];
    const idx = TL.steps.slice(0, st.index).reduce((a, s) => a + s.moves.length, 0) + started.length;
    const a = sqXZ(m.from);
    const b = sqXZ(m.to);
    const f = ease.inOut(prog(t, m.at, TLX.MOVE_DUR));
    const c = { x: lerp(a.x, b.x, 0.35 + 0.5 * f), z: lerp(a.z, b.z, 0.35 + 0.5 * f) };
    const after = Math.max(0, t - landing(m));
    const side = (idx % 2 ? -1 : 1) * (c.x > 1 ? -1 : 1);
    pose = { tx: c.x * 0.75, tz: c.z * 0.7 + 0.3, ty: 0.3, dist: 11.5 - 0.35 * Math.min(after, 4), azim: side * (18 + 1.6 * Math.min(after, 5)), elev: 31 + 0.8 * Math.min(after, 4) };
  }
  if (st.focus) {
    const fk = prog(t, st.t0 + (st.focus.at ?? 0.3), 0.2) * (1 - prog(t, st.t0 + (st.focus.at ?? 0.3) + 0.7 + (st.focus.hold ?? 2), 0.2));
    const c = centroid(st.focus.squares || [st.focus.square]);
    if (fk > 0) pose = mix(pose, { tx: c.x * 0.9, tz: c.z * 0.9 + 0.2, ty: 0.2, dist: 9, azim: pose.azim * 0.5, elev: 40 }, fk);
  }
  // bölüm başı: yukarıdan, kuşbakışı (yay bunu yavaşça indirir)
  if (st.transition === 'chapter' && age < 1.3) pose = { tx: 0, tz: 0.1, ty: 0, dist: 19, azim: dir * 8, elev: 86 };
  // mat: şahın çevresinde alçak, yavaş dönüş
  const mate = mateInfo(t);
  if (mate) {
    const s = t - mate.t;
    const kc = sqXZ(mate.king);
    pose = { tx: kc.x * 0.6, tz: kc.z * 0.6 + 0.3, ty: 0.4, dist: 9.5 - 0.25 * Math.min(s, 4), azim: -24 + 7 * s, elev: 26 + 1.2 * Math.min(s, 4) };
  }
  return pose;
}
let PATH = null;
const HZ = 60;
function buildPath() {
  const { TL } = TLX;
  const n = Math.ceil(TL.duration * HZ) + 2;
  const samples = KEYS.map(() => new Float32Array(n));
  const cur = { ...shotFor(0) };
  const vel = Object.fromEntries(KEYS.map((k) => [k, 0]));
  const OM = 2.4; // sinematik: yavaş ve yumuşak yay (~1,6 sn)
  const dt = 1 / HZ;
  for (let i = 0; i < n; i++) {
    const tg = shotFor(i * dt);
    KEYS.forEach((k, j) => {
      vel[k] += (OM * OM * (tg[k] - cur[k]) - 2 * OM * vel[k]) * dt;
      cur[k] += vel[k] * dt;
      samples[j][i] = cur[k];
    });
  }
  PATH = { n, samples };
}
function poseAt(t) {
  const x = clamp(t * HZ, 0, PATH.n - 1.001);
  const i = Math.floor(x);
  const f = x - i;
  const p = Object.fromEntries(KEYS.map((k, j) => [k, PATH.samples[j][i] + (PATH.samples[j][i + 1] - PATH.samples[j][i]) * f]));
  // el kamerası gibi çok hafif salınım
  p.azim += 0.6 * Math.sin(t * 0.31) + 0.2 * Math.sin(t * 0.97);
  p.elev += 0.4 * Math.sin(t * 0.23 + 1.3);
  return p;
}
function applyCamera(t) {
  const p = poseAt(t);
  const az = THREE.MathUtils.degToRad(p.azim);
  const el = THREE.MathUtils.degToRad(p.elev);
  camera.position.set(p.tx + p.dist * Math.sin(az) * Math.cos(el), p.ty + p.dist * Math.sin(el), p.tz + p.dist * Math.cos(az) * Math.cos(el));
  camera.lookAt(p.tx, p.ty, p.tz);
  if (bokeh) bokeh.uniforms.focus.value = p.dist;
  return p;
}

// --- taşlar ------------------------------------------------------------------------------------------------------
const pool = {};
function meshFor(kind, i) {
  pool[kind] = pool[kind] || [];
  while (pool[kind].length <= i) {
    const m = pieceMesh(LIB, kind[0], kind[1]);
    scene.add(m);
    pool[kind].push(m);
  }
  return pool[kind][i];
}
function placePieces(state, t) {
  Object.values(pool).forEach((l) => l.forEach((m) => { m.visible = false; }));
  const used = {};
  const { map, anim, last, tumbling } = state;
  const put = (pc, pos, o = {}) => {
    const kind = pc.type + pc.color;
    used[kind] = used[kind] || 0;
    const m = meshFor(kind, used[kind]++);
    m.visible = true;
    m.position.set(pos.x, pos.y || 0, pos.z);
    const s = o.scale ?? 1;
    m.scale.set(s, s, s);
    // atlar yandan görünür; beyazınki sola, siyahınki sağa bakar, kameraya biraz döner
    const face = pc.type === 'n' ? (pc.color === 'w' ? Math.PI - 0.35 : 0.35) : 0;
    m.rotation.set(o.tilt || 0, face + (o.spin || 0), 0);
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
    let tilt = 0;
    // şah çekilen şah kısa bir an sarsılır (devrilmez)
    if (last && last.check && !anim && pc.type === 'k' && pc.color !== last.color) {
      const a = t - landing(last);
      if (a >= 0 && a < 0.6) tilt = Math.sin(a * 40) * 0.05 * (1 - a / 0.6);
    }
    put(pc, sqXZ(sq), { tilt });
  });
  const vanish = (sq, pc, k) => {
    const c = sqXZ(sq);
    const e = ease.inOut(clamp(k));
    put(pc, { x: c.x + e * 0.3, z: c.z, y: -0.4 * e }, { scale: 1 - 0.6 * e, tilt: e * 0.9 });
  };
  if (anim && anim.m.captured) {
    const pc = state.capturedPiece;
    if (pc) { if (anim.p < 0.75) put(pc, sqXZ(capSq)); else vanish(capSq, pc, ((anim.p - 0.75) * TLX.MOVE_DUR) / 0.45); }
  }
  tumbling.forEach(({ m, pc }) => {
    const k = (t - landing(m) + 0.25 * TLX.MOVE_DUR) / 0.45;
    if (k < 1 && pc) vanish(captureSquare(m), pc, k);
  });
  if (anim) {
    const { m, p } = anim;
    const a = sqXZ(m.from);
    const b = sqXZ(m.to);
    const e = ease.inOut(p);
    const lift = (m.piece === 'n' ? 0.75 : 0.28) * Math.sin(Math.PI * e);
    put({ type: m.piece, color: m.color }, { x: lerp(a.x, b.x, e), z: lerp(a.z, b.z, e), y: lift });
    const rc = rookCastle(m);
    if (rc) {
      const ra = sqXZ(rc.from); const rb = sqXZ(rc.to);
      put({ type: 'r', color: m.color }, { x: lerp(ra.x, rb.x, e), z: lerp(ra.z, rb.z, e), y: 0.15 * Math.sin(Math.PI * p) });
    }
  }
}

// --- işaretler --------------------------------------------------------------------------------------------------
function ringSpec(r) {
  if (typeof r === 'string') return { sq: r, col: 'yellow' };
  if (Array.isArray(r)) return { sq: r[0], col: r[1] || 'yellow' };
  return { sq: r && (r.square || r.sq), col: (r && (r.color || r.col)) || 'yellow' };
}
function drawMarks(state, t) {
  MK.clear();
  const { st, anim, last } = state;
  const lm = anim ? anim.m : last;
  if (lm) MK.lastMove(lm, anim ? clamp(anim.p * 2) : 1);
  (st.highlights || []).forEach(([sq, c], i) => MK.fill(sq, c || 'yellow', prog(t, st.t0 + 0.25 + i * 0.12, 0.5)));
  (st.threat || []).forEach((sq, i) => {
    const ta = Array.isArray(st.threatAt) ? st.threatAt[i] : (st.threatAt ?? 0.3);
    const at = st.t0 + ta;
    ((st.threatFrom && st.threatFrom[i]) || []).forEach((f) => MK.threat(f, sq, prog(t, at, 0.5)));
    MK.circle(sq, 'red', prog(t, at + 0.3, 0.5));
  });
  const mate = mateInfo(t);
  if (mate && mate.t >= st.t0 - 0.01) MK.check(mate.king, t - mate.t, true);
  else if (last && last.check && !anim) {
    const ks = Object.keys(state.map).find((s) => state.map[s].type === 'k' && state.map[s].color !== last.color);
    if (ks) MK.check(ks, t - landing(last), false);
  }
  st.moves.forEach((m) => {
    const k = prog(t, m.at - 0.6, 0.5);
    const fade = 1 - prog(t, m.at + 0.1, 0.3);
    MK.preview(m, m.color === YOU ? 'you' : 'opp', k, fade);
  });
  (st.arrows || []).forEach(([a, b, c], i) => {
    const at = st.arrowsAt ? st.t0 + st.arrowsAt[i] : st.t0 + 0.4 + i * 0.3;
    MK.arrow(a, b, c || 'blue', prog(t, at, 0.7));
  });
  (st.rings || []).forEach((r, i) => {
    const { sq, col } = ringSpec(r);
    MK.circle(sq, col, prog(t, st.t0 + (st.ringsAt ? st.ringsAt[i] : 0.3), 0.6));
  });
  marksTex.needsUpdate = true;
}

// simge: son hamlenin taşının yanında (ekran koordinatı)
const _v = new THREE.Vector3();
function iconInfo(state, t) {
  const { anim, last } = state;
  if (anim || !last || !last.icon) return null;
  const c = sqXZ(last.to);
  _v.set(c.x, 1.0, c.z).project(camera);
  return { icon: last.icon, pos: { x: (_v.x + 1) / 2 * W, y: (1 - _v.y) / 2 * H }, age: t - landing(last) - 0.1 };
}

// lamba ışığı hamlenin olduğu yere doğru hafifçe kayar (gece)
function lightFollow(state, t) {
  if (!WORLD.lights.spot) return;
  const m = state.anim ? state.anim.m : state.last;
  const tg = m ? sqXZ(m.to) : { x: -0.4, z: 0.6 };
  const sp = WORLD.lights.spot.target.position;
  sp.x = lerp(-0.4, tg.x, 0.35);
  sp.z = lerp(0.6, tg.z, 0.35);
}

function renderFrame(t) {
  const state = boardAt(t);
  if (state.anim && state.anim.m.captured) {
    const { parseFenCache } = renderFrame;
    state.capturedPiece = parseFenCache(state.anim.m.fenBefore)[captureSquare(state.anim.m)];
  }
  applyCamera(t);
  lightFollow(state, t);
  drawMarks(state, t);
  placePieces(state, t);
  if (composer) composer.render(); else renderer.render(scene, camera);
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(glCanvas, 0, 0);
  drawHud(ctx, {
    TL: TLX.TL, st: state.st, t, style: S.name, mate: mateInfo(t), spans: SPANS, landingOf: landing,
    iconInfo: iconInfo(state, t), ev: evalAt(t), watermark,
  });
}

async function init(tl) {
  setTimeline(tl);
  setOrient(tl.meta.orientation);
  YOU = (tl.meta.orientation || 'white') === 'white' ? 'w' : 'b';
  S = STYLES[tl.meta.look] || STYLES.gece;
  renderer.toneMappingExposure = S.exposure;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = S.name === 'gece' ? 0.12 : 0.35;
  WORLD = buildWorld(scene, S);
  scene.add(marksMesh);
  if (S.name === 'studyo') marksMesh.material.blending = THREE.AdditiveBlending;
  MK.setMarkStyle(S);
  setupHud(S.name);
  LAYOUT.boardCx = W / 2 - SHIFT_X;
  LIB = await loadPieces('../assets/long3d/turnuva.glb', S);
  composer = new EffectComposer(renderer);
  composer.setPixelRatio(1);
  composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  if (S.name === 'gece') {
    bokeh = new BokehPass(scene, camera, { focus: 14, aperture: 0.0016, maxblur: 0.006 });
    composer.addPass(bokeh);
  } else {
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.32, 0.45, 0.985));
  }
  composer.addPass(new OutputPass());
  SPANS = chapterSpans(tl);
  buildPath();
  renderFrame(0);
}

async function boot() {
  await Promise.all(['600 44px Poppins', '900 40px Poppins', '700 50px Caveat', '900 120px "Playfair Display"', 'italic 700 40px "Playfair Display"'].map((f) => document.fonts.load(f, 'ŞşĞğİıÇçÖöÜü')));
  const { parseFen } = await import('../renderer3d/util.js');
  renderFrame.parseFenCache = parseFen;
  watermark = await new Promise((res) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = '../assets/brand/watermark.png';
  });
  window.CS = { init, renderFrame };
  window.CS3 = { ready: true };
}
boot();
