// Uzun video "sinema" ekran grafikleri (2026-12-15):
//   sol: kazanma ihtimali çubuğu (yüzde, Stockfish değerlendirmesinden; büyük değişimde parlar)
//   taşın üstü: hamle simgesi rozeti ve kısa adı (kitap, ★, !!, !, ?!, ?, ??…) · şahta şaha bağlı "ŞAH" etiketi
//   alt: karaoke altyazı (söylenen kelimenin arkasında kayan altın hap, anahtar kelimeler renkli)
//   üst: konu etiketi · sağ üst: son hamle kartı · bölüm açılışında büyük numaralı bölüm kartı
//   mat: altın, kabartmalı "ŞAH MAT" harfleri tek tek çarparak gelir, arkasında ışık patlaması, altında desenin adı
import { clamp, prog, lerp, ease, upperTr, makeCanvas } from '../renderer3d/util.js';
import { drawIcon, ICON_STYLE } from '../renderer3d/icons.js';
import { RED_WORDS } from '../renderer3d/overlay.js';

const W = 1920;
const H = 1080;
const GOLD = '#ffcf4a';
const RR = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const ICON_NAME = {
  brilliant: 'PARLAK HAMLE', great: 'ÇOK İYİ', best: 'EN İYİ', excellent: 'MÜKEMMEL', good: 'İYİ',
  book: 'KİTAP', inaccuracy: 'EKSİK', mistake: 'HATA', miss: 'KAÇIRDI', blunder: 'BÜYÜK HATA',
};
let L = null;
const ICONS = {};
export function setupHud(look) {
  L = look;
  Object.keys(ICON_STYLE).forEach((k) => {
    const c = makeCanvas(160, 160);
    drawIcon(c.getContext('2d'), k, 160);
    ICONS[k] = c;
  });
}
const backOut = (x) => { const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };

// --- kazanma ihtimali ----------------------------------------------------------------------------------------------
function winPct(ev) {
  if (ev >= 9.99) return 100;
  if (ev <= -9.99) return 0;
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * ev * 100)) - 1);
}
function winBar(g, t, evalAt) {
  // yumuşak geçiş: son 0,7 saniyenin ortalaması (her kare t'nin saf fonksiyonu)
  let s = 0;
  let wsum = 0;
  for (let i = 0; i < 12; i++) { const w = 12 - i; s += winPct(evalAt(Math.max(0, t - i * 0.06))) * w; wsum += w; }
  const p = s / wsum;
  const now = winPct(evalAt(t));
  const old = winPct(evalAt(Math.max(0, t - 0.9)));
  const flash = clamp(Math.abs(now - old) / 25) * (0.5 + 0.5 * Math.sin(t * 14));
  const x = 46;
  const y = 200;
  const w = 34;
  const h = 540;
  g.save();
  // başlık
  g.font = '800 17px Poppins';
  g.textAlign = 'left';
  g.fillStyle = 'rgba(255,255,255,0.85)';
  g.fillText('KAZANMA', x - 6, y - 52);
  g.fillText('İHTİMALİ', x - 6, y - 32);
  // gövde: üstte siyahın, altta beyazın payı
  g.shadowColor = 'rgba(0,0,0,0.45)';
  g.shadowBlur = 18;
  RR(g, x, y, w, h, w / 2);
  g.fillStyle = '#16181d';
  g.fill();
  g.shadowBlur = 0;
  g.save();
  RR(g, x, y, w, h, w / 2);
  g.clip();
  const split = y + h * (1 - p / 100);
  const top = g.createLinearGradient(x, 0, x + w, 0);
  top.addColorStop(0, L.pieces.b.color); top.addColorStop(1, '#1b0c12');
  g.fillStyle = top;
  g.fillRect(x, y, w, split - y);
  const bot = g.createLinearGradient(x, 0, x + w, 0);
  bot.addColorStop(0, '#fffaf0'); bot.addColorStop(1, '#d9cfbd');
  g.fillStyle = bot;
  g.fillRect(x, split, w, y + h - split);
  // ayırıcı çizgi: hamle renkleriyle parlar
  g.fillStyle = GOLD;
  g.shadowColor = GOLD;
  g.shadowBlur = 14 + 30 * flash;
  g.fillRect(x, split - 2, w, 4);
  g.restore();
  // orta çizgi (%50)
  g.fillStyle = 'rgba(255,255,255,0.35)';
  g.fillRect(x + w + 6, y + h / 2 - 1, 10, 2);
  RR(g, x, y, w, h, w / 2);
  g.lineWidth = 2;
  g.strokeStyle = 'rgba(255,255,255,0.35)';
  g.stroke();
  // yüzdeler: kim öndeyse onun etiketi büyük
  const lab = (txt, yy, big, dark) => {
    g.font = `900 ${big ? 30 : 22}px Poppins`;
    const tw = g.measureText(txt).width;
    RR(g, x + w + 12, yy - (big ? 22 : 17), tw + 22, big ? 44 : 34, 12);
    g.fillStyle = dark ? 'rgba(20,10,14,0.85)' : 'rgba(255,250,240,0.94)';
    g.fill();
    g.fillStyle = dark ? '#ffd6e2' : '#1a1410';
    g.textBaseline = 'middle';
    g.fillText(txt, x + w + 23, yy + 1);
  };
  const pw = Math.round(p);
  lab('%' + (100 - pw), y + 24, pw < 50, true);
  lab('%' + pw, y + h - 24, pw >= 50, false);
  g.restore();
}

