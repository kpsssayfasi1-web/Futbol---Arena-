// Taş alışı: alınan taş, vuran taşın önünde ince toza dönüşür; toz rüzgâra kapılıp boş karelere doğru akar ve söner.
import * as THREE from 'three';
import { XZ, OLCEK, gidis, heightOf } from './hikaye.mjs';
import { U, zar } from './set.mjs';
const SURE = 1.5, TANE = 90000, ORTAK = `float hs(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
float gur(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z); }
uniform vec3 uYon,uRuzgar; uniform float uYas,uBoy; float esik(vec3 q){ return 0.17*clamp(dot(q.xz,uYon.xz)/0.62+0.5,0.0,1.0)+0.05*(1.0-q.y/uBoy)+0.07*gur(q*6.0)+0.02*gur(q*24.0)-0.04; }`; // esik: yüzeyin o noktasının toza dönüştüğü an (sn); önce vurulan yan
// yüzeye eşit dağılmış noktalar
function serp(geo, o, yaw, r) {
  const poz = geo.attributes.position, nor = geo.attributes.normal, ix = geo.index.array, K = [0, 1, 2].map(() => new THREE.Vector3()), alan = []; let top = 0;
  for (let i = 0; i < ix.length; i += 3) { K.forEach((v, k) => v.fromBufferAttribute(poz, ix[i + k])); top += K[1].sub(K[0]).cross(K[2].sub(K[0])).length(); alan.push(top); }
  const P = new Float32Array(TANE * 3), N = new Float32Array(TANE * 3), Z = new Float32Array(TANE * 4).map(() => r()), Yk = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < TANE; i++) { const h = r() * top; let x = 0, y = alan.length - 1; while (x < y) { const k = (x + y) >> 1; if (alan[k] < h) x = k + 1; else y = k; }
    let b = r(), c = r(); if (b + c > 1) { b = 1 - b; c = 1 - c; } v.set(0, 0, 0); n.set(0, 0, 0); [1 - b - c, b, c].forEach((q, k) => { v.addScaledVector(K[k].fromBufferAttribute(poz, ix[x * 3 + k]), q); n.addScaledVector(K[k].fromBufferAttribute(nor, ix[x * 3 + k]), q); }); v.multiplyScalar(o).applyAxisAngle(Yk, yaw).toArray(P, i * 3); n.normalize().applyAxisAngle(Yk, yaw).toArray(N, i * 3); }
  const g = new THREE.BufferGeometry(); [['position', P, 3], ['normal', N, 3], ['aZ', Z, 4]].forEach(([ad, d, k]) => g.setAttribute(ad, new THREE.BufferAttribute(d, k))); return g;
}
const VERT = `${ORTAK} attribute vec4 aZ; uniform vec2 uOlcu; varying float vI,vA,vK; void main(){ float t=uYas-esik(position), om=0.34+0.75*aZ.x*aZ.x; if(t<=0.0||t>=om){ gl_Position=vec4(2.0,2.0,2.0,1.0); gl_PointSize=0.0; return; }
  float g=t*t, hafif=0.45+0.9*aZ.y; vec3 q=position, dis=normalize(vec3(position.x,0.0,position.z)+1e-4); vec3 yer=position*2.3-uRuzgar*t*0.8;
  q+=uYon*0.5*(1.0-exp(-5.0*t))*aZ.w+dis*0.22*t+uRuzgar*(0.35*t+3.3*g)*hafif+vec3(0.0,0.55*t+0.7*g*(aZ.z-0.35),0.0); /* önce savrulur, sonra rüzgâr alıp götürür */
  q+=(vec3(gur(yer+vec3(0.0,0.0,t)),gur(yer+vec3(7.0,t,0.0)),gur(yer+vec3(13.0,0.0,t)))-0.5)*vec3(1.7,1.1,1.7)*min(t*2.2,1.0)*(0.35+t); q.y=max(q.y,0.012);
  float u=t/om; vec4 mv=modelViewMatrix*vec4(q,1.0); gl_Position=projectionMatrix*mv; gl_PointSize=max(1.0,(0.0058+0.012*pow(aZ.z,6.0))*(1.0-0.6*u)*projectionMatrix[1][1]*uOlcu.y*0.5/-mv.z);
  vI=0.40+0.66*max(0.0,dot(normal,normalize(vec3(0.6,0.75,-0.35))))+0.16*(aZ.y-0.5); vA=1.0-smoothstep(0.35,1.0,u); vK=step(0.955,aZ.w)*(1.0-u); }`;
function kur(p, malzeme, geo, r) {
  const m = p.gone, B = XZ(m.takes), A = XZ(m.from), R = XZ(m.ruzgar), birim = (x, z) => new THREE.Vector3(x, 0, z).normalize(), u = { uYon: { value: birim(B.x - A.x, B.z - A.z) }, uRuzgar: { value: birim(R.x - B.x, R.z - B.z) }, uYas: { value: 0 }, uBoy: { value: heightOf(p) } };
  const mat = malzeme(p.color), eski = mat.onBeforeCompile; mat.onBeforeCompile = (sh) => { eski(sh); Object.assign(sh.uniforms, u, { uB: { value: new THREE.Vector3(B.x, 0, B.z) } });
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${ORTAK} uniform vec3 uB;`).replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat kal=esik(vDw-uB)-uYas; if(kal<0.0) discard;').replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,uFon*0.9+vec3(0.45),smoothstep(0.008,0.0,kal));\n#include <opaque_fragment>'); };
  mat.customProgramCacheKey = () => `alis${p.color}`; const mesh = new THREE.Mesh(geo, mat); mesh.receiveShadow = true; mesh.scale.setScalar(OLCEK[p.type]); mesh.rotation.y = p.yaw;
  const toz = new THREE.Points(serp(geo, OLCEK[p.type], p.yaw, r), new THREE.ShaderMaterial({ transparent: true, uniforms: { ...u, uFon: U.uFon, uOlcu: U.uOlcu, uRenk: { value: new THREE.Color(p.color === 'w' ? '#f7f0e4' : '#26242b') } }, vertexShader: VERT, fragmentShader: 'uniform vec3 uRenk,uFon; varying float vI,vA,vK; void main(){ vec2 c=gl_PointCoord-0.5; if(dot(c,c)>0.25) discard; gl_FragColor=vec4(mix(uRenk*vI+uFon*0.04,uFon*0.7+vec3(0.7),vK*0.8),vA); }' }));
  [mesh, toz].forEach((k) => { k.position.set(B.x, 0, B.z); k.frustumCulled = k.visible = false; }); return { m, mesh, toz, u };
}
export function alisKur(sahne, taslar, malzeme, geoVer) {
  const r = zar(11), liste = taslar.filter((p) => p.gone).map((p) => kur(p, malzeme, geoVer(p), r)); liste.forEach((k) => sahne.add(k.mesh, k.toz));
  return { guncelle(s) { liste.forEach((k) => { const a = s - gidis(k.m); k.toz.visible = a >= 0 && a < SURE; k.mesh.visible = a >= 0 && a < 0.4; k.mesh.castShadow = a < 0.12; k.u.uYas.value = a; }); } };
}
