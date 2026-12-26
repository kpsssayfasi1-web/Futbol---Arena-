// Canlı Tahta: taşlar, ışıklar, parçacıklar, kamera ve kare çizimi. Her kare N alt karenin ortalamasıdır.
import * as THREE from 'three';
import { buildPieceGeometries, finerKing } from '../renderer3d/pieces.js';
import { W, H, makeCanvas, rng, GOLD, clamp } from '../renderer3d/util.js';
import { drawSubtitle, drawWatermark, setSubtitleArea } from '../renderer3d/overlay.js';
import { drawHost } from '../renderer3d/host.js';
import { T, FEN, LINES, MOODS, MOVES, COL, RESIGN, REWIND, XZ, buildPieces, pose, tiles, tileAt, shot, smooth, storyTime } from './story.mjs';
import { buildBoard, U, IMPACTS, NOISE } from './board.js';
import { buildPost } from './post.js';

await Promise.all(['900 86px Poppins', '800 62px Poppins', '700 54px Poppins', '600 64px Poppins'].map((f) => document.fonts.load(f)));
const ctx = document.getElementById('c').getContext('2d');
const R = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: false, preserveDrawingBuffer: true });
R.setPixelRatio(1); R.setSize(W, H, false); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#020204');
{
  const s = new THREE.Scene(); s.background = new THREE.Color('#080a0f');
  const box = (c, p, w, h, pos) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(p), side: THREE.DoubleSide })); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); };
  box('#ffe2bd', 8, 4, 2.4, [-3, 10, 3]); box('#a9c6ff', 7, 1.0, 9, [9, 5, -6]); box('#a9c6ff', 6, 0.9, 9, [-10, 5, -4]); box('#ffc98a', 3, 10, 0.8, [0, 3, -11]); box('#ffffff', 3, 0.7, 6, [-7, 5, 8]);
  scene.environment = new THREE.PMREMGenerator(R).fromScene(s, 0.02).texture; scene.environmentIntensity = 0.75;
}
U.uRes.value.set(W, H);
const updateBoard = buildBoard(scene), post = buildPost(R);

