// Taşlar: biçimler model/taslar.bin (kendi modelimiz), malzeme stile göre. Parlak tahtada altta ayna kopyaları durur.
import * as THREE from 'three';
import * as Y from './hikaye.mjs';
const [META, BIN] = await Promise.all([fetch('./model/taslar.json').then((r) => r.json()), fetch('./model/taslar.bin').then((r) => r.arrayBuffer())]);
const SEKIL = Object.fromEntries(Object.entries(META).map(([k, m]) => { const b = new THREE.InterleavedBuffer(new Float32Array(BIN, m.v[0], m.v[1] * 8), 8), g = new THREE.BufferGeometry(); [['position', 3, 0], ['normal', 3, 3], ['aG', 1, 6], ['aO', 1, 7]].forEach(([ad, n, o]) => g.setAttribute(ad, new THREE.InterleavedBufferAttribute(b, n, o))); g.setIndex(new THREE.BufferAttribute(new Uint32Array(BIN, m.i[0], m.i[1]), 1)); return [k, g]; }));
export const EN = 1.12, boy = (tur) => META[tur].top;
const v3 = (a) => `vec3(${a.map((x) => x.toFixed(3)).join(',')})`;
function malzeme(renk, S, halka, ayna) {
  const o = S.tas[renk], m = new THREE.MeshStandardMaterial({ color: o.color, roughness: o.roughness, envMapIntensity: o.env }); m.userData.par = { value: 1 };
  if (ayna) Object.assign(m, { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { uPar: m.userData.par, uHalka: halka }); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aG,aO; varying float vG,vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=aG; vO=aO;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG,vO; uniform float uPar; uniform vec3 uHalka;').replace('#include <color_fragment>', `float met=smoothstep(0.45,0.55,vG); diffuseColor.rgb*=mix(${v3(o.alt)},vec3(1.0),smoothstep(0.05,0.85,vO)); diffuseColor.rgb=mix(diffuseColor.rgb,uHalka,met);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,0.22,met);').replace('#include <metalnessmap_fragment>', `float metalnessFactor=mix(${(o.metal ?? 0).toFixed(2)},${S.tas.metal.toFixed(2)},met);`)
      .replace('#include <opaque_fragment>', `{ float fr=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),2.6); outgoingLight+=fr*${v3(o.kenar)}; } outgoingLight*=uPar*mix(0.6,1.0,vO);\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => `${S.kod}${renk}`; return m;
}
export function taslarKoy(s, S) {
  const halka = { value: new THREE.Color(S.tas.halka ?? '#fff') }, eks = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), Yk = new THREE.Vector3(0, 1, 0);
  if (S.yansima) { const st = new THREE.Mesh(new THREE.PlaneGeometry(8, 8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp })); st.renderOrder = -15; s.add(st); }
  const hepsi = Y.taslarKur().map((p) => { const yaw = p.tur === 'n' ? (p.renk === 'b' ? 2.6 : 0.7) : p.tur === 'b' ? (p.renk === 'b' ? -0.7 : -2.4) : 0, m = new THREE.Mesh(SEKIL[p.tur], malzeme(p.renk, S, halka, false)); m.castShadow = m.receiveShadow = true; m.scale.set(EN, S.tasBoy, EN); s.add(m); let a = null; if (S.yansima) { a = new THREE.Mesh(SEKIL[p.tur], malzeme(p.renk, S, halka, true)); a.scale.set(EN, -S.tasBoy, EN); a.renderOrder = -6; s.add(a); } return { p, m, a, yaw }; });
  return { guncelle(t) { const [g, kare] = Y.odak(t); if (S.tas.halka === null) halka.value.copy(S.halkaRenk);
    hepsi.forEach((k) => { const d = Y.durus(k.p, t); k.m.position.set(d.x, d.y, d.z); q1.setFromAxisAngle(Yk, k.yaw); if (d.egim) q1.premultiply(q2.setFromAxisAngle(eks.set(d.gz, 0, -d.gx), d.egim)); k.m.quaternion.copy(q1);
      let en = 0; kare.forEach((a) => { const c = Y.XZ(a); en = Math.max(en, 1 - Y.yumusak(Math.hypot(c.x - d.x, c.z - d.z), 0.3, 0.9)); }); const par = Y.lerp(1, Y.lerp(0.62, 1.08, en), g); k.m.material.userData.par.value = par;
      if (k.a) { k.a.position.set(d.x, -d.y - 0.01, d.z); k.a.quaternion.setFromAxisAngle(Yk, k.yaw); k.a.material.userData.par.value = par * 0.9; } }); } };
}
