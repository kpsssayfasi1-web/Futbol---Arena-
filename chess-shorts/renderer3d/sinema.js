// "kalite": 3 (30 Aralık 2026, DEMO: kanal sahibi onaylamadan yeni videoda kullanılmaz). Aynı "lab" kimliği (krem masa,
// mavi duvar, adaçayı tahta, mavi–mercan hamle dili, fitil, simgeler, maskot), sinema düzeyinde sahne:
//   - pencereden gelen yumuşak ışık, meşe masa, ışık alan duvar; her kare birkaç alt karenin ortalaması (yumuşak gölge,
//     hareket bulanıklığı, hafif odak)
//   - hamlenin ışığı taşları ve kareleri gerçekten aydınlatır; şahta oda kısılır
//   - alınan taş havalanıp masadaki sıraya dizilir
//   - matta oda kararır, kamera şaha iner; "ŞAH MAT" masaya düşen altın harflerdir
import * as THREE from 'three';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { makeCanvas, rng, clamp, prog, ease, lerp, parseFen } from './util.js';

export const Q3 = {
  samples: 6, // alt kare sayısı
  shutter: 0.15 / 60, // sn: hareket bulanıklığı
  aperture: 0.09, // odak derinliği (birim)
  key: 3.4, env: 0.46, hemi: 0.2, fill: 0.2, rim: 0.55,
  keyPos: [-10, 17, 5.5], keySize: 1.1,
  light: '#e6d6b2', dark: '#7d9f78',
  ivory: '#f4ecda', ebony: '#141316',
  mist: 0.16, // yumuşak ışık saçılması
};
export const HERO = { from: 0.12, to: 1.45 }; // mattan sonra şaha yakın çekim (sn)
export const TEXT_AT = 1.95; // mattan sonra altın harflerin düşmeye başladığı an
const TRAY_Z = 5.55; // masadaki sıra (tahtanın kenarı 4,62)
export const FLIGHT = { from: 0.5, dur: 0.72 }; // alınan taş: hamlenin yarısında havalanır (oran), uçuş süresi (sn)