// --- taşlar: altından gelen kare ışığını alır, dibinde altın bilezik, alınan taş yanarak dağılır
const GEO = finerKing(buildPieceGeometries('klasik'));
const BASE = { w: { color: '#efe2c8', roughness: 0.33, clearcoat: 0.8, clearcoatRoughness: 0.12, envMapIntensity: 0.6 }, b: { color: '#100e11', roughness: 0.27, clearcoat: 1, clearcoatRoughness: 0.07, envMapIntensity: 1.7 } };
function pieceMaterial(color) {
  const m = new THREE.MeshPhysicalMaterial({ ...BASE[color], side: THREE.DoubleSide, shadowSide: THREE.BackSide }); m.userData.u = { uDis: { value: -1 }, uDark: { value: 1 }, uEdge: { value: new THREE.Vector3(1, 0.4, 0.1) } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uField: U.uField }, m.userData.u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp,vOp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.0)).xyz; vOp=position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp,vOp; uniform sampler2D uField; uniform float uDis,uDark; uniform vec3 uEdge; ${NOISE}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      float dn = 0.62*fbm(vOp.xy*5.0+vOp.z*4.0+2.0)+0.38*fbm(vOp.zy*9.0+5.0)+0.22*vOp.y-0.05; if (dn < uDis) discard;
      float band = smoothstep(0.205,0.215,vOp.y)*(1.0-smoothstep(0.250,0.260,vOp.y));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95,0.62,0.22), band); roughnessFactor = mix(roughnessFactor, 0.2, band);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 1.0, band);')
      .replace('#include <opaque_fragment>', `{
        vec3 V = normalize(vViewPosition); float fr = pow(1.0 - clamp(dot(normal, V), 0.0, 1.0), 3.0);
        vec3 cool = normalize((viewMatrix*vec4(-0.75,0.45,-0.7,0.0)).xyz), warm = normalize((viewMatrix*vec4(0.8,0.35,-0.6,0.0)).xyz), down = normalize((viewMatrix*vec4(0.0,-1.0,0.0,0.0)).xyz);
        outgoingLight += fr*(vec3(0.30,0.48,1.0)*smoothstep(-0.1,0.8,dot(normal,cool)) + vec3(0.8,0.46,0.2)*smoothstep(-0.1,0.8,dot(normal,warm)));
        vec3 G = texture2D(uField, (vWp.xz+4.0)/8.0).rgb; float dn2 = dot(normal, down);
        outgoingLight += G*exp(-max(vWp.y,0.0)*1.9)*(diffuseColor.rgb*(0.55+0.45*dn2)*0.75 + (0.025+0.75*fr)*smoothstep(-0.55,0.6,dn2));
        outgoingLight *= cameraPosition.y < 0.0 ? smoothstep(0.02,0.18,vOp.y) : mix(0.35,1.0,smoothstep(0.0,0.09,vOp.y));
        outgoingLight *= uDark;
        if (uDis > 0.0) { float k = 1.0-smoothstep(0.0,0.06,dn-uDis); outgoingLight = mix(outgoingLight, uEdge*4.5*k, k) + uEdge*0.35*(1.0-smoothstep(0.0,0.25,dn-uDis)); }
      }\n#include <opaque_fragment>`);
  };
  return m;
}
const SHARED = { w: pieceMaterial('w'), b: pieceMaterial('b') };
const blobTex = (() => { const c = makeCanvas(128, 128), g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 24, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,0.8)'); gr.addColorStop(0.45, 'rgba(0,0,0,0.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const pieces = buildPieces(FEN).map((p) => {
  const own = p.gone || (p.type === 'k' && p.color === 'w'); const m = new THREE.Mesh(GEO[p.type], own ? pieceMaterial(p.color) : SHARED[p.color]); m.castShadow = m.receiveShadow = true; m.layers.enable(1); m.rotation.order = 'YXZ';
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })); blob.scale.setScalar({ p: 0.8, b: 0.86, k: 0.98 }[p.type]); blob.renderOrder = 2;
  scene.add(m, blob); return { ...p, m, blob, yaw: p.type === 'b' ? -0.35 : 0 };
});
const kingB = pieces.find((p) => p.type === 'k' && p.color === 'b');

// --- ışıklar
const key = new THREE.SpotLight('#ffe0b8', 0, 0, 0.5, 0.85, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.shadow.radius = 2; key.shadow.camera.near = 3; key.shadow.camera.far = 26;
const amb = new THREE.HemisphereLight('#a9bcff', '#2b1c10', 0.34); scene.add(key, key.target, amb);
[key, amb].forEach((l) => l.layers.enable(1));

// --- altın ışık sütunu (e4)
const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.47, 5.5, 64, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide, uniforms: { k: { value: 0 }, tm: { value: 0 } },
  vertexShader: 'varying vec3 n,v; varying vec2 q; void main(){ n=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.0); v=-normalize(p.xyz); q=uv; gl_Position=projectionMatrix*p; }',
  fragmentShader: `uniform float k,tm; varying vec3 n,v; varying vec2 q; ${NOISE} void main(){ float f=pow(abs(dot(normalize(n),v)),1.3); float st=0.45+1.1*pow(vn(vec2(q.x*46.0,q.y*1.2-tm*2.2)),2.0); gl_FragColor=vec4(vec3(1.0,0.50,0.12)*k*f*st*pow(1.0-q.y,2.4),1.0); }` }));
pillar.position.set(0.5, 2.72, 0.5); pillar.renderOrder = 6; scene.add(pillar);

