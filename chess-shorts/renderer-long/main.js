// ChessLab uzun video çizicisi "sinema" (2026-12-15). Shorts'tan ayrı, uzun videoya özgü görünüm:
// world.js (tahta, salon, taşlar) · camera.js (çekim dili) · fx.js (hamle ışıkları) · hud.js (ekran grafikleri).
// Alınan taş kameranın önünden fırlar ve tahtanın yanına, masaya düşer; o pozisyon bitene kadar orada yatar.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { clamp, prog, lerp, ease, setOrient, sqXZ, parseFen } from '../renderer3d/util.js';
import { LOOKS, INK, buildWorld, loadPieces, pieceMesh } from './world.js';
import * as FX from './fx.js';
import { setupHud, drawHud } from './hud.js';
import { drawHost, hostMoods, HOST } from '../renderer3d/host.js';
import { buildPath, poseAt, placeCamera } from './camera.js';
import { TLX, setTimeline, landing, boardAt, mateInfo, rookCastle, captureSquare, chapterSpans, evalAt, kingSquare } from './timeline.js';

const W = 1920;
const H = 1080;
const out = document.getElementById('c');
const ctx = out.getContext('2d');
const glCanvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.9;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, W / H, 0.25, 120);
const prevCam = camera.clone();

let L = null;
let HOST_EV = [];
let LIB = null;
let composer = null;
let bokeh = null;
let blur = null;
let grade = null;
let SPANS = [];
let watermark = null;
const HIDE_IN_DEPTH = [];

// tahtaya yatık ışık katmanı
const fxTex = new THREE.CanvasTexture(FX.canvas);
fxTex.colorSpace = THREE.SRGBColorSpace;
const fxMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(FX.UNITS, FX.UNITS),
  new THREE.MeshBasicMaterial({ map: fxTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, color: new THREE.Color(1.9, 1.9, 1.9) }),
);
fxMesh.rotation.x = -Math.PI / 2;
fxMesh.position.y = 0.006;
fxMesh.renderOrder = 2;

// --- taşlar --------------------------------------------------------------------------------------------------------
const pool = {};
let used = {};
function take(pc) {
  const kind = pc.type + pc.color;
  pool[kind] = pool[kind] || [];
  used[kind] = used[kind] || 0;
  while (pool[kind].length <= used[kind]) {
    const m = pieceMesh(LIB, pc.type, pc.color);
    scene.add(m);
    pool[kind].push(m);
  }
  const m = pool[kind][used[kind]++];
  m.visible = true;
  m.material.userData.glow.value.setRGB(0, 0, 0);
  return m;
}
// atlar profilden görünür: beyazınki karşıya, siyahınki bize doğru, ikisi de biraz kameraya dönük
const faceOf = (pc) => (pc.type !== 'n' ? 0 : pc.color === 'w' ? Math.PI / 2 - 0.55 : -Math.PI / 2 + 0.55);
function put(pc, pos, o = {}) {
  const m = take(pc);
  m.position.set(pos.x, pos.y || 0, pos.z);
  m.rotation.set(o.rx || 0, faceOf(pc) + (o.ry || 0), o.rz || 0, 'YXZ');
  if (o.glow) m.material.userData.glow.value.copy(o.glow);
  return m;
}
const glowOf = (hex, a) => new THREE.Color(hex).multiplyScalar(Math.max(0, a));

