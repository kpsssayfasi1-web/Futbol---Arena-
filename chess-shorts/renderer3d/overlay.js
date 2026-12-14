// ChessLab 3B: ekrana düz çizilen katman (altyazı kartı, karartma, filigran, kapanış).
import { W, H, NAVY, GOLD, MUSTARD, ease, prog, lowerTr } from './util.js';

export const RED_WORDS = /^(şah|mat|asla|alma|hata|tehlike|tuzak|feda|çatal|açmaz|kapı|yiyor|alıyor|alır|saldır|bedel)/;
export const PIECE_WORDS = /^(vezir|kale|fil|piyon|atın|atı|atıyla|at$|bedava)/;
export const KEY_GREEN = '#7fd68a';
export function wordColor(w) {
  const raw = lowerTr(w.text).replace(/[^\p{L}\p{N}']/gu, '');
  if (w.key) return KEY_GREEN;
  if (RED_WORDS.test(raw)) return '#ff8a6b';
  if (/^[a-h][1-8]/.test(raw) || PIECE_WORDS.test(raw)) return '#8fc8ff';
  return null;
}
export function subtitleChunks(words) {
  const chunks = [];
  let cur = [];
  let len = 0;
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const brk = cur.length && (cur.length >= 4 || len + w.text.length > 20 || /[.,!?:;…]$/.test(prev.text) || prev.sentence !== w.sentence);
    if (brk) { chunks.push(cur); cur = []; len = 0; }
    cur.push(w);
    len += w.text.length + 1;
  });
  if (cur.length) chunks.push(cur);
  return chunks;
}
// ChessLab altyazısı: lacivert yuvarlak kart, söylenen kelimenin arkasında altın vurgu (karaoke)
export function drawSubtitle(ctx, st, t) {
  if (!st.words || !st.words.length) return;
  const chunks = st._chunks || (st._chunks = subtitleChunks(st.words));
  let chunk = chunks[0];
  for (const c of chunks) if (c[0].start - 0.05 <= t) chunk = c;
  if (st.index > 0 && t < chunk[0].start - 0.05) return;
  const g = ctx;
  g.font = '800 64px Poppins';
  const padX = 12;
  const items = chunk.map((w) => ({ w, width: g.measureText(w.text).width + padX * 2 }));
  const lines = [[]];
  let lw = 0;
  items.forEach((it) => {
    if (lines[lines.length - 1].length && lw + it.width > 940) { lines.push([]); lw = 0; }
    lines[lines.length - 1].push(it);
    lw += it.width;
  });
  const lineH = 86;
  const widest = Math.max(...lines.map((ln) => ln.reduce((a, it) => a + it.width, 0)));
  const cardW = widest + 56;
  const cardH = lines.length * lineH + 40;
  const cy = 262;
  const top = cy - cardH / 2;
  // kart girişte hafifçe büyür
  const pop = ease.outBack(prog(t, chunk[0].start - 0.05, 0.22), 1.6);
  g.save();
  g.translate(W / 2, cy);
  g.scale(0.92 + 0.08 * pop, 0.92 + 0.08 * pop);
  g.translate(-W / 2, -cy);
  g.fillStyle = 'rgba(0,0,0,0.22)';
  g.beginPath(); g.roundRect((W - cardW) / 2, top + 8, cardW, cardH, 30); g.fill();
  g.fillStyle = NAVY;
  g.beginPath(); g.roundRect((W - cardW) / 2, top, cardW, cardH, 30); g.fill();
  g.fillStyle = GOLD;
  g.beginPath(); g.roundRect(W / 2 - 34, top - 5, 68, 10, 5); g.fill();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  lines.forEach((ln, li) => {
    const total = ln.reduce((a, it) => a + it.width, 0);
    let x = (W - total) / 2;
    const y = top + 20 + lineH * li + lineH / 2;
    ln.forEach((it) => {
      const w = it.w;
      const speaking = t >= w.start - 0.03 && t < w.end + 0.06;
      const said = t >= w.start - 0.03;
      if (speaking) {
        g.fillStyle = GOLD;
        g.beginPath(); g.roundRect(x + 2, y - 38, it.width - 4, 76, 16); g.fill();
      }
      const col = wordColor(w);
      g.fillStyle = speaking ? NAVY : col || '#ffffff';
      g.globalAlpha = said ? 1 : 0.55;
      g.fillText(w.text, x + it.width / 2, y + 3);
      g.globalAlpha = 1;
      x += it.width;
    });
  });
  g.restore();
}
export function drawDim(ctx, st, t) {
  if (!st.dim) return;
  const k = prog(t, st.t0, 0.3) * (1 - prog(t, st.t1 - 0.25, 0.25));
  ctx.fillStyle = `rgba(30,32,38,${0.42 * k})`;
  ctx.fillRect(0, 0, W, H);
}
export function drawWatermark(ctx, watermark) {
  if (!watermark) return;
  ctx.save();
  ctx.globalAlpha = 0.4;
  const h = 64;
  ctx.drawImage(watermark, 34, 38, (watermark.width / watermark.height) * h, h);
  ctx.restore();
}
export function drawOutro(ctx, o, watermark, t) {
  if (!o || t < o.t) return;
  const k = ease.out(prog(t, o.t, 0.35));
  const g = ctx;
  g.save();
  g.fillStyle = `rgba(22,24,30,${0.78 * k})`;
  g.fillRect(0, 0, W, H);
  g.globalAlpha = k;
  g.translate(W / 2, H / 2 - 60);
  const s = 0.85 + 0.15 * ease.outBack(k, 2);
  g.scale(s, s);
  if (watermark) {
    const h = 150;
    const w = (watermark.width / watermark.height) * h;
    g.drawImage(watermark, -w / 2, -h - 40, w, h);
  }
  g.font = '900 86px Poppins';
  g.textBaseline = 'middle';
  const cw = g.measureText('CHESS').width;
  const lw = g.measureText('LAB').width;
  g.textAlign = 'left';
  g.fillStyle = '#ffffff';
  g.fillText('CHESS', -(cw + lw) / 2, 30);
  g.fillStyle = MUSTARD;
  g.fillText('LAB', -(cw + lw) / 2 + cw, 30);
  g.font = '800 40px Poppins';
  g.textAlign = 'center';
  const bw = g.measureText('ABONE OL').width + 60;
  g.fillStyle = MUSTARD;
  g.fillRect(-bw / 2, 100, bw, 72);
  g.fillStyle = '#14151a';
  g.fillText('ABONE OL', 0, 138);
  g.restore();
}

