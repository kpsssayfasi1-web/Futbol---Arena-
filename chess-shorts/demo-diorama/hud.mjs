// 2B katman: yuvarlak, aydınlık yazı dili. Kelime zamanları demo-sinema ile aynı kayıttan gelir.
import { clamp, ss, seg, outBack } from '../demo-sinema/util.mjs';
import { CH } from '../demo-sinema/hud.mjs';
import { T } from './story.mjs';
const NAVY = '#16233f', SUN = '#ffd23c', CORAL = '#ff5b46', WHITE = '#ffffff', CY = 1470, FS = 108;
const F = (px) => `800 ${px}px Balo`;
let logo;
export async function loadHud() { logo = new Image(); logo.src = '/branding/kapak-logo.png'; await logo.decode(); await document.fonts.load(F(40), 'Aİğşı'); await document.fonts.load(F(40), 'A'); }
function captions(x, t) {
  let i = -1; CH.forEach((c, k) => { if (t >= c[0].s - 0.1) i = k; }); if (i < 0) return;
  const c = CH[i], nx = CH[i + 1], end = Math.min(c[c.length - 1].e + 0.3, nx ? nx[0].s - 0.1 : 99), a = ss(c[0].s - 0.1, c[0].s, t) * (1 - ss(end - 0.08, end, t)); if (a <= 0) return;
  x.save(); let fs = FS; x.font = F(fs); const sum = () => c.reduce((q, w) => q + x.measureText(w.w).width, 0) + fs * 0.25 * (c.length - 1); let tot = sum(); if (tot > 900) { fs *= 900 / tot; x.font = F(fs); tot = sum(); }
  x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; let px = 540 - tot / 2; const pos = c.map((w) => { const wd = x.measureText(w.w).width, p = px + wd / 2; px += wd + fs * 0.25; return [p, wd]; });
  // önce bütün konturlar, sonra bütün harfler: komşu kelimenin konturu harfi kesmez
  for (const pass of [0, 1]) c.forEach((w, n) => {
    const [p, wd] = pos[n], k = seg(w.s - 0.04, w.s + 0.1, t), on = k > 0 && t < w.e + 0.02, up = Math.sin(Math.PI * seg(w.s - 0.04, w.s + 0.24, t)); x.save(); x.globalAlpha = a; x.translate(p, CY - 12 * up); x.scale(1 + 0.06 * up, 1 + 0.06 * up);
    if (!pass) { x.shadowColor = 'rgba(10,18,40,.45)'; x.shadowBlur = 18; x.shadowOffsetY = 8; x.strokeStyle = NAVY; x.lineWidth = 22; x.strokeText(w.w, -wd / 2, 0); } else { x.fillStyle = k > 0 ? (w.c ? CORAL : on ? SUN : WHITE) : '#93a0bb'; x.fillText(w.w, -wd / 2, 0); } x.restore();
  });
  x.restore();
}
// hap biçimli etiket
function pill(x, cx, cy, text, a, { bg = WHITE, fg = NAVY, px = 50, pop = 1, icon = null } = {}) {
  if (a <= 0) return; x.save(); x.globalAlpha = clamp(a); x.font = F(px); const w = x.measureText(text).width, h = px * 1.42, iw = icon ? px * 0.95 : 0, W = w + iw + px * 1.1; x.translate(clamp(cx, W / 2 + 40, 1040 - W / 2), cy); const sc = 0.55 + 0.45 * outBack(clamp(pop), 2.2); x.scale(sc, sc);
  x.shadowColor = 'rgba(12,20,45,.38)'; x.shadowBlur = 26; x.shadowOffsetY = 9; x.fillStyle = bg; x.beginPath(); x.roundRect(-W / 2, -h / 2, W, h, h / 2); x.fill(); x.shadowColor = 'transparent';
  if (icon) icon(x, -W / 2 + px * 0.95, 0, px * 0.62, fg); x.fillStyle = fg; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(text, -W / 2 + px * 0.55 + iw, px * 0.09); x.restore();
}
const pawnIcon = (x, cx, cy, r, col) => { x.save(); x.translate(cx, cy); x.fillStyle = col; x.beginPath(); x.arc(0, -r * 0.42, r * 0.36, 0, 7); x.fill(); x.beginPath(); x.moveTo(-r * 0.2, -r * 0.15); x.quadraticCurveTo(-r * 0.12, r * 0.35, -r * 0.55, r * 0.6); x.lineTo(-r * 0.55, r * 0.8); x.lineTo(r * 0.55, r * 0.8); x.lineTo(r * 0.55, r * 0.6); x.quadraticCurveTo(r * 0.12, r * 0.35, r * 0.2, -r * 0.15); x.closePath(); x.fill(); x.restore(); };
// oyuncu adı: taşı gösteren küçük kuyruklu kart
function name(x, p, text, sub, a, dx, dy) {
  if (a <= 0 || !p[2]) return; x.save(); x.globalAlpha = clamp(a * 1.5); x.font = F(56); const w1 = x.measureText(text).width; x.font = F(34); const W = Math.max(w1, x.measureText(sub).width) + 64, H = 132; const cx = clamp(p[0] + dx, W / 2 + 40, 1040 - W / 2), cy = Math.max(190, p[1] + dy), k = outBack(clamp(a), 1.6);
  x.translate(cx, cy); x.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); x.shadowColor = 'rgba(12,20,45,.38)'; x.shadowBlur = 26; x.shadowOffsetY = 9; x.fillStyle = WHITE; x.beginPath(); x.roundRect(-W / 2, -H / 2, W, H, 34); const tx = p[0] - cx, ty = p[1] - cy, s = Math.sign(tx) || 1, ex = clamp(Math.abs(tx), 0, W / 2 - 10) * s; x.fill();
  x.shadowColor = 'transparent'; x.beginPath(); if (Math.abs(tx) > W / 2) { x.moveTo(s * (W / 2 - 6), -18); x.lineTo(s * (W / 2 + 34), clamp(ty, -30, 30)); x.lineTo(s * (W / 2 - 6), 18); } else { x.moveTo(ex - 20, H / 2 - 4); x.lineTo(ex, H / 2 + 34); x.lineTo(ex + 20, H / 2 - 4); } x.fill();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = NAVY; x.font = F(56); x.fillText(text, 0, -20); x.fillStyle = '#5b6b8c'; x.font = F(34); x.fillText(sub, 0, 34); x.restore();
}
function blunder(x, p, a, k) {
  if (a <= 0 || !p[2]) return; x.save(); x.globalAlpha = clamp(a); x.translate(clamp(p[0], 110, 970), clamp(p[1], 300, 1300)); const sc = 0.3 + 0.7 * outBack(clamp(k), 3); x.scale(sc, sc); x.rotate(-0.1);
  x.shadowColor = 'rgba(12,20,45,.45)'; x.shadowBlur = 24; x.shadowOffsetY = 9; x.fillStyle = CORAL; x.beginPath(); x.arc(0, 0, 70, 0, 7); x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = WHITE; x.lineWidth = 9; x.stroke(); x.fillStyle = WHITE; x.font = F(92); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('??', 0, 9); x.restore();
}
const io = (t, a, b, f = 0.2) => ss(a, a + f, t) * (1 - ss(b - f, b, t));
export function drawHud(x, t, s, project) {
  const wm = ss(3.0, 3.4, t) * (1 - ss(T.logo - 0.3, T.logo, t)); if (wm > 0) { x.save(); x.globalAlpha = 0.75 * wm; x.shadowColor = 'rgba(10,20,50,.5)'; x.shadowBlur = 14; x.drawImage(logo, 20, 20, 285, 400, 54, 110, 68, 95); x.restore(); }
  const K = (dx, y) => project(s.king[0] + dx, y + s.king[1], s.king[2]), top = 250;
  pill(x, 540, top, 'SOÇİ, 2014', io(t + 0.4, 0, 1.36), { px: 54 });
  name(x, K(0.1, 1.3), 'CARLSEN', 'Dünya şampiyonu', io(t, 0.95, 2.95, 0.22), 300, -60);
  blunder(x, K(-0.5, 1.62), io(t, T.kingTo + 0.03, 3.3, 0.08), seg(T.kingTo + 0.03, T.kingTo + 0.28, t));
  name(x, project(-2.5, 1.5, -2.5), 'ANAND', 'Eski şampiyon', io(t, 4.42, 5.12, 0.14), 70, -170);
  const D = { bg: SUN, px: 58 };
  pill(x, 540, top, 'KAÇAN FIRSAT', io(t, 5.05, 6.75), { ...D, pop: seg(5.05, 5.35, t) });
  pill(x, 540, top, 'KALELER DEĞİŞİYOR', io(t, T.rook0 - 0.05, 8.95), { px: 50, pop: seg(T.rook0 - 0.05, T.rook0 + 0.2, t) });
  { const p = project(0.5, 0, 0.5); if (p[2]) pill(x, p[0], p[1] + 150, '1. PİYON', io(t, T.land1, T.land1 + 0.98, 0.1), { ...D, px: 62, icon: pawnIcon, pop: seg(T.land1, T.land1 + 0.28, t) }); }
  { const p = project(-1.5, 1.6, 0.5); if (p[2]) pill(x, p[0], clamp(p[1], 380, 1200), '2. PİYON', io(t, T.land2, T.land2 + 0.9, 0.1), { ...D, px: 62, icon: pawnIcon, pop: seg(T.land2, T.land2 + 0.28, t) }); }
  const r = io(t, T.rewind0 + 0.2, T.rewind1 + 0.12, 0.1); if (r > 0) { x.save(); x.globalAlpha = r; x.fillStyle = WHITE; x.shadowColor = 'rgba(12,20,45,.5)'; x.shadowBlur = 20; x.lineJoin = 'round'; const j = 8 * Math.sin(t * 26); for (const o of [0, 82]) { x.beginPath(); x.moveTo(462 + o - j, top); x.lineTo(540 + o - j, top - 50); x.lineTo(540 + o - j, top + 50); x.closePath(); x.fill(); } x.restore(); }
  pill(x, 540, top, 'OYUNDA', io(t, 14.65, 17.4), { px: 54, pop: seg(14.65, 14.95, t) });
  blunder(x, project(-3.5, 1.4 + s.a5[1], 0.5), io(t, T.pawn1 - 0.02, 18.15, 0.08), seg(T.pawn1 - 0.02, T.pawn1 + 0.24, t));
  captions(x, t);
  const L = ss(T.logo, T.logo + 0.35, t); if (L > 0) { x.save(); x.globalAlpha = L; const w = 520 * (0.9 + 0.1 * outBack(L)); x.shadowColor = 'rgba(10,20,50,.55)'; x.shadowBlur = 22; x.shadowOffsetY = 6; x.drawImage(logo, 540 - w / 2, 108, w, w * logo.height / logo.width); x.restore(); }
}
