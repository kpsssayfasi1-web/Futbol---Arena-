// 2B katman: üstte küçük kimlik satırı (maskot + CHESSLAB), altında kutusuz tek satır altyazı. Başka yazı yok.
const CS = window.CS, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
Object.assign(CS, { lerp, clamp, hexA: (h, a) => `rgba(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',')},${a})`, roundRect: (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); }, ease: { outCubic: (p) => 1 - (1 - p) ** 3 }, LAYOUT: { mascot: { x: 0, y: 0, w: 252, h: 252 } } });
const VURGU = '#f2c14e', KREM = '#fff8ec';
export function katman(g, K, p, W, H, logo) {
  const x = 60, y = W > H ? 84 : 128, m = 132;
  g.save(); g.beginPath(); g.arc(x + m / 2, y + m / 2, m / 2, 0, 7); g.clip(); const k = m / 200; g.translate(x - 26 * k, y - 26 * k); g.scale(k, k); CS.drawMascot(g, { t: 1, mood: K.ruh, prevMood: K.ruh, moodP: 1, speaking: true, envelope: 0.4, look: null, pop: 0 }, '', '#f4efe6'); g.restore();
  g.strokeStyle = 'rgba(255,248,236,0.9)'; g.lineWidth = 5; g.beginPath(); g.arc(x + m / 2, y + m / 2, m / 2, 0, 7); g.stroke();
  g.fillStyle = KREM; g.textBaseline = 'middle'; g.font = '700 34px Poppins'; g.letterSpacing = '2px'; g.fillText('CHESSLAB', x + m + 24, y + m / 2 + 2); g.letterSpacing = '0px';
  if (W > H) return yatay(g, K, W, H);
  const orta = W / 2, taban = 412; g.textAlign = 'center';
  if (K.buyuk) { g.font = '800 150px Poppins'; g.fillStyle = KREM; g.fillText(K.buyuk, orta, taban); }
  else if (K.yazi) { let b = 76; const ol = () => { g.font = `800 ${b}px Poppins`; return K.yazi.reduce((s, w) => s + g.measureText(w).width, 0) + b * 0.28; }; let w = ol(); while (w > W - 120) { b--; w = ol(); } g.textAlign = 'left'; let q = orta - w / 2; K.yazi.forEach((s, i) => { g.fillStyle = i === K.vurgu ? VURGU : KREM; g.fillText(s, q, taban); q += g.measureText(s).width + b * 0.28; }); }
}
// uzun video: solda bölüm adı ve sayacı, sağda tahta, altyazı solun altında
function yatay(g, K, W, H) {
  const [ad, no, top] = K.bolum, x = 60; g.fillStyle = KREM; g.textAlign = 'left'; g.font = '800 84px Poppins'; ad.split(' ').forEach((s, i) => g.fillText(s, x, 420 + i * 92));
  for (let i = 0; i < top; i++) { g.fillStyle = i < no ? VURGU : 'rgba(255,248,236,0.25)'; g.beginPath(); g.roundRect(x + i * 58, 590, 46, 10, 5); g.fill(); }
  g.font = '700 30px Poppins'; g.fillStyle = 'rgba(255,248,236,0.75)'; g.fillText(`${no} / ${top}`, x, 336);
  g.font = '700 54px Poppins'; K.yazi.forEach((s, i) => { g.fillStyle = i === K.vurgu ? VURGU : KREM; g.fillText(s, x, 850 + i * 72); });
}
