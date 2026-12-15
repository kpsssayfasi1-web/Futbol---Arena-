// Uzun video: ekrana düz çizilen katman. İki görünüm:
//   gece   : sağda ataşlı not kâğıdı (el yazısı ana fikir ve hamleler), kitap sayfası gibi bölüm kartı,
//            kırmızı mürekkep "ŞAH MAT" mührü, balmumu mühür simgeler, sinema altyazısı, kenar karartma.
//   studyo : yayın grafikleri. Sol üstte kanal künyesi, solda değerlendirme çubuğu, sağda analiz kartları,
//            alt bant (bölüm adı), ışık geçişli bölüm açılışı, "ŞAH MAT" ekranı, altıgen simgeler.
import { clamp, prog, lerp, ease, upperTr, lowerTr, rng, makeCanvas } from '../renderer3d/util.js';

const W = 1920;
const H = 1080;
const RR = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const ICON = {
  brilliant: { t: '!!', c: '#1baca6' }, great: { t: '!', c: '#5c8bb0' }, best: { t: '★', c: '#81b64c' },
  excellent: { t: '👍', c: '#81b64c' }, good: { t: '✓', c: '#77915f' }, book: { t: '📖', c: '#a88865' },
  inaccuracy: { t: '?!', c: '#f0b630' }, mistake: { t: '?', c: '#ff9a3c' }, miss: { t: '✗', c: '#ff6b5c' }, blunder: { t: '??', c: '#fa412d' },
};
const GLYPH = { '!!': '#1baca6', '!': '#5c8bb0', '★': '#81b64c', '!?': '#7aa6d6', '?!': '#f0b630', '?': '#ff9a3c', '??': '#fa412d' };
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
export const LAYOUT = { boardCx: 700 };

let PAPER = null;
let STAMP = null;
export function setupHud(style) {
  if (style === 'gece') {
    PAPER = makeCanvas(440, 700);
    const g = PAPER.getContext('2d');
    g.fillStyle = '#efe5cf'; g.fillRect(0, 0, 440, 700);
    const r = rng(3);
    const img = g.getImageData(0, 0, 440, 700);
    for (let i = 0; i < img.data.length; i += 4) { const n = (r() - 0.5) * 14; img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n; }
    g.putImageData(img, 0, 0);
    g.strokeStyle = 'rgba(70,110,170,0.22)'; g.lineWidth = 2;
    for (let y = 150; y < 700; y += 46) { g.beginPath(); g.moveTo(0, y); g.lineTo(440, y); g.stroke(); }
    g.strokeStyle = 'rgba(200,70,60,0.35)';
    g.beginPath(); g.moveTo(54, 0); g.lineTo(54, 700); g.stroke();
    const vg = g.createRadialGradient(220, 350, 180, 220, 350, 480);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(90,60,20,0.25)');
    g.fillStyle = vg; g.fillRect(0, 0, 440, 700);
    // mühür: pürüzlü kenarlı kırmızı mürekkep
    STAMP = makeCanvas(620, 260);
    const s = STAMP.getContext('2d');
    s.strokeStyle = '#b8231c'; s.fillStyle = '#b8231c';
    s.lineWidth = 14; RR(s, 20, 20, 580, 220, 26); s.stroke();
    s.lineWidth = 4; RR(s, 42, 42, 536, 176, 14); s.stroke();
    s.font = '900 124px "Playfair Display"'; s.textAlign = 'center'; s.textBaseline = 'middle';
    s.fillText('ŞAH MAT', 310, 138);
    s.globalCompositeOperation = 'destination-out';
    const r2 = rng(11);
    for (let i = 0; i < 2600; i++) { s.globalAlpha = r2() * 0.6; s.fillRect(r2() * 620, r2() * 260, 1 + r2() * 4, 1 + r2() * 3); }
    s.globalAlpha = 1; s.globalCompositeOperation = 'source-over';
  }
}

