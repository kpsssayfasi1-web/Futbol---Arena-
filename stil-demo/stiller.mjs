// Üç ayrı görsel stil. Her biri: renkler, taş malzemesi, tahta, dekor, ışık, kamera açısı, yazı.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { yumusak, lerp, clamp, DUVAR, BAS } from './hikaye.mjs';
const C = (h) => new THREE.Color(h), std = (o) => new THREE.MeshStandardMaterial(o), mesh = (s, g, m, x, y, z, ek = {}) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; Object.assign(q, ek); s.add(q); return q; };
const ortam = (zemin, kutular) => { const o = new THREE.Scene(); o.background = C(zemin); kutular.forEach(([c, k, w, h, p]) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: C(c).multiplyScalar(k), side: THREE.DoubleSide })); q.position.set(...p); q.lookAt(0, 0, 0); o.add(q); }); return o; };
// zemin+duvar dikişsiz: ekrana çizilen renk geçişi; gölgeler ayrı düzleme düşer
const FON = () => new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: C('#000') }, b: { value: C('#000') }, m: { value: new THREE.Vector2(0.5, 0.55) } }, vertexShader: 'varying vec2 u; void main(){ u=position.xy*0.5+0.5; gl_Position=vec4(position.xy,1.0,1.0); }', fragmentShader: 'varying vec2 u; uniform vec3 a,b; uniform vec2 m; void main(){ float r=length((u-m)*vec2(0.8,1.0)); gl_FragColor=vec4(mix(a*1.18,b,smoothstep(0.05,0.78,r)),1.0); }' }));
const fonEkle = (s) => { const f = FON(); f.frustumCulled = false; f.renderOrder = -20; s.add(f); return f.material.uniforms; };
const evre = (t) => { const i = DUVAR.findLastIndex((d) => d[0] <= t), o = DUVAR[Math.max(0, i - 1)][2]; return [o, DUVAR[i][2], yumusak(t, DUVAR[i][0], DUVAR[i][0] + 0.45)]; };

