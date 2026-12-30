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
// Altyazı parçaları TEK SATIRDIR (2026-12-17, kanal sahibinin kararı): bir parça, kartın genişliğine sığdığı kadar
// kelime alır, ikinci satıra asla taşmaz. Kelimelerin ekrana geliş hızı seslendirmedeki gerçek kelime zamanlarıdır
// (Whisper); parça kısaldıkça kart sesle aynı hızda daha sık yenilenir. measure(text) piksel genişliği döndürür.
let WHOLE = false;
export function setWholeSentences(on) { WHOLE = on; }
export function subtitleChunks(words, measure) {
  const maxN = SUB.words;
  const maxW = SUB.maxW - 76;
  const gap = Math.round(SUB.font * 0.48);
  const width = measure || ((text) => text.length * SUB.font * 0.6);
  const chunks = [];
  // "kalite": 3: kısa cümle, sığmıyorsa virgüle kadar olan parça bölünmez (yazı biraz küçülür); son kelime tek kalmaz
  const fits = (q) => q.length <= maxN && q.reduce((a, w) => a + width(w.text) * 1.06, gap * (q.length - 1)) < maxW * 1.4;
  const group = new Map();
  if (WHOLE) [...new Set(words.map((w) => w.sentence))].forEach((s) => {
    const q = words.filter((w) => w.sentence === s);
    const parts = fits(q) ? [q] : q.reduce((a, w) => { a[a.length - 1].push(w); if (/[,;:]$/.test(w.text)) a.push([]); return a; }, [[]]);
    parts.filter((p) => p.length && fits(p)).forEach((p) => p.forEach((w) => group.set(w, p)));
  });
  let cur = [];
  let lw = 0;
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const ww = width(w.text) * 1.06; // söylenen kelime %6 büyür
    const brk = cur.length && !(group.has(w) && group.get(w) === group.get(prev)) && (cur.length >= maxN || lw + gap + ww > maxW || /[.,!?:;…]$/.test(prev.text) || prev.sentence !== w.sentence);
    if (brk) { chunks.push(cur); cur = []; lw = 0; }
    lw += (cur.length ? gap : 0) + ww;
    cur.push(w);
  });
  if (cur.length) chunks.push(cur);
  return chunks;
}
// ChessLab altyazısı: lacivert yuvarlak kart, söylenen kelimenin arkasında altın vurgu (karaoke)
// Altyazı alanı: üst duvar bandında, sağ üstteki sunucu kartının solunda (maskot yoksa ortada)
export const SUB = { cx: W / 2, maxW: 940, cy: 250, font: 62, lineH: 82, words: 4, chars: 20, radius: 34 };
export function setSubtitleArea(withHost, lesson) {
  SUB.cx = withHost ? 412 : W / 2;
  SUB.maxW = withHost ? 700 : 940;
  SUB.cy = withHost ? 196 : 250;
  // yatay ders görünümü: altyazı tahtanın altında, tek satır ve daha uzun parçalar
  if (lesson) Object.assign(SUB, { cx: lesson.cx, cy: lesson.cy, maxW: lesson.maxW, font: 50, lineH: 64, words: 7, chars: 38, radius: 28 });
}
// ChessLab altyazısı: buzlu cam kart (arkadaki sahne bulanık görünür), söylenen kelime altın renkte, hafif büyür
// ve altında altın çizgi uzanır; tehlike kelimeleri mercan, anahtar kelimeler yeşil
export function drawSubtitle(ctx, st, t, backdrop) {
  if (!st.words || !st.words.length) return;
  const g = ctx;
  g.font = `800 ${SUB.font}px Poppins`;
  const chunks = st._chunks || (st._chunks = subtitleChunks(st.words, (text) => g.measureText(text).width));
  let chunk = chunks[0];
  for (const c of chunks) if (c[0].start - 0.05 <= t) chunk = c;
  if (st.index > 0 && t < chunk[0].start - 0.05) return;
  const gap = Math.round(SUB.font * 0.48); // söylenen kelime büyüdüğünde komşusuna değmesin
  const items = chunk.map((w) => ({ w, width: g.measureText(w.text).width }));
  // tek satır: tek kelime bile karta sığmıyorsa satır küçültülür, ikinci satıra geçilmez
  const lineW = items.reduce((a, it) => a + it.width, 0) + gap * (items.length - 1);
  const fit = Math.min(1, (SUB.maxW - 76) / (lineW * 1.06));
  if (fit < 1) {
    g.font = `800 ${Math.floor(SUB.font * fit)}px Poppins`;
    items.forEach((it) => { it.width = g.measureText(it.w.text).width; });
  }
  const lines = [items];
  const lineH = SUB.lineH;
  const widths = lines.map((ln) => ln.reduce((a, it) => a + it.width, 0) + gap * (ln.length - 1));
  const cardW = Math.max(...widths) + 76 * Math.max(fit, 0.8);
  const cardH = lines.length * lineH + Math.round(SUB.font * 0.7);
  const x0 = SUB.cx - cardW / 2; // kart tek satırlık: yüksekliği sabit
  const top = SUB.cy - cardH / 2;
  const pop = ease.outBack(prog(t, chunk[0].start - 0.05, 0.25), 1.8);
  g.save();
  g.translate(SUB.cx, SUB.cy);
  g.scale(0.9 + 0.1 * pop, 0.9 + 0.1 * pop);
  g.translate(-SUB.cx, -SUB.cy);
  // gölge
  g.fillStyle = 'rgba(8,12,24,0.28)';
  g.beginPath(); g.roundRect(x0, top + 10, cardW, cardH, SUB.radius); g.fill();
  // buzlu cam: arkadaki kare bulanık çizilir, üstüne lacivert örtü
  g.save();
  g.beginPath(); g.roundRect(x0, top, cardW, cardH, SUB.radius); g.clip();
  if (backdrop) { g.filter = 'blur(18px)'; g.drawImage(backdrop, 0, 0, W, H); g.filter = 'none'; }
  const tint = g.createLinearGradient(0, top, 0, top + cardH);
  tint.addColorStop(0, 'rgba(22,33,58,0.70)');
  tint.addColorStop(1, 'rgba(12,18,34,0.84)');
  g.fillStyle = tint;
  g.fillRect(x0, top, cardW, cardH);
  // üst kenarda ince parlama
  const sheen = g.createLinearGradient(0, top, 0, top + cardH * 0.5);
  sheen.addColorStop(0, 'rgba(255,255,255,0.14)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = sheen;
  g.fillRect(x0, top, cardW, cardH * 0.5);
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,0.22)';
  g.lineWidth = 2;
  g.beginPath(); g.roundRect(x0 + 1, top + 1, cardW - 2, cardH - 2, SUB.radius - 1); g.stroke();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  lines.forEach((ln, li) => {
    let x = SUB.cx - widths[li] / 2;
    const y = top + Math.round(SUB.font * 0.35) + lineH * li + lineH / 2;
    ln.forEach((it) => {
      const w = it.w;
      const said = t >= w.start - 0.03;
      const k = prog(t, w.start - 0.03, 0.14) * (1 - prog(t, w.end + 0.05, 0.18));
      const col = wordColor(w);
      const cx = x + it.width / 2;
      g.save();
      g.translate(cx, y);
      const sc = 1 + 0.06 * ease.out(k);
      g.scale(sc, sc);
      g.globalAlpha = said ? 1 : 0.42;
      g.shadowColor = 'rgba(0,0,0,0.35)';
      g.shadowOffsetY = 3;
      g.fillStyle = k > 0.5 ? GOLD : col || '#ffffff';
      g.fillText(w.text, 0, 2);
      g.restore();
      if (k > 0) {
        g.fillStyle = GOLD;
        const uw = it.width * ease.out(k);
        g.beginPath(); g.roundRect(cx - uw / 2, y + SUB.font * 0.58, uw, 7, 3.5); g.fill();
      }
      x += it.width + gap;
    });
  });
  g.restore();
}

