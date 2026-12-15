// ChessLab 3B yatay ders görünümü (uzun videolar, 2026-12-15): tahta solda masada, sağda buzlu cam ders paneli.
// Panel: sunucu maskot + anahtar fikir balonu (sahnenin "caption"ı, *yıldızlı* kısım altın), bölüm listesi (geçen
// bölüm ✓, şimdiki bölüm altın çerçeveli ve ilerleme çubuklu), canlı hamle listesi (yeni hamle yerine oturur).
// Tahtanın üstünde: bölüm açılış kartı, yan yola dönüşte "geri sar" şeridi, en altta bölümlere ayrılmış ilerleme çubuğu.
// Her kare t'nin saf fonksiyonudur.
import { H, GOLD, MUSTARD, ease, prog, clamp, upperTr } from './util.js';

export const LESSON = {
  shiftX: 270, // tahtanın ortası ekranda W/2 - shiftX
  shiftY: 90,
  boardCx: 690,
  panel: { x: 1300, y: 36, w: 584, h: 1008 },
  host: { x: 1318, y: 54, size: 184 },
  bubble: { x: 1530, y: 62, w: 334, h: 172 },
  list: { x: 1320, y: 262, w: 544, h: 446 },
  moves: { x: 1320, y: 726, w: 544, h: 296 },
  bar: { x0: 64, x1: 1240, y: 1050 },
};
const GLYPH_BG = { '!!': '#1baca6', '!': '#5c8bb0', '★': '#81b64c', '!?': '#7aa6d6', '?!': '#f0b630', '?': '#ff9a3c', '??': '#fa412d' };
const RR = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

// bölüm sınırları: her bölümün ilk ve son anı (ilerleme çubuğu ve listedeki dolum için)
export function chapterSpans(TL) {
  const spans = TL.chapters.map(() => ({ t0: Infinity, t1: -Infinity }));
  TL.steps.forEach((s) => {
    if (!s.chapter || s.chapter.name == null) return;
    const sp = spans[s.chapter.index];
    if (!sp) return;
    sp.t0 = Math.min(sp.t0, s.t0);
    sp.t1 = Math.max(sp.t1, s.t1);
  });
  return spans;
}

function glass(g, backdrop, x, y, w, h, r, alpha = 0.88) {
  g.save();
  RR(g, x, y, w, h, r); g.clip();
  if (backdrop) { g.filter = 'blur(22px)'; g.drawImage(backdrop, 0, 0); g.filter = 'none'; }
  const tint = g.createLinearGradient(0, y, 0, y + h);
  tint.addColorStop(0, `rgba(22,33,58,${alpha - 0.06})`);
  tint.addColorStop(1, `rgba(10,16,32,${alpha + 0.08})`);
  g.fillStyle = tint;
  g.fillRect(x, y, w, h);
  const sheen = g.createLinearGradient(0, y, 0, y + 140);
  sheen.addColorStop(0, 'rgba(255,255,255,0.10)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = sheen;
  g.fillRect(x, y, w, 140);
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,0.16)';
  g.lineWidth = 2;
  RR(g, x + 1, y + 1, w - 2, h - 2, r); g.stroke();
}