// --- ışık izi: hareket eden taşın arkasında kurdele
const RIB = 26;
const ribbons = MOVES.map((m) => {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RIB * 6), 3)); g.setAttribute('a', new THREE.BufferAttribute(new Float32Array(RIB * 4), 2)); const ix = []; for (let i = 0; i < RIB - 1; i++) ix.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); g.setIndex(ix);
  const q = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Vector3(...COL[m.side]) } },
    vertexShader: 'attribute vec2 a; varying vec2 b; void main(){ b=a; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }', fragmentShader: 'uniform vec3 c; varying vec2 b; void main(){ float e=1.0-b.y*b.y; gl_FragColor=vec4((c+0.35*pow(e,8.0))*b.x*pow(e,1.6),1.0); }' }));
  q.frustumCulled = false; q.renderOrder = 5; scene.add(q); return { m, q, g, p: pieces.find((x) => x.moves.includes(m)) };
});

// --- parçacıklar: hepsi hikâye zamanının saf fonksiyonu (başa sarınca geri toplanır)
const rnd = rng(77), PT = [];
const burst = (n, f) => { for (let i = 0; i < n; i++) PT.push(f(i)); };
pieces.filter((p) => p.gone).forEach((p) => { // alınan taşın külleri taşın kendi yüzeyinden kopar
  const v = GEO[p.type].attributes.position, B = XZ(p.gone.to), hx = B.x - XZ(p.gone.from).x, hz = B.z - XZ(p.gone.from).z, hl = Math.hypot(hx, hz);
  burst(p.gone.fast ? 130 : 520, () => { const i = Math.floor(rnd() * v.count), y = v.getY(i); return { t0: p.gone.land - 0.16 + (p.gone.fast ? 0.2 : 0.62) * clamp(y * 0.5 + rnd() * 0.45), life: 0.6 + rnd() * 1.1, x: B.x + v.getX(i), y, z: B.z + v.getZ(i), vx: (hx / hl) * 0.9 * rnd() + (rnd() - 0.5) * 0.7, vy: 0.35 + rnd() * 1.5, vz: (hz / hl) * 0.9 * rnd() + (rnd() - 0.5) * 0.7, g: -0.25, sw: rnd() * 6.3, c: rnd() < 0.55 ? [1, 0.36, 0.08] : [1, 0.68, 0.25], s: 0.02 + rnd() * 0.035, k: 1.7 }; });
});
MOVES.forEach((m) => { const B = XZ(m.to), c = m.climax ? COL.gold : COL[m.side].map((v) => v * 0.8 + 0.25); burst(m.fast ? 14 : m.climax ? 150 : 80, () => { const a = rnd() * 6.283, sp = (1.2 + rnd() * 2.6) * (m.climax ? 1.25 : 1); return { t0: m.land, life: 0.35 + rnd() * 0.6, x: B.x + Math.cos(a) * 0.36, y: 0.04, z: B.z + Math.sin(a) * 0.36, vx: Math.cos(a) * sp, vy: 0.7 + rnd() * 2.1, vz: Math.sin(a) * sp, g: 5.5, sw: 0, c, s: 0.014 + rnd() * 0.02, k: 1.9 }; }); });
burst(190, () => { const a = rnd() * 6.283, r = 0.2 + 0.32 * Math.sqrt(rnd()); return { t0: 9.68 + rnd() * 1.0, life: 0.7 + rnd() * 0.8, x: 0.5 + Math.cos(a) * r, y: 0.1, z: 0.5 + Math.sin(a) * r, vx: 0, vy: 1.4 + rnd() * 2.2, vz: 0, g: -0.4, sw: rnd() * 6.3, c: [1, 0.72, 0.28], s: 0.014 + rnd() * 0.02, k: 1.5 }; });
const DUST = Array.from({ length: 170 }, () => [rnd() * 9 - 4.5, rnd() * 3 + 0.15, rnd() * 9 - 4.5, rnd() * 6.28, 0.3 + rnd() * 0.7]);
const NP = PT.length + DUST.length, pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NP * 3), 3)); pg.setAttribute('c', new THREE.BufferAttribute(new Float32Array(NP * 3), 3)); pg.setAttribute('s', new THREE.BufferAttribute(new Float32Array(NP), 1));
const pts = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { f: { value: 1 } },
  vertexShader: 'attribute vec3 c; attribute float s; uniform float f; varying vec3 vc; void main(){ vec4 p=modelViewMatrix*vec4(position,1.0); gl_Position=projectionMatrix*p; float z=s*f/-p.z; gl_PointSize=max(z,1.6); vc=c*min(1.0,z*z/2.56); if(s<=0.0) gl_Position=vec4(9.0); }',
  fragmentShader: 'varying vec3 vc; void main(){ float d=length(gl_PointCoord-0.5)*2.0; gl_FragColor=vec4(vc*(smoothstep(1.0,0.2,d)),1.0); }' })); pts.frustumCulled = false; pts.renderOrder = 7; scene.add(pts);