// alınan taşın uçuşu: vuruş anında fırlar, takla atarak tahtanın yanındaki masaya düşer
const IMPACT = 0.8; // hamlenin bu oranında vuruş
const FLIGHT = 1.15;
const TABLE_Y = -0.56;
function restSlot(pc, n) {
  const right = pc.color === 'b'; // siyah taşlar sağa, beyazlar sola
  return { x: (right ? 1 : -1) * 5.25, y: TABLE_Y + 0.2, z: (right ? -3.0 : 3.0) + (right ? 1 : -1) * 0.78 * n, rz: right ? -Math.PI / 2 : Math.PI / 2 };
}
function capturedSoFar(st, t) {
  const list = [];
  st.moves.forEach((m) => {
    if (!m.captured) return;
    const tImp = m.at + IMPACT * TLX.MOVE_DUR;
    if (t < tImp) return;
    const pc = parseFen(m.fenBefore)[captureSquare(m)];
    if (pc) list.push({ m, pc, tImp });
  });
  return list;
}
function placePieces(state, t) {
  Object.values(pool).forEach((l) => l.forEach((m) => { m.visible = false; }));
  used = {};
  const { st, map, anim, last } = state;
  const skip = new Set();
  if (anim) {
    skip.add(anim.m.from);
    const rc = rookCastle(anim.m);
    if (rc) skip.add(rc.from);
    if (anim.m.captured) skip.add(captureSquare(anim.m));
  }
  const mate = mateInfo(t);
  const threatSet = new Set(st.threat || []);
  Object.entries(map).forEach(([sq, pc]) => {
    if (skip.has(sq)) return;
    let rx = 0;
    let glow = null;
    // şah çekilen şah kısa bir an sarsılır (devrilmez), kenarı kırmızı yanar
    if (last && last.check && !anim && pc.type === 'k' && pc.color !== last.color) {
      const a = t - landing(last);
      if (a >= 0 && a < 0.6) rx = Math.sin(a * 42) * 0.06 * (1 - a / 0.6);
      glow = glowOf(INK.red, (mate ? 0.22 : 0.14) * (0.75 + 0.25 * Math.sin(t * 6)));
    }
    if (threatSet.has(sq)) glow = glowOf(INK.red, 0.22 * prog(t, st.t0 + 0.5, 0.4) * (0.7 + 0.3 * Math.sin(t * 6)));
    // hamle yapacak taş: hamleden hemen önce kendi renginde yanmaya başlar
    const next = st.moves.find((m) => m.from === sq && t >= m.at - 0.55 && t < m.at);
    if (next) glow = glowOf(L.side[next.color], (next.color === 'w' ? 0.22 : 0.3) * prog(t, next.at - 0.55, 0.4));
    // son inen taş: kısa süre parlak kalır
    if (last && last.to === sq && !anim) {
      const a = t - landing(last);
      if (a < 1.2) glow = glow || glowOf(L.side[last.color], (last.color === 'w' ? 0.22 : 0.3) * (1 - a / 1.2));
    }
    put(pc, sqXZ(sq), { rx, glow });
  });
  // alınan taşlar: vuruşa kadar yerinde (kırmızı yanar), sonra uçuş, sonra masada yatar
  const caps = capturedSoFar(st, t);
  const counts = { w: 0, b: 0 };
  caps.forEach(({ pc, tImp, m }) => {
    const slot = restSlot(pc, counts[pc.color]++);
    const s = (t - tImp) / FLIGHT;
    const a = sqXZ(captureSquare(m));
    if (s >= 1) {
      const b = Math.max(0, 1 - (t - tImp - FLIGHT) / 0.35);
      put(pc, { x: slot.x, y: slot.y + 0.12 * Math.abs(Math.sin(b * Math.PI * 2)) * b, z: slot.z }, { rz: slot.rz });
      return;
    }
    const from = sqXZ(m.from);
    // vuruşun yönünde önce kısa bir sekme, sonra yüksek bir yayla masaya
    const push = { x: a.x + (a.x - from.x) * 0.25, z: a.z + (a.z - from.z) * 0.25 };
    const x = lerp(lerp(a.x, push.x, Math.min(1, s * 3)), slot.x, ease.inOut(s));
    const z = lerp(lerp(a.z, push.z, Math.min(1, s * 3)), slot.z, ease.inOut(s));
    const y = lerp(0, slot.y, s) + 2.4 * Math.sin(Math.PI * Math.min(1, s * 1.05)) * (1 - 0.2 * s);
    const e = ease.out(s);
    put(pc, { x, y, z }, { rx: 2 * Math.PI * 2 * e, rz: slot.rz * e, glow: glowOf(INK.red, 0.8 * (1 - s)) });
  });
  if (anim) {
    const { m, p } = anim;
    if (m.captured && p < IMPACT) {
      const pc = parseFen(m.fenBefore)[captureSquare(m)];
      if (pc) put(pc, sqXZ(captureSquare(m)), { glow: glowOf(INK.red, 0.4 * prog(p, 0.2, 0.5)) });
    }
    const a = sqXZ(m.from);
    const b = sqXZ(m.to);
    const e = ease.inOut(clamp(p));
    const hop = (m.piece === 'n' ? 0.95 : 0.32) * Math.sin(Math.PI * e);
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz) || 1;
    // gidiş yönüne doğru hafif eğilme, inişte düzelir
    const lean = 0.16 * Math.sin(Math.PI * e);
    const ry = faceOf({ type: m.piece, color: m.color });
    const lx = (dz / len) * lean;
    const lz = (-dx / len) * lean;
    put({ type: m.piece, color: m.color }, { x: lerp(a.x, b.x, e), y: hop, z: lerp(a.z, b.z, e) }, {
      rx: lx * Math.cos(ry) - lz * Math.sin(ry), rz: lx * Math.sin(ry) + lz * Math.cos(ry), glow: glowOf(L.side[m.color], m.color === 'w' ? 0.22 : 0.3),
    });
    const rc = rookCastle(m);
    if (rc) {
      const ra = sqXZ(rc.from);
      const rb = sqXZ(rc.to);
      put({ type: 'r', color: m.color }, { x: lerp(ra.x, rb.x, e), z: lerp(ra.z, rb.z, e), y: 0.2 * Math.sin(Math.PI * e) }, { glow: glowOf(L.side[m.color], 0.6) });
    }
  }
}