// --- anahtar fikir balonu: maskotun yanında, her sahnede hafifçe zıplayarak yenilenir ---------------------------
function tokenize(caption) {
  const words = [];
  let hl = false;
  let cur = [];
  for (const ch of caption) {
    if (ch === '*') { hl = !hl; continue; }
    if (/\s/.test(ch)) { if (cur.length) words.push(cur); cur = []; continue; }
    const last = cur[cur.length - 1];
    if (last && last.hl === hl) last.text += ch; else cur.push({ text: ch, hl });
  }
  if (cur.length) words.push(cur);
  return words;
}
function layoutWords(g, words, maxW, size) {
  g.font = `800 ${size}px Poppins`;
  const space = g.measureText(' ').width;
  const lines = [[]];
  let lw = 0;
  words.forEach((segs) => {
    const m = segs.map((sg) => ({ ...sg, w: g.measureText(sg.text).width }));
    const ww = m.reduce((a, sg) => a + sg.w, 0);
    if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; }
    lines[lines.length - 1].push({ segs: m, w: ww });
    lw += ww + space;
  });
  return { lines, space };
}
function drawBubble(g, st, t) {
  const { x, y, w, h } = LESSON.bubble;
  if (!st.caption) return;
  const age = t - st.t0;
  const pop = ease.outBack(prog(age, 0, 0.32), 2.2);
  const cx = x + w / 2;
  const cy = y + h / 2;
  g.save();
  g.translate(cx, cy);
  g.scale(0.9 + 0.1 * pop, 0.9 + 0.1 * pop);
  g.translate(-cx, -cy);
  g.shadowColor = 'rgba(0,0,0,0.4)';
  g.shadowBlur = 24;
  g.shadowOffsetY = 8;
  g.fillStyle = '#fbf6ec';
  RR(g, x, y, w, h, 30); g.fill();
  g.beginPath(); g.moveTo(x + 2, cy - 18); g.lineTo(x - 22, cy + 4); g.lineTo(x + 2, cy + 20); g.closePath(); g.fill();
  g.shadowColor = 'transparent';
  const words = tokenize(st.caption);
  let size = 40;
  let lay = layoutWords(g, words, w - 52, size);
  while ((lay.lines.length * size * 1.22 > h - 30 || lay.lines.length > 3) && size > 22) {
    size -= 2;
    lay = layoutWords(g, words, w - 52, size);
  }
  const lh = size * 1.22;
  const total = lay.lines.length * lh;
  let idx = 0;
  const n = words.length;
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  lay.lines.forEach((ln, li) => {
    const lw = ln.reduce((s, wd) => s + wd.w, 0) + lay.space * (ln.length - 1);
    let wx = cx - lw / 2;
    const wy = cy - total / 2 + lh * li + lh / 2 + 3;
    ln.forEach((wd) => {
      const p = ease.out(prog(t, st.speechStart + (idx++ / n) * 0.9, 0.18));
      if (p > 0) {
        g.save();
        g.globalAlpha = p;
        const rise = (1 - p) * 12;
        g.font = `800 ${size}px Poppins`;
        let sx = wx;
        wd.segs.forEach((sg) => {
          if (sg.hl) {
            g.fillStyle = MUSTARD;
            RR(g, sx - 6, wy - size * 0.58 + rise, sg.w + 12, size * 1.12, 10); g.fill();
          }
          g.fillStyle = '#121212';
          g.fillText(sg.text, sx, wy + rise);
          sx += sg.w;
        });
        g.restore();
      }
      wx += wd.w + lay.space;
    });
  });
  g.restore();
}