// ---- yüzeyler ----
export function oakTexture() { // açık meşe masa: boydan tahtalar, ince damar
  const w = 2048, r = rng(41), c = makeCanvas(w, w), g = c.getContext('2d'), n = 9;
  for (let i = 0; i < n; i++) {
    const x = (i * w) / n, l = r();
    g.fillStyle = `hsl(${33 + l * 4}, ${38 + l * 8}%, ${74 + l * 6}%)`; g.fillRect(x, 0, w / n + 1, w);
    g.save(); g.beginPath(); g.rect(x, 0, w / n, w); g.clip();
    for (let k = 0; k < 110; k++) {
      const q = x + (r() * w) / n, e = r() * 14, f = r() * 6;
      g.strokeStyle = `rgba(${r() < 0.7 ? '120,82,44' : '255,244,222'},${0.03 + r() * 0.09})`; g.lineWidth = 0.8 + r() * 3.4;
      g.beginPath(); g.moveTo(q, 0); for (let y = 0; y <= w; y += 128) g.lineTo(q + Math.sin(y * 0.0021 + f) * e, y); g.stroke();
    }
    g.restore(); g.fillStyle = 'rgba(70,44,22,0.4)'; g.fillRect(x - 1.5, 0, 3, w);
  }
  return c;
}
function windowCookie() { // pencere kanatları ve yaprak gölgesi: ortası (tahta) açık, kenarda desen belirgin
  const n = 512, c = makeCanvas(n, n), g = c.getContext('2d'), r = rng(5);
  g.fillStyle = '#5d5a58'; g.fillRect(0, 0, n, n); g.filter = 'blur(9px)'; g.fillStyle = '#ffffff';
  g.save(); g.translate(n / 2, n / 2); g.rotate(-0.16);
  for (let i = -2; i < 2; i++) for (let j = -2; j < 2; j++) g.fillRect(i * 118 + 6, j * 128 + 6, 106, 116);
  g.restore(); g.filter = 'blur(6px)'; g.fillStyle = 'rgba(70,72,66,0.55)';
  for (let i = 0; i < 46; i++) { g.save(); g.translate(r() < 0.5 ? r() * 140 : n - r() * 120, r() * n); g.rotate(r() * 6.3); g.beginPath(); g.ellipse(0, 0, 24, 8, 0, 0, 7); g.fill(); g.restore(); }
  g.filter = 'blur(40px)'; g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(n / 2, n / 2, 105, 105, 0, 0, 7); g.fill(); g.filter = 'none';
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---- sahne ----
export class Cinema {
  constructor(o) { Object.assign(this, o); this.text = null; this.build(); }

  build() {
    const { scene, key, table, wall } = this;
    scene.remove(key);
    const s = this.key3 = new THREE.SpotLight('#ffe9c8', Q3.key, 0, 0.62, 0.35, 0);
    s.position.set(...Q3.keyPos); s.target.position.set(0, 0, 0.5); s.castShadow = true; s.shadow.mapSize.set(2048, 2048);
    Object.assign(s.shadow, { bias: -0.0005, normalBias: 0.025, radius: 2.5 }); Object.assign(s.shadow.camera, { near: 6, far: 45 });
    s.map = windowCookie(); s.layers.enable(1); scene.add(s, s.target);
    const point = (c) => { const p = new THREE.PointLight(c, 0, 7, 1.6); p.layers.enable(1); scene.add(p); return p; };
    this.glow = point('#ffffff'); this.danger = point('#ff3a2a');
    const k = this.kingSpot = new THREE.SpotLight('#ffe2bd', 0, 0, 0.2, 0.8, 0); scene.add(k, k.target);
    const tex = new THREE.CanvasTexture(oakTexture()); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    table.material = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.55, clearcoat: 0.18, clearcoatRoughness: 0.4 });
    table.geometry = new THREE.PlaneGeometry(26, 26); table.position.z = 4;
    wall.material = new THREE.MeshStandardMaterial({ color: '#86a6cf', roughness: 0.95 }); wall.receiveShadow = true;
    this.gold = new THREE.MeshPhysicalMaterial({ color: '#ffd06a', metalness: 0.6, roughness: 0.28, envMapIntensity: 1.7, clearcoat: 0.5, emissive: '#6b3d00', emissiveIntensity: 0.55 });
  }

  async loadText() {
    this.font = new Font(await (await fetch('../assets/fonts/poppins-black-harfler.json')).json()); // assets/fonts/harf-uret.py
  }

  setText(label) { // her harf ayrı: sırayla düşer
    const size = 1.62, k = size / this.font.data.resolution, g = this.text = new THREE.Group(); let x = 0; this.letters = [];
    for (const ch of label) {
      const glyph = this.font.data.glyphs[ch], adv = (glyph ? glyph.ha : 300) * k;
      if (ch !== ' ') {
        const geo = new TextGeometry(ch, { font: this.font, size, depth: 0.34, curveSegments: 10, bevelEnabled: true, bevelThickness: 0.055, bevelSize: 0.035, bevelSegments: 4 });
        const m = new THREE.Mesh(geo, this.gold); m.castShadow = m.receiveShadow = true; m.position.x = x; g.add(m); this.letters.push(m);
      }
      x += adv + (ch === ' ' ? 0.3 : 0.06);
    }
    g.children.forEach((m) => { m.position.x -= x / 2; }); const w = Math.min(1, 7.7 / x); g.scale.setScalar(w); g.visible = false; this.scene.add(g);
  }

  // info: { mate, last, landed (son inişten beri sn), color, check (şah karesinin yeri), to (yeri), landingZ }
  update(t, info) {
    const { mate, glow, danger, kingSpot, key3, hemi, fill, rim, scene, base } = this, since = mate ? t - mate.t : -1;
    const dark = mate ? prog(since, 0, 0.16) * lerp(1, 0.3, ease.inOut(prog(since, HERO.to, 0.6))) : info.check ? 0.32 * prog(info.landed, 0, 0.25) : 0;
    key3.intensity = Q3.key * (1 - 0.78 * dark); scene.environmentIntensity = Q3.env * (1 - 0.6 * dark); hemi.intensity = Q3.hemi * (1 - 0.6 * dark); fill.intensity = Q3.fill * (1 - 0.7 * dark); rim.intensity = Q3.rim * (1 - 0.2 * dark);
    void base;
    glow.intensity = 0;
    if (info.to) { const a = info.landed, hit = a >= 0 ? Math.exp(-a * 3.2) : 0; glow.color.set(info.color); glow.intensity = (2.2 + 15 * hit) * prog(a, -0.02, 0.05); glow.position.set(info.to.x, 0.55, info.to.z + 0.45); }
    danger.intensity = 0; kingSpot.intensity = 0;
    const king = info.check || (mate && mate.pos);
    if (king) { const p = 0.8 + 0.2 * Math.sin(t * 6.5); danger.position.set(king.x + 0.3, 0.5, king.z + 0.75); danger.intensity = (mate ? 13 : 8 * p) * prog(info.landed, 0.05, 0.25); }
    if (mate) { kingSpot.position.set(mate.pos.x - 3, 11, mate.pos.z + 5); kingSpot.target.position.set(mate.pos.x - 0.3, 0.5, mate.pos.z + 0.3); kingSpot.intensity = 3.2 * dark; }
    this.placeText(since);
  }

  placeText(since) {
    if (!this.text) return; const a = since - TEXT_AT; this.text.visible = a > 0; if (a <= 0) return;
    this.text.position.set(0, -this.boardH + 0.04, 7.25); this.text.rotation.x = -0.72;
    this.letters.forEach((m, i) => { const u = a - i * 0.055, fall = 0.34, y = u < fall ? 5.5 * (1 - (Math.max(0, u) / fall) ** 2) : 0.22 * Math.max(0, Math.sin(clamp((u - fall) / 0.2) * Math.PI)) * (u - fall < 0.2 ? 1 : 0); m.visible = u > 0; m.position.y = y; m.rotation.x = u < fall ? 0.5 * (1 - u / fall) : 0; });
  }

  // alt kare: ışığın yeri biraz oynar (yumuşak gölge)
  jitter(i) { const r = Math.sqrt((i + 0.5) / Q3.samples) * Q3.keySize, a = i * 2.399963; this.key3.position.set(Q3.keyPos[0] + r * Math.cos(a), Q3.keyPos[1], Q3.keyPos[2] + r * Math.sin(a)); }
}

