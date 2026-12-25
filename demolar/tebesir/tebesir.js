// Tebeşir çizim dili: her çizgi bir "basınç" haritasına çizilir (alfa = basınç). Tahtanın pürüzü
// ile birleşip gerçek tebeşir tanesine dönüşmesi sahne.js içindeki shader'da olur.
export const RENK = { beyaz: '#f6f3ea', sari: '#ffd764', mavi: '#7cc4f2', kirmizi: '#ff7a68', yesil: '#9fe08a', turuncu: '#ffab5c' };

export function rastgele(tohum) {
  let s = tohum >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Catmull-Rom ile yumuşatılmış, eşit aralıklı noktalar
export function yol(noktalar, { kose = false, kapali = false, adim = 5 } = {}) {
  const p = kapali ? [...noktalar, noktalar[0]] : noktalar;
  const ham = [];
  if (kose) ham.push(...p);
  else {
    const al = (i) => (kapali ? noktalar[(i + noktalar.length) % noktalar.length] : p[Math.max(0, Math.min(p.length - 1, i))]);
    for (let i = 0; i < p.length - 1; i++) {
      const [a, b, c, d] = [al(i - 1), al(i), al(i + 1), al(i + 2)];
      for (let k = 0; k < 16; k++) {
        const t = k / 16; const t2 = t * t; const t3 = t2 * t;
        ham.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t2 + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t3)));
      }
    }
    ham.push(p[p.length - 1]);
  }
  const cik = [ham[0]]; let kalan = adim;
  for (let i = 1; i < ham.length; i++) {
    let [x, y] = ham[i - 1]; const [X, Y] = ham[i]; let d = Math.hypot(X - x, Y - y);
    while (d >= kalan) { const o = kalan / d; x += (X - x) * o; y += (Y - y) * o; cik.push([x, y]); d = Math.hypot(X - x, Y - y); kalan = adim; }
    kalan -= d;
  }
  cik.push(ham[ham.length - 1]);
  return cik;
}

const uzunluk = (n) => n.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - n[i][0], p[1] - n[i][1]), 0);

// Çizgi tanımı -> {tur, noktalar, boy, ...}
export function cizgi(noktalar, o = {}) {
  const n = yol(noktalar, o);
  return { tur: 'cizgi', n, boy: uzunluk(n), w: 7, renk: RENK.beyaz, basinc: 0.8, tohum: Math.round(noktalar[0][0] * 7 + noktalar[0][1] * 13 + noktalar.length), ...o };
}

// Tebeşirin yan yüzüyle tarama: kenar içinde açılı, geniş, hafif bastırılmış izler
export function tarama(kenar, { aci = -0.9, aralik = 15, w = 17, renk = RENK.beyaz, basinc = 0.42, tohum = 5 } = {}) {
  const r = rastgele(tohum); const c = Math.cos(aci); const s = Math.sin(aci);
  const don = kenar.map(([x, y]) => [x * c + y * s, -x * s + y * c]);
  const ys = don.map((q) => q[1]); const n = []; const parca = [];
  for (let y = Math.min(...ys) + aralik / 2; y < Math.max(...ys); y += aralik) {
    const kes = [];
    don.forEach((a, i) => { const b = don[(i + 1) % don.length]; if ((a[1] <= y) !== (b[1] <= y)) kes.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); });
    kes.sort((a, b) => a - b);
    for (let i = 0; i + 1 < kes.length; i += 2) {
      const x0 = kes[i] + 3 + r() * 5; const x1 = kes[i + 1] - 3 - r() * 5;
      if (x1 - x0 < 6) continue;
      const uc = [[x0, y + (r() - 0.5) * 3], [(x0 + x1) / 2, y + (r() - 0.5) * 4], [x1, y + (r() - 0.5) * 3]].map(([X, Y]) => [X * c - Y * s, X * s + Y * c]);
      if (parca.length % 2) uc.reverse();
      parca.push(cizgi(uc, { w, renk, basinc: basinc * (0.85 + r() * 0.3), tohum: Math.floor(r() * 1e6), adim: 9 }));
    }
  }
  return parca;
}

export function yazi(metin, x, y, boyut, o = {}) {
  return { tur: 'yazi', metin, x, y, boyut, boy: metin.length * boyut * 0.9, renk: RENK.beyaz, basinc: 0.8, font: 'Patrick Hand', hiza: 'left', ...o };
}

let kayna = 0; // kare kare animasyonda çizginin canlı titremesi
export const kaynat = (n) => { kayna = n; };

