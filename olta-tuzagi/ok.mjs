// Oklar: pahlı, mat, gerçek hacimli şeritler; tahtaya gölge düşürür. Kırmızı = tehdit, mavi = koruma.
// Kısa oklar saldıranın başından hedefe kavis çizer (taşların altında kaybolmaz); uzun hatlar tahtanın üstünde uzanır.
// Ok saldırandan çıkıp hedefe varır, üstünden yavaş bir ışık geçer; giderken kuyruğundan toplanıp hedefin içine çekilir.
import * as THREE from 'three';
import { ISARETLER } from './isaretler.mjs';
import { XZ, clamp, smooth, heightOf, squareAt } from './hikaye.mjs';
import { ISARET_RENK, OK_CIZ, OK_SIL } from './boya.mjs';
import { isikYamasi } from './set.mjs';
const N = 72, UZUN = 2.3, KAVIS = 0.62; // UZUN: bundan uzak hedefe düz ok
const OLCU = { kavis: { sap: 0.082, bas: 0.21, boy: 0.40, kalin: 0.07 }, duz: { sap: 0.10, bas: 0.26, boy: 0.48, kalin: 0.07 } };
// kesit: üst yüz, iki pah, iki yan, alt. [yan (eni oranında), yükseklik (kalınlık oranında), normal yan, normal üst]
const PAH = 0.34, D = Math.SQRT1_2, KESIT = [[-1 + PAH, 1, 0, 1], [1 - PAH, 1, 0, 1], [1 - PAH, 1, D, D], [1, 0.35, D, D], [1, 0.35, 1, 0], [1, -1, 1, 0], [1, -1, 0, -1], [-1, -1, 0, -1], [-1, -1, -1, 0], [-1, 0.35, -1, 0], [-1, 0.35, -D, D], [-1 + PAH, 1, -D, D]], K = KESIT.length;
function malzeme(renk) { // boya biraz koyu verilir: ana ışığın altında renk solmaz
  const koyu = new THREE.Color(renk).multiplyScalar(0.62);
  const m = new THREE.MeshStandardMaterial({ color: koyu, roughness: 0.7, envMapIntensity: 0.06, emissive: renk, emissiveIntensity: 0.24, side: THREE.DoubleSide }), isik = { value: -9 };
  m.onBeforeCompile = (sh) => { isikYamasi(sh, '1.0'); sh.uniforms.uIsik = isik; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float yol; varying float vYol;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYol=yol;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vYol; uniform float uIsik;').replace('#include <opaque_fragment>', 'outgoingLight+=(diffuseColor.rgb*0.7+0.05)*smoothstep(0.30,0.0,abs(vYol-uIsik));\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'ok'; return { m, isik };
}
function serit() {
  const g = new THREE.BufferGeometry(), say = (N + 1) * K; [['position', 3], ['normal', 3], ['yol', 1]].forEach(([ad, n]) => g.setAttribute(ad, new THREE.BufferAttribute(new Float32Array(say * n), n)));
  const idx = []; for (let i = 0; i < N; i++) for (let k = 0; k < K; k += 2) { const a = i * K + k, b = a + 1, c = a + K, d = c + 1; idx.push(a, c, b, b, c, d); } g.setIndex(idx); return g;
}
export function okKur(sahne, taslar) {
  const oklar = ISARETLER.filter((i) => ISARET_RENK[i.tur]).flatMap((i) => i.ok.map(([a, b]) => {
    const A = XZ(a), B = XZ(b), uz = Math.hypot(B.x - A.x, B.z - A.z), dx = (B.x - A.x) / uz, dz = (B.z - A.z) / uz, boyu = (k) => { const p = taslar.find((q) => !(q.gone && q.gone.land <= i.at) && squareAt(q, i.at) === k); return p ? heightOf(p) : 0; }, ha = boyu(a), hb = boyu(b), duz = uz > UZUN;
    const P = duz ? [[0.36, 0.06], [uz / 2, 0.06], [uz - (hb ? 0.36 : 0.12), 0.06]] : [[0.05, ha + 0.1], [uz * 0.42, Math.max(ha, hb) + KAVIS * 2 - 0.3], [uz - 0.27, hb * 0.92]];
    const egri = new THREE.QuadraticBezierCurve3(...P.map(([s, y]) => new THREE.Vector3(A.x + dx * s, y, A.z + dz * s))), nokta = egri.getSpacedPoints(160), boy = egri.getLength(), { m, isik } = malzeme(ISARET_RENK[i.tur]);
    const ag = new THREE.Mesh(serit(), m); ag.castShadow = true; ag.receiveShadow = false; ag.frustumCulled = false; ag.visible = false; sahne.add(ag);
    return { i, ag, isik, boy, duz, o: duz ? OLCU.duz : OLCU.kavis, yan: new THREE.Vector3(-dz, 0, dx), al: (s, v) => { const x = clamp(s / boy, 0, 1) * 160, k = Math.min(159, Math.floor(x)); return v.lerpVectors(nokta[k], nokta[k + 1], x - k); } };
  }));
  const p = new THREE.Vector3(), q = new THREE.Vector3(), teg = new THREE.Vector3(), yan = new THREE.Vector3(), ust = new THREE.Vector3(), goz = new THREE.Vector3();
  function dokus(k, bas, son) { // şeridi [bas, son] aralığında kurar; uç her zaman sondadır
    const { ag, o } = k, P = ag.geometry.attributes.position, M = ag.geometry.attributes.normal, Y = ag.geometry.attributes.yol, uc = Math.min(o.boy, (son - bas) * 0.75), dip = son - uc;
    for (let i = 0; i <= N; i++) {
      const NB = N - 22, s = i <= NB ? bas + (dip - bas) * (i / NB) : dip + uc * ((i - NB - 1) / (N - NB - 1)), bas_ = i > NB, kuyruk = smooth(s, bas, bas + 0.35), en = bas_ ? o.bas * (1 - (s - dip) / uc) * (uc / o.boy) : o.sap * (0.45 + 0.55 * kuyruk);
      k.al(s, p); k.al(Math.min(s + 0.02, k.boy), q); k.al(Math.max(s - 0.02, 0), teg); teg.subVectors(q, teg).normalize(); if (k.duz) yan.copy(k.yan); else yan.crossVectors(goz, teg).normalize(); ust.crossVectors(teg, yan); if (ust.y < 0 && k.duz) ust.negate(); if (!k.duz && ust.dot(goz) > 0) ust.negate();
      KESIT.forEach(([x, y, nx, ny], j) => { const n = i * K + j, h = y * o.kalin * 0.5; P.setXYZ(n, p.x + yan.x * x * en + ust.x * h, p.y + yan.y * x * en + ust.y * h, p.z + yan.z * x * en + ust.z * h); M.setXYZ(n, yan.x * nx + ust.x * ny, yan.y * nx + ust.y * ny, yan.z * nx + ust.z * ny); Y.setX(n, s); });
    }
    P.needsUpdate = M.needsUpdate = Y.needsUpdate = true;
  }
  return { guncelle(t, cam) {
    cam.getWorldDirection(goz); oklar.forEach((k) => { const { i, ag, isik, boy } = k; ag.visible = t > i.at + 0.01 && t < i.son; if (!ag.visible) return; const a = 1 - (1 - clamp((t - i.at) / OK_CIZ)) ** 2.6, z = clamp((t - i.son + OK_SIL) / OK_SIL) ** 2; dokus(k, boy * 0.97 * z, Math.max(boy * a, 0.05)); isik.value = ((t - i.at - OK_CIZ) / 1.0) * (boy + 1.2) - 0.6; });
  } };
}
