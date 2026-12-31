// Animasyonlu "ABONE OL" düğmesi: senaryoda abone: [başla, bit]. Sesli söylenmez, hamle oynanırken görünmez. Zamanın saf fonksiyonudur.
import * as THREE from 'three';
import { ABONE, ABONE_STIL as STIL, SEN, SETLER, clamp, smooth, renk } from './hikaye.mjs';
import { H, W, isikYamasi, tuval } from './set.mjs';
import { videodan } from './video.mjs';
const FILDISI = '#f6efe2', KARA = '#0e0e12', cik = (x) => 1 - (1 - clamp(x)) ** 3, yay = (x, w = 13, s = 6) => (x <= 0 ? 0 : 1 - Math.exp(-s * x) * Math.cos(w * x)); // yay: hedefi az aşıp oturur
// an: [gel, bas, bit]. bas: düğmeye basılan an
export const aboneAni = (t) => { const a = ABONE.find((q) => t >= q.at && t < q.bit); return a && { ...a, y: t - a.at, b: t - a.bas, git: clamp((t - a.bit + 0.32) / 0.32) ** 2 }; };
function can(g, x, y, r, aci, renk_) { // zil: tepesinden sallanır
  g.save(); g.translate(x, y - r); g.rotate(aci); g.fillStyle = renk_; g.beginPath(); g.arc(0, 0, r * 0.17, 0, 7); g.fill(); g.beginPath(); g.moveTo(-r * 0.86, r * 1.55); g.quadraticCurveTo(-r * 0.62, r * 1.3, -r * 0.6, r * 0.78); g.bezierCurveTo(-r * 0.58, r * 0.02, r * 0.58, r * 0.02, r * 0.6, r * 0.78); g.quadraticCurveTo(r * 0.62, r * 1.3, r * 0.86, r * 1.55); g.closePath(); g.fill(); g.beginPath(); g.arc(Math.sin(aci * 1.6) * -r * 0.2, r * 1.66, r * 0.25, 0, Math.PI); g.fill(); g.restore();
}
function hal(g, w, h, abone, b, vurgu) { // düğmenin iki hâli
  g.fillStyle = abone ? KARA : FILDISI; g.fillRect(0, 0, w, h); const yazi = abone ? 'ABONE OLUNDU' : 'ABONE OL', r = h * 0.2, punto = h * (abone ? 0.40 : 0.50); g.font = `800 ${punto}px Poppins`; g.textBaseline = 'middle'; g.textAlign = 'left'; const en = g.measureText(yazi).width, ara = h * 0.2, x = (w - en - ara - 2 * r) / 2;
  can(g, x + r, h * 0.47, r, abone ? 0.42 * Math.exp(-2.6 * Math.max(0, b)) * Math.sin(17 * Math.max(0, b)) : 0, abone ? vurgu : KARA); g.fillStyle = abone ? '#ffffff' : KARA; g.fillText(yazi, x + 2 * r + ara, h * 0.535);
}
function yuzCiz(g, w, h, b, cx, cy, vurgu) { hal(g, w, h, false, b, vurgu); if (b <= 0) return; g.save(); g.beginPath(); g.arc(cx, cy, cik(b / 0.42) * w * 1.05, 0, 7); g.clip(); hal(g, w, h, true, b, vurgu); g.restore(); } // yeni hâl, basılan noktadan daire olup yayılır
const vurguRengi = (t) => SETLER[renk(t).yeni][1];
// --- 1 ve 2: üç boyutlu düğme, duvardaki söz yerinde
const one = (m, ad) => { const f = m.onBeforeCompile, k0 = m.customProgramCacheKey(); m.onBeforeCompile = (sh, r) => { f ? f(sh, r) : 0; if (!sh.uniforms.uFon) isikYamasi(sh, '1.0'); sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ngl_Position.z=gl_Position.z*0.2-0.75*gl_Position.w;'); }; m.customProgramCacheKey = () => `${ad}-${k0.length}`; return m; };
export async function aboneKur(sahne, fov, tekTas) {
  if (!ABONE.length || STIL === 3) return { guncelle() {} };
  const en = 660, boy = 138, kok = new THREE.Group(), grup = new THREE.Group(); kok.add(grup); sahne.add(kok); const parca = (geo, m, ust = grup) => { const o = new THREE.Mesh(geo, m); o.frustumCulled = false; o.renderOrder = 6; ust.add(o); return o; };
  const krom = one(new THREE.MeshStandardMaterial({ color: '#f2f0ee', metalness: 1, roughness: 0.12, envMapIntensity: 1.3 }), 'ab-krom'), r0 = STIL === 1 ? boy / 2 : 30;
  const hapSekli = (w, h, r) => { const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, 1.5 * Math.PI); return s; };
  const govde = (w, h, r, d, bev, ek) => new THREE.ExtrudeGeometry(hapSekli(w - 2 * bev, h - 2 * bev, r - bev), { depth: d, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 6, curveSegments: 40, ...ek }).translate(0, 0, -d / 2);
  parca(govde(en + 22, boy + 22, r0 + 11, 14, 8), krom); // çerçeve
  const kap = new THREE.Group(); grup.add(kap); const OL = 2, cv = tuval(en * OL, boy * OL), g = cv.getContext('2d'), doku = new THREE.CanvasTexture(cv); doku.colorSpace = THREE.SRGBColorSpace; doku.anisotropy = 8; const cvB = tuval(en * OL, boy * OL), gB = cvB.getContext('2d'), dokuB = new THREE.CanvasTexture(cvB); dokuB.colorSpace = THREE.SRGBColorSpace; dokuB.anisotropy = 8;
  const yuzGeo = () => { const q = new THREE.ShapeGeometry(hapSekli(en, boy, r0), 40), p = q.attributes.position, u = q.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / en + 0.5, p.getY(i) / boy + 0.5); return q; }, yuzM = (m, ad) => one(new THREE.MeshStandardMaterial({ map: m, roughness: 0.34, envMapIntensity: 0.28, emissive: '#ffffff', emissiveMap: m, emissiveIntensity: 0.34 }), ad);
  parca(yuzGeo().translate(0, 0, 17), yuzM(doku, 'ab-yuz'), kap); if (STIL === 2) parca(yuzGeo().translate(0, 0, 17).rotateY(Math.PI), yuzM(dokuB, 'ab-yuz'), kap);
  let tas = null; const aski = new THREE.Group();
  if (STIL === 1) { tas = tekTas('p', SEN); one(tas.material, 'ab-tas'); tas.frustumCulled = false; tas.renderOrder = 5; kok.add(tas); }
  else { // videonun kendi işareti tabelayı taşır
    const simge = await videodan('simge'), malzeme = (ek) => one(new THREE.MeshStandardMaterial({ color: '#f2f0ee', metalness: 1, roughness: 0.09, envMapIntensity: 1.35, ...ek }), 'ab-simge'), km = malzeme(); kok.add(aski); simge.kur({ THREE, malzeme, ekle: (geo, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, m = km } = {}) => { const o = parca(geo, m, aski); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; } });
    const [ax, ay] = simge.ASKI ?? [0, -1]; aski.userData = { ax, ay }; parca(new THREE.TorusGeometry(21, 5, 14, 44), km).position.set(0, boy / 2 + 28, 0); // tabelanın halkası
  }
  const tan = Math.tan(fov * Math.PI / 360), ileri = new THREE.Vector3(), sag = new THREE.Vector3(), ust = new THREE.Vector3(), M = new THREE.Matrix4(); let son = null;
  return { guncelle(t, p) {
    const a = aboneAni(t); kok.visible = !!a; if (!a) return; const az = p.az * Math.PI / 180, el = p.el * Math.PI / 180, px = 2 * tan * p.d / H; ileri.set(-Math.sin(az) * Math.cos(el), -Math.sin(el), -Math.cos(az) * Math.cos(el)); sag.set(Math.cos(az), 0, -Math.sin(az)); ust.crossVectors(sag, ileri);
    const X = STIL === 1 ? 48 + 11 + en / 2 : W / 2 - 60, Y = STIL === 1 ? 568 : 574; kok.quaternion.setFromRotationMatrix(M.makeBasis(sag, ust, ileri.clone().negate())); kok.scale.setScalar(px); kok.position.set(p.x, p.y, p.z).addScaledVector(sag, (X - W / 2) * px).addScaledVector(ust, (H / 2 - Y + p.kay * H / 2) * px); // 1 birim = 1 piksel
    if (son !== t) { son = t; const v = vurguRengi(t); if (STIL === 1) yuzCiz(g, cv.width, cv.height, a.b, cv.width * 0.80, 0, v); else { hal(g, cv.width, cv.height, false, 0, v); hal(gB, cv.width, cv.height, true, a.b - 0.3, v); dokuB.needsUpdate = true; } doku.needsUpdate = true; }
    if (STIL === 1) { // piyon düğmenin üstüne hamle gibi iner; düğme bir kez çöküp yerine oturur
      const gel = cik(a.y / 0.36), cok = a.b > 0 ? 20 * Math.exp(-7 * a.b) * Math.cos(15 * a.b) : 0, s = 0.86 + 0.14 * gel; grup.position.set(-(1 - gel) * 820 - a.git * 820, -cok, 0); grup.scale.setScalar(s); const u = clamp((a.b + 0.5) / 0.5), d = smooth(u, 0, 0.94); tas.visible = a.b > -0.5; tas.position.set(en * 0.30 + (1 - d) * 620 + (a.git > 0 ? grup.position.x : 0), boy / 2 + 9 - cok + 46 * Math.sin(Math.PI * Math.min(1, u) ** 1.4), 0); tas.scale.setScalar(205); tas.rotation.set(0.12, 0, 0);
    } else { // tabela iner, kendi ekseninde bir kez döner, yukarı çekilir
      const gel = cik(a.y / 0.5), y = (1 - gel) * 760 + a.git * 800, don = smooth(a.b, 0, 0.55); grup.rotation.y = Math.PI * don; grup.position.set(0, y, 0); const o = 190, { ax, ay } = aski.userData; aski.scale.setScalar(o); aski.position.set(-ax * o, y + boy / 2 + 28 + 18 - ay * o, 0);
    }
  } };
}
// --- 3: maskotun kartından açılan düğme (2B katman)
export function aboneKatman(g, t) {
  if (STIL !== 3) return; const a = aboneAni(t); if (!a) return; const w = 560, h = 116, sagx = 1034, y = 322, ac = cik(a.y / 0.34) * (1 - a.git), bas = a.b > 0 ? 1 - 0.07 * Math.exp(-9 * a.b) * Math.cos(16 * a.b) : 1, en = Math.max(h, w * ac), v = vurguRengi(t);
  g.save(); g.globalAlpha = clamp(ac * 4); g.translate(sagx - w / 2, y + h / 2); g.scale(bas, bas); g.translate(-(sagx - w / 2), -(y + h / 2)); if (a.b > 0 && a.b < 0.6) { const u = a.b / 0.6, e = 26 * cik(u); g.strokeStyle = FILDISI; g.globalAlpha = 0.7 * (1 - u); g.lineWidth = 5; g.beginPath(); g.roundRect(sagx - w - e, y - e, w + 2 * e, h + 2 * e, h / 2 + e); g.stroke(); g.globalAlpha = 1; }
  g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 26; g.shadowOffsetY = 8; g.fillStyle = FILDISI; g.beginPath(); g.roundRect(sagx - en, y, en, h, h / 2); g.fill(); g.shadowColor = 'transparent'; g.clip(); g.translate(sagx - w, y); yuzCiz(g, w, h, a.b, w - 100, 0, v); g.restore();
}
