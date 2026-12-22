// STİL 1 · ÇİZGİ ROMAN: video bir çizgi roman sayfasıdır. Her karenin (panelin) içinde 3B sahne canlı çizilir; mürekkep hattı,
// tramlı gölge ve düz renkler ekran uzayında hesaplanır. Henüz gelinmeyen paneller kurşun kalem taslaktır.
import * as THREE from 'three';
import { R, W, H, K, OW, OH, X, board, loadPieces, jit, pass, mk, ADD, setCam, track, camOf, curCaption, tr, img, publish, HF } from './kit.mjs';
import { clamp, lerp, ss, seg, rng, sq, outBack, outCubic, ease } from '../demo-sinema/util.mjs';
import { state, marks, T, S } from './hikaye.mjs';
import { CH } from './altyazi.mjs';
import { shatterPatch, shellFromGeometry } from '../demo-sinema/shards.mjs';

const INK = [0.045, 0.035, 0.065];
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
// gerçek dünya / "ya alsa?" dalı paletleri
const PAL = { w: ['#fbf1d8', '#bdf4ff'], b: ['#24203a', '#3a1c74'], hero: ['#ffd21f', '#ffd21f'], frame: ['#b9472f', '#1a0b46'] };
const G = await loadPieces(), SEGN = 4, SQN = 10;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.08, 60);
const key = new THREE.DirectionalLight(0xffffff, Math.PI); key.position.set(-5, 9, 6.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -6.5, near: 1, far: 26 }); key.shadow.bias = -0.0008; key.shadow.normalBias = 0.02; key.shadow.radius = 1; scene.add(key, key.target);
const U = { uVis: { value: 0 }, uT: { value: 0 }, uSq: { value: Array.from({ length: SQN }, () => new THREE.Vector4()) }, uSqC: { value: Array.from({ length: SQN }, () => new THREE.Vector3()) }, uSg: { value: Array.from({ length: SEGN }, () => new THREE.Vector4()) }, uSk: { value: Array.from({ length: SEGN }, () => new THREE.Vector2()) }, uSc: { value: Array.from({ length: SEGN }, () => new THREE.Vector3()) } };
let nextId = 1;
// G-tampon malzemesi: 0 = renk + ışık, 1 = normal.xy, derinlik, kimlik
function ink(colA, colB, o = {}) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff, side: o.side || THREE.FrontSide }); const u = { uA: { value: new THREE.Vector3(...hex(colA)) }, uB2: { value: new THREE.Vector3(...hex(colB)) }, uId: { value: (o.id ?? nextId++) }, uFlat: { value: o.flat ? 1 : 0 }, uGloss: { value: o.gloss || 0 } }; m.userData.u = u;
  const kind = (o.shU ? 's' : '') + (o.board ? 'b' : '');
  m.onBeforeCompile = (sh) => {
    if (o.shU) shatterPatch(sh, o.shU); Object.assign(sh.uniforms, U, u);
    sh.vertexShader = `varying vec3 vW2;varying vec3 vR2;varying float vDk;${o.shU && o.board ? 'attribute float aDark;' : ''}\n` + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      ${o.board && !o.shU ? 'vec4 wp2=modelMatrix*instanceMatrix*vec4(transformed,1.);vec2 tc=floor(vec2(instanceMatrix[3].x+4.,4.-instanceMatrix[3].z));vDk=1.-mod(tc.x+tc.y,2.);vR2=wp2.xyz;' : `vec4 wp2=modelMatrix*vec4(transformed,1.);vR2=position;vDk=${o.shU && o.board ? 'aDark' : '0.'};`} vW2=wp2.xyz;`);
    sh.fragmentShader = `layout(location=1) out highp vec4 gN;varying vec3 vW2;varying vec3 vR2;varying float vDk;uniform vec3 uA,uB2;uniform float uId,uFlat,uGloss,uVis,uT;uniform vec4 uSq[${SQN}];uniform vec3 uSqC[${SQN}];uniform vec4 uSg[${SEGN}];uniform vec2 uSk[${SEGN}];uniform vec3 uSc[${SEGN}];\n` + sh.fragmentShader.replace('#include <dithering_fragment>', `
      vec3 c=mix(uA,uB2,uVis); float L=dot(reflectedLight.directDiffuse,vec3(.3333)); float idd=uId; vec3 vN=normalize(normal);
      ${o.board ? `c=mix(mix(vec3(.953,.89,.741),vec3(.247,.56,.58),vDk),mix(vec3(.49,.247,.815),vec3(.17,.06,.42),vDk),uVis); vec2 tl=floor(vR2.xz+4.);idd=100.+mod(tl.x+tl.y*8.,64.);
        ${o.shU ? 'L=max(L,.4);' : `for(int i=0;i<${SQN};i++){vec2 q=abs(vR2.xz-uSq[i].xy);float mm=max(q.x,q.y);if(mm<.5*uSq[i].z&&uSq[i].z>.01){bool st=uSq[i].w>.5&&fract((vR2.x+vR2.z)*3.2)<.5;c=mix(c,uSqC[i],mm>.39?1.:st?.75:.42);}}
        // oklar: 0 kesik çizgi, 1 şimşek ışın
        for(int i=0;i<${SEGN};i++){vec2 a=uSg[i].xy,b=uSg[i].zw,p=vR2.xz,e=b-a;float ln=length(e);if(ln<.01||uSk[i].x<.01)continue;vec2 dr=e/ln;float al=dot(p-a,dr),pp=dot(p-a,vec2(-dr.y,dr.x)),en=ln*uSk[i].x;if(al<.32||al>en)continue;
          if(uSk[i].y<.5){float hd=en-al;float w=hd<.34?hd*.62:.075;if(abs(pp)<w&&(hd<.34||fract(al*2.6-uT*1.4)<.64)){c=uSc[i];L=1.;}}
          else{float z=abs(fract(al*1.9+floor(uT*12.)*.37)-.5)*2.-.5;float d=abs(pp+z*.17);if(d<.17){c=d<.055?vec3(1.,.98,.78):d<.115?uSc[i]:vec3(.045,.035,.065);L=1.;}}}`}` : ''}
      float sp=step(.955,dot(vN,normalize(vec3(-.42,.62,.66))))*uGloss; float rm=step(.80,1.-vN.z)*step(.25,vN.x)*uGloss*.8; L=mix(L,1.,uFlat); L+=2.*max(sp,rm*.0);
      pc_fragColor=vec4(c,L); gN=vec4(vN.xy,vViewPosition.z,idd/255.);`);
  };
  m.customProgramCacheKey = () => 'ink' + kind; return m;
}
// taşlar
const PX = {};
for (const b of board()) { const h = b.s === 'e5'; const m = new THREE.Mesh(G[b.type], ink(h ? PAL.hero[0] : b.dark ? PAL.b[0] : PAL.w[0], h ? PAL.hero[1] : b.dark ? PAL.b[1] : PAL.w[1], { gloss: 1 })); m.position.set(b.pos[0], 0, b.pos[1]); m.castShadow = m.receiveShadow = true; m.userData = { home: b.pos, r0: b.type === 'n' ? (b.s === 'e8' ? 0.5 : -0.5) : b.type === 'b' && b.dark ? Math.PI : 0 }; m.rotation.y = m.userData.r0; scene.add(m); PX[b.name] = m; }
// tahta
const TH = 0.14, tiles = new THREE.InstancedMesh(new THREE.BoxGeometry(0.97, TH, 0.97), ink('#ffffff', '#ffffff', { board: 1 }), 64); tiles.receiveShadow = true; tiles.frustumCulled = false; scene.add(tiles);
{ const M4 = new THREE.Matrix4(); for (let i = 0; i < 64; i++) { M4.makeTranslation((i % 8) - 3.5, -TH / 2, 3.5 - Math.floor(i / 8)); tiles.setMatrixAt(i, M4); } }
{ const s = new THREE.Shape([[-4.5, -4.5], [4.5, -4.5], [4.5, 4.5], [-4.5, 4.5]].map((p) => new THREE.Vector2(...p))); s.holes.push(new THREE.Path([[-4, -4], [-4, 4], [4, 4], [4, -4]].map((p) => new THREE.Vector2(...p)))); const g = new THREE.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, -0.68, 0); const m = new THREE.Mesh(g, ink(PAL.frame[0], PAL.frame[1])); m.receiveShadow = true; scene.add(m); }
const pit = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 8.2).rotateX(-Math.PI / 2), ink('#120e18', '#120e18', { flat: 1 })); pit.position.y = -0.16; scene.add(pit);
// alınan taşların kırıkları
const mkShell = (type, s, dark, seed, kick) => { const u = { uT: { value: 0 }, uG: { value: 6.5 }, uFloor: { value: 0.03 }, uKick: { value: new THREE.Vector3(...kick) } }; const o = new THREE.Mesh(shellFromGeometry(G[type], 46, seed), ink(dark ? PAL.b[0] : PAL.w[0], dark ? PAL.b[1] : PAL.w[1], { shU: u, side: 2 })), p = sq(s); o.position.set(p[0], 0, p[1]); o.frustumCulled = false; scene.add(o); return { o, u }; };
const shD = mkShell('p', 'd5', 1, 5, [-0.9, 0.9, 0.9]), shB = mkShell('b', 'd5', 0, 9, [0.9, 0.8, 1.1]);

const V3 = new THREE.Vector3(), MC = { kilit: '#ff8a1f', tut: '#23b45b', iyi: '#ffd21f', kapi: '#ff3d8b', sah: '#e3221a' };
function apply(t) {
  const s = state(t); U.uVis.value = s.dal > 0.5 ? 1 : 0; U.uT.value = t;
  const M = marks(t); for (let i = 0; i < SQN; i++) { const m = M[i]; if (!m) { U.uSq.value[i].z = 0; continue; } const p = sq(m[0]); U.uSq.value[i].set(p[0], p[1], m[1], m[2] === 'kilit' || m[2] === 'sah' ? 1 : 0); U.uSqC.value[i].set(...hex(MC[m[2]])); }
  const sg = (i, a, b, k, z, c) => { const p = sq(a), q = sq(b); U.uSg.value[i].set(p[0], p[1], q[0], q[1]); U.uSk.value[i].set(k, z); U.uSc.value[i].set(...hex(c)); };
  sg(0, 'b3', 'f7', s.beam > 0.01 ? s.beam * s.stop - (s.stop < 0.97 ? 0.07 : 0.05) : 0, 1, '#ff2a1c');
  const q = s.faz === 'ana' && t < S[5] ? seg(T.q0, T.q1, t) : t > T.e7 ? seg(T.e7 + 0.3, T.e7 + 0.9, t) : 0; sg(1, 'h4', 'e7', q, 0, '#23b45b');
  const r = s.faz === 'kural'; sg(2, 'd7', 'd5', r ? seg(T.rd0 - 0.3, T.rd0 + 0.3, t) : 0, 0, '#2a6bff'); sg(3, s.faz === 'dal' ? 'c6' : 'e5', s.faz === 'dal' ? 'd5' : 'd6', r ? seg(T.rx0 - 0.5, T.rx0, t) : s.faz === 'dal' && !s.geri ? seg(T.c0 - 0.65, T.c0 - 0.1, t) : 0, 0, r ? '#2a6bff' : '#ff2a1c');
  for (const k in PX) { const o = PX[k], [x, z] = o.userData.home; o.position.set(x, 0, z); o.visible = s.rule < 0.5 || k === 'pd7' || k === 'Pe5'; }
  PX.Bd1.position.set(...s.B); PX.pd7.position.set(...s.pd); PX.Pe5.position.set(...s.pe); PX.pc6.position.set(...s.pc);
  const k = PX.kf7; k.rotation.z = 0; if (s.hit > 0.9 && !(s.mat > 0.3)) { const f = Math.floor(t * 12); k.position.x += 0.02 * Math.sin(f * 2.3); k.rotation.z = 0.035 * Math.sin(f * 1.9); }
  PX.pd7.visible &&= !s.dead.d; PX.Bd1.visible &&= !s.dead.B; shD.o.visible = s.dead.d; shD.u.uT.value = Math.max(0, s.dT * 1.1); shB.o.visible = s.dead.B; shB.u.uT.value = Math.max(0, s.BT * 1.1);
  return s;
}
// ---------------------------------------------------------------- sayfa düzeni (birim: sayfa birimi)
const PW = 3.0, PH = 5.62, B1 = 1.0;
const day = ['#f7b733', '#f08a24', 0];
const row = (y, k, d) => { const a = [.06, 1.03 + d, 1.99 - d, 2.94], q = [0, 1, 2].map((i) => [i ? a[i] + .025 : a[0], i < 2 ? a[i + 1] - .025 : a[3]]); const [x0, x1] = q[k], e = d * 1.2, l = k ? (k === 1 ? e : -e) : 0, r = k < 2 ? (k === 0 ? e : -e) : 0; return [[x0 + l, y], [x1 + r, y], [x1 - r, y + 1.44], [x0 - l, y + 1.44]]; };
const PAN = [
  { q: row(.06, 0, .03), t0: 0, t1: 6.0, bg: ['#ffe23d', '#ff7a14', 3], c: [1.5, 1, -2.5], cam: [[0, [-3.9, 1.9, 3.6, -0.1, 0.35, -0.8, 37, -0.06]], [1.6, [-3.5, 1.7, 3.1, 0.0, 0.4, -1.0, 37, -0.03]], [3.2, [-2.7, 1.8, 2.1, 0.3, 0.45, -1.4, 37, 0.03]], [3.75, [-1.5, 1.35, 0.7, 1.35, 0.85, -2.5, 36, 0.08]], [4.6, [-1.35, 1.3, 0.5, 1.4, 0.88, -2.5, 35, 0.08]], [6.0, [-3.9, 2.4, 3.4, -0.1, 0.3, -0.8, 40, 0]]] },
  { q: row(.06, 1, .03), t0: 6.25, t1: S[2] - 0.05, bg: ['#19c3e6', '#0b55c4', 0], c: [-.5, .4, -.5], cam: [[6, [2.7, 2.9, 2.5, -0.1, 0.0, -1.35, 36, 0.04]], [8.6, [2.3, 2.3, 2.3, -0.05, 0.1, -1.1, 34, 0.0]], [11.6, [1.9, 1.9, 2.2, -0.05, 0.2, -0.95, 33, -0.03]]] },
  { q: row(.06, 2, -.02), t0: S[2] - 0.05, t1: S[3] - 0.3, bg: ['#ff3d8b', '#8b1fd0', 2], c: [-.2, .4, -1], cam: [[11.4, [-2.5, 0.95, 1.9, -0.1, 0.62, -0.95, 36, 0.06]], [16.6, [-1.7, 0.75, 2.2, -0.05, 0.75, -0.95, 35, -0.04]]] },
  { q: row(1.55, 0, -.03), t0: S[3] - 0.3, t1: S[4] - 0.15, bg: ['#e2352b', '#a5132a', 2], c: [1.5, 1, -2.5], cam: [[16.3, [3.0, 2.9, 1.6, 1.5, 0.35, -2.5, 36, 0.05]], [18.6, [1.9, 2.0, 1.2, 1.5, 0.55, -2.7, 36, 0.0]], [21.4, [1.0, 2.2, 1.0, 1.5, 0.45, -2.7, 37, -0.03]]] },
  { q: row(1.55, 1, .02), t0: S[4] - 0.15, t1: S[5] - 0.2, bg: day, c: [.5, .3, -2.5], cam: [[21, [5.3, 1.7, 2.2, 2.0, 0.6, -1.0, 37, -0.05]], [25, [4.7, 2.3, 2.0, 1.4, 0.3, -1.6, 37, 0.0]]] },
  { q: row(1.55, 2, .03), t0: S[5] - 0.2, t1: S[6] - 0.15, bg: day, c: [-2.5, .8, 1.5], cam: [[24.8, [-3.6, 1.6, 5.9, -1.5, 0.5, 2.3, 38, 0.06]], [26.0, [-4.4, 1.5, 4.0, -1.8, 0.65, 0.9, 38, 0.02]], [26.5, [-4.3, 1.9, 3.7, -0.4, 0.45, -0.6, 38, -0.05]], [27.6, [-4.0, 1.9, 3.5, -0.2, 0.45, -0.8, 38, -0.04]]] },
  { q: row(3.04, 0, .02), t0: S[6] - 0.15, t1: S[7] - 0.15, bg: ['#19c3e6', '#0b55c4', 1], c: [-.5, .5, -.5], cam: [[27.4, [1.1, 1.6, 2.7, 0.2, 0.5, -1.6, 39, 0.05]], [29.8, [0.6, 1.0, 2.4, -0.3, 0.5, -1.2, 38, 0.02]], [30.8, [0.35, 0.7, 2.1, -0.35, 0.5, -0.6, 38, -0.05]], [32.2, [0.3, 0.75, 2.2, -0.3, 0.5, -0.6, 38, -0.05]]] },
  { q: row(3.04, 1, -.02), t0: S[7] - 0.15, t1: S[8] - 0.1, bg: ['#ff3d8b', '#8b1fd0', 2], c: [-.5, .5, -.5], cam: [[32, [-3.9, 2.0, -3.0, -0.9, 0.4, 0.2, 37, 0.05]], [34.2, [-3.6, 1.9, -2.9, -0.8, 0.4, -0.2, 36, 0.0]], [36.7, [-3.1, 1.8, -2.9, -0.65, 0.4, -0.5, 36, -0.04]], [37.6, [-3.3, 1.9, -3.0, -0.8, 0.4, -0.3, 37, 0.0]]] },
  { q: row(3.04, 2, .03), t0: S[8] - 0.1, t1: S[9] - 0.15, bg: ['#ffd84a', '#f79a1e', 4], c: [0, .5, -.5], cam: [[37.5, [0.25, 0.85, 3.2, 0.0, 0.42, -0.5, 33, 0.0]], [41.1, [0.05, 0.55, 2.5, 0.0, 0.5, -0.5, 33, 0.0]]] },
  { q: [[.06, 4.53], [2.94, 4.53], [2.94, 5.56], [.06, 5.56]], t0: S[9] - 0.15, t1: 52, bg: ['#ffe23d', '#ff7a14', 3], c: [1.5, 1, -2.5], cam: [[41, [-3.6, 2.3, 2.6, -0.2, 0.3, -0.9, 38, -0.05]], [42.5, [-3.2, 2.0, 2.3, -0.1, 0.35, -1.1, 38, 0.0]], [44.2, [-3.0, 1.8, 2.2, 0.2, 0.45, -1.3, 38, 0.03]], [45.2, [-1.6, 1.6, 1.2, 1.1, 0.7, -2.3, 37, 0.06]], [48.0, [-0.6, 2.0, 0.9, 1.2, 0.55, -2.3, 37, 0.0]], [48.4, [-0.3, 1.35, 0.6, 1.45, 0.85, -2.5, 36, 0.07]], [52, [-0.25, 1.3, 0.5, 1.45, 0.87, -2.5, 35.5, 0.07]]] },
];
const mid = PAN.map((p) => [p.q.reduce((a, c) => a + c[0], 0) / 4, p.q.reduce((a, c) => a + c[1], 0) / 4]);
// sayfa kamerası: merkez x, y, genişlik (ekrana sığan sayfa birimi)
const PCAM = [[0, [mid[0][0], mid[0][1] + .02, 1.05]]];
PAN.forEach((p, i) => { const [x, y] = mid[i], w = i === 9 ? 1.5 : 1.03; if (i) PCAM.push([p.t0 + 0.32, [x, y + .02, w + .01]]); PCAM.push([(i < 9 ? PAN[i + 1].t0 : 49.02) - 0.16, [x, y + .02, w - .04]]); });
PCAM.push([49.7, [1.5, 2.98, 4.62]], [52, [1.5, 2.98, 4.68]]);
const Hold = (t) => { const K2 = PCAM; let i = 0; while (i < K2.length - 2 && K2[i + 1][0] <= t) i++; const a = K2[i], b = K2[i + 1], u = ease(clamp((t - a[0]) / (b[0] - a[0]))); return a[1].map((v, k) => lerp(v, b[1][k], u)); };

const rtG = new THREE.WebGLRenderTarget(W, H, { count: 2, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtA = new THREE.WebGLRenderTarget(W, H, { ...HF, type: THREE.FloatType, depthBuffer: false }), rtF = new THREE.WebGLRenderTarget(W, H, { ...HF, depthBuffer: false });
const v2 = () => new THREE.Vector2(), v3 = () => new THREE.Vector3();
const panM = mk({ tC: { value: rtG.textures[0] }, tN: { value: rtG.textures[1] }, uP: { value: [v2(), v2(), v2(), v2()] }, uPx: { value: v2() }, uBg1: { value: v3() }, uBg2: { value: v3() }, uMode: { value: 0 }, uC: { value: v2() }, uInk: { value: 1 }, uLn: { value: 3 }, uDot: { value: 14 }, uSd: { value: 0 }, uBrd: { value: 8 }, uFl: { value: 0 }, uJag: { value: 0 } }, `
  uniform sampler2D tC,tN;uniform vec2 uP[4];uniform vec2 uPx,uC;uniform vec3 uBg1,uBg2;uniform float uMode,uInk,uLn,uDot,uSd,uBrd,uFl,uJag;
  float h1(float x){return fract(sin(x*91.17+uSd)*43758.55);} float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  float dots(vec2 p,float k,float pt){vec2 q=mat2(.7071,-.7071,.7071,.7071)*p/pt;vec2 c=fract(q)-.5;float r=sqrt(clamp(k,0.,1.))*.74;return smoothstep(r+.07,r-.07,length(c));}
  float edgeD(vec2 p){float d=1e5;for(int i=0;i<4;i++){vec2 a=uP[i],b=uP[i==3?0:i+1],e=b-a;vec2 n=normalize(vec2(-e.y,e.x));d=min(d,dot(p-a,n));}return d;}
  vec4 N(vec2 p){return texture2D(tN,p/uPx);}
  void main(){
    vec2 p=vec2(gl_FragCoord.x,uPx.y-gl_FragCoord.y); float S=uPx.x/1080.; p/=S; // 1080 tabanlı, y aşağı
    float ed=edgeD(p); if(uJag>0.){vec2 d=p-uC;float a=atan(d.y,d.x);ed-=uJag*(.5+.5*sin(a*23.))*60.;}
    if(ed<-uBrd*.5)discard; vec2 fp=gl_FragCoord.xy; vec2 wob=(vec2(vn(p*.028+uSd*7.),vn(p*.028+40.+uSd*5.))-.5)*2.6*S;
    vec2 q=fp+wob; vec4 n0=N(q); vec4 c0=texture2D(tC,(q+vec2(2.2,1.4)*S)/uPx); vec4 l0=texture2D(tC,q/uPx); float id0=n0.w;
    // hatlar
    float ln=0.,lt=0.; float r=uLn*S*(.75+.6*vn(p*.02+3.)); 
    for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 o=vec2(cos(a),sin(a));vec4 nb=N(q+o*r);float dz=abs(nb.z-n0.z)/max(.4,min(nb.z,n0.z));if(abs(nb.w-id0)>.0015){ln=1.;} if(dz>.045)ln=1.;vec4 nc=N(q+o*r*.62);if(dot(nc.xy-n0.xy,nc.xy-n0.xy)>.22&&abs(nc.w-id0)<.0015)lt=1.;}
    vec3 ink=vec3(${INK.join(',')}); vec3 col; vec2 d=p-uC; float an=atan(d.y,d.x),rd=length(d);
    bool bg=id0<.0015;
    // arka planlar
    vec3 b=uBg1; if(uMode<.5){float k=clamp(1.-p.y/1500.,0.,1.);b=mix(uBg1,uBg2,dots(p,k*.9,uDot*1.7));}
    else if(uMode<1.5){b=mix(uBg2,uBg1,dots(p,clamp(1.3-rd/760.,0.,1.),uDot*2.));float w=h1(floor(an*30.));if(w>.72&&rd>430.+400.*h1(floor(an*30.)+5.))b=ink;}
    else if(uMode<2.5){b=mix(uBg1,uBg2,dots(p,clamp(rd/1100.,0.,1.),uDot*1.8));float k=floor(an*46.);float w=h1(k);float f=abs(fract(an*46.)-.5);if(w>.55&&rd>360.+520.*h1(k+9.)&&f<.42*clamp((rd-300.)/700.,0.,1.))b=mix(vec3(1.),uBg1,.08);}
    else if(uMode<3.5){float k=an*22./6.2832*1.;float st=step(.5,fract(k*1.));b=mix(uBg1,uBg2,st);b=mix(b,vec3(1.,.97,.86),dots(p,clamp(1.05-rd/780.,0.,1.),uDot*2.4));float w=h1(floor(an*60.));if(w>.6&&rd>560.+500.*h1(floor(an*60.)+2.))b=ink;}
    else{float k=fract(an*16./6.2832+uSd*.0);b=mix(uBg1,uBg2,step(.5,k));b=mix(b,vec3(1.,.96,.8),dots(p,clamp(.95-rd/620.,0.,1.),uDot*1.9));}
    if(bg)col=b; else { float L=l0.a; vec3 a=c0.rgb; if(texture2D(tN,(q+vec2(2.2,1.4)*S)/uPx).w<.0015)a=l0.rgb;
      float lum=dot(a,vec3(.3,.59,.11)); vec3 sh=lum<.24?ink:a*vec3(.50,.42,.66); float dk=1.-smoothstep(.04,.62,L);
      col=mix(a,sh,dk>.93?1.:dots(p,dk*.86,uDot)); if(lum<.24){col=mix(a,a*1.7+vec3(.10,.10,.26),dots(p,smoothstep(.35,1.,L)*.55,uDot));if(dk>.9)col=ink;}
      if(L>1.7)col=vec3(1.,.99,.94); }
    float line=max(ln,lt*step(.02,id0)*(id0>.39&&id0<.65?0.:1.)); col=mix(col,ink,line);
    // kurşun kalem taslağı
    float pap=.965+.035*vn(p*.9); vec3 pen=vec3(.975,.955,.90)*pap; float hz=step(.62,fract((p.x+p.y)/15.))*step(l0.a,.18)*(bg?0.:1.); pen=mix(pen,vec3(.50,.63,.80),max(line*.85,hz*.35)*(.65+.35*vn(p*.35)));
    float wipe=smoothstep(-.02,.02,uInk*1.5-.25-((p.x+p.y*.6)/2400.+.16*vn(p*.012)));  if(uInk>=1.)wipe=1.; if(uInk<=0.)wipe=0.;
    col=mix(pen,col,wipe); if(uInk>0.&&uInk<1.)col=mix(col,ink,(1.-abs(wipe-.5)*2.)*.9);
    col=mix(col,vec3(1.),uFl); col=mix(col,ink,smoothstep(uBrd*.5+1.,uBrd*.5-1.,ed));
    gl_FragColor=vec4(col,1.); }`, {});
const pageM = mk({ uR: { value: new THREE.Vector4() }, uPx: { value: v2() }, uS: { value: 1 } }, `uniform vec4 uR;uniform vec2 uPx;uniform float uS;
  float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){vec2 p=vec2(gl_FragCoord.x,uPx.y-gl_FragCoord.y)*1080./uPx.x; vec2 q=mat2(.7071,-.7071,.7071,.7071)*p/26.;float r=sqrt(clamp(.10+.55*p.y/1920.,0.,1.))*.62;vec3 c=mix(vec3(.86,.15,.14),vec3(.60,.05,.13),smoothstep(r+.05,r-.05,length(fract(q)-.5)));
   vec2 a=p-uR.xy,b=uR.zw-p;float d=min(min(a.x,a.y),min(b.x,b.y)); vec2 a2=a-vec2(16.,20.),b2=b+vec2(16.,20.);float d2=min(min(a2.x,a2.y),min(b2.x,b2.y)); if(d2>0.)c=vec3(.09,.05,.09); if(d>0.)c=vec3(.965,.94,.875); gl_FragColor=vec4(c,1.);}`);
const accM = mk({ t: { value: rtF.texture }, w: { value: 1 } }, 'uniform sampler2D t;uniform float w;void main(){gl_FragColor=vec4(texture2D(t,vUv).rgb*w,w);}', ADD);
const finM = mk({ t: { value: rtA.texture }, uSd: { value: 0 } }, `uniform sampler2D t;uniform float uSd;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 c=texture2D(t,vUv).rgb;float g=vn(vUv*vec2(540.,960.))*.5+vn(vUv*vec2(1080.,1920.))*.5;c*=.955+.07*g;gl_FragColor=vec4(c,1.);}`);
const wm = await img('/branding/kapak-logo.png'); await Promise.all(['400 40px Bangers', '400 40px Patrick'].map((f) => document.fonts.load(f, 'İŞĞı1A')));

const live = PAN.map(() => ({})), F = 9; // F: tam sayfaya taşan son kare
const HITS = [[T.hd1, 14], [T.hx1, 22], [T.hmat, 46], [T.rd1, 12], [T.rx1, 16], [T.rhak, 14], [T.sah, 18], [T.d1, 30], [T.a1, 20], [T.c1, 26], [T.e1, 26], [T.sah2, 30], [T.mat, 60], [49.72, 14]];
function pageXf(t) { const [cx, cy, w] = Hold(t); let s = OW / w, ox = OW / 2 - cx * s, oy = OH / 2 - cy * s, A = 0; for (const [t0, a] of HITS) if (t > t0 && t < t0 + 0.4) A += a * Math.exp(-(t - t0) * 9); const f = Math.floor(t * 30); ox += A * Math.sin(f * 2.4); oy += A * Math.cos(f * 3.1); return { s, ox, oy }; }
const grow = (t) => (t < T.ac ? 0 : t < 49.0 ? outBack(clamp((t - T.ac) / 0.26), 0.8) : 1 - ease(seg(49.0, 49.5, t)));
function quadOf(i, X2, t) { const P = PAN[i].q.map(([x, y]) => [X2.ox + x * X2.s, X2.oy + y * X2.s]); if (i !== F) return P; const g = grow(t), F2 = [[-70, -70], [1150, -70], [1150, 1990], [-70, 1990]]; return P.map((p, k) => [lerp(p[0], F2[k][0], g), lerp(p[1], F2[k][1], g)]); }
// panelin kendi zamanı: sırası geçince en iyi anında donar
function panelTime(i, t, tq) { const p = PAN[i]; if (i === 0 && t > 8) return 3.95; if (i === 2) return T.rx0 - 0.3 + 1.1 * seg(p.t0 + 0.25, p.t0 + 1.6, tq); if (i === 7 && t > S[8] + 1) return T.c1 + 0.25; if (i === 8 && t < p.t0) return p.t0 + 0.2; return clamp(tq, p.t0, p.t1); }
function draw(t, ns) {
  const X2 = pageXf(t), tq = Math.floor(t * 12 + 1e-4) / 12, Rf = [[X2.ox, X2.oy], [X2.ox + PW * X2.s, X2.oy + PH * X2.s]], z = clamp(X2.s / 1040, 0.22, 1.1);
  R.setRenderTarget(rtA); R.setClearColor(0, 0); R.clear();
  for (let k = 0; k < ns; k++) {
    pageM.uniforms.uR.value.set(...Rf[0], ...Rf[1]); pageM.uniforms.uPx.value.set(W, H); R.autoClear = false; pass(pageM, rtF);
    for (let i = 0; i < PAN.length; i++) {
      if (i < F && grow(t) > 0.999 && t > T.ac + 0.3) continue;
      const pn = PAN[i], P = quadOf(i, X2, t), x0 = Math.min(...P.map((p) => p[0])), x1 = Math.max(...P.map((p) => p[0])), y0 = Math.min(...P.map((p) => p[1])), y1 = Math.max(...P.map((p) => p[1])); live[i].P = P; if (x1 < 0 || y1 < 0 || x0 > OW || y0 > OH) continue;
      const ct = panelTime(i, t, tq), s = apply(ct), C = camOf(track(pn.cam, clamp(i === 2 ? tq : i === 0 && t > 8 ? 4.4 : ct, pn.cam[0][0], pn.cam[pn.cam.length - 1][0]))), pw = x1 - x0, ph = y1 - y0; setCam(cam, C, 0, 0, 0, 0, false, pw / ph);
      cam.setViewOffset(pw, ph, -x0 + (jit[k][0] - 0.5) / K, -y0 + (jit[k][1] - 0.5) / K, OW, OH); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(true);
      R.autoClear = true; R.setClearColor(0, 0); R.setRenderTarget(rtG); R.render(scene, cam); live[i].m = cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse); live[i].s = s; live[i].ct = ct; cam.clearViewOffset();
      const u = panM.uniforms, pj = V3.set(...pn.c).applyMatrix4(live[i].m); u.uC.value.set((pj.x * 0.5 + 0.5) * OW, (0.5 - pj.y * 0.5) * OH);
      P.forEach((p, j) => u.uP.value[j].set(...p)); u.uPx.value.set(W, H); u.uBg1.value.set(...hex(pn.bg[0])); u.uBg2.value.set(...hex(pn.bg[1])); u.uMode.value = pn.bg[2]; const z2 = i === F ? lerp(z, 1.05, clamp(grow(t))) : z; u.uLn.value = 3.6 * Math.pow(z2, 0.75); u.uDot.value = 13 * Math.pow(z2, 0.6); u.uBrd.value = 13 * Math.pow(z2, 0.8); u.uSd.value = (Math.floor(tq * 6 + 1e-3) * 0.37) % 5; u.uInk.value = i === 0 ? 1 : clamp((t - pn.t0 + 0.02) / 0.42); u.uFl.value = (i === F && t > T.mat && t < T.mat + 0.07) || (i === 0 && t > T.hmat && t < T.hmat + 0.07) ? 1 : 0; u.uJag.value = i === F ? clamp(grow(t)) * (1 - clamp((grow(t) - 0.6) / 0.4)) : 0;
      R.autoClear = false; pass(panM, rtF); R.autoClear = true;
    }
    accM.uniforms.w.value = 1 / ns; R.autoClear = false; pass(accM, rtA); R.autoClear = true;
  }
  pass(finM, null); X.imageSmoothingQuality = 'high'; X.drawImage(R.domElement, 0, 0, OW, OH); hud(t, X2, z);
}
// ---------------------------------------------------------------- harf işleri
function burst(x, y, r1, r2, n, rot, fill, lw, seed) { const r = rng(seed); X.save(); X.translate(x, y); X.rotate(rot); X.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * 6.283, q = (i % 2 ? r2 : r1) * (0.86 + r() * 0.28); X.lineTo(Math.cos(a) * q * 1.35, Math.sin(a) * q); } X.closePath(); X.fillStyle = '#120e18'; X.translate(lw, lw * 1.2); X.fill(); X.translate(-lw, -lw * 1.2); X.fillStyle = fill; X.fill(); X.lineWidth = lw; X.lineJoin = 'miter'; X.strokeStyle = '#120e18'; X.stroke(); X.restore(); }
function sfx(x, y, txt, px, rot, fill, k, o = {}) { if (k <= 0) return; X.save(); X.translate(x, y); X.rotate(rot); X.scale(k, k * (o.sy || 1)); X.transform(1, 0, -0.14, 1, 0, 0); X.font = `400 ${px}px Bangers`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round'; X.letterSpacing = px * 0.03 + 'px'; X.strokeStyle = '#120e18'; X.lineWidth = px * 0.2; X.strokeText(txt, px * 0.05, px * 0.06); X.strokeText(txt, 0, 0); X.lineWidth = px * 0.07; X.strokeStyle = '#fff'; X.strokeText(txt, 0, 0); X.fillStyle = fill; X.fillText(txt, 0, 0); X.restore(); }
const proj = (i, p) => { const v = V3.set(...p).applyMatrix4(live[i].m); return [(v.x * 0.5 + 0.5) * OW, (0.5 - v.y * 0.5) * OH]; };
function tagBox(x, y, txt, px, k, fill = '#ffe45c') { if (k <= 0) return; X.save(); X.font = `400 ${px}px Bangers`; X.letterSpacing = px * 0.05 + 'px'; X.textBaseline = 'middle'; const w = X.measureText(txt).width + px * 0.8, h = px * 1.45; X.translate(x, y); X.beginPath(); X.rect(-6, -6, (w + 20) * outCubic(clamp(k)), h + 20); X.clip(); X.fillStyle = '#120e18'; X.fillRect(px * 0.1, px * 0.12, w, h); X.fillStyle = fill; X.fillRect(0, 0, w, h); X.lineWidth = Math.max(2, px * 0.09); X.strokeStyle = '#120e18'; X.strokeRect(0, 0, w, h); X.fillStyle = '#120e18'; X.fillText(txt, px * 0.4, h * 0.53); X.restore(); }
function clipPanel(i, f) { const P = live[i].P; if (!P) return; X.save(); X.beginPath(); P.forEach((p) => X.lineTo(...p)); X.closePath(); X.clip(); f(P); X.restore(); }
// kilit ve çarpı simgeleri
function lock(x, y, r) { if (r < 1) return; X.save(); X.translate(x, y); X.lineWidth = r * 0.34; X.strokeStyle = '#120e18'; X.beginPath(); X.arc(0, -r * 0.35, r * 0.48, Math.PI, 0); X.lineTo(r * 0.48, r * 0.1); X.moveTo(-r * 0.48, -r * 0.35); X.lineTo(-r * 0.48, r * 0.1); X.stroke(); X.lineWidth = r * 0.12; X.strokeStyle = '#fff'; X.stroke(); X.fillStyle = '#ffd21f'; X.strokeStyle = '#120e18'; X.lineWidth = r * 0.14; X.beginPath(); X.rect(-r * 0.75, -r * 0.1, r * 1.5, r * 1.1); X.fill(); X.stroke(); X.fillStyle = '#120e18'; X.beginPath(); X.arc(0, r * 0.35, r * 0.2, 0, 7); X.fill(); X.fillRect(-r * 0.08, r * 0.35, r * 0.16, r * 0.4); X.restore(); }
function cross(x, y, r) { if (r < 1) return; X.save(); X.translate(x, y); X.rotate(0.08); X.lineCap = 'round'; for (const [w, c] of [[0.62, '#120e18'], [0.42, '#fff'], [0.28, '#e3221a']]) { X.lineWidth = r * w; X.strokeStyle = c; X.beginPath(); X.moveTo(-r * 0.7, -r * 0.7); X.lineTo(r * 0.7, r * 0.7); X.moveTo(r * 0.7, -r * 0.7); X.lineTo(-r * 0.7, r * 0.7); X.stroke(); } X.restore(); }
function hud(t, X2, z) {
  const pop = (t0, d = 0.16) => (t < t0 ? 0 : outBack(clamp((t - t0) / d), 2.4)), full = grow(t) > 0.999 && t > T.ac + 0.3;
  const show = (i, f) => { const P = live[i].P; if (!P || !live[i].m || (full && i !== F) || t < PAN[i].t0 - 0.05) return; const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]); if (Math.max(...xs) < 0 || Math.min(...xs) > OW || Math.max(...ys) < 0 || Math.min(...ys) > OH) return; const g = i === F ? clamp(grow(t)) : 0, w = xs[1] - xs[0], h = ys[2] - ys[0], u = i === F ? lerp(z, 1, g) : z; clipPanel(i, () => f({ u, at: (a, b) => [lerp(Math.max(xs[0], xs[3]), Math.min(xs[1], xs[2]), a), ys[0] + h * b], tag: (s, t0, c, px = 58) => tagBox(lerp(Math.max(xs[0], xs[3]) + 30 * u, 170, g), lerp(ys[0] + 30 * u, 66, g), s, px * u, pop(t0), c), on: (q, y = 0.1) => { const p = sq(q); return proj(i, [p[0], y, p[1]]); }, w, h })); };
  const fade = (a) => 1 - ss(a, a + 0.12, t);
  show(0, ({ u, at, tag }) => { tag('SONU BU', t < 1 ? -1 : 0, '#ffe45c'); if (t < 8) { const fr = 1 - ss(T.hr0, T.hr0 + 0.1, t); sfx(...at(.74, .15), 'ŞAH!', 170 * u, -0.1, '#ff3d8b', Math.max(t < 0.2 ? 1 : 0, pop(0.02)) * fade(T.hd1 - 0.15)); sfx(...at(.72, .42), 'TAK!', 190 * u, 0.08, '#8ff3ff', pop(T.hd1) * fade(T.hx0 + 0.2)); sfx(...at(.32, .3), 'ÇAT!', 200 * u, -0.14, '#ffe23d', pop(T.hx1) * fade(T.hmat - 0.1)); sfx(...at(.5, .68), 'MAT!', 380 * u, -0.08, '#ff2a1c', pop(T.hmat, 0.22) * fr, { sy: 1.1 }); } else sfx(...at(.5, .68), 'MAT!', 380 * u, -0.08, '#ff2a1c', 1, { sy: 1.1 }); });
  show(1, ({ u, at, tag }) => { tag('KURAL', S[1] - 0.1, '#ffe45c'); const L = [['1', 'İKİ KARE İLERLER', T.rd0], ['2', 'YAN YANA GELİR', T.rd1 + 0.7], ['3', 'ÇAPRAZ ALINIR', T.rx0]]; L.forEach(([n, s, t0], i) => { const k = pop(t0), p = at(.07, .125 + i * .075); tagBox(p[0] + 74 * u, p[1] + 6 * u, s, 50 * u, k, '#ffffff'); burst(p[0] + 36 * u, p[1] + 42 * u, 40 * u * k, 30 * u * k, 10, i, '#ff2a1c', 6 * u, 3 + i); X.save(); X.font = `400 ${50 * u}px Bangers`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#fff'; if (k > 0.5) X.fillText(n, p[0] + 36 * u, p[1] + 45 * u); X.restore(); }); if (t > T.rx1) sfx(...at(.7, .46), 'ÇAT!', 150 * u, -0.12, '#ffe23d', pop(T.rx1)); });
  show(2, ({ u, at }) => { sfx(...at(.5, .12), 'GEÇERKEN', 205 * u, -0.05, '#ffe23d', pop(T.rad)); sfx(...at(.5, .235), 'ALMA', 235 * u, -0.05, '#ffffff', pop(T.rad + 0.6)); if (t > T.rhak) { const p = at(.5, .69), k = pop(T.rhak, 0.2); burst(p[0], p[1], 330 * u * k, 250 * u * k, 15, 0.05, '#ff2a1c', 9 * u, 6); sfx(p[0], p[1] - 48 * u, 'TEK HAMLELİK', 105 * u, -0.05, '#ffffff', k); sfx(p[0], p[1] + 62 * u, 'HAK!', 130 * u, -0.05, '#ffe23d', k); } });
  show(3, ({ u, tag, on }) => { tag('KAPALI ŞAH', S[3] + 0.5, '#ffe45c'); ['e8', 'f8', 'g8', 'g7', 'g6'].forEach((q, i) => { const p = on(q, [1.15, 1.05, 1.15, 1.3, 0.95][i]); lock(p[0], p[1], 50 * u * pop(T.kilit + i * 0.28)); }); });
  show(4, ({ u, tag, on }) => { tag('VEZİR NÖBETTE', S[4] + 0.1, '#9dffb8'); [['f6', T.qf6], ['e7', T.qe7]].forEach(([q, a]) => { const p = on(q, 0.2); cross(p[0], p[1], 62 * u * pop(a)); }); });
  show(5, ({ u, at, tag }) => { tag('FİL ŞAHI', S[5] + 0.2, '#ffe45c'); sfx(...at(.68, .2), 'ŞAH!', 230 * u, -0.1, '#ff3d8b', pop(T.sah)); });
  show(6, ({ u, at, tag }) => { tag('TEK YASAL HAMLE', S[6] + 0.7, '#ffffff'); sfx(...at(.66, .2), 'GÜM!', 250 * u, 0.08, '#8ff3ff', pop(T.d1 - 0.05)); if (t > T.d1 + 0.35) { const p = at(.08, .66); X.save(); X.translate(...p); X.rotate(-0.05); tagBox(0, 0, 'KAPI KAPALI', 92 * u, pop(T.d1 + 0.35), '#ff3d8b'); X.restore(); } });
  show(7, ({ u, at, tag }) => { tag('FİL ALSA?', S[7] + 0.1, '#8ff3ff'); if (t > S[8] + 1) { sfx(...at(.66, .2), 'KÜT!', 230 * u, 0.1, '#ff3d8b', 1); return; } sfx(...at(.68, .18), 'ÇAT!', 210 * u, -0.12, '#ffe23d', pop(T.a1) * fade(T.c0)); sfx(...at(.66, .2), 'KÜT!', 230 * u, 0.1, '#ff3d8b', pop(T.c1) * fade(T.ar0)); if (t > S[7] + 2.2 && t < T.ar0) { const p = at(.1, .67); X.save(); X.translate(...p); X.rotate(-0.05); tagBox(0, 0, 'KAPI HÂLÂ KAPALI', 78 * u, pop(S[7] + 2.2), '#ff3d8b'); X.restore(); } });
  show(8, ({ u, tag, on, at }) => { tag('YAN YANA', T.yan, '#ffe45c'); if (t > T.yan) sfx(...at(.5, .24), '!', 330 * u, 0.06, '#ff2a1c', pop(T.yan + 0.5)); });
  show(F, ({ u, at, tag, on }) => {
    if (t < T.sah2 + 0.7) sfx(...at(.7, .22), 'ÇAT!', 210 * u, -0.12, '#ffe23d', pop(T.e1 - 0.05) * fade(T.ac)); if (t > T.ac && t < T.sah2) sfx(...at(.5, .2), 'KAPI AÇIK!', 215 * u, -0.06, '#9dffb8', pop(T.ac + 0.1) * fade(T.sah2 - 0.12)); sfx(...at(.5, .18), 'ŞAH!', 300 * u, -0.08, '#ff3d8b', pop(T.sah2) * fade(T.e7 - 0.2));
    if (t > T.e7 && t < T.mat) { [['e6', T.e7 - 0.1], ['e7', T.e7 + 0.05], ['f6', T.e7 + 0.75]].forEach(([q, a]) => { const p = on(q, 0.15); cross(p[0], p[1], 62 * u * pop(a)); }); tag('KAÇIŞ YOK', T.e7, '#9dffb8', 74); }
    if (t > T.mat) sfx(...at(.5, lerp(.5, .69, clamp(grow(t)))), 'ŞAH MAT!', lerp(330 * u, 300, clamp(grow(t))), -0.07, '#ff2a1c', pop(T.mat, 0.22), { sy: 1.2 }); });
  if (t > T.hr0 && t < T.hr1) { X.save(); for (const o of [0, 1]) { X.beginPath(); X.moveTo(400 + o * 130, 860); X.lineTo(530 + o * 130, 775); X.lineTo(530 + o * 130, 945); X.closePath(); X.lineWidth = 34; X.strokeStyle = '#120e18'; X.lineJoin = 'round'; X.stroke(); X.fillStyle = '#ffe23d'; X.fill(); } X.restore(); }
  // anlatım kutusu: tek satır
  const c = curCaption(CH, t); if (c) { X.save(); const L = c.words.map((w) => ({ ...w, u: tr(w.w) })); let px = 104; X.letterSpacing = '3px'; X.font = `400 ${px}px Bangers`; const gp = 26, tw = () => L.reduce((a, w) => a + X.measureText(w.u).width, 0) + gp * (L.length - 1); let w = tw(); if (w > 900) { px *= 900 / w; X.font = `400 ${px}px Bangers`; w = tw(); } const k = outBack(clamp((t - c.t0 + 0.05) / 0.14), 1.6), cy = 1568; X.translate(540, cy); X.rotate(c.i % 2 ? 0.012 : -0.014); X.scale(k, k); const bw = w + 74, bh = 154; X.fillStyle = '#120e18'; X.fillRect(-bw / 2 + 12, -bh / 2 + 14, bw, bh); X.fillStyle = '#fffbe8'; X.fillRect(-bw / 2, -bh / 2, bw, bh); X.lineWidth = 8; X.strokeStyle = '#120e18'; X.strokeRect(-bw / 2, -bh / 2, bw, bh); X.textBaseline = 'middle'; let x = -w / 2; for (const q of L) { const wd = X.measureText(q.u).width, on = t >= q.s - 0.03; X.fillStyle = !on ? '#cfc7b2' : q.c && t >= q.s ? '#e3221a' : t < q.e + 0.02 ? '#e3221a' : '#120e18'; X.fillText(q.u, x, 7); x += wd + gp; } X.restore(); }
  const Lg = ss(49.6, 49.85, t); if (Lg > 0) { X.save(); X.globalAlpha = Lg; const w = 600; X.drawImage(wm, 540 - w / 2, 64, w, w * wm.height / wm.width); X.restore(); X.save(); X.translate(540, 1716); X.rotate(-0.03); X.font = '400 96px Bangers'; X.letterSpacing = '4.8px'; const bw = X.measureText('ABONE OL').width + 96 * 0.8; tagBox(-bw / 2, -70, 'ABONE OL', 96, pop(49.95), '#ffe23d'); X.restore(); } else { X.save(); X.beginPath(); X.arc(86, 106, 54, 0, 7); X.fillStyle = '#120e18'; X.fill(); X.beginPath(); X.arc(82, 101, 50, 0, 7); X.fillStyle = '#e3221a'; X.fill(); X.lineWidth = 6; X.strokeStyle = '#120e18'; X.stroke(); X.drawImage(wm, 20, 20, 285, 400, 56, 66, 50, 70); X.restore(); }
}
publish(draw);
