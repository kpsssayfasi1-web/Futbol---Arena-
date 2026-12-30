// Değer ikonları: taşın yanında duran mineli madalyon. İnişten hemen sonra kendi ekseninde bir kez dönerek gelir, durur; sonraki hamlede dönüp kaybolur.
import * as THREE from 'three';
import { FOV, clamp, heightOf, squareAt } from './hikaye.mjs';
import { NOTLAR, NOT_RENK } from './not.mjs';
import { H, isikYamasi, tuval } from './set.mjs';
const PIKSEL = { oran: 0.34, az: 46, cok: 84 }, GEL = 0.5, GIT = 0.2, TAN = Math.tan(FOV * Math.PI / 360); // yarıçap: karenin ekrandaki eninin oranı, sınırlar piksel
const PUNTO = { 1: 380, 2: 330 };
function yuz(not) { // [renk, kabartma]
  const ciz = (zemin, yazi, bulanik) => { const c = tuval(512, 512), g = c.getContext('2d'); g.fillStyle = zemin; g.fillRect(0, 0, 512, 512); if (bulanik) g.filter = 'blur(5px)'; else { const d = g.createRadialGradient(200, 170, 40, 256, 256, 270); d.addColorStop(0, 'rgba(255,255,255,0.16)'); d.addColorStop(0.55, 'rgba(255,255,255,0)'); d.addColorStop(1, 'rgba(0,0,0,0.28)'); g.fillStyle = d; g.fillRect(0, 0, 512, 512); }
    g.fillStyle = yazi; g.font = `800 ${PUNTO[not.length]}px Poppins`; g.textAlign = 'left'; g.letterSpacing = not.length > 1 ? '-14px' : '0px'; const q = g.measureText(not), x = 256 - (q.actualBoundingBoxRight - q.actualBoundingBoxLeft) / 2, y = 256 + (q.actualBoundingBoxAscent - q.actualBoundingBoxDescent) / 2; g.fillText(not, x, y); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };
  const renk = ciz(NOT_RENK[not], '#fffaf0', false); renk.colorSpace = THREE.SRGBColorSpace; return [renk, ciz('#000', '#fff', true)];
}
const one = (m, ad) => { const f = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { f?.(sh, r); isikYamasi(sh, '1.0'); sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ngl_Position.z=gl_Position.z*0.2-0.75*gl_Position.w;'); /* madalyon hiçbir taşın arkasında kalmaz */ }; m.customProgramCacheKey = () => ad; return m; };
export function madalyon(not) {
  const g = new THREE.Group(), [renk, kabart] = yuz(not), cember = [[0.80, -0.10], [0.83, -0.16], [0.90, -0.18], [0.97, -0.13], [1, 0], [0.97, 0.13], [0.90, 0.18], [0.83, 0.16], [0.80, 0.10]].map(([x, y]) => new THREE.Vector2(x, y));
  const kenar = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(cember).getPoints(40), 96).rotateX(Math.PI / 2), one(new THREE.MeshStandardMaterial({ color: '#f1e3c6', metalness: 1, roughness: 0.22, envMapIntensity: 1.2, side: THREE.DoubleSide }), 'mk'));
  const m = one(new THREE.MeshStandardMaterial({ map: renk, bumpMap: kabart, bumpScale: 6, roughness: 0.55, envMapIntensity: 0.12, emissive: '#ffffff', emissiveMap: renk, emissiveIntensity: 0.25 }), 'my');
  const on = new THREE.Mesh(new THREE.CircleGeometry(0.84, 72).translate(0, 0, 0.11), m), arka = new THREE.Mesh(new THREE.CircleGeometry(0.84, 72).translate(0, 0, 0.11).rotateY(Math.PI), m); g.add(kenar, on, arka); g.children.forEach((k) => { k.frustumCulled = false; k.renderOrder = 6; }); return g;
}
export function ikonKur(sahne, taslar) {
  const liste = NOTLAR.map((n) => { const g = madalyon(n.not); g.visible = false; sahne.add(g); return { ...n, g, tas: taslar.find((p) => squareAt(p, n.at) === n.kare && !(p.gone && p.gone.land <= n.at)) }; });
  const P = new THREE.Vector3(), sag = new THREE.Vector3(), ust = new THREE.Vector3(), Q = new THREE.Quaternion(), D = new THREE.Vector3(0, 1, 0);
  return { liste, guncelle(t, cam) { liste.forEach((n) => {
    n.g.visible = t > n.at && t < n.son; if (!n.g.visible) return; const m = n.tas.moves.findLast((k) => k.land <= t), h = heightOf(n.tas); P.set(3.5 - 'abcdefgh'.indexOf(m.to[0]), h, +m.to[1] - 4.5);
    const uz = P.distanceTo(cam.position), px = (2 * TAN * uz) / H, r = clamp(PIKSEL.oran / px, PIKSEL.az, PIKSEL.cok) * px, a = 1 - (1 - clamp((t - n.at) / GEL)) ** 3, z = clamp((t - n.son + GIT) / GIT) ** 2;
    sag.setFromMatrixColumn(cam.matrixWorld, 0); ust.setFromMatrixColumn(cam.matrixWorld, 1); n.g.position.copy(P).addScaledVector(sag, n.yan * (0.2 + r * 0.9)).addScaledVector(ust, n.yan ? r * 0.1 : r * 1.12 + 0.04);
    n.g.quaternion.copy(cam.quaternion).multiply(Q.setFromAxisAngle(D, -Math.PI * 2 * (1 - a) + Math.PI * z)); n.g.scale.setScalar(Math.max(1e-3, r * (0.35 + 0.65 * Math.min(1, a * 1.25)) * (1 - z)));
  }); } };
}