// --- hamle simgesi: taşın üstünde rozet, yanında adı ------------------------------------------------------------
function iconBadge(g, info) {
  const { icon, pos, age } = info;
  if (!ICONS[icon] || age < 0 || age > 4.2 || !pos.front) return;
  const k = backOut(clamp(age / 0.35));
  const fade = 1 - prog(age, 3.6, 0.6);
  const size = 86 * k;
  const bob = Math.sin(age * 3) * 4 + Math.max(0, 150 - pos.y);
  if (pos.x > W - 260) pos.x = W - 260;
  g.save();
  g.globalAlpha = fade;
  // açılış halkası
  if (age < 0.6) {
    g.strokeStyle = ICON_STYLE[icon].bg;
    g.lineWidth = 6 * (1 - age / 0.6);
    g.beginPath(); g.arc(pos.x, pos.y + bob, 40 + 70 * ease.out(age / 0.6), 0, Math.PI * 2); g.stroke();
  }
  g.drawImage(ICONS[icon], pos.x - size / 2, pos.y - size / 2 + bob, size, size);
  // ad: rozetin sağında açılan şerit
  const name = ICON_NAME[icon];
  const nk = ease.out(prog(age, 0.25, 0.35));
  if (name && nk > 0) {
    g.font = '900 26px Poppins';
    const tw = g.measureText(name).width + 34;
    const x0 = pos.x + 30;
    g.save();
    g.beginPath(); g.rect(x0, pos.y - 30 + bob, (tw + 20) * nk, 60); g.clip();
    RR(g, x0, pos.y - 21 + bob, tw + 14, 42, 21);
    g.fillStyle = ICON_STYLE[icon].bg;
    g.fill();
    g.fillStyle = '#fff';
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    g.fillText(name, x0 + 26, pos.y + 1 + bob);
    g.restore();
  }
  g.restore();
}
function checkChip(g, info) {
  const { pos, age } = info;
  if (age < 0 || age > 1.8 || !pos.front) return;
  const k = backOut(clamp(age / 0.3));
  const fade = 1 - prog(age, 1.4, 0.4);
  g.save();
  g.globalAlpha = fade;
  g.translate(Math.min(W - 120, Math.max(120, pos.x)), Math.max(160, pos.y - 30));
  g.scale(k, k);
  g.font = '900 44px Poppins';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  RR(g, -82, -32, 164, 64, 18);
  g.fillStyle = '#e8283d';
  g.shadowColor = 'rgba(255,40,60,0.8)';
  g.shadowBlur = 28;
  g.fill();
  g.shadowBlur = 0;
  g.fillStyle = '#fff';
  g.fillText('ŞAH!', 0, 3);
  g.restore();
}