// --- yansıma
const refRT = new THREE.WebGLRenderTarget(W / 2, H / 2, { type: THREE.HalfFloatType }); U.uRef.value = refRT.texture;
const refCam = new THREE.PerspectiveCamera(); refCam.layers.set(1);
const cam = new THREE.PerspectiveCamera(28, W / H, 3, 90); pts.material.uniforms.f.value = H / (2 * Math.tan((14 * Math.PI) / 180));

// --- kamera: yumuşatılmış yay; döngüsel
const HZ = 240, KEYS = ['x', 'y', 'z', 'd', 'az', 'el', 'ap'], OM = 3.9;
const path = (() => {
  const n = Math.round(T * HZ), cur = { ...shot(0) }, vel = Object.fromEntries(KEYS.map((k) => [k, 0])), mid = { ...cur }, P = KEYS.map(() => new Float32Array(n + 1));
  for (let i = 0; i <= 3 * n; i++) { const g = shot((i % n) / HZ); KEYS.forEach((k, q) => { mid[k] += (g[k] - mid[k]) * (7.5 / HZ); vel[k] += (OM * OM * (mid[k] - cur[k]) - 2 * OM * vel[k]) / HZ; cur[k] += vel[k] / HZ; if (i >= 2 * n) P[q][i - 2 * n] = cur[k]; }); }
  return (t) => { const x = (((t % T) + T) % T) * HZ, i = Math.min(n - 1, Math.floor(x)), f = x - i; return Object.fromEntries(KEYS.map((k, q) => [k, P[q][i] + (P[q][i + 1] - P[q][i]) * f])); };
})();
const rt = new THREE.Vector3(), up = new THREE.Vector3(), dirv = new THREE.Vector3(), v1 = new THREE.Vector3();
function placeCamera(t, lx, ly, ax, ay) {
  const p = path(t), s = storyTime(t); let sh = 0, sx = 0;
  if (t < REWIND) MOVES.forEach((m) => { const a = t - m.land; if (a > 0 && a < 0.6) { const k = m.amp * 1.7 * Math.exp(-a * 9); sh += k * Math.sin(a * 58); sx += k * 0.6 * Math.sin(a * 43 + 1); } });
  const drift = Math.sin((2 * Math.PI * t) / T * 2), az = (p.az + drift * 1.2 + sx) * Math.PI / 180, el = (p.el + sh) * Math.PI / 180;
  cam.position.set(p.x + p.d * Math.sin(az) * Math.cos(el), p.y + p.d * Math.sin(el), p.z + p.d * Math.cos(az) * Math.cos(el)); cam.up.set(0, 1, 0); cam.lookAt(p.x, p.y, p.z); cam.updateMatrixWorld();
  rt.setFromMatrixColumn(cam.matrixWorld, 0); up.setFromMatrixColumn(cam.matrixWorld, 1); cam.position.addScaledVector(rt, lx * p.ap).addScaledVector(up, ly * p.ap); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const e = cam.projectionMatrix.elements; e[8] += -(e[0] * lx * p.ap) / p.d + (2 * ax) / W; e[9] += -(e[5] * ly * p.ap) / p.d + (2 * ay) / H + 0.075; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); return s;
}
function renderReflection() {
  cam.getWorldDirection(dirv); up.setFromMatrixColumn(cam.matrixWorld, 1); refCam.position.set(cam.position.x, -cam.position.y, cam.position.z); refCam.up.set(up.x, -up.y, up.z);
  refCam.lookAt(v1.set(cam.position.x + dirv.x, -cam.position.y - dirv.y, cam.position.z + dirv.z)); refCam.updateMatrixWorld(); refCam.projectionMatrix.copy(cam.projectionMatrix); refCam.projectionMatrix.elements[8] *= -1; refCam.projectionMatrixInverse.copy(refCam.projectionMatrix).invert();
  const bg = scene.background; scene.background = null; R.shadowMap.autoUpdate = false; R.setRenderTarget(refRT); R.setClearColor(0, 0); R.clear(); R.render(scene, refCam); scene.background = bg; R.shadowMap.autoUpdate = true;
}