// --- altyazı: sinema altyazısı (gece) / koyu hap (stüdyo); söylenen kelime vurgulu -------------------------------
function chunksOf(st) {
  if (st._lchunks) return st._lchunks;
  const out = [];
  let cur = [];
  let len = 0;
  (st.words || []).forEach((w, i, all) => {
    const prev = all[i - 1];
    if (cur.length && (cur.length >= 8 || len + w.text.length > 44 || /[.!?:;…]$/.test(prev.text))) { out.push(cur); cur = []; len = 0; }
    cur.push(w); len += w.text.length + 1;
  });
  if (cur.length) out.push(cur);
  st._lchunks = out;
  return out;
}
function subtitle(g, st, t, style) {
  const chunks = chunksOf(st);
  if (!chunks.length) return;
  let chunk = chunks[0];
  for (const c of chunks) if (c[0].start - 0.05 <= t) chunk = c;
  if (t > chunk[chunk.length - 1].end + 0.6) return;
  const gece = style === 'gece';
  g.save();
  g.font = gece ? '600 44px Poppins' : '700 42px Poppins';
  const gap = 14;
  const ws = chunk.map((w) => g.measureText(w.text).width);
  const total = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
  const cx = LAYOUT.boardCx;
  const y = 1002;
  const a = prog(t, chunk[0].start - 0.08, 0.2);
  g.globalAlpha = a;
  if (!gece) {
    g.fillStyle = 'rgba(6,10,18,0.78)';
    RR(g, cx - total / 2 - 30, y - 38, total + 60, 76, 38); g.fill();
    g.strokeStyle = 'rgba(47,224,210,0.35)'; g.lineWidth = 2; g.stroke();
  }
  let x = cx - total / 2;
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  chunk.forEach((w, i) => {
    const said = t >= w.start - 0.03;
    const k = prog(t, w.start - 0.03, 0.12) * (1 - prog(t, w.end + 0.05, 0.2));
    g.shadowColor = 'rgba(0,0,0,0.85)';
    g.shadowBlur = gece ? 12 : 0;
    g.shadowOffsetY = gece ? 3 : 0;
    g.fillStyle = said ? (k > 0.5 ? (gece ? '#ffe2a8' : '#2fe0d2') : '#ffffff') : 'rgba(255,255,255,0.5)';
    g.fillText(w.text, x, y + 2);
    g.shadowColor = 'transparent';
    if (gece && k > 0) {
      // söylenen kelimenin altında el çizimi mürekkep çizgisi
      g.strokeStyle = 'rgba(255,226,168,0.9)';
      g.lineWidth = 4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y + 30); g.quadraticCurveTo(x + ws[i] / 2, y + 34, x + ws[i] * ease.out(k), y + 29); g.stroke();
    }
    x += ws[i] + gap;
  });
  g.restore();
}

// --- el yazısı yardımcıları --------------------------------------------------------------------------------------
function tokens(caption) {
  const out = [];
  let hl = false;
  let cur = '';
  const push = () => { if (cur) out.push({ text: cur, hl }); cur = ''; };
  for (const ch of caption) {
    if (ch === '*') { push(); hl = !hl; continue; }
    if (ch === ' ') { push(); out.push({ space: true }); continue; }
    cur += ch;
  }
  push();
  return out;
}
function handWrite(g, caption, x, y, maxW, size, k, ink = '#1f2a44', mark = '#c0392b') {
  g.font = `700 ${size}px Caveat`;
  const toks = tokens(caption);
  const space = g.measureText(' ').width;
  const lines = [[]];
  let lw = 0;
  toks.forEach((tk) => {
    if (tk.space) return;
    const w = g.measureText(tk.text).width;
    if (lw + w > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; }
    lines[lines.length - 1].push({ ...tk, w });
    lw += w + space;
  });
  const totalChars = toks.reduce((a, tk) => a + (tk.text ? tk.text.length : 0), 0);
  let drawn = 0;
  const lh = size * 1.06;
  lines.forEach((ln, li) => {
    let xx = x;
    const yy = y + li * lh;
    ln.forEach((tk) => {
      const from = drawn / totalChars;
      drawn += tk.text.length;
      const to = drawn / totalChars;
      const kk = clamp((k - from) / Math.max(1e-6, to - from));
      if (kk > 0) {
        g.save();
        g.beginPath(); g.rect(xx - 4, yy - size, (tk.w + 8) * kk, size * 1.5); g.clip();
        g.fillStyle = tk.hl ? mark : ink;
        g.fillText(tk.text, xx, yy);
        g.restore();
        if (tk.hl && kk >= 1) {
          g.strokeStyle = mark; g.lineWidth = 3; g.lineCap = 'round';
          g.beginPath(); g.moveTo(xx - 2, yy + 8); g.quadraticCurveTo(xx + tk.w / 2, yy + 13, xx + tk.w + 4, yy + 6); g.stroke();
        }
      }
      xx += tk.w + space;
    });
  });
  return lines.length * lh;
}