// --- altyazı: karaoke ------------------------------------------------------------------------------------------
function chunksOf(st) {
  if (st._sc) return st._sc;
  const outList = [];
  let cur = [];
  let len = 0;
  (st.words || []).forEach((w, i, all) => {
    const prev = all[i - 1];
    if (cur.length && (cur.length >= 7 || len + w.text.length > 40 || /[.!?:;…]$/.test(prev.text))) { outList.push(cur); cur = []; len = 0; }
    cur.push(w); len += w.text.length + 1;
  });
  if (cur.length) outList.push(cur);
  st._sc = outList;
  return outList;
}
function subtitle(g, st, t) {
  const chunks = chunksOf(st);
  if (!chunks.length) return;
  let ci = 0;
  chunks.forEach((c, i) => { if (c[0].start - 0.06 <= t) ci = i; });
  const chunk = chunks[ci];
  const endT = chunk[chunk.length - 1].end;
  const nextStart = chunks[ci + 1] ? chunks[ci + 1][0].start - 0.06 : Infinity;
  if (t > Math.min(endT + 0.7, nextStart)) return;
  const inK = ease.out(prog(t, chunk[0].start - 0.06, 0.2));
  const outK = 1 - prog(t, endT + 0.45, 0.25);
  const FS = 54;
  g.save();
  g.font = `800 ${FS}px Poppins`;
  g.textBaseline = 'middle';
  const gap = 16;
  const ws = chunk.map((w) => g.measureText(w.text).width);
  const total = ws.reduce((a, b) => a + b, 0) + gap * (chunk.length - 1);
  let x = W / 2 - total / 2;
  const y = 986 + 16 * (1 - inK);
  const xs = ws.map((w) => { const x0 = x; x += w + gap; return x0; });
  g.globalAlpha = inK * outK;
  // altın hap: söylenen kelimenin arkasında kayar
  let ai = -1;
  chunk.forEach((w, i) => { if (t >= w.start - 0.04) ai = i; });
  if (ai >= 0) {
    const w = chunk[ai];
    const slide = ease.out(prog(t, w.start - 0.04, 0.12));
    const pi = Math.max(0, ai - 1);
    const px0 = ai > 0 ? lerp(xs[pi], xs[ai], slide) : xs[ai];
    const pw = ai > 0 ? lerp(ws[pi], ws[ai], slide) : ws[ai];
    const live = t <= w.end + 0.15;
    const pop = live ? 1 + 0.06 * Math.sin(Math.PI * prog(t, w.start - 0.04, 0.18)) : 1;
    g.save();
    g.translate(px0 + pw / 2, y);
    g.scale(pop, pop);
    RR(g, -pw / 2 - 14, -FS * 0.62, pw + 28, FS * 1.24, 16);
    g.fillStyle = live ? GOLD : 'rgba(255,207,74,0)';
    g.shadowColor = 'rgba(255,190,60,0.55)';
    g.shadowBlur = live ? 22 : 0;
    g.fill();
    g.restore();
  }
  chunk.forEach((w, i) => {
    const spoken = t >= w.start - 0.04;
    const active = i === ai && t <= w.end + 0.15;
    const word = w.text;
    const bare = word.toLocaleLowerCase('tr-TR').replace(/^[^\p{L}]+/u, '');
    let fill = '#ffffff';
    if (spoken && w.key) fill = '#7cf2a8';
    if (spoken && RED_WORDS.test(bare)) fill = '#ff8a8a';
    if (active) fill = '#1b1405';
    const lift = active ? -2 : 0;
    g.globalAlpha = inK * outK * (spoken ? 1 : 0.55);
    if (!active) {
      g.lineJoin = 'round';
      g.lineWidth = 9;
      g.strokeStyle = 'rgba(8,10,14,0.78)';
      g.strokeText(word, xs[i], y + lift);
    }
    g.fillStyle = fill;
    g.fillText(word, xs[i], y + lift);
  });
  g.restore();
}