const AFIS = { sakin: ['#1d49e0', '#0a1a78', '#93aefc', '#12279a'], tehdit: ['#e8331c', '#8c0f0c', '#ff9d84', '#8f130d'], cevap: ['#0f9a63', '#04452f', '#8fe0b5', '#065238'] };
export const STILLER = [
  { ad: 'Afiş', kod: '1', yansima: 0.16, tasBoy: 1.0,
    kamera: { gorus: 26, y0: 1372, yol: [[BAS, -24, 45], [9.6, -14, 51], [14.4, -10, 52], [17, -19, 48]] },
    tas: { w: { color: '#fbf4e6', roughness: 0.3, env: 0.75, alt: [0.55, 0.42, 0.36], kenar: [0.05, 0.04, 0.03] }, b: { color: '#0b0a0c', roughness: 0.2, env: 1.3, alt: [0.4, 0.4, 0.4], kenar: [0.16, 0.13, 0.14] }, halka: null, metal: 0.0 },
    ok: { sal: '#fff6e6', koru: '#0b0a0c', kontur: 1, cevre: { sal: '#3a0805', koru: '#ffe9d6' } }, okEtiket: { sal: ['#fff6e6', '#120d0c'], koru: ['#0b0a0c', '#fff6e6'] },
    yazi: { font: 'Anton', kalin: 400, renk: '#fff3df', px: 940, pyuk: 205, py: 408, z: -6.4, don: 0.55 }, altyazi: { font: 'Poppins', kalin: 800, renk: '#ffffff', vurgu: '#ffd23e', kutu: '#0b0a0c' }, serit: { zemin: '#0b0a0c', yazi: '#fff6e6', ince: 'rgba(255,246,230,0.6)', sal: '#ff5a3d', koru: '#ffffff', font: 'Anton', koseli: 26 },
    kur(s) {
      const u = fonEkle(s), golge = mesh(s, new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.42 }), 0, -0.62, 0, { castShadow: false, renderOrder: -9 }); void golge;
      const m = { acik: C('#fff'), koyu: C('#fff') }; this.tahta = tahtaKur(s, { kalin: 0.6, kenar: 0.16, roughness: 0.16, env: 0.8, opak: 0.86, cizgi: 0 }, m);
      return (t) => { const [a, b, g] = evre(t), r = AFIS[a].map((c, i) => C(c).lerp(C(AFIS[b][i]), g)); u.a.value.copy(r[0]); u.b.value.copy(r[1]); m.acik.copy(r[2]); m.koyu.copy(r[3]); this.tahta.blok.color.copy(r[3]).multiplyScalar(0.8); this.tahta.alt.color.copy(r[1]); this.halkaRenk = r[0]; };
    },
    ortam: () => ortam('#3a2a2a', [['#fff6ea', 11, 3.2, 9, [-10, 5, -4]], ['#ffffff', 7, 2, 9, [10, 5, 3]], ['#fff6ea', 5, 7, 3, [2, 11, 2]], ['#ffffff', 5, 1.4, 8, [-6, 4, 10]]]),
    isik: { ana: ['#fff1de', 4.2, [-8, 13, 3]], dolgu: 1.0, gok: 0.85, env: 0.9, dagil: 1.0 }, son: { kose: 0.25, isima: 0.05, doygun: 1.06, poz: 0.95 } },

  { ad: 'Siyah cam', kod: '2', yansima: 0.42, tasBoy: 1.0,
    kamera: { gorus: 30, y0: 1366, yol: [[BAS, 20, 43], [9.6, 7, 52], [14.4, -4, 53], [17, 8, 49]] },
    tas: { w: { color: '#f4f5f8', roughness: 0.22, env: 0.9, alt: [0.42, 0.45, 0.55], kenar: [0.10, 0.13, 0.2] }, b: { color: '#c98a3c', roughness: 0.32, env: 1.25, metal: 1, alt: [0.35, 0.28, 0.2], kenar: [0.12, 0.07, 0.02] }, halka: '#e9c17a', metal: 1 },
    ok: { sal: '#ff3b30', koru: '#2f9bff', kontur: 0 }, okEtiket: { sal: ['#ff3b30', '#fff'], koru: ['#2f9bff', '#fff'] },
    yazi: { font: 'Poppins', kalin: 800, renk: '#f2f4f8', px: 900, pyuk: 150, py: 400, z: -6.4, don: 0.6 }, altyazi: { font: 'Poppins', kalin: 700, renk: '#f2f4f8', vurgu: '#e9b765', kutu: null }, serit: { zemin: 'rgba(24,27,34,0.92)', cizgi: 'rgba(255,255,255,0.14)', yazi: '#f4f5f8', ince: 'rgba(244,245,248,0.6)', sal: '#ff4a40', koru: '#4aa9ff', font: 'Poppins', koseli: 40 },
    kur(s) {
      const u = fonEkle(s); u.m.value.set(0.5, 0.72); u.a.value.set('#232a38'); u.b.value.set('#040507');
      const m = { acik: C('#7d8798'), koyu: C('#10131a') }; this.tahta = tahtaKur(s, { kalin: 0.3, kenar: 0.22, roughness: 0.1, env: 1.0, opak: 0.66, cizgi: 1 }, m); this.tahta.blok.color.set('#07080b');
      const altin = std({ color: '#d9a656', metalness: 1, roughness: 0.25 }), K = 4.235; [[0, K, 2 * K + 0.03, 0.03], [0, -K, 2 * K + 0.03, 0.03], [K, 0, 0.03, 2 * K], [-K, 0, 0.03, 2 * K]].forEach(([x, z, w, d]) => mesh(s, new THREE.BoxGeometry(w, 0.05, d), altin, x, -0.02, z)); return () => {};
    },
    ortam: () => ortam('#08090c', [['#ffffff', 14, 2.2, 10, [-9, 6, -5]], ['#bcd2ff', 9, 1.6, 10, [10, 6, -3]], ['#fff3dd', 6, 8, 1.6, [0, 11, 2]], ['#ffffff', 1.6, 1.2, 8, [-7, 4, 10]], ['#ffd9a0', 1.6, 3, 3, [7, 3, 9]]]),
    isik: { ana: ['#ffffff', 3.6, [-6, 14, -3]], dolgu: 0.7, gok: 0.35, env: 0.85, dagil: 1.6 }, son: { kose: 0.45, isima: 0.03, doygun: 1.04, poz: 1.0 } },

  { ad: 'Güneş', kod: '3', yansima: 0, tasBoy: 1.0,
    kamera: { gorus: 20, y0: 1362, yol: [[BAS, 31, 45], [9.6, 21, 50], [14.4, 16, 51], [17, 24, 48]] },
    tas: { w: { color: '#fffaf0', roughness: 0.75, env: 0.35, alt: [0.72, 0.55, 0.45], kenar: [0.02, 0.02, 0.02] }, b: { color: '#12305c', roughness: 0.55, env: 0.6, alt: [0.5, 0.45, 0.5], kenar: [0.07, 0.09, 0.13] }, halka: '#d9a04a', metal: 1 },
    ok: { sal: '#d4261c', koru: '#1663d6', kontur: 1 }, okEtiket: { sal: ['#d4261c', '#fff'], koru: ['#1663d6', '#fff'] },
    yazi: { font: 'DM Serif Display', kalin: 400, renk: '#7a2410', px: 900, pyuk: 190, py: 396, z: -6.4, don: 0.55, ustte: true }, altyazi: { font: 'DM Serif Display', kalin: 400, renk: '#2a140a', vurgu: '#b3240f', kutu: null, ek: 16 }, serit: { zemin: '#fffaf0', yazi: '#2a1a12', ince: 'rgba(42,26,18,0.62)', sal: '#d4261c', koru: '#1663d6', font: 'DM Serif Display', koseli: 10 },
    kur(s) {
      const siva = std({ color: '#e0a878', roughness: 1 }), acik = std({ color: '#ecc096', roughness: 1 }), kiremit = std({ color: '#c9603a', roughness: 0.9 });
      s.background = C('#e0a878'); mesh(s, new THREE.PlaneGeometry(70, 70).rotateX(-Math.PI / 2), siva, 0, -0.55, 0, { castShadow: false }); mesh(s, new THREE.PlaneGeometry(70, 40), siva, 0, 19, -7.6, { castShadow: false });
      // solda kemerli niş, sağda basamaklar
      const kemer = (w, h, d, m, x, z, y = -0.55) => { const f = new THREE.Shape(); f.moveTo(-w / 2, 0); f.lineTo(-w / 2, h); f.absarc(0, h, w / 2, Math.PI, 0, true); f.lineTo(w / 2, 0); return mesh(s, new THREE.ExtrudeGeometry(f, { depth: d, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, curveSegments: 40 }), m, x, y, z); }; kemer(2.6, 2.2, 0.7, acik, 8.6, -7.7); kemer(1.7, 2.05, 0.06, kiremit, 8.6, -6.95);
      [0, 1, 2].forEach((i) => mesh(s, new RoundedBoxGeometry(5, 0.55, 2.7 - i * 0.8, 3, 0.05), i % 2 ? acik : siva, 7.2, -0.28 + i * 0.55, -6.3 - i * 0.4)); mesh(s, new THREE.SphereGeometry(0.62, 48, 32), kiremit, 6.2, 1.72, -7.0);
      const m = { acik: C('#fbe9cd'), koyu: C('#b9502d') }; this.tahta = tahtaKur(s, { kalin: 0.55, kenar: 0.2, roughness: 0.8, env: 0.3, opak: 1, cizgi: 0 }, m); this.tahta.blok.color.set('#f6dcb8');
      // pencere kafesinin gölgesi yalnız duvara ve zemine düşer; tahta tam güneştedir
      const kafes = new THREE.Group(), km = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }); s.add(kafes); const yaprak = new THREE.Shape(); yaprak.moveTo(0, 0); yaprak.quadraticCurveTo(0.42, 0.9, 0, 2.2); yaprak.quadraticCurveTo(-0.42, 0.9, 0, 0); const yg = new THREE.ShapeGeometry(yaprak, 10); this.yapraklar = []; for (let d = 0; d < 3; d++) for (let i = 0; i < 13; i++) [-1, 1].forEach((y) => { const q = new THREE.Mesh(yg, km); q.castShadow = true; q.position.set(-8.6 + d * 3.1 + i * 0.36, 7.4 + d * 0.5 - i * 0.42 - i * i * 0.012, -5.4 + d * 0.2); q.rotation.z = -0.75 + y * 1.05; q.scale.setScalar(1.15 - i * 0.045); kafes.add(q); this.yapraklar.push([q, q.rotation.z, d + i * 0.3]); });
      return (t) => this.yapraklar.forEach(([q, a, f]) => { q.rotation.z = a + 0.05 * Math.sin(t * 1.1 + f); });
    },
    ortam: () => ortam('#d9b48c', [['#fff2d8', 8, 6, 6, [-9, 9, 5]], ['#cfe2ff', 2, 10, 10, [8, 9, 6]]]),
    isik: { ana: ['#ffe6bd', 5.2, [-10, 12.5, 6.5]], dolgu: 0.35, gok: 0.8, env: 0.55, dagil: 0.3 }, son: { kose: 0.08, isima: 0.03, doygun: 1.06, poz: 0.84 } },
];
// Tahta: kareler tek dokudan; odak dışı kareler hafif söner, son hamlenin kareleri bir ton açılır
export const ISIK = new THREE.DataTexture(new Float32Array(256).fill(1), 8, 8, THREE.RGBAFormat, THREE.FloatType); ISIK.magFilter = ISIK.minFilter = THREE.NearestFilter; ISIK.needsUpdate = true;
function tahtaKur(s, o, renk) {
  const Y = 4 + o.kenar, blok = std({ color: '#888', roughness: o.roughness, envMapIntensity: o.env }), m = std({ color: '#fff', roughness: o.roughness, envMapIntensity: o.env, transparent: o.opak < 1, opacity: o.opak });
  if (o.opak >= 1) mesh(s, new RoundedBoxGeometry(2 * Y, o.kalin, 2 * Y, 5, 0.06), blok, 0, -o.kalin / 2 - 0.004, 0); else { // cam: üst yüz açık kalır, yansıyan taşlar altından görünür
    [[0, Y - o.kenar / 2, 2 * Y, o.kenar], [0, -Y + o.kenar / 2, 2 * Y, o.kenar], [Y - o.kenar / 2, 0, o.kenar, 8], [-Y + o.kenar / 2, 0, o.kenar, 8]].forEach(([x, z, w, d]) => mesh(s, new THREE.BoxGeometry(w, o.kalin, d), blok, x, -o.kalin / 2, z)); }
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { uIsik: { value: ISIK }, uA: { value: renk.acik }, uK: { value: renk.koyu } }); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vYer;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYer=vec2(position.x,-position.y);'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vYer; uniform sampler2D uIsik; uniform vec3 uA,uK;').replace('#include <color_fragment>', `vec2 kp=clamp(vYer+4.0,0.0,7.999), id=floor(kp), yp=abs(kp-id-0.5); vec4 kv=texture2D(uIsik,(id+0.5)/8.0); vec3 kr=mix(uA,uK,mod(id.x+id.y,2.0)); kr=mix(kr,uA*1.12+0.05,kv.b*0.5); float cz=${o.cizgi ? 'smoothstep(0.488,0.494,max(yp.x,yp.y))*0.35' : '0.0'}; diffuseColor.rgb=mix(kr,vec3(0.85,0.62,0.32),cz)*kv.r;`); };
  const ust = mesh(s, new THREE.PlaneGeometry(8, 8), m, 0, 0, 0, { castShadow: false, renderOrder: -3 }); ust.rotation.x = -Math.PI / 2;
  if (o.opak < 1) { const alt = new THREE.Mesh(new THREE.PlaneGeometry(8, 8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#000', depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc })); alt.position.y = -2.2; alt.scale.setScalar(3); alt.renderOrder = -12; s.add(alt); o.alt = alt.material; }
  return { m, blok, ust, alt: o.alt };
}
export { evre, C, mesh };