// --- tahta ışıkları ----------------------------------------------------------------------------------------------
const seedOf = (s) => [...s].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) >>> 0;
function drawFx(state, t) {
  FX.clear();
  FX.resetColumns();
  const { st, anim, last } = state;
  const bursts = [];
  // son hamle: kalkış karesi soluk, varış karesi parlak
  if (last && !anim) {
    const a = t - landing(last);
    const col = L.side[last.color];
    FX.tile(last.from, col, 0.28);
    FX.tile(last.to, col, 0.42 + 0.3 * Math.max(0, 1 - a / 0.6));
    FX.ripple(last.to, col, a);
    FX.ripple(last.to, '#ffffff', a - 0.12, { dur: 0.7, max: 1.1, width: 0.05 });
  }
  st.moves.forEach((m, i) => {
    const col = L.side[m.color];
    // hamleden önce: kalkış karesi yanar, varış karesi nabız gibi atar; hamlede yol sırayla yanar
    const pre = prog(t, m.at - 0.55, 0.35);
    if (t < m.at + TLX.MOVE_DUR && pre > 0) {
      const p = clamp((t - m.at) / TLX.MOVE_DUR);
      FX.tile(m.from, col, 0.75 * pre);
      FX.tile(m.to, col, 0.45 * pre, { pulse: 1, t });
      FX.trail(m, col, p, pre);
      FX.column(m.from, col, 0.5 * pre * (1 - p), 1.2);
      if (m.captured) { FX.brackets(captureSquare(m), INK.red, pre, t); FX.tile(captureSquare(m), INK.red, 0.6 * pre, { pulse: 1, t }); }
    }
    const a = t - landing(m);
    if (a >= -0.05 && a < 1.6) {
      if (!m.mate) bursts.push({ sq: m.to, age: a, seed: seedOf(m.to + i + m.san), color: col, n: 26, power: 0.55, dur: 0.9 });
      if (m.captured) {
        const ai = t - (m.at + IMPACT * TLX.MOVE_DUR);
        bursts.push({ sq: captureSquare(m), age: ai, seed: seedOf('x' + m.san), color: INK.red, n: 60, power: 1.0, dur: 1.0 });
        FX.ripple(captureSquare(m), INK.red, ai, { dur: 0.9, max: 1.9, width: 0.12 });
      }
      if (m.check || m.mate) {
        const ks = kingSquare(parseFen(m.fen), m.color === 'w' ? 'b' : 'w');
        if (ks) {
          FX.ripple(ks, INK.red, a, { dur: 0.9, max: 2.4, width: 0.14 });
          FX.ripple(ks, INK.red, a - 0.18, { dur: 0.9, max: 1.8, width: 0.08 });
        }
      }
    }
  });
  // şah ve mat: şahın karesi kırmızı, ışık sütunu
  const mate = mateInfo(t);
  if (mate && mate.t >= st.t0 - 0.01) {
    const s = t - mate.t;
    FX.tile(mate.king, INK.red, 0.95, { pulse: 0.6, t });
    FX.brackets(mate.king, INK.red, 1, t);
    FX.column(mate.king, INK.red, 0.6, 2.4);
    bursts.push({ sq: mate.king, age: s, seed: 77, color: '#ffcf4a', n: 140, power: 1.5, dur: 1.6 });
  } else if (last && last.check && !anim) {
    const ks = kingSquare(state.map, last.color === 'w' ? 'b' : 'w');
    if (ks) FX.tile(ks, INK.red, 0.75, { pulse: 1, t });
  }
  // anlatım işaretleri: renkli kareler, tehditler, oklar (anlatımla aynı anda)
  (st.highlights || []).forEach(([sq, c], i) => {
    const k = prog(t, st.t0 + (st.highlightsAt ? st.highlightsAt[i] : 0.25 + i * 0.15), 0.4);
    const col = INK[c || 'yellow'] || c;
    FX.tile(sq, col, 0.8 * k, { pulse: 0.5, t: t + i });
    if (c === 'red') FX.brackets(sq, col, k, t);
  });
  (st.threat || []).forEach((sq, i) => {
    const ta = Array.isArray(st.threatAt) ? st.threatAt[i] : (st.threatAt ?? 0.3);
    const at = st.t0 + ta;
    ((st.threatFrom && st.threatFrom[i]) || []).forEach((f) => FX.arrow(f, sq, INK.red, prog(t, at, 0.6), t));
    FX.brackets(sq, INK.red, prog(t, at + 0.3, 0.4), t);
    FX.tile(sq, INK.red, 0.6 * prog(t, at + 0.3, 0.4), { pulse: 1, t });
  });
  (st.arrows || []).forEach(([a, b, c], i) => {
    const at = st.arrowsAt ? st.t0 + st.arrowsAt[i] : st.t0 + 0.4 + i * 0.35;
    FX.arrow(a, b, INK[c || 'blue'] || c, prog(t, at, 0.7), t);
  });
  FX.sparks(bursts);
  fxTex.needsUpdate = true;
}