function setState(t, jx, jz) {
  const s = storyTime(t), TL = tiles(s); updateBoard(TL); U.uTime.value = t;
  const imp = MOVES.filter((m) => m.land <= s && s - m.land < 3).slice(-IMPACTS); U.uImp.value.forEach((v, i) => { const m = imp[i]; if (m) { const B = XZ(m.to); v.set(B.x, B.z, s - m.land, m.amp); U.uImpC.value[i].set(...COL[m.climax ? 'gold' : m.side]); } else v.set(0, 0, 99, 0); });
  pieces.forEach((p) => {
    const q = pose(p, s), ty = q.air ? 0.03 : tileAt(TL, q.x, q.z).y; let dis = -1;
    if (p.gone) dis = ((s - (p.gone.land - 0.16)) / (p.gone.fast ? 0.3 : 0.75)) * 1.15;
    p.m.visible = dis < 1.15; p.blob.visible = dis < 0.4; p.m.castShadow = dis < 0.45; if (p.m.material.userData.u) p.m.material.userData.u.uDis.value = p.gone ? dis : -1;
    p.m.position.set(q.x, ty + q.y + 0.004, q.z); p.m.rotation.set(0, p.yaw, 0); if (q.lean) p.m.rotateOnWorldAxis(v1.set(q.dz, 0, -q.dx), q.lean);
    if (p.gone && dis > 0 && !p.gone.fast) p.m.position.y += 0; p.blob.position.set(q.x, ty + 0.004 - (q.air ? 0.02 : 0), q.z); p.blob.material.opacity = clamp(1 - q.y * 1.6);
    if (p.type === 'k' && p.color === 'w') p.m.material.userData.u.uDark.value = 1 - 0.72 * smooth(s, RESIGN, RESIGN + 0.4);
  });
  // ana ışık olayı izler; kamera gibi yumuşak
  const c = path(t), wide = smooth(c.d, 14, 24), resign = smooth(s, RESIGN, RESIGN + 0.4); key.position.set(c.x * 0.7 - 3.4 + jx * 0.7, 10.5, c.z * 0.7 - 1.4 + 7 * wide + jz * 0.7); key.target.position.set(c.x * 0.85, 0, c.z * 0.85); key.angle = 0.30 + 0.24 * wide; key.intensity = (2.6 - 0.5 * wide) * (1 - 0.45 * resign);
  const ck = s - MOVES[4].land; pillar.material.uniforms.k.value = ck > 0 ? 0.62 * (1 - Math.exp(-ck / 0.05)) * (0.35 + 0.65 * Math.exp(-ck * 2.2)) * (1 - smooth(s, 10.35, 10.75)) : 0; pillar.material.uniforms.tm.value = s;
  ribbons.forEach(({ m, q, g, p }) => {
    const a = s - m.launch, on = a > 0 && s < m.land + 0.55; q.visible = on; if (!on) return;
    const pos = g.attributes.position.array, at = g.attributes.a.array, fade = 1 - smooth(s, m.land, m.land + 0.5), tail = m.fast ? 0.2 : 0.5;
    for (let i = 0; i < RIB; i++) { const f = i / (RIB - 1), o = pose(p, Math.min(m.land - 1e-4, Math.max(m.launch, Math.min(s, m.land) - tail * f))), w = 0.27 * (1 - 0.75 * f); for (let k = 0; k < 2; k++) { const e = k ? 1 : -1, j = (i * 2 + k) * 3; pos[j] = o.x - o.dz * w * e; pos[j + 1] = o.y + 0.09; pos[j + 2] = o.z + o.dx * w * e; at[(i * 2 + k) * 2] = 0.85 * (1 - f) ** 1.4 * fade * Math.min(1, a / 0.1); at[(i * 2 + k) * 2 + 1] = e; } }
    g.attributes.position.needsUpdate = g.attributes.a.needsUpdate = true;
  });
  const P = pg.attributes.position.array, C = pg.attributes.c.array, S = pg.attributes.s.array;
  PT.forEach((p, i) => {
    const a = s - p.t0, l = a / p.life; if (a < 0 || l >= 1) { S[i] = 0; return; }
    const dr = (1 - Math.exp(-a * 1.6)) / 1.6, sw = p.sw ? 0.16 * a : 0; P[i * 3] = p.x + p.vx * dr + sw * Math.sin(p.sw + a * 4); P[i * 3 + 1] = Math.max(0.03, p.y + p.vy * dr - 0.5 * p.g * a * a); P[i * 3 + 2] = p.z + p.vz * dr + sw * Math.cos(p.sw * 1.7 + a * 4.6);
    const k = p.k * 1.6 * (1 - l) ** 1.3; C[i * 3] = p.c[0] * k; C[i * 3 + 1] = p.c[1] * k * (1 - 0.4 * l); C[i * 3 + 2] = p.c[2] * k * (1 - 0.6 * l); S[i] = p.s * (1 - 0.5 * l) * 1.5;
  });
  const tau = (2 * Math.PI * t) / T; DUST.forEach(([x, y, z, p, b], j) => { const i = PT.length + j; P[i * 3] = x + 0.4 * Math.sin(tau + p); P[i * 3 + 1] = y + 0.2 * Math.sin(tau * 2 + p * 2); P[i * 3 + 2] = z + 0.3 * Math.cos(tau + p * 1.7); const k = 0.35 * b * (0.5 + 0.5 * Math.sin(tau * 3 + p * 5)); C[i * 3] = k; C[i * 3 + 1] = k * 0.8; C[i * 3 + 2] = k * 0.55; S[i] = 0.014; });
  pg.attributes.position.needsUpdate = pg.attributes.c.needsUpdate = pg.attributes.s.needsUpdate = true;
  return s;
}

