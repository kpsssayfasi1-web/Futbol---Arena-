// Sahne: taş teras, tahta, taşlar, deniz, misina. Işık her karede hesaplanır; yumuşak gölge ve kenarlar alt karelerden birikir.
import * as THREE from 'three';
import * as H from './hikaye.mjs';
import { ORTAK, ARKA, TAS, TASV, YERV, TAHTA, TERAS } from './gl.mjs';
const { clamp, smooth, lerp } = H, V3 = (a) => new THREE.Vector3(...a), rad = Math.PI / 180, FOV = 46;
const hex = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
// sabah, öğleden sonra, gün batımı, alacakaranlık, gece
const GUN = {
  sun: [[.70, .66, .42], [-.18, .84, .46], [-.74, .40, -.30], [-.50, .72, -.22], [.34, .72, -.46]],
  sunC: [[2.75, 2.08, 1.42], [2.95, 2.36, 1.62], [3.5, 1.52, .58], [1.30, .82, .92], [1.02, 1.12, 1.42]],
  zen: [[.07, .24, .60], [.04, .21, .64], [.13, .15, .36], [.055, .075, .23], [.014, .030, .095]],
  hor: [[.74, .62, .56], [.40, .62, .84], [1.05, .40, .17], [.58, .23, .30], [.062, .100, .21]],
  gnd: [[.27, .22, .17], [.30, .26, .20], [.30, .16, .11], [.13, .10, .14], [.045, .058, .10]],
  glow: [[.70, .46, .28], [.30, .28, .22], [1.6, .66, .20], [.62, .26, .20], [0, 0, 0]],
  disc: [[5, 3.8, 2.6], [5, 4.6, 3.6], [6, 2.6, .8], [1.4, .5, .3], [0, 0, 0]],
  seaD: [[.008, .055, .12], [.006, .07, .15], [.018, .035, .085], [.010, .020, .060], [.004, .011, .032]],
  seaS: [[.018, .15, .22], [.015, .18, .27], [.06, .07, .13], [.030, .045, .11], [.010, .026, .062]],
  gece: [0, 0, 0, .25, 1], fen: [0, 0, .12, .8, 1], poz: [.94, .86, .96, 1.30, 1.40], sh: [1, 1, 1, .8, .92],
};
const ara = (k, g) => { const i = Math.min(3, Math.floor(g)), u = g - i, a = GUN[k][i], b = GUN[k][i + 1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u); };