// --- ekran izdüşümü (simgeler, şah etiketi) ------------------------------------------------------------------------
const _v = new THREE.Vector3();
function project(x, y, z) {
  _v.set(x, y, z).project(camera);
  return { x: (_v.x + 1) / 2 * W, y: (1 - _v.y) / 2 * H, front: _v.z < 1 };
}
const PIECE_H = { p: 0.877, r: 0.965, n: 1.053, b: 1.228, q: 1.491, k: 1.667 };
function iconInfo(state, t) {
  const { anim, last } = state;
  if (anim || !last || !last.icon) return null;
  const c = sqXZ(last.to);
  return { icon: last.icon, pos: project(c.x, PIECE_H[last.piece] + 0.32, c.z), age: t - landing(last) - 0.15 };
}
function checkInfo(state, t) {
  const { anim, last } = state;
  if (anim || !last || !last.check || last.mate) return null;
  const ks = kingSquare(state.map, last.color === 'w' ? 'b' : 'w');
  if (!ks) return null;
  const c = sqXZ(ks);
  return { pos: project(c.x, 1.95, c.z), age: t - landing(last) };
}

// hareket bulanıklığı: kameranın bir önceki kareye göre ekrandaki kayması boyunca örnekleme
const MotionBlurShader = {
  uniforms: { tDiffuse: { value: null }, uVel: { value: new THREE.Vector2() } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uVel; varying vec2 vUv;
    void main(){ vec4 c = vec4(0.0); for (int i = 0; i < 9; i++) { float f = float(i) / 8.0 - 0.5; c += texture2D(tDiffuse, vUv + uVel * f); } gl_FragColor = c / 9.0; }`,
};
// renk düzenleme: hafif kontrast ve doygunluk, kenar kararması, ince film greni
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 } },
  vertexShader: MotionBlurShader.vertexShader,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTime) * 43758.5453); }
    void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb;
      c = mix(vec3(dot(c, vec3(0.299,0.587,0.114))), c, 1.1);
      c = (c - 0.5) * 1.06 + 0.5;
      vec2 d = vUv - 0.5; float v = smoothstep(0.85, 0.25, length(d * vec2(1.0, 0.8)));
      c *= mix(0.62, 1.0, v);
      c += (h(vUv * 1000.0) - 0.5) * 0.025;
      gl_FragColor = vec4(c, 1.0); }`,
};
const SAMPLE = [[0, 0, 0], [3, 0, 3], [-3, 0, 3], [3, 0, -3], [-3, 0, -3], [0, 1, 0]];
function cameraVelocity(t) {
  placeCamera(prevCam, poseAt(Math.max(0, t - 1 / 30)));
  let vx = 0;
  let vy = 0;
  SAMPLE.forEach(([x, y, z]) => {
    _v.set(x, y, z).project(camera);
    const ax = _v.x;
    const ay = _v.y;
    _v.set(x, y, z).project(prevCam);
    vx += (ax - _v.x) / 2;
    vy += (ay - _v.y) / 2;
  });
  vx /= SAMPLE.length;
  vy /= SAMPLE.length;
  const mag = Math.hypot(vx, vy);
  const k = mag > 0.004 ? Math.min(1, (mag - 0.004) / mag) : 0; // küçük kaymalarda bulanıklık yok
  // sınır: hızlı süzülmede bile hafif bir iz (görüntü ikilenmez)
  const cap = Math.min(1, 0.022 / Math.max(1e-6, mag * k));
  return { x: vx * k * 0.6 * cap, y: vy * k * 0.6 * cap };
}

const _tgt = new THREE.Vector3();
function renderFrame(t) {
  const state = boardAt(t);
  const pose = poseAt(t);
  placeCamera(camera, pose);
  bokeh.uniforms.focus.value = camera.position.distanceTo(_tgt.set(pose.tx, pose.ty, pose.tz));
  bokeh.uniforms.aperture.value = 0.0012 * pose.ap;
  const v = cameraVelocity(t);
  blur.uniforms.uVel.value.set(v.x, v.y);
  blur.enabled = Math.hypot(v.x, v.y) > 1e-4;
  drawFx(state, t);
  placePieces(state, t);
  grade.uniforms.uTime.value = t % 10;
  composer.render();
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(glCanvas, 0, 0);
  drawHud(ctx, {
    TL: TLX.TL, st: state.st, state, t, mate: mateInfo(t), spans: SPANS, landingOf: landing,
    iconInfo: iconInfo(state, t), checkInfo: checkInfo(state, t), evalAt, watermark, look: L,
  });
  drawHost(ctx, TLX.TL, HOST_EV, t);
}

async function init(tl) {
  setTimeline(tl);
  setOrient(tl.meta.orientation);
  L = LOOKS[tl.meta.look] || LOOKS.lab;
  // maskot kartı sağ üstte, hamle kartının altında
  Object.assign(HOST, { x: W - 46 - 190, y: 150, size: 190 });
  HOST_EV = hostMoods(tl, landing, tl.meta.orientation === 'black' ? 'b' : 'w');
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;
  buildWorld(scene, L);
  scene.add(fxMesh);
  FX.setupColumns(scene);
  FX.setupSparks(scene);
  FX.setColumnCamera(camera);
  HIDE_IN_DEPTH.push(fxMesh);
  scene.traverse((o) => { if (o !== fxMesh && (o.isPoints || (o.material && o.material.transparent))) HIDE_IN_DEPTH.push(o); });
  setupHud(L);
  LIB = await loadPieces('../assets/long3d/sinema.glb', L);
  composer = new EffectComposer(renderer);
  composer.setPixelRatio(1);
  composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  bokeh = new BokehPass(scene, camera, { focus: 10, aperture: 0.001, maxblur: 0.009 });
  // alan derinliği hesaplanırken ışık katmanları gizlenir (yoksa ışık sütunları taşların derinliğini bozar)
  const bokehRender = bokeh.render.bind(bokeh);
  bokeh.render = (...a) => {
    const vis = HIDE_IN_DEPTH.map((o) => o.visible);
    HIDE_IN_DEPTH.forEach((o) => { o.visible = false; });
    bokehRender(...a);
    HIDE_IN_DEPTH.forEach((o, i) => { o.visible = vis[i]; });
  };
  composer.addPass(bokeh);
  blur = new ShaderPass(MotionBlurShader);
  composer.addPass(blur);
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.45, 0.5, 1.6));
  composer.addPass(new OutputPass());
  grade = new ShaderPass(GradeShader);
  composer.addPass(grade);
  SPANS = chapterSpans(tl);
  buildPath();
  renderFrame(0);
}

async function boot() {
  await Promise.all(['600 44px Poppins', '800 40px Poppins', '900 40px Poppins', '900 120px "Playfair Display"'].map((f) => document.fonts.load(f, 'ŞşĞğİıÇçÖöÜü')));
  watermark = await new Promise((res) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = '../assets/brand/watermark.png';
  });
  window.CS = Object.assign(window.CS || {}, { init, renderFrame });
  window.CS3 = { ready: true };
}
boot();