// ---- alınan taşlar: masadaki sıra ----
const START = { p: 8, n: 2, b: 2, r: 2, q: 1 }, ORDER = ['q', 'r', 'b', 'n', 'p'];
function missing(fen, color) { const left = { ...START }; Object.values(parseFen(fen)).forEach((p) => { if (p.color === color && left[p.type]) left[p.type]--; }); return ORDER.flatMap((k) => Array(left[k]).fill(k)); }
export function traySlot(i, near) { const row = Math.floor(i / 8), c = i % 8; return { x: 3.7 - c * 0.98, z: near ? TRAY_Z + row * 0.95 : -(TRAY_Z - 0.2) }; }
// t anında masada duran ve uçan taşlar: [{ type, color, slot, flight (0–1) ya da null, from }]
export function trayPieces(TL, stepAt, landing, moveDur, you, t) {
  const st = stepAt(t); let a = st.index; while (a > 0 && !TL.steps[a].transition) a--;
  const res = [], opp = you === 'w' ? 'b' : 'w';
  [[opp, true], [you, false]].forEach(([color, near]) => {
    const list = missing(TL.steps[a].fenStart, color); list.forEach((type, i) => res.push({ type, color, slot: traySlot(i, near), flight: null }));
    let n = list.length;
    TL.steps.slice(a, st.index + 1).forEach((s) => s.moves.forEach((m) => {
      if (!m.captured || m.color === color) return; const at = m.at + moveDur * FLIGHT.from, slot = traySlot(n++, near);
      if (t < at) return; const f = (t - at) / FLIGHT.dur; res.push({ type: m.captured, color, slot, flight: f < 1 ? f : null, from: m.flags.includes('e') ? m.to[0] + m.from[1] : m.to });
    }));
  });
  return res;
}

// ---- 2B: alt kareleri toplama ve yumuşak ışık saçılması ----
let mistCanvas = null;
export function drawMist(g, w, h) {
  mistCanvas = mistCanvas || makeCanvas(w / 4, h / 4); const m = mistCanvas.getContext('2d');
  m.filter = 'blur(9px) contrast(1.35) brightness(0.86)'; m.drawImage(g.canvas, 0, 0, w / 4, h / 4); m.filter = 'none';
  g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = 0.34; g.drawImage(mistCanvas, 0, 0, w, h); g.globalCompositeOperation = 'screen'; g.globalAlpha = Q3.mist; g.drawImage(mistCanvas, 0, 0, w, h); g.restore();
}
