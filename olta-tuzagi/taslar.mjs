// Taşlar: siyah lake ve porselen, krom bilezik. Alınan taş ağır çekimde parçalanır; hamlenin izi donmuş görüntülerdir.
import * as THREE from 'three';
import * as Y from './hikaye.mjs';
import { U, isikYamasi, zar } from './set.mjs';
const { XZ, MOVES, smooth, clamp, lerp } = Y;
const [META, BIN] = await Promise.all([fetch('./model/taslar.json').then((r) => r.json()), fetch('./model/taslar.bin').then((r) => r.arrayBuffer())]);
function sekil(m, corba) { // köşe başına 8 sayı: konum 3, normal 3, metal, ortam gölgesi (kırıkta: iç yüz)
  const b = new THREE.InterleavedBuffer(new Float32Array(BIN, m.v[0], m.v[1] * 8), 8), g = new THREE.BufferGeometry(); [['position', 3, 0], ['normal', 3, 3], ['aG', 1, 6], ['aO', 1, 7]].forEach(([ad, n, o]) => g.setAttribute(ad, new THREE.InterleavedBufferAttribute(b, n, o)));
  if (!corba) g.setIndex(new THREE.BufferAttribute(new Uint32Array(BIN, m.i[0], m.i[1]), 1)); return g;
}
const GOVDE = { w: { color: '#f4efe6', roughness: 0.26, envMapIntensity: 0.55 }, b: { color: '#09090c', roughness: 0.16, envMapIntensity: 1.25 } };
function malzeme(renk, kirik) {
  const m = new THREE.MeshStandardMaterial({ ...GOVDE[renk], side: kirik ? THREE.DoubleSide : THREE.FrontSide });
  m.onBeforeCompile = (sh) => {
    isikYamasi(sh, kirik ? '1.0' : 'vO'); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aG,aO; varying float vG,vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=aG; vO=aO;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG,vO; uniform vec3 uKoyu; uniform sampler2D uKare; uniform float uKis;')
      .replace('#include <color_fragment>', `float met=smoothstep(0.45,0.55,vG); ${kirik ? `met*=1.0-vO; diffuseColor.rgb=mix(diffuseColor.rgb,${renk === 'b' ? 'vec3(0.050,0.047,0.050)+uFon*0.05' : 'vec3(0.86,0.82,0.76)'},vO);` : `diffuseColor.rgb*=mix(${renk === 'w' ? 'mix(uKoyu,vec3(0.45),0.5)' : 'vec3(0.5)'},vec3(1.0),smoothstep(0.05,0.85,vO));`} diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.86,0.84,0.82),met);`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(${kirik ? 'mix(roughness,0.42,vO)' : 'roughness'},0.12,met);`).replace('#include <metalnessmap_fragment>', 'float metalnessFactor=met;')
      .replace('#include <opaque_fragment>', `{ float fr=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),3.5); outgoingLight+=fr*(uFon*0.8+0.10)*${renk === 'b' ? '0.75' : '0.20'}; outgoingLight*=1.0-uKis*(1.0-texelFetch(uKare,ivec2(clamp(floor(vDw.xz+4.0),0.0,7.0)),0).g)*0.52; }\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => `t${renk}${kirik ? 'k' : ''}`; return m;
}
const AT_YONU = { f6: 3.35, b8: 3.35, g1: 0.2, b1: 0.2 }; // atlar yandan görünür: siluet uzaktan tanınır
AT_YONU.f3 = AT_YONU.g1;
const bakis = (p) => (p.type === 'n' ? AT_YONU[p.home] : p.type === 'b' ? (p.color === 'b' ? -0.7 : 2.4) : 0);
// kameranın dibinde kalıp görüntüyü kapatan taşlar o çekimde setten alınır
const YAKIN = 2.5, gizli = Y.CEKIM.map((c, no) => { const goz = [c.at, (Y.CEKIM[no + 1]?.at ?? Y.T) - 1e-3].map((t) => { const k = Y.kamera(t, no), az = k.az * Math.PI / 180, el = k.el * Math.PI / 180; return [k.x + k.d * Math.sin(az) * Math.cos(el), k.y + k.d * Math.sin(el), k.z + k.d * Math.cos(az) * Math.cos(el)]; }); return (p, s) => { const q = Y.pose(p, s); return !q.air && goz.some((g) => Math.hypot(g[0] - q.x, g[1] - 0.8, g[2] - q.z) < YAKIN); }; });
const DT = 1 / 120, OMUR = 1.1;
function yorunge(k, g, p, m, r) {
  const A = XZ(m.from), B = XZ(m.to), l = Math.hypot(B.x - A.x, B.z - A.z), dx = (B.x - A.x) / l, dz = (B.z - A.z) / l, n = Math.ceil(OMUR / DT) + 2, iz = new Float32Array(n * 7), poz = g.attributes.position, uc = []; for (let i = 0; i < poz.count; i += Math.max(1, Math.floor(poz.count / 24))) uc.push(new THREE.Vector3(poz.getX(i), poz.getY(i), poz.getZ(i)));
  const Yk = new THREE.Vector3(0, 1, 0), c = new THREE.Vector3(...k.c).applyAxisAngle(Yk, p.yaw), P = new THREE.Vector3(B.x + c.x, c.y, B.z + c.z), yakin = Math.exp(-((c.y - Y.heightOf(p) * 0.55) ** 2) / 0.2), it = 0.9 + 3.4 * yakin * r(), V = new THREE.Vector3(dx * it + c.x * 4.6 + (r() - 0.5) * 1.6, 0.8 + 3.0 * yakin * r() + c.y * 1.9, dz * it + c.z * 4.6 + (r() - 0.5) * 1.6).multiplyScalar(m.fast ? 0.75 : 1), w = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(19), Q = new THREE.Quaternion().setFromAxisAngle(Yk, p.yaw), dq = new THREE.Quaternion(), e = new THREE.Vector3();
  for (let i = 0; i < n; i++) { P.toArray(iz, i * 7); Q.toArray(iz, i * 7 + 3); V.y -= 9.2 * DT; P.addScaledVector(V, DT); const h = w.length(); if (h > 0.01) Q.premultiply(dq.setFromAxisAngle(e.copy(w).divideScalar(h), h * DT)); let alt = 9; uc.forEach((q) => { alt = Math.min(alt, e.copy(q).applyQuaternion(Q).y); }); if (P.y + alt < 0.002) { P.y = 0.002 - alt; if (V.y < 0) V.y *= -0.32; V.x *= 0.82; V.z *= 0.82; w.multiplyScalar(0.72); } }
  return { iz, n };
}
export function taslarKur(sahne) {
  const taslar = Y.buildPieces(Y.FEN); taslar.forEach((p) => { p.yaw = bakis(p); }); const golgeM = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const aynaM = Object.fromEntries(['w', 'b'].map((c) => { const m = new THREE.MeshStandardMaterial({ ...GOVDE[c], roughness: 0.3 }); m.onBeforeCompile = (sh) => isikYamasi(sh, '1.0'); m.customProgramCacheKey = () => 'ayna'; return [c, m]; })), gruplar = [];
  for (const renk of 'wb') for (const tur of 'prnbqk') { const liste = taslar.filter((p) => p.type === tur && p.color === renk), lo = sekil(META[tur].lo), n = liste.length, ana = new THREE.InstancedMesh(sekil(META[tur]), malzeme(renk), n), golge = new THREE.InstancedMesh(lo, golgeM, n), ayna = new THREE.InstancedMesh(lo, aynaM[renk], n); ayna.instanceMatrix = golge.instanceMatrix; ayna.layers.set(1); ana.receiveShadow = golge.castShadow = true; golge.renderOrder = -4; [ana, golge, ayna].forEach((m) => { m.frustumCulled = false; sahne.add(m); }); gruplar.push({ liste, ana, golge }); }
  const r = zar(5), enkaz = taslar.filter((p) => p.gone && META[p.type].kirik).map((p) => { const mat = malzeme(p.color, true); return { m: p.gone, parca: META[p.type].kirik.map((k) => { const g = sekil(k, true), mesh = new THREE.Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = mesh.visible = false; sahne.add(mesh); return { mesh, ...yorunge(k, g, p, p.gone, r), sol: 0.62 + 0.25 * r() }; }) }; });
  // hamle imgesi: yol boyunca donmuş görüntüler
  const KOPYA = 7, imgeM = (renk) => new THREE.ShaderMaterial({ transparent: true, uniforms: { ...U, k: { value: 0 } }, vertexShader: 'varying vec3 n,v; void main(){ vec4 p=modelViewMatrix*vec4(position,1.0); n=normalMatrix*normal; v=-p.xyz; gl_Position=projectionMatrix*p; }', fragmentShader: `varying vec3 n,v; uniform float k; void main(){ float f=1.0-abs(dot(normalize(n),normalize(v))); gl_FragColor=vec4(${renk === 'b' ? 'vec3(0.012)' : 'vec3(0.96,0.93,0.88)'},k*(${renk === 'b' ? '0.34+0.66' : '0.22+0.78'}*pow(f,1.6))); }` });
  const imge = MOVES.filter((m) => m.style !== 'push').map((m) => { const p = taslar.find((q) => q.moves.includes(m)), g = sekil(META[p.type]), n = m.fast ? 4 : KOPYA; return { m, p, kopya: Array.from({ length: n }, (_, i) => { const q = new THREE.Mesh(g, imgeM(p.color)); q.frustumCulled = q.visible = false; q.renderOrder = 5 + i; sahne.add(q); return q; }) }; });
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), P2 = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), BIR = new THREE.Vector3(1, 1, 1), YOK = new THREE.Matrix4().makeScale(0, 0, 0), eks = new THREE.Vector3(), fr = new THREE.Frustum(), kure = new THREE.Sphere();
  const don = (p, q) => { Q.setFromAxisAngle(eks.set(0, 1, 0), p.yaw); if (q.lean) Q.premultiply(Q2.setFromAxisAngle(eks.set(q.dz, 0, -q.dx), q.lean)); return Q; };
  return { taslar, guncelle(s, cam, no) {
    fr.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    gruplar.forEach(({ liste, ana, golge }) => { let n = 0; liste.forEach((p, k) => { if ((p.gone && s >= p.gone.land) || gizli[no](p, s)) { golge.setMatrixAt(k, YOK); return; } const q = Y.pose(p, s); M.compose(P.set(q.x, q.y, q.z), don(p, q), BIR); golge.setMatrixAt(k, M); kure.center.set(q.x, q.y + 0.6, q.z); kure.radius = 1.15; if (fr.intersectsSphere(kure)) ana.setMatrixAt(n++, M); }); ana.count = n; ana.instanceMatrix.needsUpdate = golge.instanceMatrix.needsUpdate = true; });
    enkaz.forEach((e) => { const a = Y.debrisAge(e.m, s, no < 2), var_ = a >= 0 && a < OMUR; e.parca.forEach((d) => { const f = 1 - smooth(a, d.sol - 0.15, d.sol + 0.1); d.mesh.visible = var_ && f > 0.01; if (!d.mesh.visible) return; const x = Math.min(d.n - 2, a / DT), i = Math.floor(x), u = x - i; d.mesh.position.copy(P.fromArray(d.iz, i * 7).lerp(P2.fromArray(d.iz, i * 7 + 7), u)); d.mesh.quaternion.copy(Q.fromArray(d.iz, i * 7 + 3).slerp(Q2.fromArray(d.iz, i * 7 + 10), u)); d.mesh.scale.setScalar(f); }); });
    imge.forEach(({ m, p, kopya }) => { const n = kopya.length; kopya.forEach((q, i) => { const ts = lerp(m.launch, m.land, (i + 0.5) / (n + 0.4)), a = s - ts, k = a < 0.02 ? 0 : 0.62 * (0.45 + 0.55 * i / n) * (1 - smooth(s, m.land + 0.02 + 0.05 * i, m.land + 0.26 + 0.07 * i)); q.visible = k > 0.01 && s < m.land + 1; if (!q.visible) return; const o = Y.pose(p, ts); q.position.set(o.x, o.y, o.z); q.quaternion.copy(don(p, o)); q.material.uniforms.k.value = k; }); });
  } };
}
