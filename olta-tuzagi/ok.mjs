// Oklar (deneme). 1: klasik, düz ve dolu. 2: kuyruğu silik, ucuna doğru dolan. 3: ok yok; hedefe kilitlenen köşeler, hatta sırayla yanan kareler (boya.mjs).
import * as THREE from 'three';
import { ISARETLER } from './isaretler.mjs';
import { XZ, clamp, smooth } from './hikaye.mjs';
import { ISARET_RENK, OK_CIZ, OK_SIL } from './boya.mjs';
import { isikYamasi } from './set.mjs';
import { STIL } from './stil.mjs';
const PAY = 0.6, UC = 0.27; // UC: okun ucu ile hedef karesinin ortası arası (taşın tabanına değer)
const SEKIL = { 1: `float ok(vec2 q){ float uz=uSon-uBas, k=min(1.0,uz/0.7), b=0.50*k, w=0.34*k, d=uSon-b; float s=max(abs(q.y)-0.135*k,max(uBas-q.x,q.x-d-0.01)); vec2 n=normalize(vec2(w,b)); float u=max(dot(vec2(q.x-uSon,abs(q.y)),n),d-q.x); return min(s,u); } float say(vec2 q){ return 0.93; }`,
  2: `float ok(vec2 q){ float uz=uSon-uBas, k=min(1.0,uz/0.7), b=0.62*k, w=0.33*k, d=uSon-b*0.72, g=clamp((q.x-uBas)/max(uz,0.01),0.0,1.0); float s=max(abs(q.y)-mix(0.03,0.15,g)*k,max(uBas-q.x,q.x-d-0.02)); vec2 n=normalize(vec2(w,b)); float u=max(dot(vec2(q.x-uSon,abs(q.y)),n),(uSon-b+abs(q.y)*-0.0+ (b*0.28)*(1.0-abs(q.y)/w))-q.x); return min(s,u); } float say(vec2 q){ return mix(0.12,1.0,smoothstep(0.0,0.55,(q.x-uBas)/max(uSon-uBas,0.01))); }`,
  3: `float ok(vec2 q){ vec2 p=abs(q)/uBas; float d=max(p.x,p.y), bant=abs(d-0.435)-0.045; return max(bant,0.21-min(p.x,p.y))*uBas; } float say(vec2 q){ return 1.0; }` }[STIL.ok];
function malzeme(renk, u) {
  const m = new THREE.MeshStandardMaterial({ color: renk, roughness: 0.85, metalness: 0, envMapIntensity: 0.35, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  m.onBeforeCompile = (sh) => { isikYamasi(sh, '1.0'); Object.assign(sh.uniforms, u); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vQ; uniform float uBas,uSon,uSay; ${SEKIL}`).replace('#include <color_fragment>', 'float okd=ok(vQ); if(okd>0.005) discard; diffuseColor.rgb*=1.12; diffuseColor.a=uSay*say(vQ)*smoothstep(0.005,-0.005,okd);'); };
  m.customProgramCacheKey = () => `ok${STIL.ok}`; return m;
}
export function okKur(sahne) {
  const oklar = ISARETLER.filter((i) => ISARET_RENK[i.tur]).flatMap((i) => i.ok.map(([a, b]) => {
    const A = XZ(a), B = XZ(b), uz = Math.hypot(B.x - A.x, B.z - A.z), kilit = STIL.ok === 3, dx = kilit ? 1 : (B.x - A.x) / uz, dz = kilit ? 0 : (B.z - A.z) / uz, K = kilit ? B : A, son = uz - (i.dolu.includes(b) ? UC : 0.0), u = { uBas: { value: 0 }, uSon: { value: 0 }, uSay: { value: 1 } }, ag = new THREE.Mesh(new THREE.BufferGeometry(), malzeme(ISARET_RENK[i.tur], u));
    const x0 = kilit ? -1 : -PAY, x1 = kilit ? 1 : uz + PAY, y = kilit ? 1 : PAY, kose = [[x0, -y], [x1, -y], [x1, y], [x0, y]]; ag.geometry.setAttribute('position', new THREE.Float32BufferAttribute(kose.flatMap(([s, w]) => [K.x + dx * s - dz * w, 0.004, K.z + dz * s + dx * w]), 3)); ag.geometry.setAttribute('normal', new THREE.Float32BufferAttribute(kose.flatMap(() => [0, 1, 0]), 3)); ag.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(kose.flat(), 2)); ag.geometry.setIndex([0, 2, 1, 0, 3, 2]);
    ag.receiveShadow = true; ag.renderOrder = -6; ag.frustumCulled = ag.visible = false; sahne.add(ag); return { i, ag, u, son, kilit, gec: kilit ? 0.07 * (Math.round(Math.max(Math.abs(B.x - A.x), Math.abs(B.z - A.z))) - 1) : 0 };
  }));
  return { guncelle(t) { oklar.forEach(({ i, ag, u, son, kilit, gec }) => { ag.visible = t > i.at + gec && t < i.son; if (!ag.visible) return; const a = 1 - (1 - clamp((t - i.at - gec) / OK_CIZ)) ** 3, z = clamp((t - i.son + OK_SIL) / OK_SIL);
    if (kilit) { u.uBas.value = 1 + 0.75 * (1 - a) + 0.25 * z * z; u.uSay.value = smooth(a, 0, 0.5) * (1 - z); return; } const bas = STIL.ok === 1 ? 0.2 : 0.3, ilk = bas + 0.12; u.uBas.value = bas; u.uSon.value = ilk + (son - ilk) * a; /* boy hiç sıfıra inmez: sıfır boyda şekil bozulur */ u.uSay.value = 1 - smooth(z, 0, 1); }); } };
}
