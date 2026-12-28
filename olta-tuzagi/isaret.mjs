// İşaretler: tahtaya serilmiş mat şekiller. Taşların altında kalır, ışık almaz, parlamaz.
// Renk dili: kırmızı = tehdit ve kapanan kare, mavi = koruma, krem = açık hat ve kaçış karesi.
import * as THREE from 'three';
import { ISARETLER } from './isaretler.mjs';
import { XZ, clamp, smooth } from './hikaye.mjs';
import { ekrandaRenk } from './son.mjs';
export const CIZ = 0.25, SIL = 0.2, RENK = { tehdit: '#E5484D', koruma: '#3E8BFF', hat: '#F4EFE3', kacis: '#F4EFE3', kapandi: '#E5484D', kapali: '#E5484D' };
const Y0 = 0.004, CIKIS_PAYI = 0.30, TAS_PAYI = 0.36, SAP = 0.10, BAS_EN = 0.25, BAS_BOY = 0.36, KENAR = 0.03; // kare birimi
export const gorunur = (i, t) => t >= i.at && t < i.son;
export const durum = (i, t) => [smooth(t, i.at, i.at + CIZ), clamp((i.son - t) / SIL)]; // [çizilme, saydamlık]
const BICIM = { // q: şeklin kendi düzlemi; ok için x yol boyunca 0..boy
  ok: `float b=boy*ciz, u=q.x, v=abs(q.y), bas=min(${BAS_BOY},b); float sap=max(v-${SAP},max(-u,u-(b-bas*(1.0-kesik)))); float uc=kesik>0.5?max(v-0.27,abs(u-b+0.045)-0.045):max(u-b,max((b-bas)-u,v-${BAS_EN}*(b-u)/${BAS_BOY})); d=min(sap,uc);`,
  cerceve: 'float k=max(abs(q.x),abs(q.y)); d=max(k-0.485,0.435-k); if(atan(q.x,-q.y)/6.2832+0.5>ciz) d=1.0;',
  halka: 'float r=length(q); d=abs(r-0.29)-0.05; if(atan(q.x,-q.y)/6.2832+0.5>ciz) d=1.0;',
  carpi: 'vec2 a=vec2(q.x+q.y,q.y-q.x)*0.70711; float c1=clamp(ciz*2.0,0.0,1.0), c2=clamp(ciz*2.0-1.0,0.0,1.0); float d1=max(abs(a.y)-0.06,max(-a.x-0.36,a.x-(-0.36+0.72*c1))), d2=max(abs(a.x)-0.06,max(-a.y-0.36,a.y-(-0.36+0.72*c2))); d=min(c1>0.0?d1:1.0,c2>0.0?d2:1.0);',
};
function sekil(tur, renk, en, boy, ek = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { renk: { value: ekrandaRenk(renk) }, ciz: { value: 0 }, say: { value: 1 }, boy: { value: ek.boy ?? 0 }, kesik: { value: +!!ek.kesik }, olcu: { value: new THREE.Vector2(boy, en) }, kay: { value: ek.kay ?? 0 } },
    vertexShader: 'varying vec2 q; uniform vec2 olcu; uniform float kay; void main(){ q=vec2(position.x*olcu.x+kay,-position.z*olcu.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `varying vec2 q; uniform vec3 renk; uniform float ciz,say,boy,kesik; void main(){ float d=1.0; ${BICIM[tur]} if(d>${KENAR.toFixed(3)}) discard; gl_FragColor=d>0.0?vec4(vec3(0.004),0.6*say):vec4(renk,say); /* ince koyu kenar: işaret kendi rengindeki tahtada da seçilir */ }` }));
  m.scale.set(boy, 1, en); m.frustumCulled = false; m.renderOrder = -6; return m;
}
export function isaretKur(sahne) {
  const liste = ISARETLER.map((i) => {
    const renk = RENK[i.tur], ag = [], ekle = (m, x, z, aci = 0) => { m.position.set(x, Y0, z); m.rotation.y = aci; m.visible = false; sahne.add(m); ag.push(m); };
    i.ok.forEach(([a, b]) => { const A = XZ(a), B = XZ(b), dx = B.x - A.x, dz = B.z - A.z, uz = Math.hypot(dx, dz), son = i.dolu.includes(b) ? uz - TAS_PAYI : uz + 0.16, boy = son - CIKIS_PAYI, orta = (CIKIS_PAYI + son) / 2 / uz; ekle(sekil('ok', renk, 0.7, boy + 0.2, { boy, kay: boy / 2, kesik: i.kesik }), A.x + dx * orta, A.z + dz * orta, Math.atan2(-dz, dx)); });
    i.cerceve.forEach((k) => ekle(sekil('cerceve', renk, 1, 1), XZ(k).x, XZ(k).z)); i.halka.forEach((k) => ekle(sekil('halka', renk, 1, 1), XZ(k).x, XZ(k).z)); i.carpi.forEach((k) => { const m = sekil('carpi', renk, 1, 1); m.renderOrder = -5; ekle(m, XZ(k).x, XZ(k).z); }); /* çarpı okun üstünde */ return { i, ag };
  });
  return { guncelle(t, acik) { liste.forEach(({ i, ag }) => { const v = acik && gorunur(i, t); ag.forEach((m) => { m.visible = v; if (v) [m.material.uniforms.ciz.value, m.material.uniforms.say.value] = durum(i, t); }); }); } };
}