// --- bölüm listesi --------------------------------------------------------------------------------------------
function drawChapters(g, TL, spans, st, t) {
  const { x, y, w, h } = LESSON.list;
  const cur = st.chapter ? st.chapter.index : -1;
  const doneAll = st.chapter && st.chapter.name == null && cur >= TL.chapters.length;
  g.fillStyle = 'rgba(255,255,255,0.5)';
  g.font = '800 22px Poppins';
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillText('BU VİDEODA', x + 8, y + 16);
  // sayaç: "3 / 7"
  if (cur >= 0 && !doneAll) {
    g.textAlign = 'right';
    g.fillStyle = GOLD;
    g.fillText(`${Math.min(cur + 1, TL.chapters.length)} / ${TL.chapters.length}`, x + w - 8, y + 16);
  }
  const rows = TL.chapters.length;
  const rowH = Math.min(60, (h - 40) / rows);
  TL.chapters.forEach((name, i) => {
    const ry = y + 38 + i * rowH;
    const active = i === cur && !doneAll;
    const done = i < cur || doneAll;
    const sp = spans[i];
    // satır girişi: sırayla kayarak gelir (videonun ilk saniyesinde)
    const enter = ease.out(prog(t, 0.2 + i * 0.06, 0.4));
    if (enter <= 0) return;
    g.save();
    g.globalAlpha = enter;
    g.translate((1 - enter) * 40, 0);
    if (active) {
      const k = ease.outBack(prog(t, sp.t0, 0.4), 1.6);
      g.fillStyle = 'rgba(244,192,78,0.14)';
      RR(g, x, ry + 3, w, rowH - 6, 16); g.fill();
      // bölümün ne kadarının geçtiği: satırın içinde dolan altın şerit
      const fill = clamp((t - sp.t0) / Math.max(1, sp.t1 - sp.t0));
      g.save();
      RR(g, x, ry + 3, w, rowH - 6, 16); g.clip();
      g.fillStyle = 'rgba(244,192,78,0.20)';
      g.fillRect(x, ry + 3, w * fill, rowH - 6);
      g.restore();
      g.strokeStyle = GOLD;
      g.lineWidth = 3 * k;
      RR(g, x, ry + 3, w, rowH - 6, 16); g.stroke();
    }
    const r = 17;
    const cx = x + 14 + r;
    const cy = ry + rowH / 2;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fillStyle = active ? GOLD : done ? 'rgba(127,214,138,0.9)' : 'rgba(255,255,255,0.12)';
    g.fill();
    g.fillStyle = active || done ? '#0d1328' : '#ffffff';
    g.font = '800 19px Poppins';
    g.textAlign = 'center';
    g.fillText(done ? '✓' : String(i + 1), cx, cy + 1);
    g.textAlign = 'left';
    g.fillStyle = active ? '#ffffff' : done ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.8)';
    g.font = `${active ? 800 : 700} 25px Poppins`;
    g.fillText(upperTr(name), cx + r + 16, cy + 2);
    g.restore();
  });
}

// --- canlı hamle listesi: tahtadaki dizinin hamleleri, en yenisi beyaz kartta, simgesiyle -------------------------
function drawMoveList(g, st, t, landingOf) {
  const { x, y, w, h } = LESSON.moves;
  g.fillStyle = 'rgba(255,255,255,0.5)';
  g.font = '800 22px Poppins';
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillText('HAMLELER', x + 8, y + 16);
  // sahne içinde henüz oynanmamış hamleler gösterilmez
  const pending = st.moves.filter((m) => t < landingOf(m) - 0.1).length;
  const line = st.line.slice(0, st.line.length - pending);
  if (!line.length) {
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.font = '700 24px Poppins';
    g.fillText('Henüz hamle yok', x + 8, y + 64);
    return;
  }
  const playedHere = st.moves.length - pending;
  const newest = playedHere > 0 ? st.moves[playedHere - 1] : null;
  const age = newest ? t - landingOf(newest) : 9;
  // satırlar: "12. Vh4+  Şg8"; en fazla 4 satır görünür, eskiler yukarı kayar
  const rows = [];
  line.forEach((m, i) => {
    if (m.color === 'w' || !rows.length) rows.push({ num: m.num, w: null, b: null });
    const row = rows[rows.length - 1];
    if (m.color === 'w') row.w = { ...m, i }; else row.b = { ...m, i };
  });
  const rowH = 60;
  const visible = rows.slice(-4);
  const lastIdx = line.length - 1;
  visible.forEach((row, ri) => {
    const ry = y + 44 + ri * rowH;
    g.fillStyle = 'rgba(255,255,255,0.42)';
    g.font = '700 26px Poppins';
    g.textAlign = 'right';
    g.fillText(`${row.num}.`, x + 64, ry + rowH / 2);
    [row.w, row.b].forEach((m, k) => {
      if (!m) return;
      const cx = x + 84 + k * 228;
      const isLast = m.i === lastIdx;
      const pop = isLast ? ease.outBack(clamp(age / 0.3), 2) : 1;
      g.save();
      g.translate(cx + 100, ry + rowH / 2);
      g.scale(0.75 + 0.25 * pop, 0.75 + 0.25 * pop);
      g.fillStyle = isLast ? '#ffffff' : 'rgba(255,255,255,0.08)';
      RR(g, -100, -24, 200, 48, 14); g.fill();
      g.font = '800 28px Poppins';
      g.textAlign = 'left';
      const tw = g.measureText(m.san).width;
      const gw = m.glyph ? g.measureText(m.glyph).width + 6 : 0;
      const sx = -(tw + gw) / 2;
      g.fillStyle = isLast ? '#121212' : '#f1f1f1';
      g.fillText(m.san, sx, 2);
      if (m.glyph) {
        g.fillStyle = GLYPH_BG[m.glyph] || GOLD;
        g.fillText(m.glyph, sx + tw + 6, 2);
      }
      g.restore();
    });
  });
}

