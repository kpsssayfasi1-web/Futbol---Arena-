// UI overlays: header, speech bubble, banners, timer, CTA, move ribbon, effects.
(function () {
  const CS = window.CS;
  const L = CS.LAYOUT;

  // ---------- header ----------
  CS.drawHeader = function (ctx, meta, theme, t) {
    // yeni videolarda başlık 0. saniyede yerinde (ilk kare dolu)
    const p = meta.modern ? 1 : CS.ease.outBack(CS.prog(t, 0.05, 0.5), 1.4);
    ctx.save();
    ctx.globalAlpha = CS.clamp(p);
    ctx.translate(0, (1 - p) * -60);
    let size = 54;
    ctx.font = `900 ${size}px Poppins`;
    const hd = L.header;
    while (ctx.measureText(meta.title).width > hd.w - 70 && size > 30) {
      size -= 2;
      ctx.font = `900 ${size}px Poppins`;
    }
    const tw = ctx.measureText(meta.title).width + 70;
    const x = hd.cx - tw / 2;
    const y = hd.y;
    const h = 88;
    ctx.shadowColor = CS.hexA(theme.accent, 0.55);
    ctx.shadowBlur = 30;
    const g = ctx.createLinearGradient(x, y, x + tw, y + h);
    g.addColorStop(0, theme.accent);
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    CS.roundRect(ctx, x, y, tw, h, 26);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    // shine sweep
    const sx = ((t * 260) % (tw + 600)) - 300;
    ctx.save();
    CS.roundRect(ctx, x, y, tw, h, 26);
    ctx.clip();
    const sg = ctx.createLinearGradient(x + sx - 80, 0, x + sx + 80, 0);
    sg.addColorStop(0, 'rgba(255,255,255,0)');
    sg.addColorStop(0.5, 'rgba(255,255,255,0.55)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(x, y, tw, h);
    ctx.restore();
    ctx.fillStyle = '#0d1328';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(meta.title, hd.cx, y + h / 2 + 3);
    if (meta.subtitle) {
      // the line under the title is always set in capitals ("SATRANÇ DERSİ · ...")
      const sub = CS.upperTr(meta.subtitle);
      let subSize = 28;
      ctx.font = `700 ${subSize}px Poppins`;
      while (ctx.measureText(sub).width > hd.w && subSize > 20) {
        subSize -= 1;
        ctx.font = `700 ${subSize}px Poppins`;
      }
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fillText(sub, hd.cx, y + h + 28);
    }
    ctx.restore();
  };

  // ---------- speech bubble ----------
  // Words are lists of segments so "*KALE*." keeps the dot attached to the word.
  function tokenize(caption) {
    const words = [];
    let hl = false;
    let cur = [];
    const push = (ch) => {
      const last = cur[cur.length - 1];
      if (last && last.hl === hl) last.text += ch;
      else cur.push({ text: ch, hl });
    };
    for (const ch of caption) {
      if (ch === '*') { hl = !hl; continue; }
      if (/\s/.test(ch)) { if (cur.length) words.push(cur); cur = []; continue; }
      push(ch);
    }
    if (cur.length) words.push(cur);
    return words;
  }

  function layoutWords(ctx, words, maxW, size) {
    ctx.font = `800 ${size}px Poppins`;
    const space = ctx.measureText(' ').width;
    const lines = [[]];
    let lineW = 0;
    words.forEach((segs) => {
      const measured = segs.map((sg) => ({ ...sg, w: ctx.measureText(sg.text).width }));
      const ww = measured.reduce((a, sg) => a + sg.w, 0);
      if (lineW + ww > maxW && lines[lines.length - 1].length) {
        lines.push([]);
        lineW = 0;
      }
      lines[lines.length - 1].push({ segs: measured, w: ww });
      lineW += ww + space;
    });
    return { lines, space };
  }

  CS.drawBubble = function (ctx, step, t, theme) {
    const { x, y, w, h } = L.bubble;
    const age = t - step.t0;
    const pop = CS.ease.outBack(CS.prog(age, 0, 0.32), 2.2);
    const cx = x + w / 2;
    const cy = y + h / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(0.88 + 0.12 * pop, 0.88 + 0.12 * pop);
    ctx.translate(-cx, -cy);
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#fbf6ec';
    CS.roundRect(ctx, x, y, w, h, 36);
    ctx.fill();
    // tail toward mascot
    ctx.beginPath();
    ctx.moveTo(x + 2, cy - 22);
    ctx.lineTo(x - 26, cy + 4);
    ctx.lineTo(x + 2, cy + 22);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';

    const words = tokenize(step.caption);
    const padX = 34;
    let size = 52;
    let lay = layoutWords(ctx, words, w - padX * 2, size);
    while ((lay.lines.length * size * 1.2 > h - 36 || lay.lines.length > 4) && size > 26) {
      size -= 2;
      lay = layoutWords(ctx, words, w - padX * 2, size);
    }
    const lh = size * 1.2;
    const total = lay.lines.length * lh;
    const speechDur = Math.max(0.6, step.speechEnd - step.speechStart);
    let idx = 0;
    ctx.textBaseline = 'middle';
    lay.lines.forEach((line, li) => {
      const lw = line.reduce((s, wd) => s + wd.w, 0) + lay.space * (line.length - 1);
      let wx = cx - lw / 2;
      const wy = cy - total / 2 + lh * li + lh / 2 + 3;
      line.forEach((wd) => {
        const appear = step.speechStart + (idx / words.length) * Math.min(speechDur * 0.6, 2.2);
        const p = CS.ease.outCubic(CS.prog(t, appear, 0.16));
        idx++;
        if (p <= 0) { wx += wd.w + lay.space; return; }
        ctx.save();
        ctx.globalAlpha = p;
        const rise = (1 - p) * 14;
        ctx.font = `800 ${size}px Poppins`;
        ctx.textAlign = 'left';
        let sx = wx;
        wd.segs.forEach((sg) => {
          if (sg.hl) {
            ctx.fillStyle = theme.accent;
            CS.roundRect(ctx, sx - 7, wy - size * 0.58 + rise, sg.w + 14, size * 1.12, 12);
            ctx.fill();
          }
          ctx.fillStyle = '#121212';
          ctx.fillText(sg.text, sx, wy + rise);
          sx += sg.w;
        });
        ctx.restore();
        wx += wd.w + lay.space;
      });
    });
    ctx.restore();
  };

  // ---------- altyazı balonu (yeni videolar, 2026-12-14) ----------
  // Balon, söylenen cümleyi 2 satırlık parçalar hâlinde gösterir. Söylenmiş kelimeler koyu, söylenen kelime
  // tema renginde bir zeminle vurgulu, sıradaki kelimeler soluk. İlk karede ilk parça hazırdır (boş balon yok).
  function bubbleShape(ctx, scale) {
    const { x, y, w, h } = L.bubble;
    const cx = x + w / 2;
    const cy = y + h / 2;
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.translate(-cx, -cy);
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#fbf6ec';
    CS.roundRect(ctx, x, y, w, h, 36);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 2, cy - 22);
    ctx.lineTo(x - 26, cy + 4);
    ctx.lineTo(x + 2, cy + 22);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';
  }

  CS.drawSubtitle = function (ctx, step, t, theme) {
    const { x, y, w, h } = L.bubble;
    const words = step.words;
    // gösterilen parça: başlamış son parça; konuşma başlamadıysa ilk parça
    let ci = 0;
    step.chunks.forEach((c, k) => { if (words[c[0]].start <= t) ci = k; });
    const chunk = step.chunks[ci];
    const chunkStart = ci === 0 ? step.t0 : words[chunk[0]].start;
    const age = t - chunkStart;
    const first = step.index === 0 && ci === 0;
    const pop = first ? 1 : CS.ease.outBack(CS.prog(age, 0, 0.22), 1.8);
    ctx.save();
    bubbleShape(ctx, 0.96 + 0.04 * pop);

    const toks = chunk.map((k) => [{ text: words[k].text, hl: false }]);
    const padX = 34;
    let size = 58;
    let lay = layoutWords(ctx, toks, w - padX * 2, size);
    while ((lay.lines.length * size * 1.22 > h - 30 || lay.lines.length > 3) && size > 30) {
      size -= 2;
      lay = layoutWords(ctx, toks, w - padX * 2, size);
    }
    const lh = size * 1.22;
    const total = lay.lines.length * lh;
    const cx = x + w / 2;
    const cy = y + h / 2;
    let idx = 0;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = `800 ${size}px Poppins`;
    lay.lines.forEach((line, li) => {
      const lw = line.reduce((sum, wd) => sum + wd.w, 0) + lay.space * (line.length - 1);
      let wx = cx - lw / 2;
      const wy = cy - total / 2 + lh * li + lh / 2 + 3;
      line.forEach((wd) => {
        const word = words[chunk[idx]];
        idx++;
        const spoken = t >= word.start;
        const active = spoken && t < word.end + 0.06;
        // ilk parçadaki kelimeler ilk karede de okunur; sıradakiler soluk
        // videonun ilk karesinde (konuşma başlamadan) ilk parça tam okunur: kapak gibi dolu ilk kare
        const opening = first && t < words[0].start;
        const alpha = spoken || opening ? 1 : 0.32;
        // anahtar kelime (senaryoda "keywords"): yeşil yazı; söylenirken yeşil zemin
        const KEY_BG = '#7ee081';
        const KEY_TEXT = '#0f7a3f';
        if (active) {
          const k = CS.ease.outCubic(CS.prog(t, word.start, 0.12));
          ctx.save();
          ctx.globalAlpha = k;
          ctx.fillStyle = word.key ? KEY_BG : theme.accent;
          CS.roundRect(ctx, wx - 8, wy - size * 0.6, wd.w + 16, size * 1.16, 14);
          ctx.fill();
          ctx.restore();
        }
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = word.key && !active ? KEY_TEXT : '#121212';
        ctx.fillText(wd.segs[0].text, wx, wy);
        ctx.restore();
        wx += wd.w + lay.space;
      });
    });
    ctx.restore();
  };

  // ---------- bölüm etiketi (tahtanın üst kenarında, "tag") ----------
  CS.drawTag = function (ctx, text, age, theme, first) {
    const label = CS.upperTr(text);
    const pop = first ? 1 : CS.ease.outBack(CS.prog(age, 0, 0.35), 2);
    ctx.save();
    ctx.font = '900 34px Poppins';
    const w = ctx.measureText(label).width + 56;
    const h = 54;
    const cx = L.board.x + L.board.size / 2;
    const cy = L.board.y + 2;
    ctx.translate(cx, cy);
    ctx.scale(0.6 + 0.4 * pop, 0.6 + 0.4 * pop);
    ctx.globalAlpha = CS.clamp(pop * 1.5);
    ctx.shadowColor = CS.hexA(theme.accent, 0.6);
    ctx.shadowBlur = 24;
    ctx.fillStyle = theme.accent;
    CS.roundRect(ctx, -w / 2, -h / 2, w, h, h / 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    // içinden geçen ışık
    const sx = -w / 2 + ((age * 900) % (w + 400)) - 200;
    ctx.save();
    CS.roundRect(ctx, -w / 2, -h / 2, w, h, h / 2);
    ctx.clip();
    const sg = ctx.createLinearGradient(sx - 60, 0, sx + 60, 0);
    sg.addColorStop(0, 'rgba(255,255,255,0)');
    sg.addColorStop(0.5, 'rgba(255,255,255,0.5)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
    ctx.fillStyle = '#0d1328';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 3);
    ctx.restore();
  };

  // ---------- kapanış yazısı (Shorts kuralı 12: en fazla 1,5 sn, sessiz) ----------
  CS.drawOutro = function (ctx, age, theme, name) {
    const { x, y, w, h } = L.bubble;
    const pop = CS.ease.outBack(CS.prog(age, 0, 0.25), 1.8);
    ctx.save();
    bubbleShape(ctx, 0.92 + 0.08 * pop);
    const cx = x + w / 2;
    const cy = y + h / 2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = CS.clamp(pop);
    ctx.font = '900 64px Poppins';
    const nw = ctx.measureText(name).width;
    ctx.fillStyle = theme.accent;
    CS.roundRect(ctx, cx - nw / 2 - 18, cy - 62, nw + 36, 80, 18);
    ctx.fill();
    ctx.fillStyle = '#121212';
    ctx.fillText(name, cx, cy - 20);
    ctx.font = '800 40px Poppins';
    ctx.fillText('ABONE OL', cx, cy + 58);
    ctx.restore();
  };

  // ---------- result bar (MAT, PAT, TERFİ ...) ----------
  // The board stays clear: the result shows in a bar that takes the move ribbon's place under the board.
  // For a mate it waits for the camera to reach the king (banner.delay). Sequence: a gold line opens from the
  // centre with a spark at each end, the bar opens around it, the letters drop in one by one, a light sweeps
  // across, a little gold dust rises. Level throughout: no tilt, no bounce.
  const RESULT_COLORS = {
    gold: ['#fff1c2', '#ffc145', '#d48a14'],
    red: ['#ffd0d3', '#ff4b5c', '#c01f31'],
    green: ['#d6ffe4', '#5be08a', '#23a457'],
    blue: ['#d5ebff', '#4aa8ff', '#1f6fc4'],
  };
  const SILVER = ['#ffffff', '#eef1f8', '#aab2c5'];
  // metallic fill: light top, colour, a thin dark seam just below the middle, colour again
  function metal(ctx, y0, y1, [light, color, deep]) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, light);
    g.addColorStop(0.46, color);
    g.addColorStop(0.54, deep);
    g.addColorStop(1, color);
    return g;
  }
  function spark(ctx, x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.25, color);
    g.addColorStop(1, color + '00');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  CS.resultBarRect = function () {
    const B = L.board;
    return { x: B.x, y: L.ribbon.y - 22, w: B.size, h: 108 };
  };
  CS.drawBanner = function (ctx, banner, age0, dur0) {
    const delay = banner.delay || 0;
    const age = age0 - delay;
    const dur = dur0 - delay;
    if (!banner || age < 0) return;
    const text = String(banner.text).replace(/!+$/, '').trim();
    const label = banner.label ?? (/^MAT$/i.test(text) ? 'ŞAH' : null);
    const colors = RESULT_COLORS[banner.color] || RESULT_COLORS.gold;
    const R = CS.resultBarRect();
    const cx = R.x + R.w / 2;
    const cy = R.y + R.h / 2;
    const out = CS.prog(age, dur - 0.35, 0.35);
    ctx.save();
    ctx.globalAlpha = 1 - out;

    // 1) gold line opens from the centre, a spark riding each end
    const pLine = CS.ease.inOutCubic(CS.prog(age, 0, 0.45));
    // 2) the bar opens up and down from the line
    const pOpen = CS.ease.outCubic(CS.prog(age, 0.35, 0.35));
    const h = R.h * pOpen;
    if (pOpen > 0) {
      ctx.save();
      ctx.shadowColor = colors[1] + '66';
      ctx.shadowBlur = 30 * pOpen;
      ctx.fillStyle = 'rgba(9,11,24,0.97)';
      ctx.beginPath();
      ctx.roundRect(R.x, cy - h / 2, R.w, h, Math.min(h / 2, 26));
      ctx.fill();
      ctx.restore();
      ctx.lineWidth = 3;
      ctx.strokeStyle = metal(ctx, cy - h / 2, cy + h / 2, colors);
      ctx.beginPath();
      ctx.roundRect(R.x, cy - h / 2, R.w, h, Math.min(h / 2, 26));
      ctx.stroke();
    }
    if (pOpen < 1) {
      const half = (R.w / 2) * pLine;
      const g = ctx.createLinearGradient(cx - half, 0, cx + half, 0);
      g.addColorStop(0, colors[1] + '00');
      g.addColorStop(0.15, colors[0]);
      g.addColorStop(0.85, colors[0]);
      g.addColorStop(1, colors[1] + '00');
      ctx.save();
      ctx.globalAlpha *= 1 - pOpen;
      ctx.fillStyle = g;
      ctx.fillRect(cx - half, cy - 2, half * 2, 4);
      if (pLine > 0 && pLine < 1) [-1, 1].forEach((s) => spark(ctx, cx + s * half, cy, 26, colors[1]));
      ctx.restore();
    }

    // 3) letters drop in one by one: the label in silver, the result word in metal colour
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.letterSpacing = '0px';
    const size = 66;
    ctx.font = `900 ${size}px Poppins`;
    const spacing = 14;
    const glyphs = [];
    if (label) [...label].forEach((c) => glyphs.push({ c, pal: SILVER }));
    if (label) glyphs.push({ c: ' ', pal: SILVER, gap: true });
    [...text].forEach((c) => glyphs.push({ c, pal: colors }));
    const widths = glyphs.map((g) => (g.gap ? size * 0.45 : ctx.measureText(g.c).width));
    const total = widths.reduce((a, b) => a + b, 0) + spacing * (glyphs.length - 1);
    const ty = cy + 4;
    let x = cx - total / 2;
    const pShine = CS.prog(age, 0.6 + 0.06 * glyphs.length + 0.25, 0.75);
    let shineFill = null;
    if (pShine > 0 && pShine < 1) {
      const sx = cx - total / 2 - 80 + (total + 160) * CS.ease.inOutCubic(pShine);
      shineFill = ctx.createLinearGradient(sx - 60, 0, sx + 60, 0);
      shineFill.addColorStop(0, 'rgba(255,255,255,0)');
      shineFill.addColorStop(0.5, 'rgba(255,255,255,0.85)');
      shineFill.addColorStop(1, 'rgba(255,255,255,0)');
    }
    glyphs.forEach((g, i) => {
      const q = CS.ease.outCubic(CS.prog(age, 0.55 + i * 0.06, 0.35));
      if (q > 0 && !g.gap) {
        ctx.save();
        ctx.globalAlpha *= q;
        const y = ty - (1 - q) * 26;
        const sc = 1 + 0.35 * (1 - q);
        ctx.translate(x + widths[i] / 2, y);
        ctx.scale(sc, sc);
        ctx.shadowColor = 'rgba(0,0,0,0.6)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        ctx.fillStyle = metal(ctx, -size * 0.42, size * 0.42, g.pal);
        ctx.fillText(g.c, -widths[i] / 2, 0);
        ctx.restore();
        if (shineFill && q >= 1) {
          ctx.fillStyle = shineFill;
          ctx.fillText(g.c, x, ty);
        }
      }
      x += widths[i] + spacing;
    });
    // thin rules either side of the word
    const pRule = CS.ease.outCubic(CS.prog(age, 0.55 + 0.06 * glyphs.length, 0.4));
    if (pRule > 0) {
      [-1, 1].forEach((s) => {
        const x0 = cx + s * (total / 2 + 34);
        const len = Math.max(0, (R.w / 2 - total / 2 - 70)) * pRule;
        const g = ctx.createLinearGradient(x0, 0, x0 + s * len, 0);
        g.addColorStop(0, colors[1]);
        g.addColorStop(1, colors[1] + '00');
        ctx.fillStyle = g;
        ctx.fillRect(s > 0 ? x0 : x0 - len, ty - 2, len, 4);
      });
    }

    // 4) a little gold dust rising off the bar, once
    const pDust = CS.prog(age, 0.7, 1.6);
    if (pDust > 0 && pDust < 1) {
      for (let i = 0; i < 22; i++) {
        const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
        const r2 = Math.abs(Math.sin(i * 78.233) * 12345.678) % 1;
        const life = CS.prog(pDust, r2 * 0.4, 0.6);
        if (life <= 0 || life >= 1) continue;
        const px = R.x + 30 + r1 * (R.w - 60);
        const py = cy - R.h / 2 - 6 - life * (60 + r2 * 70);
        ctx.save();
        ctx.globalAlpha *= Math.sin(life * Math.PI) * 0.9;
        spark(ctx, px, py, 5 + r2 * 6, colors[1]);
        ctx.restore();
      }
    }
    ctx.restore();
  };


  // ---------- "pause and think" countdown ----------
  CS.drawTimer = function (ctx, secs, age) {
    const start = 0.3;
    const p = CS.clamp((age - start) / secs);
    const fadeIn = CS.prog(age, 0, 0.3);
    const fadeOut = CS.prog(age, start + secs + 0.2, 0.4);
    const a = fadeIn * (1 - fadeOut);
    if (a <= 0) return;
    const cx = L.board.x + L.board.size / 2;
    const cy = L.board.y + L.board.size / 2;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(5,7,15,0.55)';
    ctx.fillRect(L.board.x, L.board.y, L.board.size, L.board.size);
    ctx.lineWidth = 22;
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    ctx.arc(cx, cy, 150, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffc145';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, 150, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - p));
    ctx.stroke();
    const n = Math.max(1, Math.ceil(secs * (1 - p)));
    const tick = (age - start) % 1;
    const sc = 1 + 0.25 * Math.max(0, 1 - tick * 4);
    ctx.translate(cx, cy);
    ctx.scale(sc, sc);
    ctx.fillStyle = '#fff';
    ctx.font = '900 170px Poppins';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(n), 0, 8);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffc145';
    ctx.font = '900 46px Poppins';
    ctx.textAlign = 'center';
    ctx.fillText('DÜŞÜN!', cx, cy + 230);
    ctx.restore();
  };

  // Countdown that keeps the board visible (for puzzles): a draining bar under
  // the board plus a pulsing gold frame on every second.
  // ---------- fast-forward chip with a "mate in n" countdown ----------
  // Shown while a "fast" scene plays a long finish move by move.
  CS.drawFastForward = function (ctx, step, t, theme) {
    const moves = step.moves;
    if (!moves.length) return;
    const end = moves[moves.length - 1].at + CS.MOVE_DUR;
    const a = CS.prog(t, step.t0, 0.25) * (1 - CS.prog(t, end + 0.6, 0.3));
    if (a <= 0) return;
    const last = moves[moves.length - 1];
    const mating = /#$/.test(last.san || '');
    const left = moves.filter((m) => m.color === last.color && m.at + CS.MOVE_DUR > t).length;
    const label = mating && left > 0 ? `MATA ${left} HAMLE` : mating ? 'MAT!' : 'HIZLI İLERİ';
    const { x, y, size } = L.board;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = '900 34px Poppins';
    const w = ctx.measureText(label).width + 104;
    const h = 64;
    const cx = x + size - w - 18;
    const cy = y + 18;
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = 'rgba(12,18,38,0.92)';
    CS.roundRect(ctx, cx, cy, w, h, h / 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 4;
    ctx.stroke();
    // two play triangles, pulsing alternately
    for (let k = 0; k < 2; k++) {
      const pulse = 0.55 + 0.45 * Math.max(0, Math.sin(t * 9 - k * 1.2));
      ctx.fillStyle = CS.hexA(theme.accent, pulse);
      const tx = cx + 26 + k * 22;
      ctx.beginPath();
      ctx.moveTo(tx, cy + h / 2 - 14);
      ctx.lineTo(tx + 20, cy + h / 2);
      ctx.lineTo(tx, cy + h / 2 + 14);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx + 84, cy + h / 2 + 2);
    ctx.restore();
  };

  CS.drawTimerBar = function (ctx, secs, age, theme) {
    const start = 0.3;
    const p = CS.clamp((age - start) / secs);
    const a = CS.prog(age, 0, 0.3) * (1 - CS.prog(age, start + secs + 0.15, 0.35));
    if (a <= 0) return;
    const { x, y, size } = L.board;
    const tick = Math.max(0, age - start) % 1;
    const beat = age > start && age < start + secs ? Math.max(0, 1 - tick * 3) : 0;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 6 + beat * 6;
    ctx.shadowColor = theme.accent;
    ctx.shadowBlur = 20 + beat * 30;
    CS.roundRect(ctx, x - 10, y - 10, size + 20, size + 20, 18);
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    const by = L.ribbon.y;
    const bh = L.ribbon.h;
    const bx = L.bar.x;
    const bw = x + size - bx;
    ctx.fillStyle = '#0c1226';
    CS.roundRect(ctx, bx, by, bw, bh, bh / 2);
    ctx.fill();
    ctx.save();
    CS.roundRect(ctx, bx, by, bw, bh, bh / 2);
    ctx.clip();
    const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    g.addColorStop(0, '#ff5a5f');
    g.addColorStop(0.5, '#ffc145');
    g.addColorStop(1, '#5be08a');
    ctx.fillStyle = g;
    ctx.fillRect(bx, by, bw * (1 - p), bh);
    ctx.restore();
    const n = Math.max(1, Math.ceil(secs * (1 - p)));
    ctx.font = '900 36px Poppins';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    const label = p >= 1 ? 'SÜRE DOLDU!' : `DÜŞÜN · ${n}`;
    ctx.strokeText(label, bx + bw / 2, by + bh / 2 + 2);
    ctx.fillStyle = '#fff';
    ctx.fillText(label, bx + bw / 2, by + bh / 2 + 2);
    ctx.restore();
  };

  // Little comic emotes next to the mascot: ? ! sweat drop, sparkles, tear.
  // Channel logo silhouette, semi-transparent, in the top-left corner (clear of the
  // Shorts UI, which uses the top-right and the bottom of the screen).
  // Landscape videos carry it in the top-right corner, beside the title.
  // The channel name sits under the knight in the same see-through white, so it takes on
  // the colour of whatever background is behind it. It is written as one word, CHESSLAB,
  // with the logo's own lettering (assets/brand/watermark-name.png); Poppins is the fallback.
  CS.WATERMARK_NAME = 'CHESSLAB';
  CS.drawWatermark = function (ctx, spot = L.watermark) {
    const img = CS.WATERMARK;
    if (!img) return;
    const showName = spot.name !== false;
    const nameImg = showName ? CS.WATERMARK_NAME_IMG : null;
    const nameSize = Math.round(spot.h * 0.15);
    const knightH = showName ? spot.h - nameSize * 1.25 : spot.h;
    const w = (img.width / img.height) * knightH;
    ctx.save();
    ctx.font = `800 ${nameSize}px Poppins`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${Math.round(nameSize * 0.12)}px`;
    let nameW = 0;
    if (nameImg) nameW = (nameImg.width / nameImg.height) * nameSize;
    else if (showName) nameW = ctx.measureText(CS.WATERMARK_NAME).width;
    const blockW = Math.max(w, nameW);
    // keep the block on screen: shift it left when it would cross the right edge
    const x = Math.min(spot.x, L.W - 16 - blockW);
    const cx = x + blockW / 2;
    const nameY = spot.y + knightH + nameSize * 0.2;
    ctx.globalAlpha = spot.alpha;
    ctx.drawImage(img, cx - w / 2, spot.y, w, knightH);
    if (nameImg) {
      ctx.drawImage(nameImg, cx - nameW / 2, nameY, nameW, nameSize);
    } else if (showName) {
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(CS.WATERMARK_NAME, cx, nameY);
    }
    ctx.restore();
  };

  CS.drawEmote = function (ctx, mood, age, t) {
    const life = 2.2;
    if (age < 0 || age > life) return;
    const m = L.mascot;
    const ox = m.x + m.w - 30;
    const oy = m.y + 34;
    const inP = CS.ease.outBack(CS.prog(age, 0.05, 0.35), 2.4);
    const out = CS.prog(age, life - 0.4, 0.4);
    ctx.save();
    ctx.globalAlpha = CS.clamp(inP) * (1 - out);
    ctx.lineJoin = 'round';
    const mark = (ch, color, bounce) => {
      ctx.translate(ox, oy - bounce);
      ctx.scale(inP, inP);
      ctx.rotate(0.18);
      ctx.font = '900 76px Poppins';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 12;
      ctx.strokeStyle = '#0b0d18';
      ctx.strokeText(ch, 0, 0);
      ctx.fillStyle = color;
      ctx.fillText(ch, 0, 0);
    };
    const drop = (x, y, r, color) => {
      ctx.beginPath();
      ctx.moveTo(x, y - r * 1.8);
      ctx.bezierCurveTo(x + r * 1.1, y - r * 0.4, x + r, y + r, x, y + r);
      ctx.bezierCurveTo(x - r, y + r, x - r * 1.1, y - r * 0.4, x, y - r * 1.8);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#0b0d18';
      ctx.stroke();
    };
    if (mood === 'think') mark('?', '#ffc145', Math.sin(t * 3) * 6);
    else if (mood === 'shock') mark('!', '#ff4d5e', Math.abs(Math.sin(age * 9)) * 10 * (1 - CS.prog(age, 0, 1)));
    else if (mood === 'worried') drop(ox - 6, oy + 4 + CS.prog(age, 0.3, 1.6) * 40, 13, '#7cc8ff');
    else if (mood === 'sad') drop(m.x + 70, m.y + 150 + CS.prog(age, 0.2, 1.8) * 50, 9, '#7cc8ff');
    else if (mood === 'excited' || mood === 'smile') {
      [[0, 0, 22], [-48, 34, 14], [26, 52, 11]].forEach(([dx, dy, r], k) => {
        const tw = 0.6 + 0.4 * Math.sin(t * 8 + k * 2);
        ctx.save();
        ctx.translate(ox + dx, oy + dy);
        ctx.rotate(t * 1.5 + k);
        ctx.scale(inP * tw, inP * tw);
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const rad = i % 2 === 0 ? r : r * 0.28;
          const a = (i * Math.PI) / 4;
          ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fillStyle = mood === 'excited' ? '#ffd84a' : '#ffffff';
        ctx.fill();
        ctx.restore();
      });
    }
    ctx.restore();
  };

  // ---------- follow call-to-action ----------
  CS.drawCta = function (ctx, channel, age) {
    if (age < 0) return;
    const p = CS.ease.outBack(CS.prog(age, 0.2, 0.45), 1.6);
    const tapAt = 1.5;
    const tapped = age > tapAt;
    const cx = L.board.x + L.board.size / 2;
    const cy = L.board.y + L.board.size / 2;
    ctx.save();
    ctx.fillStyle = `rgba(5,7,15,${0.55 * CS.clamp(p)})`;
    ctx.fillRect(L.board.x, L.board.y, L.board.size, L.board.size);
    ctx.globalAlpha = CS.clamp(p);
    ctx.translate(cx, cy + (1 - p) * 80);
    // card
    const w = 760;
    const h = 380;
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 40;
    ctx.fillStyle = '#141c38';
    CS.roundRect(ctx, -w / 2, -h / 2, w, h, 40);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 54px Poppins';
    ctx.fillText(channel.name || 'CHESSLAB', 0, -110);
    if (channel.handle) {
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.font = '600 34px Poppins';
      ctx.fillText(channel.handle, 0, -52);
    }
    // button
    const press = tapped ? 1 - CS.ease.outBack(CS.prog(age, tapAt, 0.35), 3) * 0 : 0;
    const bs = age > tapAt - 0.08 && age < tapAt + 0.12 ? 0.92 : 1 + Math.sin(age * 6) * 0.025 * (tapped ? 0 : 1);
    ctx.save();
    ctx.translate(0, 70);
    ctx.scale(bs, bs);
    ctx.fillStyle = tapped ? '#2f3650' : '#ff2d45';
    ctx.shadowColor = tapped ? 'transparent' : 'rgba(255,45,69,0.6)';
    ctx.shadowBlur = 30;
    CS.roundRect(ctx, -280, -60, 560, 120, 60);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#fff';
    ctx.font = '900 46px Poppins';
    ctx.fillText(tapped ? L.ctaLabel[1] : L.ctaLabel[0], 0, 4);
    ctx.restore();
    void press;
    // tap ripple
    const rp = CS.prog(age, tapAt, 0.6);
    if (rp > 0 && rp < 1) {
      ctx.strokeStyle = `rgba(255,255,255,${1 - rp})`;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(150, 90, 20 + rp * 90, 0, Math.PI * 2);
      ctx.stroke();
    }
    // finger dot
    const fp = CS.ease.inOutCubic(CS.prog(age, 0.8, 0.7));
    if (age < tapAt + 0.7) {
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(CS.lerp(330, 150, fp), CS.lerp(260, 90, fp), 26, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  // ---------- move ribbon ----------
  CS.drawRibbon = function (ctx, line, newestAge) {
    if (!line.length) return;
    const y = L.ribbon.y;
    const h = L.ribbon.h;
    const left = L.bar.x;
    const right = L.board.x + L.board.size;
    ctx.save();
    ctx.font = '700 32px Poppins';
    const chips = [];
    line.forEach((m, i) => {
      if (m.color === 'w' || i === 0) chips.push({ text: m.num + (m.color === 'w' ? '.' : '...'), num: true });
      chips.push({ text: m.san, glyph: m.glyph, last: i === line.length - 1 });
    });
    const gap = 12;
    chips.forEach((c) => {
      c.w = ctx.measureText(c.text).width + (c.glyph ? ctx.measureText(c.glyph).width + 4 : 0) + (c.num ? 0 : 30);
    });
    const total = chips.reduce((s, c) => s + c.w + gap, 0);
    let x = left + Math.min(0, right - left - total);
    ctx.beginPath();
    ctx.rect(left, y - 4, right - left, h + 8);
    ctx.clip();
    chips.forEach((c) => {
      if (c.num) {
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.text, x, y + h / 2 + 2);
      } else {
        const pop = c.last ? CS.ease.outBack(CS.clamp(newestAge / 0.3), 2) : 1;
        ctx.save();
        ctx.translate(x + c.w / 2, y + h / 2);
        ctx.scale(0.7 + 0.3 * pop, 0.7 + 0.3 * pop);
        ctx.fillStyle = c.last ? '#ffffff' : 'rgba(255,255,255,0.1)';
        CS.roundRect(ctx, -c.w / 2, -h / 2 + 4, c.w, h - 8, 14);
        ctx.fill();
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = c.last ? '#121212' : '#f1f1f1';
        const textW = ctx.measureText(c.text).width;
        ctx.fillText(c.text, -c.w / 2 + 15, 2);
        if (c.glyph && CS.GLYPHS[c.glyph]) {
          ctx.fillStyle = CS.GLYPHS[c.glyph].bg;
          ctx.fillText(c.glyph, -c.w / 2 + 19 + textW, 2);
        }
        ctx.restore();
      }
      x += c.w + gap;
    });
    ctx.restore();
    // fade on the left edge when scrolled
    if (total > right - left) {
      const fg = ctx.createLinearGradient(left, 0, left + 90, 0);
      fg.addColorStop(0, 'rgba(6,9,18,1)');
      fg.addColorStop(1, 'rgba(6,9,18,0)');
      ctx.fillStyle = fg;
      ctx.fillRect(left, y - 4, 90, h + 8);
    }
  };

  // ---------- chapters (long videos) ----------
  // Card over the board when a new chapter (new position) starts.
  CS.drawChapterCard = function (ctx, step, age, theme) {
    const life = 2.4;
    if (!step.chapter || age < 0 || age > life) return;
    const p = CS.ease.outBack(CS.prog(age, 0.05, 0.4), 1.6);
    const out = CS.prog(age, life - 0.4, 0.4);
    const { x, y, size } = L.board;
    const cx = x + size / 2;
    const cy = y + size / 2;
    ctx.save();
    ctx.globalAlpha = 1 - out;
    ctx.fillStyle = `rgba(5,7,15,${0.5 * CS.clamp(p)})`;
    ctx.fillRect(x, y, size, size);
    ctx.translate(cx, cy + (1 - p) * 60);
    const w = size - 120;
    const h = 250;
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 40;
    ctx.fillStyle = '#121a34';
    CS.roundRect(ctx, -w / 2, -h / 2, w, h, 36);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = theme.accent;
    ctx.font = '800 34px Poppins';
    ctx.fillText(`BÖLÜM ${step.chapter.index + 1}`, 0, -58);
    let fs = 78;
    ctx.font = `900 ${fs}px Poppins`;
    const name = CS.upperTr(step.chapter.name);
    while (ctx.measureText(name).width > w - 70 && fs > 36) { fs -= 2; ctx.font = `900 ${fs}px Poppins`; }
    ctx.fillStyle = '#ffffff';
    ctx.fillText(name, 0, 22);
    ctx.restore();
  };

  // Table of contents on the right side of landscape videos; the current chapter glows.
  CS.drawChapterList = function (ctx, chapters, current, t, theme) {
    const box = L.chapters;
    const a = CS.ease.outCubic(CS.prog(t, 0.3, 0.6));
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(12,18,38,0.72)';
    CS.roundRect(ctx, box.x, box.y, box.w, box.h, 28);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '800 24px Poppins';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('BU VİDEODA', box.x + 30, box.y + 34);
    const cols = chapters.length > 5 ? 2 : 1;
    const rows = Math.ceil(chapters.length / cols);
    const colW = (box.w - 40) / cols;
    const rowH = Math.min(84, (box.h - 76) / rows);
    const cur = current ? current.index : -1;
    chapters.forEach((name, i) => {
      const col = Math.floor(i / rows);
      const row = i % rows;
      const x = box.x + 20 + col * colW;
      const y = box.y + 64 + row * rowH;
      const active = i === cur;
      const done = i < cur;
      if (active) {
        const pulse = 0.85 + 0.15 * Math.sin(t * 3);
        ctx.fillStyle = CS.hexA(theme.accent, 0.22 * pulse);
        CS.roundRect(ctx, x, y + 4, colW - 12, rowH - 8, 18);
        ctx.fill();
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      const r = 21;
      const cx = x + 18 + r;
      const cy = y + rowH / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = active ? theme.accent : done ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.1)';
      ctx.fill();
      ctx.fillStyle = active ? '#0d1328' : '#ffffff';
      ctx.font = '800 22px Poppins';
      ctx.textAlign = 'center';
      ctx.fillText(done ? '✓' : String(i + 1), cx, cy + 1);
      ctx.textAlign = 'left';
      ctx.fillStyle = active ? '#ffffff' : done ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.78)';
      let label = CS.upperTr(name);
      const maxW = colW - 96;
      // uzun bölüm adı önce biraz küçülür (en az 23 px), sığmazsa kısaltılır
      let size = 28;
      ctx.font = `${active ? 800 : 700} ${size}px Poppins`;
      while (ctx.measureText(label).width > maxW && size > 23) {
        size -= 1;
        ctx.font = `${active ? 800 : 700} ${size}px Poppins`;
      }
      while (ctx.measureText(label).width > maxW && label.length > 4) label = label.slice(0, -2) + '…';
      ctx.fillText(label, cx + r + 16, cy + 2);
    });
    ctx.restore();
  };

  // ---------- effects ----------
  CS.drawConfetti = function (ctx, seed, age) {
    if (age < 0 || age > 3.2) return;
    const r = CS.rng(seed * 977 + 13);
    const colors = ['#ffc145', '#1baca6', '#ff4d6d', '#7cf2c2', '#4aa8ff', '#ffffff'];
    const g = 1500;
    for (let i = 0; i < 140; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const ox = side < 0 ? L.board.x + 40 : L.board.x + L.board.size - 40;
      const oy = L.board.y + L.board.size;
      const ang = -Math.PI / 2 + side * (0.15 + r() * 0.55);
      const v = 1300 + r() * 900;
      const delay = r() * 0.15;
      const a = age - delay;
      if (a < 0) continue;
      const drag = 1 / (1 + a * 1.2);
      const px = ox + Math.cos(ang) * v * a * drag + Math.sin(a * 6 + i) * 20;
      const py = oy + Math.sin(ang) * v * a * drag + 0.5 * g * a * a * 0.55;
      const alpha = CS.clamp(1 - (a - 2.2) / 0.8);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(px, py);
      ctx.rotate(a * (4 + r() * 8) + i);
      ctx.scale(1, Math.cos(a * (6 + (i % 5))));
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(-9, -5, 18, 10);
      ctx.restore();
    }
  };

  CS.drawFlash = function (ctx, age) {
    if (age < 0 || age > 0.4) return;
    ctx.fillStyle = `rgba(255,255,255,${0.75 * (1 - age / 0.4)})`;
    ctx.fillRect(0, 0, L.W, L.H);
  };

  CS.shakeOffset = function (age) {
    if (age < 0 || age > 0.55) return [0, 0];
    const k = Math.pow(1 - age / 0.55, 2) * 16;
    return [Math.sin(age * 70) * k, Math.cos(age * 57) * k * 0.7];
  };

  CS.drawRewind = function (ctx, age) {
    if (age < 0 || age > 1.1) return;
    const a = Math.sin(CS.clamp(age / 1.1) * Math.PI);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(40,60,120,0.25)';
    ctx.fillRect(L.board.x, L.board.y, L.board.size, L.board.size);
    for (let i = 0; i < 14; i++) {
      const yy = L.board.y + ((i * 71 + age * 900) % L.board.size);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(L.board.x, yy, L.board.size, 6);
    }
    const cx = L.board.x + L.board.size / 2;
    const cy = L.board.y + L.board.size / 2;
    ctx.font = '900 52px Poppins';
    const tw = ctx.measureText('GERİ SAR').width;
    const bw = tw + 190;
    const bx = cx - bw / 2;
    ctx.fillStyle = 'rgba(10,14,30,0.85)';
    CS.roundRect(ctx, bx, cy - 70, bw, 140, 40);
    ctx.fill();
    ctx.fillStyle = '#fff';
    // rewind icon
    [0, 46].forEach((ox) => {
      ctx.beginPath();
      ctx.moveTo(bx + 50 + ox + 46, cy - 30);
      ctx.lineTo(bx + 50 + ox, cy);
      ctx.lineTo(bx + 50 + ox + 46, cy + 30);
      ctx.closePath();
      ctx.fill();
    });
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('GERİ SAR', bx + 160, cy + 3);
    ctx.restore();
  };
})();