// --- 2B katman
setSubtitleArea(true, null);
const STEPS = LINES.map((l, i) => ({ index: i + 1, t0: T + l.at - 0.05, t1: T + (LINES[i + 1] ? LINES[i + 1].at - 0.05 : T + 0.05), speechStart: T + l.at, speechEnd: T + l.at + l.src[2], moves: [], words: l.words.map(([text, a, b], k) => ({ text, start: T + l.at + a, end: T + l.at + b, sentence: l.words.slice(0, k).filter((w) => /[.]$/.test(w[0])).length, key: false })) }));
const EVENTS = [{ t: T - 0.5, mood: 'neutral' }, ...MOODS.map(([t, mood]) => ({ t: T + t, mood, look: true, pop: ['shock', 'excited'].includes(mood) }))];
let ENV = null, WM = null;
function tag(text, k, arrows) {
  if (k <= 0) return; const g = ctx; g.save(); g.globalAlpha = k; g.font = '700 38px Poppins'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.letterSpacing = '6px'; const w = g.measureText(text).width, x = 412 - w / 2 - (arrows ? 28 : 0), y = 326; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 18; g.fillStyle = GOLD; g.fillText(text, x, y);
  if (arrows) { g.beginPath(); [0, 20].forEach((o) => { g.moveTo(x + w + 10 + o, y - 13); g.lineTo(x + w + 30 + o, y); g.lineTo(x + w + 10 + o, y + 13); }); g.fill(); } g.restore();
}
function brilliant(t) { // "!!" simgesi: filin sağ üstünde
  const k = smooth(t, 1.5, 1.62) * (1 - smooth(t, 3.35, 3.55)); if (k <= 0) return; placeCamera(t, 0, 0, 0, 0); v1.set(3.5, 1.25, 1.5).project(cam); const a = t - 1.5, pop = 1 + 0.7 * Math.exp(-a * 9) * Math.cos(a * 22), x = (v1.x * 0.5 + 0.5) * W + 74, y = (0.5 - v1.y * 0.5) * H + 10, r = 46 * pop * k, g = ctx;
  g.save(); g.shadowColor = 'rgba(38,212,190,0.9)'; g.shadowBlur = 44; const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); gr.addColorStop(0, '#5ff0dc'); gr.addColorStop(1, '#0f9f90'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.shadowBlur = 0; g.lineWidth = 4.5; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.stroke(); g.fillStyle = '#fff'; g.font = `900 ${r * 1.15}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!!', x, y + r * 0.07); g.restore();
}
const GA = Math.PI * (3 - Math.sqrt(5));
function renderFrame(t, N = 14, fps = 60) {
  post.begin(N);
  for (let i = 0; i < N; i++) {
    const r = Math.sqrt((i + 0.5) / N), a = i * GA, k = (i * 5) % N, m = (i * 9 + 2) % N, r2 = Math.sqrt((k + 0.5) / N), a2 = k * GA + 1.3, ts = (((t + ((m + 0.5) / N - 0.5) * (0.8 / fps)) % T) + T) % T;
    setState(ts, r2 * Math.cos(a2), r2 * Math.sin(a2)); placeCamera(ts, r * Math.cos(a), r * Math.sin(a), ((i * 0.618) % 1) - 0.5, ((i * 0.7549) % 1) - 0.5);
    U.uJit.value.set(r2 * Math.cos(a2 * 2) * 0.003, r2 * Math.sin(a2 * 2) * 0.003); const keep = U.uRef.value; U.uRef.value = null; renderReflection(); U.uRef.value = keep;
    R.setRenderTarget(post.sub); R.setClearColor(0, 1); R.render(scene, cam); post.add();
  }
  let flash = 0; if (t < REWIND) MOVES.forEach((m) => { const a = t - m.land; if (a >= 0 && !m.fast) flash += (m.climax ? 0.28 : 0.12) * Math.exp(-a * 13); }); post.finish(t, flash);
  ctx.globalAlpha = 1; ctx.drawImage(R.domElement, 0, 0);
  const u = t + T, last = STEPS[STEPS.length - 1], st = STEPS.filter((s) => s.t0 <= u).pop() || { ...last, words: last.words.map((w) => ({ ...w, start: w.start - T, end: w.end - T })) };
  brilliant(t); drawWatermark(ctx, WM);
  tag('HIZLI SARIM', smooth(t, 10.45, 10.6) * (1 - smooth(t, 12.75, 12.9)), true); tag('TOPALOV TERK ETTİ', smooth(t, RESIGN, RESIGN + 0.15) * (1 - smooth(t, 14.25, 14.4)));
  drawSubtitle(ctx, st, u, R.domElement); drawHost(ctx, { steps: STEPS, envelope: ENV }, EVENTS, u);
}
async function init(env) { WM = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = '../assets/brand/watermark.png'; }); ENV = env; }
window.DEMO = { init, renderFrame, T }; window.CS3 = { ready: true };
