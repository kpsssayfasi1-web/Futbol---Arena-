// Altın sikkeler (src/coins.js planından): düşer, iki kez seker, yana kayıp yatar; süresi dolunca dönerek küçülür.
// Her kare t'nin saf fonksiyonudur (paralel çizim).
import * as THREE from 'three';
import { clamp, ease, makeCanvas } from './util.js';

const RADIUS = 0.2;
const THICK = 0.045;
const DROP = 6.5;
const BOUNCES = [{ dur: 0.3, h: 0.55 }, { dur: 0.18, h: 0.16 }];
const OFF_DUR = 0.35;
let mesh = null;
let coins = [];
const dummy = new THREE.Object3D();
const flip = new THREE.Quaternion();
const yaw = new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0);
const axis = new THREE.Vector3();

// sikke yüzü: tırtıklı kenar halkası ve taç kabartması (kabartma haritası olarak da kullanılır)
function faceCanvas(bg, ink) {
  const c = makeCanvas(256, 256);
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = ink; g.fillStyle = ink;
  g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 116, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    g.beginPath(); g.arc(128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98, 3.5, 0, Math.PI * 2); g.fill();
  }
  g.beginPath();
  [[74, 164], [66, 92], [100, 124], [128, 76], [156, 124], [190, 92], [182, 164]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath(); g.fill();
  g.fillRect(74, 172, 108, 13);
  return c;
}

export function setupCoins(scene, plan) {
  coins = plan || [];
  if (!coins.length) return;
  const map = new THREE.CanvasTexture(faceCanvas('#f2b632', '#ffdf86'));
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const bumpMap = new THREE.CanvasTexture(faceCanvas('#404040', '#ffffff'));
  const base = { metalness: 0.75, roughness: 0.28, envMapIntensity: 2.4 };
  const side = new THREE.MeshStandardMaterial({ ...base, color: '#e2a01f' });
  const face = new THREE.MeshStandardMaterial({ ...base, map, bumpMap, bumpScale: 2 });
  mesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(RADIUS, RADIUS, THICK, 36), [side, face, face], coins.length);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  scene.add(mesh);
}

function height(c, t) {
  if (t < c.tLand) return DROP * (1 - clamp((t - c.t0) / (c.tLand - c.t0)) ** 2);
  let a = t - c.tLand;
  for (const b of BOUNCES) {
    if (a < b.dur) return b.h * 4 * (a / b.dur) * (1 - a / b.dur);
    a -= b.dur;
  }
  return 0;
}

export function placeCoins(t) {
  if (!mesh) return;
  const settle = BOUNCES.reduce((s, b) => s + b.dur, 0);
  coins.forEach((c, i) => {
    const off = clamp((t - c.tOff) / OFF_DUR);
    const size = t < c.t0 ? 0 : 1 - ease.inOut(off);
    const k = clamp((t - c.t0) / (c.tLand - c.t0 + settle)); // 0: bırakıldı, 1: yattı
    const rest = 1 - ease.out(k);
    axis.set(Math.cos(c.axis), 0, Math.sin(c.axis));
    flip.setFromAxisAngle(axis, rest * c.turns * Math.PI * 2);
    yaw.setFromAxisAngle(UP, c.yaw + off * Math.PI);
    dummy.quaternion.multiplyQuaternions(flip, yaw);
    dummy.position.set(c.x - Math.cos(c.yaw) * c.slide * rest, THICK / 2 + 0.006 + height(c, t), c.z - Math.sin(c.yaw) * c.slide * rest);
    dummy.scale.setScalar(Math.max(size, 1e-4));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
}
