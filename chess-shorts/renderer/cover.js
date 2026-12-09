// Shorts cover (thumbnail) composer: huge outlined headline, the key position
// with arrows and a quality badge, a big sticker and the mascot reacting.
// Everything important sits in the top ~78% because YouTube lays the video
// title over the bottom of Shorts thumbnails.
(function () {
  const CS = window.CS;
  const L = CS.LAYOUT;

  function segments(line) {
    const out = [];
    let hl = false;
    line.split('*').forEach((part) => {
      if (part) out.push({ text: part, hl });
      hl = !hl;
    });
    return out;
  }

  function drawHeadline(ctx, lines, theme, top, area = { x: 0, w: L.W }, sizes = [118, 138]) {
    const maxW = area.w - 90;
    let y = top;
    lines.forEach((line, i) => {
      const segs = segments(CS.upperTr(line));
      let size = i === 0 && lines.length > 1 ? sizes[0] : sizes[1];
      const measure = () => {
        ctx.font = `900 ${size}px Poppins`;
        return segs.reduce((s, sg) => s + ctx.measureText(sg.text).width, 0);
      };
      while (measure() > maxW && size > 60) size -= 4;
      const w = measure();
      let x = area.x + (area.w - w) / 2;
      y += size * 0.98;
      ctx.save();
      ctx.lineJoin = 'round';
      segs.forEach((sg) => {
        const sw = ctx.measureText(sg.text).width;
        ctx.shadowColor = 'rgba(0,0,0,0.6)';
        ctx.shadowBlur = 30;
        ctx.shadowOffsetY = 10;
        ctx.lineWidth = size * 0.2;
        ctx.strokeStyle = '#05070f';
        ctx.strokeText(sg.text, x, y);
        ctx.shadowColor = 'transparent';
        const g = ctx.createLinearGradient(0, y - size * 0.8, 0, y);
        if (sg.hl) {
          g.addColorStop(0, '#fff3c4');
          g.addColorStop(0.5, theme.accent);
          g.addColorStop(1, theme.accent);
        } else {
          g.addColorStop(0, '#ffffff');
          g.addColorStop(1, '#dfe6f5');
        }
        ctx.fillStyle = g;
        ctx.fillText(sg.text, x, y);
        x += sw;
      });
      ctx.restore();
      y += 8;
    });
    return y;
  }

  function drawRays(ctx, cx, cy, color) {
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 24; i++) {
      ctx.rotate(Math.PI / 12);
      const g = ctx.createLinearGradient(0, 0, 1300, 0);
      g.addColorStop(0, CS.hexA(color, 0.22));
      g.addColorStop(1, CS.hexA(color, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(1300, -70);
      ctx.lineTo(1300, 70);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawChip(ctx, text, y, theme, area = { x: 0, w: L.W }) {
    ctx.save();
    ctx.font = '800 40px Poppins';
    const w = ctx.measureText(text).width + 60;
    const x = area.x + (area.w - w) / 2;
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#0c1226';
    CS.roundRect(ctx, x, y, w, 66, 33);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, area.x + area.w / 2, y + 35);
    ctx.restore();
  }

  function drawSticker(ctx, sticker, cx, cy) {
    const colors = { red: '#ff3b4e', gold: '#ffc145', green: '#2fbf71', blue: '#4aa8ff', teal: '#1baca6' };
    const color = colors[sticker.color] || sticker.color || colors.red;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(sticker.rotate ?? 0.16);
    const r = sticker.size || 125;
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 12;
    ctx.beginPath();
    for (let i = 0; i < 32; i++) {
      const rad = i % 2 === 0 ? r : r * 0.86;
      const a = (i * Math.PI) / 16;
      ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    let size = r * 0.9;
    ctx.font = `900 ${size}px Poppins`;
    while (ctx.measureText(sticker.text).width > r * 1.55 && size > 20) {
      size -= 3;
      ctx.font = `900 ${size}px Poppins`;
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = size * 0.14;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.strokeText(sticker.text, 0, size * 0.06);
    ctx.fillStyle = '#fff';
    ctx.fillText(sticker.text, 0, size * 0.06);
    ctx.restore();
  }

  function drawCoverBoard(ctx, cover, orient, theme) {
    CS.drawBoard(ctx, theme, orient);
    ctx.save();
    ctx.beginPath();
    ctx.rect(L.board.x, L.board.y, L.board.size, L.board.size);
    ctx.clip();
    (cover.lastMove || []).forEach((sq, k) => CS.drawSquareFill(ctx, sq, orient, cover.lastColor || '#ffd84a', k ? 0.55 : 0.42));
    (cover.highlights || []).forEach(([sq, col]) => {
      CS.drawSquareGlow(ctx, sq, orient, CS.COLORS[col] || col, 0.8);
      CS.drawSquareRing(ctx, sq, orient, CS.COLORS[col] || col, 1, 0.5);
    });
    const pcs = CS.parseFen(cover.fen);
    Object.entries(pcs).forEach(([sq, code]) => {
      const c = CS.squareCenter(sq, orient);
      CS.drawPiece(ctx, code, c.x, c.y, c.s, {});
    });
    (cover.arrows || []).forEach(([a, b, col]) => CS.drawArrow(ctx, a, b, CS.COLORS[col] || col, orient, 1, 0.3));
    if (cover.badge) CS.drawBadge(ctx, cover.badge[0], cover.badge[1], orient, 1, 9);
    ctx.restore();
    if (cover.badge && cover.badgeLabel !== false) CS.drawGlyphLabel(ctx, cover.badge[0], cover.badge[1], orient, 1);
  }

  function drawCoverMascot(ctx, m, meta, theme, x, y, scale) {
    const saved = { ...L.mascot };
    Object.assign(L.mascot, { x: 0, y: 0, w: 252, h: 252 });
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    CS.drawMascot(ctx, { t: 0.4, mood: m.mood || 'shock', prevMood: m.mood || 'shock', moodP: 1, speaking: false, look: null, pop: 0 }, meta.channel && meta.channel.name || 'CHESSLAB', theme.accent);
    if (m.emote !== false) CS.drawEmote(ctx, m.mood || 'shock', 0.9, 0.4);
    ctx.restore();
    Object.assign(L.mascot, saved);
  }

  // 16:9 thumbnail for long videos: board on the left, headline and mascot on the right.
  function renderCoverLandscape(ctx, cover, meta, theme) {
    const orient = meta.orientation;
    Object.assign(L.board, { x: 60, y: 90, size: 900 });
    CS.drawBackground(ctx, 0, theme);
    drawRays(ctx, 1450, 420, theme.accent);
    drawCoverBoard(ctx, cover, orient, theme);
    const area = { x: 1000, w: 900 };
    const end = drawHeadline(ctx, cover.lines, theme, 70, area, [104, 124]);
    if (cover.chip) drawChip(ctx, cover.chip, end + 14, theme, area);
    if (cover.sticker) {
      const s = cover.sticker;
      drawSticker(ctx, s, s.x ?? 1130, s.y ?? 800);
    }
    const m = cover.mascot || {};
    const scale = m.scale || 1.6;
    drawCoverMascot(ctx, m, meta, theme, m.x ?? 1450 - 126 * scale, m.y ?? L.H - 252 * scale - 70, scale);
    CS.drawWatermark(ctx, { x: L.W - 150, y: L.H - 140, h: 112, alpha: 0.55 });
  }


  // ---------- eye-catching 16:9 thumbnails (long videos) ----------
  // A zoomed corner of the board ("crop": ["e5", "h8"]) drawn big, with the mated king tipped over.
  const FILES = 'abcdefgh';
  function cropBox(crop) {
    const [a, b] = crop || ['a1', 'h8'];
    const f0 = Math.min(FILES.indexOf(a[0]), FILES.indexOf(b[0]));
    const f1 = Math.max(FILES.indexOf(a[0]), FILES.indexOf(b[0]));
    const r0 = Math.min(+a[1], +b[1]);
    const r1 = Math.max(+a[1], +b[1]);
    return { f0, f1, r0, r1, n: Math.max(f1 - f0 + 1, r1 - r0 + 1) };
  }

  function drawRegion(ctx, spec, rect, theme) {
    const box = cropBox(spec.crop);
    const s = rect.size / box.n;
    const pos = (sq) => ({ x: rect.x + (FILES.indexOf(sq[0]) - box.f0) * s, y: rect.y + (box.r1 - +sq[1]) * s });
    const inside = (sq) => {
      const f = FILES.indexOf(sq[0]);
      return f >= box.f0 && f < box.f0 + box.n && +sq[1] <= box.r1 && +sq[1] > box.r1 - box.n;
    };
    const frame = rect.frame ?? Math.round(rect.size * 0.035);
    ctx.save();
    // frame + drop shadow
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = rect.size * 0.08;
    ctx.shadowOffsetY = rect.size * 0.03;
    ctx.fillStyle = theme.frame;
    CS.roundRect(ctx, rect.x - frame, rect.y - frame, rect.size + frame * 2, rect.size + frame * 2, frame * 1.2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = theme.frameEdge;
    ctx.lineWidth = Math.max(3, frame * 0.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.size, rect.size);
    ctx.clip();
    for (let i = 0; i < box.n; i++) {
      for (let j = 0; j < box.n; j++) {
        const f = box.f0 + i;
        const r = box.r1 - j;
        const light = (f + r) % 2 === 1;
        ctx.fillStyle = light ? theme.light : theme.dark;
        ctx.fillRect(rect.x + i * s, rect.y + j * s, s + 0.5, s + 0.5);
      }
    }
    // soft top-left light over the squares
    const sheen = ctx.createLinearGradient(rect.x, rect.y, rect.x + rect.size, rect.y + rect.size);
    sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
    sheen.addColorStop(1, 'rgba(0,0,0,0.14)');
    ctx.fillStyle = sheen;
    ctx.fillRect(rect.x, rect.y, rect.size, rect.size);
    (spec.highlights || []).forEach(([sq, col]) => {
      if (!inside(sq)) return;
      const p = pos(sq);
      const color = CS.COLORS[col] || col;
      const g = ctx.createRadialGradient(p.x + s / 2, p.y + s / 2, s * 0.05, p.x + s / 2, p.y + s / 2, s * 0.75);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(p.x, p.y, s, s);
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(3, s * 0.05);
      CS.roundRect(ctx, p.x + s * 0.04, p.y + s * 0.04, s * 0.92, s * 0.92, s * 0.08);
      ctx.stroke();
    });
    const pcs = CS.parseFen(spec.fen);
    const mated = spec.mated; // square of the mated king: tipped over, red glow
    if (mated && inside(mated)) {
      const p = pos(mated);
      const g = ctx.createRadialGradient(p.x + s / 2, p.y + s / 2, s * 0.05, p.x + s / 2, p.y + s / 2, s * 0.8);
      g.addColorStop(0, 'rgba(255,40,40,0.95)');
      g.addColorStop(1, 'rgba(255,40,40,0)');
      ctx.fillStyle = g;
      ctx.fillRect(p.x - s * 0.2, p.y - s * 0.2, s * 1.4, s * 1.4);
    }
    Object.entries(pcs).forEach(([sq, code]) => {
      if (!inside(sq)) return;
      const p = pos(sq);
      const tip = sq === mated ? 0.42 : 0;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = s * 0.08;
      ctx.shadowOffsetY = s * 0.04;
      CS.drawPiece(ctx, code, p.x + s / 2 + tip * s * 0.12, p.y + s / 2 + tip * s * 0.06, s * 0.94, { rotate: tip });
      ctx.restore();
    });
    (spec.arrows || []).forEach(([a, b, col]) => {
      const pa = pos(a);
      const pb = pos(b);
      const ax = pa.x + s / 2;
      const ay = pa.y + s / 2;
      const bx = pb.x + s / 2;
      const by = pb.y + s / 2;
      const ang = Math.atan2(by - ay, bx - ax);
      const len = Math.hypot(bx - ax, by - ay) - s * 0.32;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(ang);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = CS.COLORS[col] || col;
      const w = s * 0.16;
      const hl = s * 0.38;
      ctx.beginPath();
      ctx.moveTo(s * 0.22, -w / 2);
      ctx.lineTo(len - hl, -w / 2);
      ctx.lineTo(len - hl, -w * 1.6);
      ctx.lineTo(len, 0);
      ctx.lineTo(len - hl, w * 1.6);
      ctx.lineTo(len - hl, w / 2);
      ctx.lineTo(s * 0.22, w / 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  }

  // Big outlined word with a slight 3D extrusion; returns its width.
  function drawBigText(ctx, text, x, y, size, fill, opts = {}) {
    ctx.save();
    ctx.font = `900 ${size}px Poppins`;
    ctx.textAlign = opts.align || 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.lineJoin = 'round';
    const depth = opts.depth ?? Math.round(size * 0.045);
    for (let k = depth; k > 0; k--) {
      ctx.fillStyle = opts.extrude || '#05070f';
      ctx.fillText(text, x + k * 0.7, y + k);
    }
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = size * 0.18;
    ctx.shadowOffsetY = size * 0.05;
    ctx.lineWidth = size * (opts.stroke ?? 0.12);
    ctx.strokeStyle = '#05070f';
    ctx.strokeText(text, x, y);
    ctx.shadowColor = 'transparent';
    const g = ctx.createLinearGradient(0, y - size * 0.75, 0, y);
    (Array.isArray(fill) ? fill : [fill, fill]).forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c));
    ctx.fillStyle = g;
    ctx.fillText(text, x, y);
    const w = ctx.measureText(text).width;
    ctx.restore();
    return w;
  }

  function spotlightBackground(ctx, theme, cx, cy, radius) {
    const bg = ctx.createLinearGradient(0, 0, L.W, L.H);
    bg.addColorStop(0, theme.bgTop);
    bg.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, L.W, L.H);
    const glow = ctx.createRadialGradient(cx, cy, 40, cx, cy, radius);
    glow.addColorStop(0, CS.hexA(theme.accent, 0.42));
    glow.addColorStop(0.45, CS.hexA(theme.accent, 0.12));
    glow.addColorStop(1, CS.hexA(theme.accent, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, L.W, L.H);
    const v = ctx.createRadialGradient(L.W / 2, L.H / 2, L.H * 0.45, L.W / 2, L.H / 2, L.W * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.6)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, L.W, L.H);
  }

  const GOLD = ['#fff6cf', '#ffd451', '#ffb21e'];
  const WHITE = ['#ffffff', '#e4e9f5'];

  // "spotlight": one zoomed, tilted mate on the left; a giant number and two words on the right.
  function renderSpotlight(ctx, cover, meta, theme) {
    spotlightBackground(ctx, theme, 560, 540, 760);
    drawRays(ctx, 560, 540, theme.accent);
    const size = cover.boardSize || 860;
    ctx.save();
    ctx.translate(90 + size / 2, 110 + size / 2);
    ctx.rotate(cover.tilt ?? -0.06);
    drawRegion(ctx, cover, { x: -size / 2, y: -size / 2, size }, theme);
    ctx.restore();
    // text block
    const cx = 1440;
    if (cover.big) drawBigText(ctx, cover.big, cx, 455, 470, GOLD, { align: 'center', depth: 22, stroke: 0.1 });
    const lines = cover.lines || [];
    lines.forEach((line, i) => {
      const hl = /^\*.*\*$/.test(line);
      const text = CS.upperTr(line.replace(/\*/g, ''));
      let size2 = 168;
      ctx.font = `900 ${size2}px Poppins`;
      while (ctx.measureText(text).width > 840 && size2 > 80) { size2 -= 4; ctx.font = `900 ${size2}px Poppins`; }
      drawBigText(ctx, text, cx, 640 + i * 175, size2, hl ? GOLD : WHITE, { align: 'center' });
    });
    const m = cover.mascot || {};
    if (m.mood) {
      const scale = m.scale || 1.25;
      drawCoverMascot(ctx, m, meta, theme, m.x ?? 30, m.y ?? L.H - 252 * scale - 10, scale);
    }
    if (cover.sticker) drawSticker(ctx, cover.sticker, cover.sticker.x ?? 880, cover.sticker.y ?? 150);
    CS.drawWatermark(ctx, { x: L.W - 120, y: 28, h: 92, alpha: 0.5 });
  }

  // "grid": every chapter's key moment as a numbered tile under a one-line headline.
  function renderGrid(ctx, cover, meta, theme) {
    spotlightBackground(ctx, theme, L.W / 2, 600, 1100);
    // headline: first word gold, the rest white, on one line
    const words = CS.upperTr((cover.lines || []).join(' ').replace(/\*/g, '')).split(' ');
    let size = 190;
    ctx.font = `900 ${size}px Poppins`;
    const measure = () => ctx.measureText(words.join(' ')).width;
    while (measure() > L.W - 160 && size > 80) { size -= 4; ctx.font = `900 ${size}px Poppins`; }
    let x = (L.W - measure()) / 2;
    const space = ctx.measureText(' ').width;
    words.forEach((w, i) => {
      x += drawBigText(ctx, w, x, 220, size, i === 0 ? GOLD : WHITE, { depth: 14 }) + space;
    });
    const tiles = cover.tiles || [];
    const tile = cover.tileSize || 360;
    const gap = 52;
    const rows = [tiles.slice(0, 4), tiles.slice(4)];
    const rng = CS.rng(11);
    let k = 0;
    rows.forEach((row, ri) => {
      const slots = 4;
      const total = slots * tile + (slots - 1) * gap;
      const x0 = (L.W - total) / 2;
      const y = 296 + ri * (tile + 44);
      row.forEach((t, ci) => {
        const tx = x0 + ci * (tile + gap);
        ctx.save();
        ctx.translate(tx + tile / 2, y + tile / 2);
        ctx.rotate((rng() - 0.5) * 0.07);
        drawRegion(ctx, t, { x: -tile / 2, y: -tile / 2, size: tile, frame: 12 }, theme);
        // number badge
        const r = 40;
        ctx.translate(-tile / 2 + 6, -tile / 2 + 6);
        ctx.shadowColor = 'rgba(0,0,0,0.6)';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = theme.accent;
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#05070f';
        ctx.stroke();
        ctx.fillStyle = '#05070f';
        ctx.font = '900 46px Poppins';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(++k), 0, 3);
        ctx.restore();
      });
      if (ri === 1 && row.length < slots && cover.mascot) {
        const m = cover.mascot;
        const scale = m.scale || 1.45;
        const tx = x0 + row.length * (tile + gap) + (tile - 252 * scale) / 2;
        drawCoverMascot(ctx, m, meta, theme, tx, y + tile - 252 * scale - 4, scale);
      }
    });
    CS.drawWatermark(ctx, { x: L.W - 116, y: 26, h: 84, alpha: 0.5 });
  }

  CS.renderCover = function (cover, meta) {
    const ctx = document.getElementById('c').getContext('2d');
    if (L.name === 'landscape' && cover.style === 'spotlight') return renderSpotlight(ctx, cover, meta, CS.THEMES[meta.theme] || CS.THEMES.walnut);
    if (L.name === 'landscape' && cover.style === 'grid') return renderGrid(ctx, cover, meta, CS.THEMES[meta.theme] || CS.THEMES.walnut);
    if (L.name === 'landscape') return renderCoverLandscape(ctx, cover, meta, CS.THEMES[meta.theme] || CS.THEMES.walnut);
    const theme = CS.THEMES[meta.theme] || CS.THEMES.walnut;
    const orient = meta.orientation;
    Object.assign(L.board, { x: 70, y: 0, size: 940 });

    CS.drawBackground(ctx, 0, theme);
    drawRays(ctx, L.W / 2, L.board.y + 300, theme.accent);
    const end = drawHeadline(ctx, cover.lines, theme, 80);
    if (cover.chip) drawChip(ctx, cover.chip, end + 14, theme);
    L.board.y = end + (cover.chip ? 120 : 40);

    CS.drawBoard(ctx, theme, orient);
    ctx.save();
    ctx.beginPath();
    ctx.rect(L.board.x, L.board.y, L.board.size, L.board.size);
    ctx.clip();
    (cover.lastMove || []).forEach((sq, k) => CS.drawSquareFill(ctx, sq, orient, cover.lastColor || '#ffd84a', k ? 0.55 : 0.42));
    (cover.highlights || []).forEach(([sq, col]) => {
      CS.drawSquareGlow(ctx, sq, orient, CS.COLORS[col] || col, 0.8);
      CS.drawSquareRing(ctx, sq, orient, CS.COLORS[col] || col, 1, 0.5);
    });
    const pcs = CS.parseFen(cover.fen);
    Object.entries(pcs).forEach(([sq, code]) => {
      const c = CS.squareCenter(sq, orient);
      CS.drawPiece(ctx, code, c.x, c.y, c.s, {});
    });
    (cover.arrows || []).forEach(([a, b, col]) => CS.drawArrow(ctx, a, b, CS.COLORS[col] || col, orient, 1, 0.3));
    if (cover.badge) CS.drawBadge(ctx, cover.badge[0], cover.badge[1], orient, 1, 9);
    ctx.restore();
    if (cover.badge && cover.badgeLabel !== false) CS.drawGlyphLabel(ctx, cover.badge[0], cover.badge[1], orient, 1);

    if (cover.sticker) {
      const s = cover.sticker;
      const left = s.side === 'left';
      drawSticker(ctx, s, s.x ?? (left ? L.board.x + 70 : L.board.x + L.board.size - 70), s.y ?? L.board.y + 40);
    }

    // mascot reacting, big, overlapping the lower-left board corner
    const m = cover.mascot || {};
    const scale = m.scale || 1.45;
    const saved = { ...L.mascot };
    Object.assign(L.mascot, { x: 0, y: 0, w: 252, h: 252 });
    ctx.save();
    const right = m.side === 'right';
    // m.dy moves the mascot down from its default spot, e.g. below the board when the corner holds pieces
    ctx.translate(m.x ?? (right ? L.W - 30 - 252 * scale : 30), m.y ?? L.board.y + L.board.size - 252 * scale + 150 + (m.dy || 0));
    ctx.scale(scale, scale);
    CS.drawMascot(ctx, { t: 0.4, mood: m.mood || 'shock', prevMood: m.mood || 'shock', moodP: 1, speaking: false, look: null, pop: 0 }, meta.channel && meta.channel.name || 'CHESSLAB', theme.accent);
    if (m.emote !== false) CS.drawEmote(ctx, m.mood || 'shock', 0.9, 0.4);
    ctx.restore();
    Object.assign(L.mascot, saved);

    const v = ctx.createLinearGradient(0, L.H - 260, 0, L.H);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.5)');
    ctx.fillStyle = v;
    ctx.fillRect(0, L.H - 260, L.W, 260);
    CS.drawWatermark(ctx, { x: 36, y: L.H - 150, h: 112, alpha: 0.55 });
  };
})();
