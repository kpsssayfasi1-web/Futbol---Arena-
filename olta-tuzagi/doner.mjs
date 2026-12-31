// Dönen kare: taş ayrılınca karesi yerinden kalkar, hamlenin yönünde bir kez ters döner ve renkli yüzüyle yerine oturur.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { MOVES, XZ, clamp } from './hikaye.mjs';
import { NOT_RENK, hamleNotu } from './not.mjs';
import { KARE_RENK } from './boya.mjs';
import { isikYamasi } from './set.mjs';
export const DON = { bas: 0.5, sure: 0.62 }; // bas: hamle süresinin payı, taş kareden çıkmış olur
const EN = 0.972, KALIN = 0.07, yumusak = (u) => u * u * u * (u * (6 * u - 15) + 10);
export const donme = (m, t) => clamp((t - m.launch - DON.bas * (m.land - m.launch)) / DON.sure);
export function donerKur(sahne) {
  const u = { uYeni: { value: new THREE.Vector4() }, uTek: { value: 0 }, uYonu: { value: new THREE.Vector2() } }, m = new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.2, envMapIntensity: 0.5 });
  m.onBeforeCompile = (sh) => { isikYamasi(sh, '1.0'); Object.assign(sh.uniforms, u); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer, vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYer=position; vNo=normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer,vNo; uniform vec4 uYeni; uniform float uTek; uniform vec3 uAcik,uKoyu,uVurgu;').replace('#include <color_fragment>', 'vec3 eskiR=mix(uAcik,uKoyu,uTek), yeniR=uYeni.w<0.5?uVurgu:uYeni.rgb; diffuseColor.rgb=vNo.y>0.5?eskiR:vNo.y<-0.5?mix(eskiR,yeniR,0.92):mix(uKoyu*0.8,yeniR,0.55);').replace('#include <opaque_fragment>', 'outgoingLight=max(outgoingLight,diffuseColor.rgb*0.95);\n#include <opaque_fragment>'); /* dik dururken gölgede kararmasın */ };
  m.customProgramCacheKey = () => 'doner'; const g = new THREE.Mesh(new RoundedBoxGeometry(EN, KALIN, EN, 3, 0.012), m); g.castShadow = g.receiveShadow = true; g.frustumCulled = g.visible = false; g.layers.enable(1); sahne.add(g);
  return { guncelle(t) {
    const i = MOVES.findIndex((q) => { const d = donme(q, t); return d > 0 && d < 1; }); g.visible = i >= 0; if (i < 0) return; const q = MOVES[i], A = XZ(q.from), B = XZ(q.to), dx = B.x - A.x, dz = B.z - A.z, x = Math.abs(dx) > Math.abs(dz), a = Math.PI * yumusak(donme(q, t)), r = KARE_RENK[hamleNotu(i)], c = r && new THREE.Color(r);
    g.rotation.set(x ? 0 : Math.sign(dz) * a, 0, x ? -Math.sign(dx) * a : 0); g.position.set(A.x, 0.5 * EN * Math.sin(a) - 0.5 * KALIN * Math.abs(Math.cos(a)) + 0.002, A.z); u.uYeni.value.set(c?.r ?? 0, c?.g ?? 0, c?.b ?? 0, c ? 1 : 0); u.uTek.value = (Math.floor(A.x + 4) + Math.floor(A.z + 4)) % 2;
  } };
}