// el yazısında BÜYÜK HARFLİ kelimeler küçülür (ilk kelime büyük harfle başlar); hamle ve kare adları olduğu gibi kalır
function sentenceCase(caption) {
  let first = true;
  return caption.split(' ').map((w) => {
    const bare = w.replace(/[*.,:;!?+]/g, '');
    let out = w;
    if (/^[A-ZÇĞİÖŞÜ]{2,}$/.test(bare)) {
      out = w.toLocaleLowerCase('tr-TR');
      if (first) out = out.replace(/\p{L}/u, (c) => c.toLocaleUpperCase('tr-TR'));
    }
    if (bare) first = false;
    return out;
  }).join(' ');
}

// --- gece: not kâğıdı ---------------------------------------------------------------------------------------------
function noteCard(g, TL, st, t, landingOf) {
  const x = 1440, y = 120, w = 440, h = 700;
  const enter = ease.out(prog(t, 0.2, 0.6));
  g.save();
  g.translate(x + w / 2 + (1 - enter) * 500, y + h / 2);
  g.rotate(-0.022 + Math.sin(t * 0.3) * 0.002);
  g.translate(-w / 2, -h / 2);
  g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 40; g.shadowOffsetY = 16;
  g.drawImage(PAPER, 0, 0);
  g.shadowColor = 'transparent';
  // ataş
  g.strokeStyle = '#9aa3ad'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(330, 40); g.lineTo(330, -26); g.arc(352, -26, 22, Math.PI, 0); g.lineTo(374, 50); g.arc(358, 50, 16, 0, Math.PI); g.lineTo(342, -6); g.stroke();
  g.textBaseline = 'alphabetic';
  g.textAlign = 'left';
  const ch = st.chapter;
  if (ch && ch.name != null) {
    g.fillStyle = '#8a5a2b';
    g.font = 'italic 700 28px "Playfair Display"';
    g.fillText(`Bölüm ${ROMAN[ch.index] || ch.index + 1}`, 76, 70);
    g.fillStyle = '#1b1b22';
    g.font = '900 40px "Playfair Display"';
    g.fillText(ch.name, 76, 118, 340);
  } else {
    g.fillStyle = '#1b1b22';
    g.font = '900 40px "Playfair Display"';
    g.fillText(TL.meta.title ? TL.meta.title.replace(/\*/g, '') : 'CHESSLAB', 76, 112, 340);
  }
  // ana fikir: sahne başında el yazısıyla yazılır
  if (st.caption) {
    const k = prog(t, st.t0 + 0.15, Math.min(1.6, Math.max(0.6, (st.speechEnd - st.speechStart) * 0.5)));
    handWrite(g, sentenceCase(st.caption), 76, 196, 330, 50, k);
  }
  // hamleler
  g.fillStyle = '#8a5a2b';
  g.font = 'italic 700 24px "Playfair Display"';
  g.fillText('Hamleler', 76, 430);
  const pending = st.moves.filter((m) => t < landingOf(m) - 0.05).length;
  const line = st.line.slice(0, st.line.length - pending);
  const rows = [];
  line.forEach((m) => {
    if (m.color === 'w' || !rows.length) rows.push({ num: m.num, w: null, b: null });
    rows[rows.length - 1][m.color] = m;
  });
  const newest = st.moves[st.moves.length - pending - 1];
  const age = newest ? t - landingOf(newest) : 9;
  rows.slice(-5).forEach((row, i, vis) => {
    const yy = 486 + i * 46;
    g.font = '700 38px Caveat';
    g.fillStyle = 'rgba(31,42,68,0.6)';
    g.fillText(`${row.num}.`, 76, yy);
    ['w', 'b'].forEach((c, j) => {
      const m = row[c];
      if (!m) return;
      const isNew = i === vis.length - 1 && line[line.length - 1] === m;
      const k = isNew ? prog(age, 0, 0.45) : 1;
      const tx = 136 + j * 140;
      g.save();
      g.beginPath(); g.rect(tx - 4, yy - 40, 140 * k, 56); g.clip();
      g.fillStyle = '#1f2a44';
      g.fillText(m.san, tx, yy);
      if (m.glyph) { g.fillStyle = GLYPH[m.glyph] || '#c0392b'; g.fillText(m.glyph, tx + g.measureText(m.san).width + 4, yy); }
      g.restore();
    });
  });
  if (st.cta) {
    const k = prog(t, st.t0 + 0.3, 0.8);
    handWrite(g, '*Abone ol*, sıradaki derste buluşalım', 76, 700 - 60, 330, 40, k);
  }
  g.restore();
}