// ŞAH MAT amblemi: kurdeleli altın çerçeveli levha, arkasında dönen ışık hüzmeleri; ekrana çarparak girer
export function drawMateBanner(ctx, text, t, at, cy, cx = W / 2, size = 1) {
  if (t < at) return;
  const age = t - at;
  const g = ctx;
  const k = ease.outBack(prog(age, 0, 0.32), 2.4);
  const scale = 2.1 - 1.1 * k;
  const alpha = prog(age, 0, 0.12);
  const shake = age < 0.45 ? Math.sin(age * 70) * 9 * (1 - age / 0.45) : 0;
  const label = text.toLocaleUpperCase('tr-TR');
  g.save();
  g.translate(cx + shake, cy + Math.sin(age * 2.2) * 4 * prog(age, 0.4, 0.5));
  g.scale(size, size);
  g.globalAlpha = alpha;
  // ışık hüzmeleri
  g.save();
  g.rotate(age * 0.35);
  const rays = 14;
  for (let i = 0; i < rays; i++) {
    g.rotate((Math.PI * 2) / rays);
    const grd = g.createLinearGradient(0, 0, 0, -420);
    grd.addColorStop(0, 'rgba(244,192,78,0.32)');
    grd.addColorStop(1, 'rgba(244,192,78,0)');
    g.fillStyle = grd;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(-38, -420); g.lineTo(38, -420); g.closePath(); g.fill();
  }
  g.restore();
  g.scale(scale, scale);
  g.font = '900 112px Poppins';
  const tw = g.measureText(label).width;
  const pw = tw + 110;
  const ph = 168;
  // kurdele uçları
  [-1, 1].forEach((sd) => {
    g.fillStyle = '#0c1326';
    g.beginPath();
    g.moveTo(sd * (pw / 2 - 30), -38);
    g.lineTo(sd * (pw / 2 + 92), -38);
    g.lineTo(sd * (pw / 2 + 62), 16);
    g.lineTo(sd * (pw / 2 + 92), 70);
    g.lineTo(sd * (pw / 2 - 30), 70);
    g.closePath(); g.fill();
    g.fillStyle = '#060a16';
    g.beginPath(); g.moveTo(sd * (pw / 2 - 30), 70); g.lineTo(sd * (pw / 2), 70); g.lineTo(sd * (pw / 2), 92); g.closePath(); g.fill();
  });
  // levha
  g.shadowColor = 'rgba(0,0,0,0.45)';
  g.shadowBlur = 30;
  g.shadowOffsetY = 12;
  const body = g.createLinearGradient(0, -ph / 2, 0, ph / 2);
  body.addColorStop(0, '#243358');
  body.addColorStop(1, '#111a33');
  g.fillStyle = body;
  g.beginPath(); g.roundRect(-pw / 2, -ph / 2, pw, ph, 28); g.fill();
  g.shadowColor = 'transparent';
  const rim = g.createLinearGradient(-pw / 2, 0, pw / 2, 0);
  rim.addColorStop(0, '#b8862b'); rim.addColorStop(0.5, '#ffe08a'); rim.addColorStop(1, '#b8862b');
  g.strokeStyle = rim;
  g.lineWidth = 9;
  g.beginPath(); g.roundRect(-pw / 2 + 12, -ph / 2 + 12, pw - 24, ph - 24, 20); g.stroke();
  // yazı: altın degrade, ışık yazının üstünden geçer
  const gold = g.createLinearGradient(0, -50, 0, 50);
  gold.addColorStop(0, '#fff1b8'); gold.addColorStop(0.5, '#f4c04e'); gold.addColorStop(1, '#c98a1c');
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineWidth = 10;
  g.strokeStyle = '#0a1022';
  g.strokeText(label, 0, 6);
  g.fillStyle = gold;
  g.fillText(label, 0, 6);
  const sweep = prog(age, 0.35, 0.7);
  if (sweep > 0 && sweep < 1) {
    g.save();
    g.beginPath(); g.roundRect(-pw / 2, -ph / 2, pw, ph, 28); g.clip();
    g.globalCompositeOperation = 'lighter';
    const sx = -pw / 2 + sweep * (pw + 200) - 100;
    const sh = g.createLinearGradient(sx - 70, 0, sx + 70, 0);
    sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,0.45)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sh;
    g.fillRect(-pw / 2, -ph / 2, pw, ph);
    g.restore();
  }
  // küçük yıldızlar
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + age * 0.8;
    const r = pw / 2 + 40 + 30 * Math.sin(age * 3 + i);
    const tw2 = 0.5 + 0.5 * Math.sin(age * 8 + i * 2);
    g.fillStyle = `rgba(255,236,170,${0.85 * tw2})`;
    g.save();
    g.translate(Math.cos(a) * r, Math.sin(a) * (ph / 2 + 40));
    g.rotate(Math.PI / 4);
    g.fillRect(-6, -6, 12, 12);
    g.restore();
  }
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