// --- konu etiketi ve son hamle kartı -------------------------------------------------------------------------------
function captionTag(g, st, t) {
  const cap = st.caption;
  if (!cap || cap.length > 44) return;
  const age = t - st.t0;
  const k = ease.out(prog(age, 0.15, 0.4));
  if (k <= 0) return;
  const parts = cap.split('*');
  g.save();
  g.font = '800 30px Poppins';
  const widths = parts.map((p) => g.measureText(p).width);
  const tw = widths.reduce((a, b) => a + b, 0);
  const x0 = W / 2 - tw / 2;
  const y = 64 - 30 * (1 - k);
  g.globalAlpha = k;
  RR(g, x0 - 30, y - 30, tw + 60, 60, 30);
  g.fillStyle = 'rgba(10,14,18,0.62)';
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = 'rgba(255,207,74,0.55)';
  g.stroke();
  let x = x0;
  g.textBaseline = 'middle';
  parts.forEach((p, i) => { g.fillStyle = i % 2 ? GOLD : '#ffffff'; g.fillText(p, x, y + 2); x += widths[i]; });
  g.restore();
}
function moveCard(g, state, t, landingOf) {
  const m = state.anim ? null : state.last;
  if (!m) return;
  const age = t - landingOf(m);
  const k = ease.out(prog(age, 0, 0.35));
  const x = W - 46;
  const y = 70;
  g.save();
  g.globalAlpha = clamp(0.35 + k);
  g.font = '900 46px Poppins';
  const txt = m.sanTr || m.san;
  const tw = g.measureText(txt).width;
  const bw = tw + 120;
  const bx = x - bw + 40 * (1 - k);
  RR(g, bx, y - 38, bw, 76, 22);
  g.fillStyle = 'rgba(10,14,18,0.66)';
  g.fill();
  g.fillStyle = L.side[m.color];
  RR(g, bx + 16, y - 20, 40, 40, 12);
  g.fill();
  g.font = '800 22px Poppins';
  g.fillStyle = '#1a1410';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(m.color === 'w' ? 'B' : 'S', bx + 36, y + 1);
  g.font = '900 46px Poppins';
  g.textAlign = 'left';
  g.fillStyle = '#fff';
  g.fillText(txt, bx + 72, y + 3);
  g.restore();
}