// --- gece: bölüm kartı (kitap sayfası) ------------------------------------------------------------------------------
function chapterPage(g, st, t) {
  if (st.transition !== 'chapter' || !st.chapter || st.chapter.name == null) return;
  const age = t - st.t0;
  const life = 1.6;
  if (age < 0 || age > life) return;
  const inK = ease.out(prog(age, 0, 0.3));
  const turn = ease.inOut(prog(age, life - 0.55, 0.55));
  g.save();
  // sayfa çevrilir: sağdan sola eğik kenar
  const edge = W * (1 - turn) + 300;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(edge, 0); g.lineTo(edge - 300, H); g.lineTo(0, H); g.closePath();
  g.clip();
  g.globalAlpha = inK;
  const bg = g.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 1100);
  bg.addColorStop(0, '#2a1d12'); bg.addColorStop(1, '#0c0805');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#c9a25a';
  g.font = 'italic 700 46px "Playfair Display"';
  g.fillText(`Bölüm ${ROMAN[st.chapter.index] || st.chapter.index + 1}`, W / 2, H / 2 - 100);
  const k = ease.outBack(prog(age, 0.1, 0.5), 1.4);
  g.fillStyle = '#f3e6c8';
  g.font = '900 120px "Playfair Display"';
  g.save();
  g.translate(W / 2, H / 2 + 20);
  g.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k);
  g.fillText(st.chapter.name, 0, 0);
  g.restore();
  const rw = 520 * ease.out(prog(age, 0.25, 0.5));
  g.fillStyle = '#c9a25a';
  g.fillRect(W / 2 - rw / 2, H / 2 + 110, rw, 3);
  g.restore();
  // çevrilen sayfanın kenar gölgesi
  if (turn > 0 && turn < 1) {
    const sg = g.createLinearGradient(edge - 340, 0, edge, 0);
    sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,0.45)');
    g.fillStyle = sg;
    g.beginPath(); g.moveTo(edge - 60, 0); g.lineTo(edge, 0); g.lineTo(edge - 300, H); g.lineTo(edge - 360, H); g.closePath(); g.fill();
  }
}

