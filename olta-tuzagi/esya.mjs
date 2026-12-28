// Set eşyası: krom olta iğnesi
import * as THREE from 'three';
import * as Y from './hikaye.mjs';
import { isikYamasi } from './set.mjs';
const { clamp, IGNELER, XZ } = Y, INIS = 9, CIKIS = 14; // iğne kadrajın üstünden gelir, üstünden gider
export function esyaKur(sahne) {
  // --- olta iğnesi
  const krom = new THREE.MeshStandardMaterial({ color: '#f2f0ee', metalness: 1, roughness: 0.09, envMapIntensity: 1.35, ...(Y.GOR === '0' ? {} : { color: '#ffd9a0', metalness: 0.55, roughness: 0.22, emissive: '#8a5a1c', emissiveIntensity: 0.35 }) }); krom.onBeforeCompile = (sh) => isikYamasi(sh, '1.0'); krom.customProgramCacheKey = () => 'krom';
  const igne = new THREE.Group(), ekle = (g, x = 0, y = 0, rz = 0) => { const m = new THREE.Mesh(g, krom); m.position.set(x, y, 0); m.rotation.z = rz; m.castShadow = true; m.frustumCulled = false; igne.add(m); }, egri = new THREE.CatmullRomCurve3([[0, 0], [0, -0.3], [0, -0.62], [-0.03, -0.82], [-0.15, -0.97], [-0.32, -0.97], [-0.44, -0.83], [-0.46, -0.62], [-0.455, -0.52]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  ekle(new THREE.TubeGeometry(egri, 90, 0.034, 18)); ekle(new THREE.TorusGeometry(0.066, 0.022, 14, 36), 0, 0.075); ekle(new THREE.ConeGeometry(0.034, 0.2, 18), -0.455, -0.42); ekle(new THREE.ConeGeometry(0.024, 0.15, 14), -0.405, -0.535, -2.55); ekle(new THREE.CylinderGeometry(0.0065, 0.0065, 30, 8).translate(0, 15, 0), 0, 0.13); sahne.add(igne);
  return {
    guncelle(t, cam) {
      const q = IGNELER.find((v) => t >= v.at && t < v.son); igne.visible = !!q; if (!q) return; const B = XZ(q.kare), az = cam.az * Math.PI / 180, k = 1 - (1 - clamp((t - q.at) / (q.in_ - q.at))) ** 3, c = clamp((t - q.cek) / (q.bit - q.cek)) ** 2;
      igne.position.set(B.x + Math.cos(az) * q.sag + Math.sin(az) * q.on, q.y + (Y.GOR === '0' ? 0 : 0.26 * q.olcek) + INIS * (1 - k) + CIKIS * c, B.z - Math.sin(az) * q.sag + Math.cos(az) * q.on); igne.scale.setScalar(q.olcek * (Y.GOR === '0' ? 1 : 1.25)); igne.rotation.set(0, az + 0.45, 0);
    },
  };
}