// --- abone ol çağrısı (sahnede "cta"): panelin altında zil sallanır ---------------------------------------------
function drawCta(g, st, t) {
  if (!st.cta) return;
  const { x, y, w } = LESSON.moves;
  const age = t - st.t0;
  const k = ease.outBack(prog(age, 0.2, 0.4), 2);
  if (k <= 0) return;
  const bw = w;
  const bh = 92;
  const by = y + 196;
  g.save();
  g.translate(x + bw / 2, by + bh / 2);
  g.scale(k, k);
  g.fillStyle = '#e0443e';
  RR(g, -bw / 2, -bh / 2, bw, bh, 24); g.fill();
  g.fillStyle = '#ffffff';
  g.font = '900 40px Poppins';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('ABONE OL', 30, 3);
  // zil
  g.save();
  g.translate(-150, 0);
  g.rotate(Math.sin(age * 9) * 0.35 * (1 - prog(age, 1.4, 0.6)));
  g.beginPath();
  g.moveTo(-18, 14); g.quadraticCurveTo(-18, -22, 0, -24); g.quadraticCurveTo(18, -22, 18, 14); g.closePath();
  g.fill();
  g.fillRect(-24, 12, 48, 6);
  g.beginPath(); g.arc(0, 24, 6, 0, Math.PI * 2); g.fill();
  g.restore();
  g.restore();
}

export function drawLessonPanel(ctx, TL, spans, st, t, backdrop, landingOf) {
  const g = ctx;
  const P = LESSON.panel;
  const enter = ease.out(prog(t, 0, 0.5));
  g.save();
  g.translate((1 - enter) * 80, 0);
  g.globalAlpha = enter;
  glass(g, backdrop, P.x, P.y, P.w, P.h, 34);
  drawBubble(g, st, t);
  drawChapters(g, TL, spans, st, t);
  // ince ayraç çizgileri
  g.fillStyle = 'rgba(255,255,255,0.10)';
  g.fillRect(P.x + 24, LESSON.list.y - 14, P.w - 48, 2);
  g.fillRect(P.x + 24, LESSON.moves.y - 12, P.w - 48, 2);
  drawMoveList(g, st, t, landingOf);
  drawCta(g, st, t);
  g.restore();
}

// --- bölüm açılış kartı: tahtanın üstünden lacivert şerit geçer, "BÖLÜM 3" ve desenin adı ------------------------
export function drawChapterCard(ctx, st, t) {
  if (st.transition !== 'chapter' || !st.chapter || st.chapter.name == null) return;
  const age = t - st.t0;
  const life = 1.25;
  if (age < 0 || age > life) return;
  const g = ctx;
  const inK = ease.out(prog(age, 0, 0.28));
  const outK = ease.inOut(prog(age, life - 0.3, 0.3));
  const cx = LESSON.boardCx;
  const bandH = 250;
  const cy = 470;
  const span = 1300;
  // şerit soldan gelir, sağa çıkar (eğik kenarlı)
  const x0 = -span + inK * span + outK * (span + 200);
  g.save();
  g.beginPath();
  g.moveTo(x0, cy - bandH / 2);
  g.lineTo(x0 + span + 60, cy - bandH / 2);
  g.lineTo(x0 + span, cy + bandH / 2);
  g.lineTo(x0 - 60, cy + bandH / 2);
  g.closePath();
  g.fillStyle = 'rgba(14,22,42,0.94)';
  g.shadowColor = 'rgba(0,0,0,0.45)';
  g.shadowBlur = 40;
  g.fill();
  g.shadowColor = 'transparent';
  g.clip();
  g.fillStyle = GOLD;
  g.fillRect(x0 - 60, cy - bandH / 2, span + 120, 8);
  g.fillRect(x0 - 60, cy + bandH / 2 - 8, span + 120, 8);
  const textK = ease.outBack(prog(age, 0.12, 0.35), 1.8);
  g.globalAlpha = clamp(textK) * (1 - outK);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '800 38px Poppins';
  g.fillStyle = GOLD;
  g.fillText(`BÖLÜM ${st.chapter.index + 1}`, cx, cy - 58);
  g.font = '900 92px Poppins';
  g.fillStyle = '#ffffff';
  g.save();
  g.translate(cx + (1 - textK) * 60, cy + 30);
  g.fillText(upperTr(st.chapter.name), 0, 0);
  g.restore();
  g.restore();
}