// --- stüdyo: grafikler ------------------------------------------------------------------------------------------------
function studioBug(g, t) {
  const k = ease.out(prog(t, 0.2, 0.5));
  g.save();
  g.globalAlpha = k;
  g.translate(-(1 - k) * 200, 0);
  g.fillStyle = 'rgba(6,10,18,0.85)';
  RR(g, 40, 36, 300, 58, 12); g.fill();
  g.fillStyle = '#2fe0d2';
  RR(g, 222, 46, 106, 38, 8); g.fill();
  g.textBaseline = 'middle';
  g.font = '900 30px Poppins';
  g.fillStyle = '#ffffff'; g.fillText('CHESS', 58, 66);
  g.fillStyle = '#2fe0d2'; g.fillText('LAB', 58 + g.measureText('CHESS').width, 66);
  g.font = '800 20px Poppins';
  g.fillStyle = '#05070c'; g.textAlign = 'center'; g.fillText('ANALİZ', 275, 66);
  g.restore();
}
let EVAL_S = 0;
function evalBar(g, ev, t) {
  const x = 46, y = 130, w = 30, h = 820;
  const k = ease.out(prog(t, 0.4, 0.6));
  g.save();
  g.globalAlpha = k;
  const v = Math.max(-1, Math.min(1, ev / 6));
  const split = y + h / 2 - (h / 2) * v;
  g.fillStyle = '#16181f'; RR(g, x, y, w, h, 15); g.fill();
  g.save(); RR(g, x, y, w, h, 15); g.clip();
  g.fillStyle = '#f2f2f2'; g.fillRect(x, split, w, y + h - split);
  g.restore();
  g.strokeStyle = 'rgba(47,224,210,0.6)'; g.lineWidth = 2; RR(g, x, y, w, h, 15); g.stroke();
  g.font = '800 20px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const label = Math.abs(ev) >= 10 ? 'M' : (ev > 0 ? '+' : '') + ev.toFixed(1);
  g.fillStyle = '#ffffff';
  g.fillText(label, x + w / 2, ev >= 0 ? y + h + 24 : y - 24);
  g.restore();
}
function studioPanel(g, TL, st, t, landingOf) {
  const x = 1468, w = 412;
  const enter = ease.out(prog(t, 0.3, 0.5));
  g.save();
  g.translate((1 - enter) * 460, 0);
  // ana fikir kartı
  if (st.caption) {
    const age = t - st.t0;
    const k = ease.out(prog(age, 0, 0.35));
    g.save();
    g.globalAlpha = k;
    g.translate((1 - k) * 60, 0);
    g.fillStyle = 'rgba(8,12,22,0.86)'; RR(g, x, 120, w, 230, 16); g.fill();
    g.fillStyle = '#2fe0d2'; g.fillRect(x, 120, 8, 230);
    g.fillStyle = '#2fe0d2'; g.font = '800 20px Poppins'; g.textBaseline = 'alphabetic';
    g.fillText('ANA FİKİR', x + 30, 160);
    const toks = tokens(st.caption);
    g.font = '800 38px Poppins';
    let xx = x + 30, yy = 214;
    toks.forEach((tk) => {
      if (tk.space) { xx += 12; return; }
      const tw = g.measureText(tk.text).width;
      if (xx + tw > x + w - 24) { xx = x + 30; yy += 48; }
      g.fillStyle = tk.hl ? '#2fe0d2' : '#ffffff';
      g.fillText(tk.text, xx, yy);
      xx += tw;
    });
    g.restore();
  }
  // hamle akışı
  g.fillStyle = 'rgba(8,12,22,0.86)'; RR(g, x, 380, w, 420, 16); g.fill();
  g.fillStyle = '#8fa3b8'; g.font = '800 20px Poppins'; g.fillText('HAMLE AKIŞI', x + 30, 420);
  const pending = st.moves.filter((m) => t < landingOf(m) - 0.05).length;
  const line = st.line.slice(0, st.line.length - pending);
  const newest = st.moves[st.moves.length - pending - 1];
  const age = newest ? t - landingOf(newest) : 9;
  line.slice(-6).forEach((m, i, vis) => {
    const isNew = i === vis.length - 1 && newest && m.san === newest.sanTr;
    const k = isNew ? ease.outBack(prog(age, 0, 0.3), 1.6) : 1;
    const yy = 446 + i * 58;
    g.save();
    g.translate(x + 30 + (1 - k) * 80, yy);
    g.globalAlpha = clamp(k);
    g.fillStyle = isNew ? '#2fe0d2' : 'rgba(255,255,255,0.07)';
    RR(g, 0, 0, w - 60, 48, 10); g.fill();
    g.fillStyle = isNew ? '#05070c' : '#c9d6e3';
    g.font = '700 24px Poppins'; g.textBaseline = 'middle';
    g.fillText(`${m.num}${m.color === 'w' ? '.' : '...'}`, 16, 25);
    g.font = '800 28px Poppins';
    g.fillText(m.san, 92, 25);
    if (m.glyph) { g.fillStyle = isNew ? '#05070c' : GLYPH[m.glyph]; g.fillText(m.glyph, 92 + g.measureText(m.san).width + 8, 25); }
    g.restore();
  });
  if (st.cta) {
    const k = ease.outBack(prog(t, st.t0 + 0.2, 0.4), 2);
    g.save();
    g.translate(x + w / 2, 870);
    g.scale(k, k);
    g.fillStyle = '#ff3b5c'; RR(g, -w / 2, -40, w, 80, 16); g.fill();
    g.fillStyle = '#fff'; g.font = '900 36px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('ABONE OL', 0, 2);
    g.restore();
  }
  g.restore();
}
function lowerThird(g, st, spans, t) {
  if (!st.chapter || st.chapter.name == null) return;
  const sp = spans[st.chapter.index];
  if (!sp) return;
  const age = t - sp.t0;
  if (age < 0.9 || age > 6) return;
  const k = ease.out(prog(age, 0.9, 0.45)) * (1 - ease.inOut(prog(age, 5.4, 0.6)));
  const y = 860;
  g.save();
  g.translate(-(1 - k) * 900, 0);
  g.fillStyle = '#2fe0d2';
  g.beginPath(); g.moveTo(120, y); g.lineTo(380, y); g.lineTo(356, y + 70); g.lineTo(120, y + 70); g.fill();
  g.fillStyle = 'rgba(6,10,18,0.9)';
  g.beginPath(); g.moveTo(380, y); g.lineTo(1100, y); g.lineTo(1076, y + 70); g.lineTo(356, y + 70); g.fill();
  g.textBaseline = 'middle';
  g.fillStyle = '#05070c'; g.font = '900 30px Poppins'; g.fillText(`BÖLÜM ${st.chapter.index + 1}`, 146, y + 36);
  g.fillStyle = '#ffffff'; g.font = '900 40px Poppins'; g.fillText(upperTr(st.chapter.name), 408, y + 37);
  g.restore();
}
function stinger(g, st, t) {
  if (st.transition !== 'chapter') return;
  const age = t - st.t0;
  if (age < 0 || age > 0.95) return;
  const bars = [['#2fe0d2', 0], ['#ff8a3c', 0.07], ['#ffffff', 0.14], ['#7a3fb0', 0.2]];
  bars.forEach(([c, d]) => {
    const p = ease.inOut(prog(age, d, 0.62));
    const x = -900 + p * (W + 1800);
    g.fillStyle = c;
    g.globalAlpha = 0.92;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 520, 0); g.lineTo(x + 220, H); g.lineTo(x - 300, H); g.fill();
  });
  g.globalAlpha = 1;
}

