// Oklar: tahtaya boyanmış, kuyruğu silik, ucuna doğru dolan mat ok. Kırmızı = tehdit, mavi = koruma. Uç, hedef taşın çevresindeki halkaya değer (boya.mjs).
import * as THREE from 'three';
import { ISARETLER } from './isaretler.mjs';
import { XZ, clamp, smooth } from './hikaye.mjs';
import { ISARET_RENK, OK_CIZ, OK_SIL } from './boya.mjs';
import { isikYamasi } from './set.mjs';
const PAY = 0.6, UC = 0.36, BAS = 0.24, GOLGE = 0.055; // UC, BAS: okun hedef ve çıkış karesinin ortasına uzaklığı
const SEKIL = `float ok(vec2 q){ float uz=uSon-uBas, k=min(1.0,uz/0.72), b=0.56*k, w=0.34*k, y=abs(q.y), g=clamp((q.x-uBas)/uz,0.0,1.0); /* k: kısa okta bütün ok birlikte küçülür */
  float s=max(y-mix(0.035,0.125,g)*k,max(uBas-q.x,q.x-(uSon-b*0.7))); vec2 n=normalize(vec2(w,b)); float u=max(dot(vec2(q.x-uSon,y),n),uSon-b+b*0.24*(1.0-y/w)-q.x); return min(s,u)-0.012; }`;
function malzeme(renk, u) {
  const m = new THREE.MeshStandardMaterial({ color: renk, roughness: 0.8, metalness: 0, envMapIntensity: 0.3, transparent: true, depthWrite: false });
  m.onBeforeCompile = (sh) => { isikYamasi(sh, '1.0'); Object.assign(sh.uniforms, u); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vQ; uniform float uBas,uSon,uSay,uAkis; ${SEKIL}`).replace('#include <color_fragment>', `float okd=ok(vQ); if(okd>${GOLGE}) discard; float okIc=smoothstep(0.004,-0.004,okd), okU=clamp((vQ.x-uBas)/(uSon-uBas),0.0,1.0), okYol=(vQ.x+abs(vQ.y)*0.8-uBas)/(uSon-uBas);
      diffuseColor.rgb*=0.98+0.42*smoothstep(0.20,0.0,abs(okYol-uAkis)); diffuseColor.rgb=mix(vec3(0.0),diffuseColor.rgb,okIc); float okSay=mix(mix(0.5,0.08,smoothstep(0.7,1.6,uSon-uBas)),1.0,smoothstep(0.0,0.5,okU)); diffuseColor.a=uSay*okSay*mix(0.34*smoothstep(${GOLGE},0.0,okd),1.0,okIc); /* ince gölge: ok her karede seçilir */`); };
  m.customProgramCacheKey = () => 'ok'; return m;
}
export function okKur(sahne) {
  const oklar = ISARETLER.filter((i) => ISARET_RENK[i.tur]).flatMap((i) => i.ok.map(([a, b]) => {
    const A = XZ(a), B = XZ(b), uz = Math.hypot(B.x - A.x, B.z - A.z), dx = (B.x - A.x) / uz, dz = (B.z - A.z) / uz, son = uz - (i.dolu.includes(b) ? UC : 0.05), u = { uBas: { value: BAS }, uSon: { value: BAS + 0.12 }, uSay: { value: 1 }, uAkis: { value: -1 } }, g = new THREE.BufferGeometry(), kose = [[-PAY, -PAY], [uz + PAY, -PAY], [uz + PAY, PAY], [-PAY, PAY]];
    g.setAttribute('position', new THREE.Float32BufferAttribute(kose.flatMap(([s, w]) => [A.x + dx * s - dz * w, 0.004, A.z + dz * s + dx * w]), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(kose.flatMap(() => [0, 1, 0]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(kose.flat(), 2)); g.setIndex([0, 2, 1, 0, 3, 2]);
    const ag = new THREE.Mesh(g, malzeme(ISARET_RENK[i.tur], u)); ag.receiveShadow = true; ag.renderOrder = -6; ag.frustumCulled = ag.visible = false; sahne.add(ag); return { i, ag, u, son };
  }));
  return { guncelle(t) { oklar.forEach(({ i, ag, u, son }) => { ag.visible = t > i.at && t < i.son; if (!ag.visible) return; const a = 1 - (1 - clamp((t - i.at) / OK_CIZ)) ** 3, ilk = BAS + 0.12; // boy hiç sıfıra inmez: sıfır boyda şekil bozulur
    u.uSon.value = ilk + (son - ilk) * a; u.uSay.value = 1 - smooth(t, i.son - OK_SIL, i.son); u.uAkis.value = ((t - i.at - OK_CIZ) / 1.1 + 10) % 1 * 1.6 - 0.3; }); } };
}
