// 2B katman: üstte küçük kimlik satırı (maskot + CHESSLAB), altında kutusuz tek satır altyazı. Başka yazı yok.
const CS = window.CS, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
Object.assign(CS, { lerp, clamp, hexA: (h, a) => `rgba(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',')},${a})`, roundRect: (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); }, ease: { outCubic: (p) => 1 - (1 - p) ** 3 }, LAYOUT: { mascot: { x: 0, y: 0, w: 252, h: 252 } } });
const VURGU = '#f2c14e', KREM = '#fff8ec';
// Kimlik satırı: durum = { t, ruh, oncekiRuh, gecis (0–1), konusuyor }
export function kimlik(g, durum, W, H) {
  const x = 60, y = W > H ? 84 : 128, m = 132;
  g.save(); g.beginPath(); g.arc(x + m / 2, y + m / 2, m / 2, 0, 7); g.clip(); const k = m / 200; g.translate(x - 26 * k, y - 26 * k); g.scale(k, k); CS.drawMascot(g, { t: durum.t, mood: durum.ruh, prevMood: durum.oncekiRuh || durum.ruh, moodP: durum.gecis ?? 1, speaking: durum.konusuyor, envelope: durum.agiz ?? null, look: null, pop: 0 }, '', '#f4efe6'); g.restore();
  g.strokeStyle = 'rgba(255,248,236,0.9)'; g.lineWidth = 5; g.beginPath(); g.arc(x + m / 2, y + m / 2, m / 2, 0, 7); g.stroke();
  g.fillStyle = KREM; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '700 34px Poppins'; g.letterSpacing = '2px'; g.fillText('CHESSLAB', x + m + 24, y + m / 2 + 2); g.letterSpacing = '0px';
}
// Tek satır altyazı: yer baştan ayrılır, her kelime kendi anında belirir. gorunur(i): 0–1
export function altyazi(g, sozler, vurgu, gorunur, W) {
  let b = 76; const orta = W / 2, taban = 412, bos = () => b * 0.28;
  const en = () => { g.font = `800 ${b}px Poppins`; return sozler.reduce((s, w) => s + g.measureText(w).width, 0) + bos() * (sozler.length - 1); };
  while (en() > W - 120) b--;
  g.textAlign = 'left'; g.textBaseline = 'middle'; let q = orta - en() / 2;
  sozler.forEach((s, i) => { g.globalAlpha = clamp(gorunur(i)); g.fillStyle = s === vurgu ? VURGU : KREM; g.fillText(s, q, taban + (1 - clamp(gorunur(i))) * 10); q += g.measureText(s).width + bos(); }); g.globalAlpha = 1;
}
export function buyukYazi(g, soz, p, W) {
  g.save(); g.globalAlpha = clamp(p); g.translate(W / 2, 412); const o = lerp(1.12, 1, CS.ease.outCubic(clamp(p))); g.scale(o, o); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 150px Poppins'; g.fillStyle = KREM; g.fillText(soz, 0, 0); g.restore();
}
export function katman(g, K, p, W, H, logo) {
  kimlik(g, { t: 1, ruh: K.ruh, konusuyor: true, agiz: 0.4 }, W, H);
  if (W > H) return yatay(g, K, W, H);
  if (K.buyuk) buyukYazi(g, K.buyuk, 1, W);
  else if (K.yazi) altyazi(g, K.yazi, K.yazi[K.vurgu], () => 1, W);
}
// uzun video: solda bölüm adı ve sayacı, sağda tahta, altyazı solun altında
function yatay(g, K, W, H) {
  const [ad, no, top] = K.bolum, x = 60; g.fillStyle = KREM; g.textAlign = 'left'; g.font = '800 84px Poppins'; ad.split(' ').forEach((s, i) => g.fillText(s, x, 420 + i * 92));
  for (let i = 0; i < top; i++) { g.fillStyle = i < no ? VURGU : 'rgba(255,248,236,0.25)'; g.beginPath(); g.roundRect(x + i * 58, 590, 46, 10, 5); g.fill(); }
  g.font = '700 30px Poppins'; g.fillStyle = 'rgba(255,248,236,0.75)'; g.fillText(`${no} / ${top}`, x, 336);
  g.font = '700 54px Poppins'; K.yazi.forEach((s, i) => { g.fillStyle = i === K.vurgu ? VURGU : KREM; g.fillText(s, x, 850 + i * 72); });
}
