// Oklar: tahtaya oturan mine plakalar. Metal kenarlı, pahlı, gölgeli; içinden hedefe doğru sakin bir akış geçer. Kırmızı = tehdit, mavi = koruma.
// Ok saldıranın dibinden uzar, ucu hedefe varınca hedef karesi aynı renkle dolar (boya.mjs); giderken kuyruğundan toplanır.
import * as THREE from 'three';
import { ISARETLER } from './isaretler.mjs';
import { XZ, clamp, smooth } from './hikaye.mjs';
import { ISARET_RENK, OK_CIZ, OK_SIL } from './boya.mjs';
import { isikYamasi } from './set.mjs';
const UZUN = 2.3, PAY = 0.45, YUK = 0.016; // PAY: düzlemin ok çevresindeki boşluğu
const OLCU = { kisa: { sap: 0.13, bas: 0.31, uc: 0.43, bas_: 0.27, bitis: 0.31 }, uzun: { sap: 0.13, bas: 0.31, uc: 0.52, bas_: 0.40, bitis: 0.40 } };
const SDF = `varying vec2 vQ; uniform float uBas,uSon,uAkis,uSay; uniform vec3 uBicim; uniform vec3 uGolge;
float ucgen(vec2 p, vec2 a, vec2 b, vec2 c){ vec2 e0=b-a,e1=c-b,e2=a-c,v0=p-a,v1=p-b,v2=p-c; vec2 q0=v0-e0*clamp(dot(v0,e0)/dot(e0,e0),0.0,1.0),q1=v1-e1*clamp(dot(v1,e1)/dot(e1,e1),0.0,1.0),q2=v2-e2*clamp(dot(v2,e2)/dot(e2,e2),0.0,1.0); float s=sign(e0.x*e2.y-e0.y*e2.x); vec2 d=min(min(vec2(dot(q0,q0),s*(v0.x*e0.y-v0.y*e0.x)),vec2(dot(q1,q1),s*(v1.x*e1.y-v1.y*e1.x))),vec2(dot(q2,q2),s*(v2.x*e2.y-v2.y*e2.x))); return -sqrt(d.x)*sign(d.y); }
float ok(vec2 q){ float uz=max(uSon-uBas,0.001), k=min(1.0,uz/(uBicim.z*1.25)), dip=uSon-uBicim.z*k; float s=length(max(abs(q-vec2((uBas+dip)*0.5,0.0))-vec2(max((dip-uBas)*0.5-0.05,0.0)+0.02,uBicim.x*k-0.05),0.0))-0.05; float u=ucgen(q,vec2(uSon-0.05,0.0),vec2(dip+0.03,uBicim.y*k-0.02),vec2(dip+0.03,-uBicim.y*k+0.02))-0.03; return min(s,u); }`;
function plaka(renk, o, yon) {
  const u = { uBas: { value: 0 }, uSon: { value: 0 }, uAkis: { value: 0 }, uSay: { value: 1 }, uBicim: { value: new THREE.Vector3(o.sap, o.bas, o.uc) }, uGolge: { value: new THREE.Vector3() } };
  const m = new THREE.MeshStandardMaterial({ color: renk, roughness: 0.45, metalness: 0, envMapIntensity: 0.5, transparent: true, depthWrite: false });
  m.onBeforeCompile = (sh) => { isikYamasi(sh, '1.0'); Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${SDF}\nfloat okd,okKenar;`)
      .replace('#include <color_fragment>', `okd=ok(vQ); if(okd>0.004) discard; okKenar=smoothstep(-0.036,-0.029,okd); float bant=fract((vQ.x+0.0-abs(vQ.y)*-0.9)/0.42-uAkis); float dalga=smoothstep(0.0,0.10,bant)*smoothstep(0.52,0.42,bant);
        diffuseColor.rgb=mix(diffuseColor.rgb*(0.72+0.64*dalga*smoothstep(-0.036,-0.055,okd)),vec3(0.98,0.93,0.82),okKenar); diffuseColor.a=uSay*smoothstep(0.004,-0.002,okd);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,0.24,okKenar);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=0.55*okKenar;')
      .replace('#include <normal_fragment_maps>', `{ float h=0.004; vec2 g=vec2(ok(vQ+vec2(h,0.0))-ok(vQ-vec2(h,0.0)),ok(vQ+vec2(0.0,h))-ok(vQ-vec2(0.0,h)))/(2.0*h); float pah=smoothstep(-0.026,0.0,okd)*0.85-smoothstep(-0.055,-0.036,okd)*(1.0-okKenar)*0.55; /* kenar dışa yatık, mine içe gömülü */ vec3 dn=vec3(${yon[0].toFixed(5)}*g.x+${(-yon[1]).toFixed(5)}*g.y,0.0,${yon[1].toFixed(5)}*g.x+${yon[0].toFixed(5)}*g.y); normal=normalize((viewMatrix*vec4(normalize(vec3(0.0,1.0,0.0)+dn*pah),0.0)).xyz); }`);
  }; m.customProgramCacheKey = () => `ok${yon.map((v) => v.toFixed(3))}`;
  const g = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 vQ; void main(){ vQ=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }', fragmentShader: `${SDF} void main(){ float d=ok(vQ-uGolge.xy); gl_FragColor=vec4(uGolge.z*vec3(0.02),0.55*uSay*smoothstep(0.075,-0.05,d)); }` });
  return { m, g, u };
}
export function okKur(sahne) {
  const oklar = ISARETLER.filter((i) => ISARET_RENK[i.tur]).flatMap((i) => i.ok.map(([a, b]) => {
    const A = XZ(a), B = XZ(b), uz = Math.hypot(B.x - A.x, B.z - A.z), dx = (B.x - A.x) / uz, dz = (B.z - A.z) / uz, o = uz > UZUN ? OLCU.uzun : OLCU.kisa, bas = o.bas_, son = uz - (i.dolu.includes(b) ? o.bitis : 0.02), { m, g, u } = plaka(ISARET_RENK[i.tur], o, [dx, dz]);
    const geo = new THREE.BufferGeometry(), kose = [[-PAY, -PAY], [uz + PAY, -PAY], [uz + PAY, PAY], [-PAY, PAY]]; geo.setAttribute('position', new THREE.Float32BufferAttribute(kose.flatMap(([s, y]) => [A.x + dx * s - dz * y, 0, A.z + dz * s + dx * y]), 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(kose.flat(), 2)); geo.setIndex([0, 2, 1, 0, 3, 2]);
    u.uGolge.value.set(-0.022 * dx + 0.03 * dz, 0.022 * dz + 0.03 * dx, 1); // gölge ışığın tersine düşer
    const ag = new THREE.Mesh(geo, m), golge = new THREE.Mesh(geo, g); ag.position.y = YUK; golge.position.y = 0.004; ag.receiveShadow = true; golge.renderOrder = -7; ag.renderOrder = -6; [ag, golge].forEach((k) => { k.frustumCulled = false; k.visible = false; sahne.add(k); }); return { i, ag, golge, u, bas, son };
  }));
  return { guncelle(t) { oklar.forEach(({ i, ag, golge, u, bas, son }) => { ag.visible = golge.visible = t > i.at && t < i.son; if (!ag.visible) return; const a = 1 - (1 - clamp((t - i.at) / OK_CIZ)) ** 2.8, z = clamp((t - i.son + OK_SIL) / OK_SIL) ** 1.8; u.uSon.value = bas + 0.05 + (son - bas - 0.05) * a; u.uBas.value = bas + (son - bas - 0.12) * z; u.uAkis.value = (t - i.at) * 1.15; u.uSay.value = 1 - smooth(z, 0.7, 1); }); } };
}
