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

  CS.renderCover = function (cover, meta) {
    const ctx = document.getElementById('c').getContext('2d');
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
