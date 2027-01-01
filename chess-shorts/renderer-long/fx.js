// Uzun video "sinema" hamle efektleri (2026-12-15). Referans: hamle karesinin ışıması, yolun yanması, saldırıda
// kırmızı kare ve ok; ama renkler ve biçimler ChessLab'in kendi dili:
//   - tahtaya yatık ışık katmanı (tuval, toplamalı karışım, bloom ile parlar): ışıyan kare, yol izi, dalga halkası,
//     akan oklar (kırmızı saldırı, yeşil iyi/koruma, mavi plan, sarı dikkat; anlamlar sabit)
//   - karelerden yükselen ışık sütunları (hamlenin kalkış/varış karesi, şah, mat)
//   - kıvılcımlar (inişte, almada, matta)
import * as THREE from 'three';
import { clamp, ease, makeCanvas, rng, sqXZ } from '../renderer3d/util.js';

export const UNITS = 10;
const PPU = 128;
export const canvas = makeCanvas(UNITS * PPU, UNITS * PPU);
const g = canvas.getContext('2d');
export function clear() { g.clearRect(0, 0, canvas.width, canvas.height); }
const px = (sq) => { const c = sqXZ(sq); return { x: (c.x + UNITS / 2) * PPU, y: (c.z + UNITS / 2) * PPU }; };
export function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${clamp(a)})`;
}
function roundRect(x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

// ışıyan kare: içte yumuşak dolgu, kenarda parlak çizgi; "pulse" ile nefes alır
export function tile(sq, color, a, { pulse = 0, t = 0, inset = 0.06 } = {}) {
  if (a <= 0.01) return;
  const p = px(sq);
  const s = PPU * (1 - 2 * inset);
  const k = a * (1 - pulse * 0.35 + pulse * 0.35 * Math.sin(t * 7));
  const x = p.x - s / 2;
  const y = p.y - s / 2;
  const rg = g.createRadialGradient(p.x, p.y, s * 0.1, p.x, p.y, s * 0.75);
  rg.addColorStop(0, rgba(color, 0.32 * k));
  rg.addColorStop(1, rgba(color, 0.62 * k));
  g.fillStyle = rg;
  roundRect(x, y, s, s, s * 0.1);
  g.fill();
  g.lineWidth = s * 0.07;
  g.strokeStyle = rgba(color, 0.9 * k);
  g.stroke();
  g.lineWidth = s * 0.022;
  g.strokeStyle = rgba('#ffffff', 0.75 * k);
  g.stroke();
}
// köşe parantezleri: hedef işareti (saldırı altındaki kare)
export function brackets(sq, color, a, t) {
  if (a <= 0.01) return;
  const p = px(sq);
  const s = PPU * (0.5 + 0.06 * Math.sin(t * 6)) * (1.4 - 0.4 * a);
  const L = PPU * 0.2;
  g.strokeStyle = rgba(color, a);
  g.lineWidth = PPU * 0.06;
  g.lineCap = 'round';
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => {
    g.beginPath();
    g.moveTo(p.x + sx * s, p.y + sy * s - sy * L);
    g.lineTo(p.x + sx * s, p.y + sy * s);
    g.lineTo(p.x + sx * s - sx * L, p.y + sy * s);
    g.stroke();
  });
}
// dalga halkası: inişte kareden dışa yayılır
export function ripple(sq, color, age, { dur = 0.8, max = 1.5, width = 0.09 } = {}) {
  if (age < 0 || age > dur) return;
  const k = age / dur;
  const p = px(sq);
  g.strokeStyle = rgba(color, (1 - k) * 0.95);
  g.lineWidth = PPU * width * (1 - 0.6 * k);
  g.beginPath();
  g.arc(p.x, p.y, PPU * (0.3 + (max - 0.3) * ease.out(k)), 0, Math.PI * 2);
  g.stroke();
}
// hamlenin geçtiği kareler: taş geçerken sırayla yanar, sonra söner (at için L biçimi)
export function pathSquares(m) {
  const f = m.from.charCodeAt(0) - 97;
  const r = +m.from[1];
  const tf = m.to.charCodeAt(0) - 97;
  const tr = +m.to[1];
  const sq = (a, b) => String.fromCharCode(97 + a) + b;
  const out = [];
  if (m.piece === 'n') {
    const df = tf - f;
    const dr = tr - r;
    if (Math.abs(df) === 2) { out.push(sq(f + Math.sign(df), r), sq(tf, r)); } else { out.push(sq(f, r + Math.sign(dr)), sq(f, tr)); }
    return out;
  }
  const n = Math.max(Math.abs(tf - f), Math.abs(tr - r));
  for (let i = 1; i < n; i++) out.push(sq(f + Math.round(((tf - f) * i) / n), r + Math.round(((tr - r) * i) / n)));
  return out;
}
export function trail(m, color, p, fade) {
  const sqs = pathSquares(m);
  sqs.forEach((s, i) => {
    const at = (i + 1) / (sqs.length + 1);
    const on = clamp((p - at * 0.9) * 6);
    tile(s, color, on * 0.55 * fade, { inset: 0.14 });
  });
}
// akan ok: yumuşak hâle + parlak öz + uca doğru akan şevronlar; k ile çizilerek uzar
export function arrow(a, b, color, k, t, alpha = 1) {
  if (k <= 0.01) return;
  const A = px(a);
  const B = px(b);
  const dx = B.x - A.x;
  const dy = B.y - A.y;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const start = PPU * 0.32;
  const head = PPU * 0.42;
  const L = Math.max(0, (len - start - PPU * 0.18) * ease.out(clamp(k)));
  const sx = A.x + ux * start;
  const sy = A.y + uy * start;
  const ex = sx + ux * L;
  const ey = sy + uy * L;
  g.save();
  g.lineCap = 'round';
  const band = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex - ux * head * 0.6, ey - uy * head * 0.6); g.stroke(); };
  band(PPU * 0.3, rgba(color, 0.22 * alpha));
  band(PPU * 0.16, rgba(color, 0.85 * alpha));
  band(PPU * 0.05, rgba('#ffffff', 0.8 * alpha));
  // akan şevronlar
  g.strokeStyle = rgba('#ffffff', 0.55 * alpha);
  g.lineWidth = PPU * 0.035;
  const step = PPU * 0.42;
  const off = (t * PPU * 1.6) % step;
  for (let d = off; d < L - head; d += step) {
    const cx = sx + ux * d;
    const cy = sy + uy * d;
    const w = PPU * 0.07;
    g.beginPath();
    g.moveTo(cx - ux * w - uy * w, cy - uy * w + ux * w);
    g.lineTo(cx, cy);
    g.lineTo(cx - ux * w + uy * w, cy - uy * w - ux * w);
    g.stroke();
  }
  // uç
  if (k > 0.6) {
    const hk = clamp((k - 0.6) / 0.4);
    const hw = PPU * 0.27 * ease.out(hk);
    g.fillStyle = rgba(color, 0.95 * alpha);
    g.beginPath();
    g.moveTo(ex + ux * PPU * 0.08, ey + uy * PPU * 0.08);
    g.lineTo(ex - ux * head - uy * hw, ey - uy * head + ux * hw);
    g.lineTo(ex - ux * head * 0.7, ey - uy * head * 0.7);
    g.lineTo(ex - ux * head + uy * hw, ey - uy * head - ux * hw);
    g.closePath();
    g.fill();
    g.strokeStyle = rgba('#ffffff', 0.7 * alpha);
    g.lineWidth = PPU * 0.025;
    g.stroke();
  }
  g.restore();
}

// --- ışık sütunları ----------------------------------------------------------------------------------------------
function columnTexture() {
  const c = makeCanvas(8, 256);
  const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, 'rgba(255,255,255,0)');
  gr.addColorStop(0.55, 'rgba(255,255,255,0.18)');
  gr.addColorStop(1, 'rgba(255,255,255,0.85)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 8, 256);
  return new THREE.CanvasTexture(c);
}
const COL_TEX = columnTexture();
export const columns = [];
export function setupColumns(scene, n = 6) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(0.66, 0.66, 1, 4, 1, true),
      new THREE.MeshBasicMaterial({ map: COL_TEX, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
    );
    m.rotation.y = Math.PI / 4;
    m.renderOrder = 3;
    m.visible = false;
    scene.add(m);
    columns.push(m);
  }
}
let colUsed = 0;
export function resetColumns() { colUsed = 0; columns.forEach((c) => { c.visible = false; }); }
let CAM = null;
export function setColumnCamera(cam) { CAM = cam; }
export function column(sq, color, a, height = 1.4) {
  const c = sqXZ(sq);
  if (CAM) a *= clamp((Math.hypot(CAM.position.x - c.x, CAM.position.z - c.z) - 1.2) / 2.5);
  if (a <= 0.01 || colUsed >= columns.length) return;
  const m = columns[colUsed++];
  m.visible = true;
  m.scale.set(1, height, 1);
  m.position.set(c.x, height / 2 + 0.01, c.z);
  m.material.color.set(color).multiplyScalar(0.9 * a);
}

// --- kıvılcımlar ---------------------------------------------------------------------------------------------------
function dotTexture() {
  const c = makeCanvas(64, 64);
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.35, 'rgba(255,255,255,0.6)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
const MAXP = 600;
let points = null;
export function setupSparks(scene) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAXP * 3), 3));
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(MAXP * 3), 3));
  points = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.11, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  points.frustumCulled = false;
  points.renderOrder = 4;
  scene.add(points);
}
// bursts: [{ sq, age, seed, color, n, power, dur }]
export function sparks(bursts) {
  const pos = points.geometry.attributes.position.array;
  const col = points.geometry.attributes.color.array;
  let i = 0;
  const tmp = new THREE.Color();
  bursts.forEach((b) => {
    const r = rng(b.seed);
    const c = sqXZ(b.sq);
    for (let k = 0; k < b.n && i < MAXP; k++, i++) {
      const ang = r() * Math.PI * 2;
      const sp = (0.8 + r() * 1.8) * b.power;
      const up = (1.2 + r() * 2.2) * b.power;
      const life = b.dur * (0.6 + 0.4 * r());
      const a = b.age;
      const alive = a >= 0 && a < life;
      const drag = 1 - Math.exp(-2.2 * a);
      pos[i * 3] = c.x + Math.cos(ang) * (0.25 + sp * drag / 2.2);
      pos[i * 3 + 1] = alive ? 0.05 + up * drag / 2.2 - 1.6 * a * a : -10;
      pos[i * 3 + 2] = c.z + Math.sin(ang) * (0.25 + sp * drag / 2.2);
      tmp.set(r() < 0.3 ? '#ffffff' : b.color).multiplyScalar(alive ? 2.2 * (1 - a / life) : 0);
      col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b;
    }
  });
  for (; i < MAXP; i++) pos[i * 3 + 1] = -10;
  points.geometry.attributes.position.needsUpdate = true;
  points.geometry.attributes.color.needsUpdate = true;
}

// --- referans hamle dili (kanal sahibi, 2026-12-15): dolu renkli kareler, kırmızı saldırı hattı, çarpı ----------
// dolu kare: düz, opak renk + yumuşak kenar ışıması (taşın altındaki kare tamamen boyanır)
export function fill(sq, color, a, { pulse = 0, t = 0 } = {}) {
  if (a <= 0.01) return;
  const p = px(sq);
  const s = PPU * 0.98;
  const k = a * (1 - pulse * 0.25 + pulse * 0.25 * Math.sin(t * 6));
  g.save();
  g.shadowColor = rgba(color, 0.9 * k);
  g.shadowBlur = PPU * 0.12;
  g.fillStyle = rgba(color, 0.9 * k);
  g.fillRect(p.x - s / 2, p.y - s / 2, s, s);
  g.restore();
  g.lineWidth = PPU * 0.04;
  g.strokeStyle = rgba('#ffffff', 0.35 * k);
  g.strokeRect(p.x - s / 2 + PPU * 0.04, p.y - s / 2 + PPU * 0.04, s - PPU * 0.08, s - PPU * 0.08);
}
// iki kare arasındaki düz ya da çapraz hat (uçlar hariç)
export function lineSquares(a, b) {
  const f = a.charCodeAt(0) - 97; const r = +a[1];
  const tf = b.charCodeAt(0) - 97; const tr = +b[1];
  const df = Math.sign(tf - f); const dr = Math.sign(tr - r);
  const n = Math.max(Math.abs(tf - f), Math.abs(tr - r));
  if (!(f === tf || r === tr || Math.abs(tf - f) === Math.abs(tr - r))) return [];
  const out = [];
  for (let i = 1; i < n; i++) out.push(String.fromCharCode(97 + f + df * i) + (r + dr * i));
  return out;
}
// lazer: iki kare arasında parlak çift çizgi, k ile uzar
export function laser(a, b, color, k) {
  if (k <= 0.01) return;
  const A = px(a); const B = px(b);
  const x = A.x + (B.x - A.x) * ease.out(k); const y = A.y + (B.y - A.y) * ease.out(k);
  g.save();
  g.lineCap = 'round';
  g.shadowColor = rgba(color, 1);
  g.shadowBlur = PPU * 0.1;
  g.strokeStyle = rgba(color, 0.95);
  g.lineWidth = PPU * 0.1;
  g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(x, y); g.stroke();
  g.shadowBlur = 0;
  g.strokeStyle = rgba('#ffffff', 0.8);
  g.lineWidth = PPU * 0.03;
  g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(x, y); g.stroke();
  g.restore();
}
// çarpı: savunmasız ya da alınacak taşın karesinde
export function cross(sq, color, a, t) {
  if (a <= 0.01) return;
  const p = px(sq);
  const s = PPU * 0.24 * (0.6 + 0.4 * ease.out(clamp(a))) * (1 + 0.05 * Math.sin(t * 7));
  g.save();
  g.lineCap = 'round';
  g.shadowColor = rgba(color, 1);
  g.shadowBlur = PPU * 0.2;
  g.strokeStyle = rgba('#ffffff', 0.95 * a);
  g.lineWidth = PPU * 0.08;
  g.beginPath();
  g.moveTo(p.x - s, p.y - s); g.lineTo(p.x + s, p.y + s);
  g.moveTo(p.x + s, p.y - s); g.lineTo(p.x - s, p.y + s);
  g.stroke();
  g.restore();
}