// --- yan yola dönüş: kısa mavi tarama ve "GERİ SARALIM" çipi ------------------------------------------------------
export function drawRewind(ctx, st, t) {
  if (st.transition !== 'rewind') return;
  const age = t - st.t0;
  if (age < 0 || age > 1.3) return;
  const g = ctx;
  const k = prog(age, 0, 0.15) * (1 - prog(age, 1.0, 0.3));
  g.save();
  g.globalAlpha = 0.18 * k;
  g.fillStyle = '#3f6fb0';
  g.fillRect(0, 0, LESSON.panel.x - 16, H);
  g.globalAlpha = 0.25 * k;
  g.fillStyle = '#ffffff';
  for (let yy = (age * 900) % 18; yy < H; yy += 18) g.fillRect(0, yy, LESSON.panel.x - 16, 2);
  g.restore();
  const pop = ease.outBack(prog(age, 0.05, 0.3), 2) * (1 - prog(age, 1.0, 0.3));
  if (pop <= 0) return;
  g.save();
  g.translate(LESSON.boardCx, 120);
  g.scale(pop, pop);
  g.font = '900 40px Poppins';
  const label = '⏪ GERİ SARALIM';
  const tw = g.measureText(label).width;
  g.fillStyle = '#3f6fb0';
  RR(g, -tw / 2 - 30, -36, tw + 60, 72, 36); g.fill();
  g.fillStyle = '#ffffff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(label, 0, 3);
  g.restore();
}

// --- altta bölümlere ayrılmış ilerleme çubuğu (YouTube bölümleri gibi) --------------------------------------------
export function drawProgressBar(ctx, TL, spans, t) {
  const { x0, x1, y } = LESSON.bar;
  const g = ctx;
  const total = TL.contentEnd || TL.duration;
  const X = (tt) => x0 + (x1 - x0) * clamp(tt / total);
  const enter = prog(t, 0.3, 0.5);
  if (enter <= 0) return;
  g.save();
  g.globalAlpha = enter;
  g.fillStyle = 'rgba(255,255,255,0.18)';
  RR(g, x0, y - 4, x1 - x0, 8, 4); g.fill();
  g.fillStyle = GOLD;
  RR(g, x0, y - 4, X(t) - x0, 8, 4); g.fill();
  // bölüm sınırları: küçük boşluk; şimdiki bölümün adı çubuğun üstünde değil (altyazıyla çakışmasın)
  spans.forEach((sp) => {
    if (!isFinite(sp.t0)) return;
    g.fillStyle = 'rgba(8,12,24,0.9)';
    g.fillRect(X(sp.t0) - 3, y - 6, 6, 12);
  });
  // ilerleyen uç: parlayan nokta
  g.beginPath(); g.arc(X(t), y, 9, 0, Math.PI * 2);
  g.fillStyle = '#fff3c4';
  g.shadowColor = GOLD;
  g.shadowBlur = 16;
  g.fill();
  g.restore();
}