// --- mat ---------------------------------------------------------------------------------------------------------
function mateGece(g, mate, t) {
  const age = t - mate.t - 0.25;
  if (age < 0) return;
  const k = prog(age, 0, 0.16);
  const s = lerp(1.7, 1, ease.out(k));
  // mühür not kâğıdının alt yarısına basılır (tahtadaki şahı ve mat eden taşları kapatmaz)
  g.save();
  g.translate(1656, 720);
  g.rotate(-0.14);
  g.scale(s * 0.66, s * 0.66);
  g.globalAlpha = 0.92 * k;
  g.drawImage(STAMP, -310, -130);
  g.restore();
}
function mateStudio(g, mate, t) {
  const age = t - mate.t - 0.2;
  if (age < 0) return;
  const k = ease.outBack(prog(age, 0, 0.3), 1.8);
  g.save();
  g.translate(LAYOUT.boardCx, 150); // tahtanın üstünde: şahı kapatmaz
  g.scale(k, k);
  g.font = '900 130px Poppins';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const off = 6 * (1 - prog(age, 0.1, 0.5));
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = 'rgba(47,224,210,0.8)'; g.fillText('ŞAH MAT', -off, 0);
  g.fillStyle = 'rgba(255,59,92,0.8)'; g.fillText('ŞAH MAT', off, 0);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#ffffff'; g.fillText('ŞAH MAT', 0, 0);
  const sw = prog(age, 0.25, 0.6);
  if (sw > 0 && sw < 1) {
    g.save();
    g.globalCompositeOperation = 'source-atop';
    const sx = -450 + sw * 900;
    const gr = g.createLinearGradient(sx - 80, 0, sx + 80, 0);
    gr.addColorStop(0, 'rgba(47,224,210,0)'); gr.addColorStop(0.5, 'rgba(47,224,210,0.9)'); gr.addColorStop(1, 'rgba(47,224,210,0)');
    g.fillStyle = gr; g.fillRect(-500, -100, 1000, 200);
    g.restore();
  }
  g.restore();
}