export async function kur(renderer, W, HH) {
  const meta = await (await fetch('model/taslar.json')).json(), buf = await (await fetch('model/taslar.bin')).arrayBuffer(), geo = {};
  for (const [k, m] of Object.entries(meta)) { // z yukarı -> y yukarı; at siyahın gözünden ileri bakar
    const f = new Float32Array(buf, m.off, m.v * 7), idx = new Uint32Array(buf.slice(m.off + m.v * 28, m.off + m.v * 28 + m.t * 12)), P = new Float32Array(m.v * 3), N = new Float32Array(m.v * 3), A = new Float32Array(m.v);
    for (let i = 0; i < m.v; i++) { const o = i * 7; P.set([f[o], f[o + 2], -f[o + 1]], i * 3); N.set([f[o + 3], f[o + 5], -f[o + 4]], i * 3); A[i] = f[o + 6]; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('ao', new THREE.BufferAttribute(A, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1)); geo[k] = g;
  }
  const RT = (w, h, ek = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...ek });
  const shRT = new THREE.WebGLRenderTarget(2048, 2048, { depthTexture: new THREE.DepthTexture(2048, 2048, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const kare = RT(W, HH), birikim = RT(W, HH, { depthBuffer: false }), ayna = RT(W >> 1, HH >> 1), aoRT = new THREE.WebGLRenderTarget(512, 512, { depthBuffer: false });
  const U = { uSun: { value: V3([0, 1, 0]) }, uKam: { value: V3([0, 0, 0]) }, uGece: { value: 0 }, uT: { value: 0 }, uTohum: { value: 0 }, uSh: { value: shRT.depthTexture }, uShM: { value: new THREE.Matrix4() }, uShOn: { value: 1 },
    uMis: { value: new THREE.Vector4() }, uMisC: { value: V3([0, 0, 0]) }, uNabiz: { value: new THREE.Vector2() }, uFen: { value: [new THREE.Vector4(-6.1, .75, -5.6, 1), new THREE.Vector4(6.1, .75, -5.6, 1)] }, uFenC: { value: V3([0, 0, 0]) } };
  for (const k of ['uSunC', 'uZen', 'uHor', 'uGnd', 'uGlow', 'uDisc']) U[k] = { value: V3([0, 0, 0]) };
  const mat = (vs, fs, u = {}, ek = {}) => new THREE.ShaderMaterial({ uniforms: { ...U, ...u }, vertexShader: vs, fragmentShader: ORTAK + fs, ...ek });
  const scene = new THREE.Scene(), pieces = new THREE.Group(), set = new THREE.Group(); scene.add(set, pieces);
  // --- arka plan: gök ve deniz
  const arkaM = mat('varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }', ARKA, { uGeri: { value: new THREE.Matrix4() }, uYan: { value: 0 }, uAy: { value: V3([-.17, .118, -1]).normalize() }, uSeaD: { value: V3([0, 0, 0]) }, uSeaS: { value: V3([0, 0, 0]) } }, { depthFunc: THREE.LessEqualDepth, depthWrite: false });
  const arka = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), arkaM); arka.frustumCulled = false; arka.renderOrder = 9; scene.add(arka);
  // --- tahta ve teras
  const tuval = document.createElement('canvas'); tuval.width = tuval.height = 2048; const isTex = new THREE.CanvasTexture(tuval); isTex.anisotropy = 4; isTex.premultiplyAlpha = false;
  const kutu = (w, h, d, b) => { const s = new THREE.Shape(), x = w / 2, z = d / 2, r = .16; s.moveTo(-x + r, -z); s.lineTo(x - r, -z); s.quadraticCurveTo(x, -z, x, -z + r); s.lineTo(x, z - r); s.quadraticCurveTo(x, z, x - r, z); s.lineTo(-x + r, z); s.quadraticCurveTo(-x, z, -x, z - r); s.lineTo(-x, -z + r); s.quadraticCurveTo(-x, -z, -x + r, -z); const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 8 }); g.rotateX(-Math.PI / 2); g.computeBoundingBox(); g.translate(0, -g.boundingBox.max.y, 0); return g; };
  const tahtaM = mat(YERV, TAHTA, { uAO: { value: aoRT.texture }, uIs: { value: isTex }, uAyna: { value: ayna.texture }, uAynaG: { value: .85 }, uAcik: { value: V3(hex('#d6c09a')) }, uKoyu: { value: V3(hex('#41718c')) }, uKenar: { value: V3(hex('#16283c')) } });
  const tahta = new THREE.Mesh(kutu(9.1, .34, 9.1, .045), tahtaM); set.add(tahta);
  const tasM = (c) => mat(YERV, TERAS, { uTas: { value: V3(hex(c)) } });
  const ayakM = new THREE.Mesh(kutu(9.8, .5, 9.8, .06), tasM('#8a7050')); ayakM.position.y = -.335; set.add(ayakM);
  const zemin = new THREE.Mesh(new THREE.CylinderGeometry(11.2, 11.4, 1.2, 96), tasM('#9a7f5e')); zemin.position.y = -.78 - .6; set.add(zemin);
  const basamak = new THREE.Mesh(new THREE.CylinderGeometry(12.6, 12.8, 1.2, 96), tasM('#8d7455')); basamak.position.y = -1.16 - .6; set.add(basamak);
  // iki fener: gece terasın sıcak ışığı
  const fenerM = new THREE.ShaderMaterial({ uniforms: { k: { value: 0 } }, vertexShader: 'varying vec3 vN; void main(){ vN = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 vN; uniform float k; void main(){ gl_FragColor = vec4(mix(vec3(.75,.70,.62), vec3(1.,.62,.26) * 5., k) * (.55 + .45 * normalize(vN).z), 1.); }' });
  for (const x of [-6.1, 6.1]) { const g = new THREE.Group(); g.position.set(x, -.78, -5.6); const cam = new THREE.Mesh(new THREE.CylinderGeometry(.24, .28, .72, 20), fenerM); cam.position.y = .52; const m = tasM('#2b2f3a');
    const p = (r1, r2, h, y) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 24), m); q.position.y = y; g.add(q); }; p(.36, .40, .16, .08); p(.36, .36, .06, .92); p(.05, .34, .24, 1.07); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, b = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .78, 6), m); b.position.set(Math.cos(a) * .31, .52, Math.sin(a) * .31); g.add(b); } g.add(cam); set.add(g); }
  // --- balıkçı teknesi: ufukta yavaşça süzülür
  const duz = (c) => mat(YERV, 'varying vec3 vP, vN; uniform vec3 uC; void main(){ vec3 n = normalize(vN); vec3 c = uC * (uSunC * (max(dot(n, uSun), 0.) * .8 + .12) + cevre(n)); gl_FragColor = vec4(mix(c, uHor, .22), 1.); }', { uC: { value: V3(hex(c)) } }, { side: THREE.DoubleSide });
  const tekne = new THREE.Group(); { const s = new THREE.Shape(); s.moveTo(-2.6, .75); s.quadraticCurveTo(-2.1, -.35, -.9, -.4); s.lineTo(1.2, -.4); s.quadraticCurveTo(2.5, -.2, 3, 1); s.quadraticCurveTo(0, .3, -2.6, .75); const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelSize: .1, bevelThickness: .3, bevelSegments: 3 }); g.translate(0, 0, -.5); tekne.add(new THREE.Mesh(g, duz('#d9e2e6')));
    const y = new THREE.Shape(); y.moveTo(.2, .9); y.quadraticCurveTo(1.7, 3, .35, 6.2); y.lineTo(-2.3, 1.1); tekne.add(new THREE.Mesh(new THREE.ShapeGeometry(y), duz('#f3e3c8'))); const d = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 6.4, 6), duz('#5a4030')); d.position.set(.3, 3.1, 0); tekne.add(d); }
  scene.add(tekne);
  // --- taşlar
  const RENK = { w: ['#efe2c9', '#d3bf9d', '#8fa3b5', .28], b: ['#0f121c', '#06070c', '#e09a30', .20] };
  const kutle = H.taslariKur().map((p) => {
    const [a, b, m, r] = RENK[p.color], ma = mat(TASV, TAS, { uRenk: { value: V3(hex(a)) }, uAlt: { value: V3(hex(b)) }, uMaden: { value: V3(hex(m)) }, uPur: { value: r }, uYok: { value: 0 }, uSiyah: { value: p.color === 'b' ? 1 : 0 }, uKor: { value: 0 }, uTac: { value: { k: 1.272, q: 1.262, b: 1.165 }[p.type] || 0 }, uBoy: { value: H.BOY[p.type] } });
    const o = new THREE.Mesh(geo[p.type], ma); o.matrixAutoUpdate = false; o.userData = p; pieces.add(o); return o;
  });
  // --- alınan taşın köpüğü
  const ALIS = H.MOVES.filter((m) => m.al), KN = 420, kopuk = ALIS.map((m) => { const o = kutle.find((x) => x.userData.gone && x.userData.gone.san === m.san && x.userData.gone.kim === m.kim), g = geo[o.userData.type], P = g.attributes.position, N = g.attributes.normal, a = new Float32Array(KN * 3), n = new Float32Array(KN * 3), r = new Float32Array(KN); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < KN; i++) { const j = Math.floor(rnd() * P.count); a.set([P.getX(j), P.getY(j), P.getZ(j)], i * 3); n.set([N.getX(j), N.getY(j), N.getZ(j)], i * 3); r[i] = rnd(); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(a, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(n, 3)); bg.setAttribute('r', new THREE.BufferAttribute(r, 1)); const q = H.XZ(m.al), dx = q.x - H.XZ(m.from).x, dz = q.z - H.XZ(m.from).z, l = Math.hypot(dx, dz);
    const pm = new THREE.ShaderMaterial({ uniforms: { k: { value: 0 }, yer: { value: V3([q.x, 0, q.z]) }, yon: { value: V3([dx / l, 0, dz / l]) }, boy: { value: H.BOY[o.userData.type] }, renk: { value: V3(m.kim === 'sen' ? [1, .82, .55] : [1, .66, .42]) }, olcek: { value: HH } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float r; uniform float k, boy, olcek; uniform vec3 yer, yon; varying float vA; void main(){ float d = (1. - position.y / boy) * .22 + r * .45; float a = clamp((k - d) / .75, 0., 1.); vec3 p = position + yer + normal * a * (.15 + .5 * r) + (yon * .9 + vec3(.25, .75, 0.)) * a * a * (.5 + r) ; vA = step(.001, a) * pow(1. - a, 1.6); vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = olcek * .030 * (.35 + r) * (1. - .5 * a) / -v.z; }',
      fragmentShader: 'uniform vec3 renk; varying float vA; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(renk * 1.7, smoothstep(.5, .1, d) * vA); }' });
    const pts = new THREE.Points(bg, pm); pts.frustumCulled = false; pts.userData = m; scene.add(pts); return pts; });
  // --- misina: gergin altın tel, ucunda ışık damlası
  const MN = 90, misG = new THREE.PlaneGeometry(1, 1, MN, 6), misM = new THREE.ShaderMaterial({ uniforms: { b: { value: 0 }, u: { value: 0 }, g: { value: 0 }, ti: { value: 0 }, nb: { value: new THREE.Vector2() }, ka: { value: 0.02 } }, side: THREE.DoubleSide,
    vertexShader: 'uniform float b, u, ti, ka; varying float vZ; void main(){ float k = position.x + .5, a = uv.y * 6.28318; float z = mix(b, u, k); vec3 p = vec3(-3.5, .40, z) + ti * sin(k * 3.14159) * vec3(1., .45, 0.) + ka * vec3(cos(a), sin(a), 0.); vZ = z; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }',
    fragmentShader: 'uniform float g; uniform vec2 nb; varying float vZ; void main(){ gl_FragColor = vec4(vec3(1., .66, .22) * (.55 + 3.4 * g + 12. * nb.y * exp(-pow((vZ - nb.x) * 1.4, 2.))), 1.); }' });
  const tel = new THREE.Mesh(misG, misM); tel.frustumCulled = false; scene.add(tel); const damla = new THREE.Mesh(new THREE.SphereGeometry(.055, 20, 14), new THREE.ShaderMaterial({ uniforms: { g: { value: 0 } }, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float g; void main(){ gl_FragColor = vec4(vec3(1., .74, .34) * (1. + 6. * g), 1.); }' })); scene.add(damla);
  // --- temas gölgesi haritası
  const aoS = new THREE.Scene(), aoK = new THREE.OrthographicCamera(-5, 5, 5, -5, .1, 10); aoK.position.y = 5; aoK.up.set(0, 0, -1); aoK.lookAt(0, 0, 0);
  const aoP = kutle.map((o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.ShaderMaterial({ uniforms: { k: { value: 1 }, y: { value: 0 }, r: { value: { p: .27, r: .32, n: .32, b: .31, q: .35, k: .36 }[o.userData.type] } }, transparent: true, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 p; uniform float k, y, r; void main(){ float d = max(length(p) - r, 0.); float a = k * (.80 * exp(-d * d / (.006 + y * .30)) / (1. + y * 6.) + .34 * exp(-d * 3.4) / (1. + y * 2.)); a *= smoothstep(1.3, .9, length(p)); gl_FragColor = vec4(vec3(1. - min(a, .88)), 1.); }' })); m.rotation.x = -Math.PI / 2; aoS.add(m); return m; });
  const depM = new THREE.ShaderMaterial({ vertexShader: 'varying vec3 vO; void main(){ vO = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'void main(){ gl_FragColor = vec4(1.); }', side: THREE.DoubleSide });
  // --- son işlem
  const qs = new THREE.Scene(), qk = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); qm.frustumCulled = false; qs.add(qm); const QV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const quad = (m, rt) => { qm.material = m; renderer.setRenderTarget(rt); renderer.render(qs, qk); };
  const ekle = new THREE.ShaderMaterial({ uniforms: { a: { value: kare.texture }, k: { value: 1 } }, vertexShader: QV, fragmentShader: 'varying vec2 vUv; uniform sampler2D a; uniform float k; void main(){ gl_FragColor = vec4(min(texture2D(a, vUv).rgb, vec3(14.)) * k, 1.); }', depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
  const bl = [4, 8, 16, 32].map((s) => [RT(Math.ceil(W / s), Math.ceil(HH / s), { depthBuffer: false }), RT(Math.ceil(W / s), Math.ceil(HH / s), { depthBuffer: false })]);
  const esik = new THREE.ShaderMaterial({ uniforms: { a: { value: null }, px: { value: new THREE.Vector2(1 / W, 1 / HH) }, k: { value: 1 } }, vertexShader: QV, fragmentShader: 'varying vec2 vUv; uniform sampler2D a; uniform vec2 px; uniform float k; void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) c += texture2D(a, vUv + (vec2(float(i & 1), float(i >> 1)) * 2. - 1.) * px).rgb * .25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(k > .5 ? c * smoothstep(1.15, 3., l) : c, 1.); }', depthTest: false, depthWrite: false });
  const bulan = new THREE.ShaderMaterial({ uniforms: { a: { value: null }, d: { value: new THREE.Vector2() } }, vertexShader: QV, fragmentShader: 'varying vec2 vUv; uniform sampler2D a; uniform vec2 d; void main(){ vec3 c = texture2D(a, vUv).rgb * .1964; c += (texture2D(a, vUv + d * 1.411).rgb + texture2D(a, vUv - d * 1.411).rgb) * .2969; c += (texture2D(a, vUv + d * 3.294).rgb + texture2D(a, vUv - d * 3.294).rgb) * .0945; c += (texture2D(a, vUv + d * 5.176).rgb + texture2D(a, vUv - d * 5.176).rgb) * .0104; gl_FragColor = vec4(c, 1.); }', depthTest: false, depthWrite: false });
  const son = new THREE.ShaderMaterial({ uniforms: { a: { value: birikim.texture }, b0: { value: bl[0][0].texture }, b1: { value: bl[1][0].texture }, b2: { value: bl[2][0].texture }, b3: { value: bl[3][0].texture }, poz: { value: 1 }, t: { value: 0 }, ge: { value: 0 }, kr: { value: 0 } }, vertexShader: QV, depthTest: false, depthWrite: false,
    fragmentShader: `varying vec2 vUv; uniform sampler2D a, b0, b1, b2, b3; uniform float poz, t, ge, kr; float h(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
    vec3 film(vec3 x){ x = max(x, 0.); return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
    void main(){ vec3 c = texture2D(a, vUv).rgb; c += texture2D(b0, vUv).rgb * .16 + texture2D(b1, vUv).rgb * .15 + texture2D(b2, vUv).rgb * .13 + texture2D(b3, vUv).rgb * .10; vec2 q = vUv - .5; c *= 1. - dot(q, q) * vec3(.55); c = film(c * poz * .80);
      float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, 1.10); c = mix(c, c * c * (3. - 2. * c), .22); c = pow(max(c, 0.), vec3(1. / 2.2)); c = mix(c, c * vec3(.72, .78, .92) + vec3(.02, .03, .05), kr); c += (h(gl_FragCoord.xy + fract(t) * 91.) - .5) * .014; gl_FragColor = vec4(c, 1.); }` });

  const cam = new THREE.PerspectiveCamera(FOV, W / HH, .3, 900), aynaK = new THREE.PerspectiveCamera(), sunK = new THREE.OrthographicCamera(-8.2, 8.2, 8.2, -8.2, 1, 40); aynaK.matrixAutoUpdate = false;
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const eg = new THREE.Matrix4(), ek = new THREE.Vector3();
  function kamKur(t, jx = 0, jy = 0) { const c = H.kamera(t), a = c.az * rad, e = c.el * rad; cam.up.set(0, 1, 0); cam.position.set(c.x + c.d * Math.cos(e) * Math.sin(a), c.y + c.d * Math.sin(e), c.z + c.d * Math.cos(e) * Math.cos(a)); cam.lookAt(c.x, c.y, c.z); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); const P = cam.projectionMatrix.elements; P[9] += 2 * c.kay + jy * 2 / HH; P[8] += jx * 2 / W; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }
  function yerlestir(t) {
    const s = H.hikayeZamani(t); for (const [i, o] of kutle.entries()) { const p = o.userData, d = H.durus(p, s), g = H.gidis(p, s); o.visible = g < 1; if (o.visible) { eg.makeTranslation(d.x, d.y, d.z); if (d.egim) eg.multiply(new THREE.Matrix4().makeRotationAxis(ek.set(d.dz, 0, -d.dx), d.egim)); 
        { const yon = p.type === 'n' ? (p.color === 'b' ? (H.XZ(p.home).x < 0 ? -1.02 : 1.02) : Math.PI + (H.XZ(p.home).x < 0 ? .86 : -.86)) : p.color === 'w' ? Math.PI : 0; if (yon) eg.multiply(new THREE.Matrix4().makeRotationY(yon)); } o.matrix.copy(eg); o.matrixWorldNeedsUpdate = true; }
      o.material.uniforms.uYok.value = g; o.material.uniforms.uKor.value = p.home === 'h8' ? H.misina(s).guc * .8 + (H.nabiz(s) >= 0 ? .8 * (1 - H.nabiz(s) * .5) : 0) : 0; aoP[i].visible = o.visible; aoP[i].position.set(d.x, 0, d.z); aoP[i].material.uniforms.y.value = d.y; aoP[i].material.uniforms.k.value = 1 - clamp(g * 1.6); }
    for (const k of kopuk) { const u = clamp((s - k.userData.land + .06) / 1.25); k.visible = u > 0 && u < 1; k.material.uniforms.k.value = u * 1.3; }
    const m = H.misina(s), n = H.nabiz(s), f = misM.uniforms; f.b.value = 3.5 - .24; f.u.value = m.uc; f.g.value = m.guc; f.ti.value = m.gen; const nz = n < 0 ? 0 : lerp(3.4, -3.3, n), ng = n < 0 ? 0 : 1 - smooth(n, .9, 1) * .6; f.nb.value.set(nz, ng); U.uNabiz.value.set(nz, ng); damla.position.set(-3.5, .40, m.uc); damla.material.uniforms.g.value = m.guc;
    U.uMis.value.set(-3.5, .40, 3.3, m.uc); U.uMisC.value.set(1, .58, .17).multiplyScalar(m.guc * (.28 + .42 * U.uGece.value));
    tekne.position.set(-52 + t * .30, -14.2 + Math.sin(t * .9) * .15, -120); tekne.rotation.z = Math.sin(t * .8) * .03; tekne.scale.setScalar(1.15); return s;
  }
  const goster = (l, v) => l.forEach((o) => { o.visible = v; });
  function ciz(t, N = 6, ORT = .4 / 60) {
    const g = H.gun(t), sun = V3(ara('sun', g)).normalize(); for (const [k, u] of [['sunC', 'uSunC'], ['zen', 'uZen'], ['hor', 'uHor'], ['gnd', 'uGnd'], ['glow', 'uGlow'], ['disc', 'uDisc']]) U[u].value.set(...ara(k, g)); U.uGece.value = ara('gece', g); U.uShOn.value = ara('sh', g); U.uT.value = t; const fg = ara('fen', g) * (1 + .04 * Math.sin(t * 13) + .03 * Math.sin(t * 7.3)); U.uFenC.value.set(1, .52, .20).multiplyScalar(fg * 1.5); fenerM.uniforms.k.value = fg; arkaM.uniforms.uSeaD.value.set(...ara('seaD', g)); arkaM.uniforms.uSeaS.value.set(...ara('seaS', g)); son.uniforms.poz.value = ara('poz', g); son.uniforms.t.value = t; son.uniforms.ge.value = U.uGece.value; son.uniforms.kr.value = 0;
    renderer.autoClear = true; renderer.setRenderTarget(birikim); renderer.setClearColor(0, 1); renderer.clear(); ekle.uniforms.k.value = 1 / N; isTex.needsUpdate = true;
    const tx = new THREE.Vector3().crossVectors(sun, V3([0, 1, 0])).normalize(), ty = new THREE.Vector3().crossVectors(tx, sun);
    for (let i = 0; i < N; i++) {
      const ti = t + ((i + .5) / N - .5) * ORT * 2; kamKur(ti, halton(i + 1, 2) - .5, halton(i + 1, 3) - .5); yerlestir(ti); U.uTohum.value = i * 17.3;
      const a = 2.39996 * i, r = Math.sqrt((i + .5) / N) * lerp(.030, .05, U.uGece.value); U.uSun.value.copy(sun).addScaledVector(tx, Math.cos(a) * r).addScaledVector(ty, Math.sin(a) * r).normalize();
      if (i === 0) { renderer.setClearColor(0xffffff, 1); renderer.setRenderTarget(aoRT); renderer.render(aoS, aoK); renderer.setClearColor(0, 1); }
      // gölge
      goster([arka, tel, damla, tekne, zemin, basamak, ...kopuk], false); const kv = kopuk.map((k) => k.visible); sunK.position.copy(U.uSun.value).multiplyScalar(18); sunK.lookAt(0, 0, 0); sunK.updateMatrixWorld(); sunK.updateProjectionMatrix(); U.uShM.value.multiplyMatrices(sunK.projectionMatrix, sunK.matrixWorldInverse.copy(sunK.matrixWorld).invert()); scene.overrideMaterial = depM; renderer.setRenderTarget(shRT); renderer.render(scene, sunK); scene.overrideMaterial = null;
      // cilalı tahtadaki yansıma
      if (i % 2 === 0) { goster([set], false); goster([tel, damla], true); const F = new THREE.Matrix4().makeScale(1, -1, 1); U.uKam.value.copy(cam.position); U.uKam.value.y *= -1; aynaK.projectionMatrix.copy(cam.projectionMatrix); aynaK.projectionMatrixInverse.copy(cam.projectionMatrixInverse); aynaK.matrixWorld.multiplyMatrices(F, cam.matrixWorld); aynaK.matrixWorldInverse.copy(aynaK.matrixWorld).invert(); aynaK.matrixWorldAutoUpdate = false; pieces.children.forEach((o) => { o.material.side = THREE.BackSide; }); renderer.setClearColor(0, 0); renderer.setRenderTarget(ayna); renderer.render(scene, aynaK); renderer.setClearColor(0, 1); pieces.children.forEach((o) => { o.material.side = THREE.FrontSide; }); }
      goster([arka, tel, damla, tekne, zemin, basamak, set], true); void kv; yerlestir(ti); U.uKam.value.copy(cam.position); arkaM.uniforms.uGeri.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse);
      renderer.setRenderTarget(kare); renderer.render(scene, cam); renderer.autoClear = false; quad(ekle, birikim); renderer.autoClear = true;
    }
    let k = birikim, w = W, h = HH; for (const [j, [p, q]] of bl.entries()) { esik.uniforms.a.value = k.texture; esik.uniforms.px.value.set(1 / w, 1 / h); esik.uniforms.k.value = j ? 0 : 1; quad(esik, p); w = p.width; h = p.height; for (let z = 0; z < 2; z++) { bulan.uniforms.a.value = p.texture; bulan.uniforms.d.value.set(1 / w, 0); quad(bulan, q); bulan.uniforms.a.value = q.texture; bulan.uniforms.d.value.set(0, 1 / h); quad(bulan, p); } k = p; }
    quad(son, null); kamKur(t);
  }
  const ekran = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return [(v.x * .5 + .5) * W, (.5 - v.y * .5) * HH]; };
  return { ciz, tuval, ekran, kamKur };
}