// --- bölüm kartı ---------------------------------------------------------------------------------------------------
function chapterCard(g, TL, st, t) {
  if (st.transition !== 'chapter' || !st.chapter || st.chapter.name == null) return;
  const age = t - st.t0;
  const life = 3.4;
  if (age < 0 || age > life) return;
  const n = st.chapter.index + 1;
  const total = TL.chapters.length;
  const inK = ease.out(prog(age, 0.05, 0.45));
  const outK = ease.inOut(prog(age, life - 0.5, 0.5));
  g.save();
  // karartma bandı: kartın arkası
  const band = g.createLinearGradient(0, 0, W * 0.75, 0);
  band.addColorStop(0, `rgba(6,10,14,${0.82 * inK * (1 - outK)})`);
  band.addColorStop(1, 'rgba(6,10,14,0)');
  g.fillStyle = band;
  g.fillRect(0, 320, W, 490);
  const sx = -500 * outK;
  // dev numara: içi boş altın
  g.font = '900 300px Poppins';
  g.textBaseline = 'alphabetic';
  g.lineWidth = 5;
  g.strokeStyle = `rgba(255,207,74,${0.9 * inK})`;
  g.strokeText(String(n).padStart(2, '0'), 136 + sx - 60 * (1 - inK), 640);
  // altın şerit
  const bw = 560 * ease.out(prog(age, 0.25, 0.5));
  g.fillStyle = GOLD;
  g.fillRect(150 + sx, 664, bw, 8);
  // etiket ve ad (maskeden yukarı kayar)
  g.save();
  g.beginPath(); g.rect(0, 676, W, 140); g.clip();
  const ty = 770 + 90 * (1 - ease.out(prog(age, 0.35, 0.45)));
  g.font = '900 86px Poppins';
  g.fillStyle = '#fff';
  g.shadowColor = 'rgba(0,0,0,0.5)';
  g.shadowBlur = 20;
  g.fillText(upperTr(st.chapter.name), 150 + sx, ty);
  g.restore();
  g.font = '800 30px Poppins';
  g.fillStyle = `rgba(255,255,255,${0.85 * inK})`;
  g.fillText(`BÖLÜM ${n} / ${total}`, 156 + sx, 390 + 20 * (1 - inK));
  g.restore();
}
// açılış başlığı: videonun ilk sahnesinde sol altta
function openingTitle(g, TL, st, t) {
  if (st.index !== 0) return;
  const age = t - st.t0;
  if (age > 6) return;
  const k = ease.out(prog(age, 0.4, 0.5));
  const o = 1 - prog(age, 5.3, 0.6);
  g.save();
  g.globalAlpha = k * o;
  g.font = '800 26px Poppins';
  g.fillStyle = GOLD;
  g.fillText('CHESSLAB  ·  UZUN DERS', 150, 790 + 20 * (1 - k));
  g.font = '900 64px Poppins';
  g.fillStyle = '#fff';
  g.shadowColor = 'rgba(0,0,0,0.6)';
  g.shadowBlur = 18;
  g.fillText(TL.meta.title || '', 150, 860 + 20 * (1 - k));
  g.restore();
}

