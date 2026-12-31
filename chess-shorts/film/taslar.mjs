// Taşlar: siyah lake ve porselen, krom bilezik. Taşlar hep dimdik durur; hareket eden taş iz bırakmaz. Alınan taş: alis.mjs.
import * as THREE from 'three';
import * as Y from './hikaye.mjs';
import { U, isikYamasi, zar } from './set.mjs';
import { alisKur } from './alis.mjs';
const { XZ, MOVES, smooth, clamp, lerp } = Y;
const [META, BIN] = await Promise.all([fetch('./model/taslar.json').then((r) => r.json()), fetch('./model/taslar.bin').then((r) => r.arrayBuffer())]);
function sekil(m) { // köşe başına 8 sayı: konum 3, normal 3, metal, ortam gölgesi (kırıkta: iç yüz)
  const b = new THREE.InterleavedBuffer(new Float32Array(BIN, m.v[0], m.v[1] * 8), 8), g = new THREE.BufferGeometry(); [['position', 3, 0], ['normal', 3, 3], ['aG', 1, 6], ['aO', 1, 7]].forEach(([ad, n, o]) => g.setAttribute(ad, new THREE.InterleavedBufferAttribute(b, n, o)));
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(BIN, m.i[0], m.i[1]), 1)); return g;
}
const GOVDE = { w: { color: '#f4efe6', roughness: 0.26, envMapIntensity: 0.55 }, b: { color: '#09090c', roughness: 0.16, envMapIntensity: 1.25 } };
function malzeme(renk) {
  const m = new THREE.MeshStandardMaterial({ ...GOVDE[renk] });
  m.onBeforeCompile = (sh) => {
    isikYamasi(sh, 'vO'); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aG,aO; varying float vG,vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=aG; vO=aO;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG,vO; uniform vec3 uKoyu; uniform sampler2D uKare; uniform float uKis;')
      .replace('#include <color_fragment>', `float met=smoothstep(0.45,0.55,vG); diffuseColor.rgb*=mix(${renk === 'w' ? 'mix(uKoyu,vec3(0.45),0.5)' : 'vec3(0.5)'},vec3(1.0),smoothstep(0.05,0.85,vO)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.86,0.84,0.82),met);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,0.12,met);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=met;')
      .replace('#include <opaque_fragment>', `{ float fr=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),3.5); outgoingLight+=fr*(uFon*0.8+0.10)*${renk === 'b' ? '0.75' : '0.20'}; outgoingLight*=1.0-uKis*(1.0-texelFetch(uKare,ivec2(clamp(floor(vDw.xz+4.0),0.0,7.0)),0).g)*0.52; }\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => `t${renk}`; return m;
}
const bakis = (p) => { const bizim = p.color === Y.SEN; return p.type === 'n' ? (bizim ? 3.35 : 0.2) : p.type === 'b' ? (bizim ? -0.7 : -2.4) : 0; }; // atlar yandan görünür: siluet uzaktan tanınır
// kameranın dibinde kalıp görüntüyü kapatan taşlar o çekimde setten alınır
const YAKIN = 2.5, gizli = Y.CEKIM.map((c, no) => { const goz = [c.at, (Y.CEKIM[no + 1]?.at ?? Y.T) - 1e-3].map((t) => { const k = Y.kamera(t, no), az = k.az * Math.PI / 180, el = k.el * Math.PI / 180; return [k.x + k.d * Math.sin(az) * Math.cos(el), k.y + k.d * Math.sin(el), k.z + k.d * Math.cos(az) * Math.cos(el)]; }); return (p, s) => { const q = Y.pose(p, s); return !q.air && goz.some((g) => Math.hypot(g[0] - q.x, g[1] - 0.8, g[2] - q.z) < (c.yakin ?? YAKIN)); }; });
// mat ve terfi tozu: taş basınca dibinden birkaç yumuşak bulut kısa süre yayılıp söner
function tozKur(sahne, r) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.5, 'rgba(255,255,255,0.35)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); const doku = new THREE.CanvasTexture(c), N = 14, SURE = 0.55;
  const l = Array.from({ length: N }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: doku, transparent: true, depthWrite: false, opacity: 0 })); m.visible = false; m.renderOrder = 3; sahne.add(m); return { m, a: (i + 0.8 * r()) / N * 2 * Math.PI, h: 0.6 + 0.8 * r(), y: 0.05 + 0.22 * r(), b: 0.28 + 0.34 * r() }; });
  return { guncelle(s) { const h = MOVES.filter((m) => (m.mate || m.san.includes('=')) && s >= m.land && s < m.land + SURE).at(-1), u = h ? (s - h.land) / SURE : 1, k = 1 - (1 - u) ** 3, B = h && XZ(h.to), guc = h ? 0.7 + 0.5 * h.amp : 0;
    l.forEach((q) => { q.m.visible = !!h; if (!h) return; const uz = 0.24 + 0.62 * k * q.h * guc; q.m.position.set(B.x + Math.cos(q.a) * uz, 0.04 + q.y * k, B.z + Math.sin(q.a) * uz); q.m.scale.setScalar(q.b * (0.5 + 1.1 * k) * guc); q.m.material.opacity = 0.34 * (1 - u) ** 1.6 * smooth(u, 0, 0.06); q.m.material.color.setRGB(U.uAcik.value.x * 0.5 + 0.5, U.uAcik.value.y * 0.5 + 0.5, U.uAcik.value.z * 0.5 + 0.5); }); } };
}
export const tekTas = (tur, renk) => new THREE.Mesh(sekil(META[tur]), malzeme(renk)); // tahta dışında tek taş (abone.mjs)
export function taslarKur(sahne) {
  const taslar = Y.buildPieces(Y.FEN); taslar.forEach((p) => { p.yaw = bakis(p); }); const golgeM = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const aynaM = Object.fromEntries(['w', 'b'].map((c) => { const m = new THREE.MeshStandardMaterial({ ...GOVDE[c], roughness: 0.3 }); m.onBeforeCompile = (sh) => { isikYamasi(sh, '1.0'); // havalanan taşın yansıması söner; tahtada silüet gezmez
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vYuk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYuk=instanceMatrix[3].y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vYuk;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\n{ float k=1.0-smoothstep(0.0,0.22,vYuk); if(k<0.01) discard; gl_FragColor*=k; }'); }; m.customProgramCacheKey = () => 'ayna'; return [c, m]; })), gruplar = [];
  for (const renk of 'wb') for (const tur of 'prnbqk') { const liste = taslar.filter((p) => p.type === tur && p.color === renk); if (!liste.length) continue; const lo = sekil(META[tur].lo), n = liste.length, ana = new THREE.InstancedMesh(sekil(META[tur]), malzeme(renk), n), golge = new THREE.InstancedMesh(lo, golgeM, n), ayna = new THREE.InstancedMesh(lo, aynaM[renk], n); ayna.instanceMatrix = golge.instanceMatrix; ayna.layers.set(1); ana.receiveShadow = golge.castShadow = true; golge.renderOrder = -4; [ana, golge, ayna].forEach((m) => { m.frustumCulled = false; sahne.add(m); }); gruplar.push({ liste, ana, golge }); }
  const r = zar(5);
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), P2 = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), BOY = Object.fromEntries(Object.entries(Y.OLCEK).map(([k, v]) => [k, new THREE.Vector3(v, v, v)])), YOK = new THREE.Matrix4().makeScale(0, 0, 0), eks = new THREE.Vector3(), fr = new THREE.Frustum(), kure = new THREE.Sphere();
  const don = (p, q) => { Q.setFromAxisAngle(eks.set(0, 1, 0), p.yaw + q.yaw); return Q; };
  const toz = tozKur(sahne, r), alis = alisKur(sahne, taslar, malzeme, (p) => sekil(META[p.type]));
  return { taslar, guncelle(s, cam, no) {
    fr.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    gruplar.forEach(({ liste, ana, golge }) => { let n = 0; liste.forEach((p, k) => { if (!Y.tahtada(p, s) || gizli[no](p, s)) { golge.setMatrixAt(k, YOK); return; } const q = Y.pose(p, s); don(p, q); P.set(q.x, q.y, q.z); M.compose(P, Q, BOY[p.type]); golge.setMatrixAt(k, M); kure.center.set(q.x, q.y + 0.6, q.z); kure.radius = 1.15; if (fr.intersectsSphere(kure)) ana.setMatrixAt(n++, M); }); ana.count = n; ana.instanceMatrix.needsUpdate = golge.instanceMatrix.needsUpdate = true; });
    toz.guncelle(s); alis.guncelle(s);
  } };
}