// tek bir izi "oran" (0..1) kadar çizer; tebeşir ucunun yerini döndürür
function izCiz(ctx, iz, oran) {
  if (oran <= 0) return null;
  ctx.fillStyle = iz.renk; ctx.globalAlpha = iz.basinc;
  if (iz.tur === 'yazi') {
    ctx.save(); ctx.font = `${iz.boyut}px "${iz.font}"`; ctx.textBaseline = 'alphabetic';
    const g = ctx.measureText(iz.metin).width; const x0 = iz.hiza === 'center' ? iz.x - g / 2 : iz.x;
    ctx.beginPath(); ctx.rect(x0 - 20, iz.y - iz.boyut * 1.3, (g + 40) * oran, iz.boyut * 2); ctx.clip();
    ctx.fillText(iz.metin, x0, iz.y); ctx.restore();
    const f = oran * 40; return [x0 + g * oran, iz.y - iz.boyut * (0.32 + 0.3 * Math.sin(f))];
  }
  const cek = (n, w) => { ctx.lineWidth = w; ctx.beginPath(); n.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
  ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = iz.renk;
  if (iz.tur === 'hale') { ctx.globalCompositeOperation = 'destination-out'; ctx.globalAlpha = 1; iz.hamle.forEach((h) => cek(h.n, iz.w)); ctx.globalCompositeOperation = 'source-over'; return null; }
  if (iz.tur === 'blok') { // içi boş kalın harf: dış hat, içini sil, renkle tara
    let kalan = iz.boy * oran; const acik = []; let uc = null;
    for (const h of iz.hamle) { if (kalan <= 0) break; const s = Math.max(2, Math.ceil(h.n.length * Math.min(1, kalan / h.boy))); acik.push(h.n.slice(0, s)); uc = h.n[Math.min(s, h.n.length) - 1]; kalan -= h.boy; }
    acik.forEach((n) => cek(n, iz.w)); ctx.globalCompositeOperation = 'destination-out'; ctx.globalAlpha = 1; acik.forEach((n) => cek(n, iz.ic)); ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = iz.dolgu; ctx.globalAlpha = 0.6; acik.forEach((n) => cek(n, iz.ic * 0.62)); return uc;
  }
  const son = Math.max(1, Math.floor((iz.n.length - 1) * oran));
  if (iz.yuvarlak) { // kalın kontür: yuvarlak uç ve köşe, el titremesiyle iki geçiş
    const q = rastgele(iz.tohum + kayna * 7919); const f = q() * 9; const g = q() * 9; const n = iz.n.slice(0, son + 1);
    const tit = (a, b) => n.map(([x, y], i) => [x + Math.sin(i * 0.19 + f + b) * a, y + Math.sin(i * 0.23 + g + b) * a]);
    ctx.globalAlpha = iz.basinc * 0.8; cek(tit(iz.w * 0.05, 0), iz.w * 0.92); ctx.globalAlpha = iz.basinc * 0.6; cek(tit(iz.w * 0.1, 2), iz.w * 0.74); return iz.n[son];
  } const r = rastgele(iz.tohum);
  const f1 = r() * 9; const f2 = r() * 9; const sol = []; const sag = [];
  for (let i = 0; i <= son; i++) {
    const p = iz.n[i]; const a = iz.n[Math.max(0, i - 1)]; const b = iz.n[Math.min(iz.n.length - 1, i + 1)];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const nx = -(b[1] - a[1]) / L; const ny = (b[0] - a[0]) / L;
    const uc = Math.min(1, 0.55 + i / 4, 0.55 + (iz.n.length - 1 - i) / 4);
    const w = (iz.w / 2) * uc * (0.9 + 0.16 * Math.sin(i * 0.21 + f1) + 0.12 * (r() - 0.5));
    const k = Math.sin(i * 0.09 + f2) * iz.w * 0.09;
    sol.push([p[0] + nx * (w + k), p[1] + ny * (w + k)]); sag.push([p[0] - nx * (w - k), p[1] - ny * (w - k)]);
  }
  ctx.beginPath(); [...sol, ...sag.reverse()].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill();
  return iz.n[son];
}

// izleri sırayla, toplam boyun "oran"ı kadar çizer
export function ciz(ctx, izler, oran = 1) {
  const toplam = izler.reduce((s, i) => s + i.boy, 0); let kalan = toplam * oran; let uc = null;
  for (const iz of izler) {
    if (kalan <= 0) break;
    const p = izCiz(ctx, iz, Math.min(1, kalan / iz.boy)); if (p) uc = { p, renk: iz.renk };
    kalan -= iz.boy;
  }
  ctx.globalAlpha = 1;
  return uc;
}