// --- hamle simgesi: taşın yanında balmumu mühür (gece) / altıgen ışık rozeti (stüdyo) ----------------------------------
function icon(g, style, ic, pos, age) {
  const spec = ICON[ic];
  if (!spec || !pos) return;
  const k = ease.outBack(prog(age, 0, 0.3), 2.2);
  if (k <= 0) return;
  g.save();
  g.translate(pos.x + 46, pos.y - 30);
  g.scale(k, k);
  if (style === 'gece') {
    g.fillStyle = spec.c;
    g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 10; g.shadowOffsetY = 4;
    g.beginPath();
    for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2; const r = 30 + (i % 2 ? 2.5 : -1); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    g.fill();
    g.shadowColor = 'transparent';
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2;
    g.beginPath(); g.arc(0, 0, 22, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#fff'; g.font = '900 26px "Playfair Display"';
  } else {
    g.shadowColor = spec.c; g.shadowBlur = 22;
    g.fillStyle = spec.c;
    g.beginPath();
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; g.lineTo(Math.cos(a) * 30, Math.sin(a) * 30); }
    g.closePath(); g.fill();
    g.shadowBlur = 0;
    g.strokeStyle = '#ffffff'; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = '#fff'; g.font = '900 24px Poppins';
  }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(spec.t, 0, 2);
  g.restore();
}

function rewind(g, st, t, style) {
  if (st.transition !== 'rewind') return;
  const age = t - st.t0;
  if (age < 0 || age > 1.3) return;
  const k = prog(age, 0, 0.15) * (1 - prog(age, 1.0, 0.3));
  g.save();
  g.globalAlpha = k;
  if (style === 'gece') {
    g.fillStyle = 'rgba(60,40,20,0.35)'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#ffe2a8'; g.font = '700 64px Caveat'; g.textAlign = 'center';
    g.fillText('↶ bir adım geri', LAYOUT.boardCx, 140);
  } else {
    g.fillStyle = 'rgba(65,168,255,0.12)'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,0.18)';
    for (let y = (age * 1200) % 14; y < H; y += 14) g.fillRect(0, y, W, 2);
    g.fillStyle = '#41a8ff'; RR(g, LAYOUT.boardCx - 140, 100, 280, 70, 12); g.fill();
    g.fillStyle = '#fff'; g.font = '900 36px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('◀◀ GERİ', LAYOUT.boardCx, 136);
  }
  g.restore();
}
function vignette(g, strength) {
  const v = g.createRadialGradient(W * 0.42, H * 0.48, 380, W * 0.5, H * 0.5, 1250);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${strength})`);
  g.fillStyle = v; g.fillRect(0, 0, W, H);
}

export function drawHud(g, ctx) {
  const { TL, st, t, style, mate, spans, landingOf, iconInfo, ev, watermark } = ctx;
  if (style === 'gece') {
    vignette(g, 0.55);
    // altyazı okunsun: alt kenarda sinema karartması
    const lb = g.createLinearGradient(0, 880, 0, H);
    lb.addColorStop(0, 'rgba(0,0,0,0)'); lb.addColorStop(1, 'rgba(0,0,0,0.72)');
    g.fillStyle = lb; g.fillRect(0, 880, W, H - 880);
    if (iconInfo) icon(g, style, iconInfo.icon, iconInfo.pos, iconInfo.age);
    noteCard(g, TL, st, t, landingOf);
    if (mate) mateGece(g, mate, t);
    subtitle(g, st, t, style);
    rewind(g, st, t, style);
    chapterPage(g, st, t);
  } else {
    vignette(g, 0.4);
    if (iconInfo) icon(g, style, iconInfo.icon, iconInfo.pos, iconInfo.age);
    studioBug(g, t);
    EVAL_S = ev;
    evalBar(g, ev, t);
    studioPanel(g, TL, st, t, landingOf);
    lowerThird(g, st, spans, t);
    if (mate) mateStudio(g, mate, t);
    subtitle(g, st, t, style);
    rewind(g, st, t, style);
    stinger(g, st, t);
  }
  if (watermark && style === 'gece') {
    g.save(); g.globalAlpha = 0.32;
    const h = 58; g.drawImage(watermark, 36, 30, (watermark.width / watermark.height) * h, h);
    g.restore();
  }
}