// --- ŞAH MAT -------------------------------------------------------------------------------------------------------
function mateTitle(g, mate, st, t) {
  const s = t - mate.t;
  if (s < 0) return;
  const cx = W / 2;
  const cy = 210;
  g.save();
  // ilk an: beyaz parlama
  if (s < 0.25) { g.fillStyle = `rgba(255,250,235,${0.55 * (1 - s / 0.25)})`; g.fillRect(0, 0, W, H); }
  // arka ışık: dönen ışınlar ve şok dalgası
  const rk = ease.out(prog(s, 0.05, 0.5));
  g.save();
  g.translate(cx, cy);
  g.rotate(s * 0.25);
  for (let i = 0; i < 16; i++) {
    g.rotate((Math.PI * 2) / 16);
    const gr = g.createLinearGradient(0, 0, 620, 0);
    gr.addColorStop(0, `rgba(255,200,80,${0.28 * rk})`);
    gr.addColorStop(1, 'rgba(255,200,80,0)');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(620 * rk, -36); g.lineTo(620 * rk, 36); g.closePath(); g.fill();
  }
  g.restore();
  if (s < 0.9) {
    g.strokeStyle = `rgba(255,90,90,${0.85 * (1 - s / 0.9)})`;
    g.lineWidth = 14 * (1 - s / 0.9);
    g.beginPath(); g.ellipse(cx, cy, 120 + 900 * ease.out(s / 0.9), 40 + 300 * ease.out(s / 0.9), 0, 0, Math.PI * 2); g.stroke();
  }
  // harfler: tek tek, büyükten çarparak
  const text = 'ŞAH MAT';
  const FS = 150;
  g.font = `900 ${FS}px Poppins`;
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  const letters = [...text];
  const ws = letters.map((ch) => g.measureText(ch).width);
  const total = ws.reduce((a, b) => a + b, 0) + 8 * (letters.length - 1);
  let x = cx - total / 2;
  letters.forEach((ch, i) => {
    const w = ws[i];
    const at = 0.08 + i * 0.055;
    const k = clamp((s - at) / 0.28);
    const lx = x;
    x += w + 8;
    if (k <= 0 || ch === ' ') return;
    const sc = 2.4 - 1.4 * backOut(k);
    g.save();
    g.globalAlpha = clamp(k * 2);
    g.translate(lx + w / 2, cy);
    g.scale(sc, sc);
    // kabartma: koyu katmanlar aşağı doğru
    for (let d = 9; d >= 1; d -= 2) { g.fillStyle = `rgb(${70 - d * 3},${22 - d},${12})`; g.fillText(ch, -w / 2, d); }
    g.lineJoin = 'round';
    g.lineWidth = 10;
    g.strokeStyle = '#3a0a08';
    g.strokeText(ch, -w / 2, 0);
    const gr = g.createLinearGradient(0, -FS * 0.5, 0, FS * 0.5);
    gr.addColorStop(0, '#fff6c8');
    gr.addColorStop(0.42, '#ffd24a');
    gr.addColorStop(0.58, '#e89a1c');
    gr.addColorStop(1, '#b4620e');
    g.fillStyle = gr;
    g.shadowColor = 'rgba(255,60,40,0.65)';
    g.shadowBlur = 30;
    g.fillText(ch, -w / 2, 0);
    g.restore();
  });
  // parıltı: harflerin üstünden geçen ışık
  const sh = prog(s, 0.75, 0.6);
  if (sh > 0 && sh < 1) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    const sx = cx - total / 2 - 200 + (total + 400) * sh;
    const gr = g.createLinearGradient(sx - 80, 0, sx + 80, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0)');
    gr.addColorStop(0.5, 'rgba(255,255,255,0.55)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.beginPath(); g.rect(cx - total / 2, cy - FS * 0.55, total, FS * 1.1); g.clip();
    g.fillText(text, cx - total / 2, cy);
    g.fillRect(sx - 80, cy - FS, 160, FS * 2);
    g.restore();
  }
  // desenin adı
  const name = st.chapter && st.chapter.name;
  const nk = ease.out(prog(s, 0.65, 0.4));
  if (name && nk > 0) {
    g.font = '900 34px Poppins';
    const label = upperTr(name);
    const tw = g.measureText(label).width + 60;
    g.globalAlpha = nk;
    RR(g, cx - tw / 2, cy + 104 + 20 * (1 - nk), tw, 58, 29);
    g.fillStyle = '#e8283d';
    g.fill();
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.fillText(label, cx, cy + 135 + 20 * (1 - nk));
  }
  g.restore();
}

function watermarkLogo(g, img) {
  if (!img) return;
  g.save();
  g.globalAlpha = 0.5;
  const h = 54;
  g.drawImage(img, 40, 30, (img.width / img.height) * h, h);
  g.restore();
}

export function drawHud(g, c) {
  const { TL, st, state, t, mate, iconInfo, checkInfo, evalAt, watermark, landingOf } = c;
  // altyazı okunsun: alt kenarda yumuşak karartma
  const lb = g.createLinearGradient(0, 860, 0, H);
  lb.addColorStop(0, 'rgba(0,0,0,0)');
  lb.addColorStop(1, 'rgba(0,0,0,0.55)');
  g.fillStyle = lb;
  g.fillRect(0, 860, W, H - 860);
  if (iconInfo && !(mate && mate.t >= st.t0 - 0.01)) iconBadge(g, iconInfo);
  if (checkInfo) checkChip(g, checkInfo);
  winBar(g, t, evalAt);
  if (!mate) captionTag(g, st, t);
  moveCard(g, state, t, landingOf);
  openingTitle(g, TL, st, t);
  if (mate && mate.t >= st.t0 - 0.01) mateTitle(g, mate, st, t);
  subtitle(g, st, t);
  chapterCard(g, TL, st, t);
  watermarkLogo(g, watermark);
}
