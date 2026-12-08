// Board layer: background, wooden board, pieces, highlights, arrows,
// move-quality badges and the evaluation bar.
(function () {
  const CS = window.CS;
  const L = CS.LAYOUT;
  const cache = {};

  // ---------- background ----------
  CS.drawBackground = function (ctx, t, theme) {
    const g = ctx.createLinearGradient(0, 0, 0, L.H);
    g.addColorStop(0, theme.bgTop);
    g.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, L.W, L.H);

    // soft accent glow behind the board
    const cx = L.board.x + L.board.size / 2;
    const cy = L.board.y + L.board.size / 2;
    const glow = ctx.createRadialGradient(cx, cy, 80, cx, cy, 820);
    glow.addColorStop(0, hexA(theme.accent, 0.13));
    glow.addColorStop(1, hexA(theme.accent, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, L.W, L.H);

    // drifting bokeh dots
    const r = CS.rng(7);
    for (let i = 0; i < 18; i++) {
      const bx = r() * L.W + Math.sin(t * 0.25 + i) * 40;
      const by = ((r() * L.H - t * (8 + r() * 16)) % L.H + L.H) % L.H;
      const rad = 18 + r() * 60;
      const a = 0.025 + r() * 0.045;
      const bg = ctx.createRadialGradient(bx, by, 0, bx, by, rad);
      bg.addColorStop(0, hexA(theme.accent, a));
      bg.addColorStop(1, hexA(theme.accent, 0));
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bx, by, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    const v = ctx.createRadialGradient(L.W / 2, L.H / 2, 500, L.W / 2, L.H / 2, 1250);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, L.W, L.H);
  };

  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }
  CS.hexA = hexA;

  // ---------- square styles (theme.style) ----------
  function squareGradient(g, x, y, s, base, hi, lo) {
    const sg = g.createLinearGradient(x, y, x + s, y + s);
    sg.addColorStop(0, shade(base, hi));
    sg.addColorStop(1, shade(base, lo));
    return sg;
  }

  function clipSquare(g, x, y, s, fn) {
    g.save();
    g.beginPath();
    g.rect(x, y, s, s);
    g.clip();
    fn();
    g.restore();
  }

  const SQUARE_STYLES = {
    // Original look: soft gradient and wood grain.
    wood(g, x, y, s, light, theme, r) {
      g.fillStyle = squareGradient(g, x, y, s, light ? theme.light : theme.dark, 7, -5);
      g.fillRect(x, y, s + 0.5, s + 0.5);
      clipSquare(g, x, y, s, () => {
        for (let k = 0; k < 9; k++) {
          g.strokeStyle = light ? 'rgba(120,80,40,0.05)' : 'rgba(40,20,5,0.07)';
          g.lineWidth = 1 + r() * 2;
          const yy = y + r() * s;
          g.beginPath();
          g.moveTo(x, yy);
          g.bezierCurveTo(x + s * 0.3, yy + (r() - 0.5) * 14, x + s * 0.7, yy + (r() - 0.5) * 14, x + s, yy + (r() - 0.5) * 8);
          g.stroke();
        }
      });
    },
    // Polished stone with thin veins.
    marble(g, x, y, s, light, theme, r) {
      g.fillStyle = squareGradient(g, x, y, s, light ? theme.light : theme.dark, 5, -6);
      g.fillRect(x, y, s + 0.5, s + 0.5);
      clipSquare(g, x, y, s, () => {
        for (let k = 0; k < 3; k++) {
          const cx = x + r() * s;
          const cy = y + r() * s;
          const blot = g.createRadialGradient(cx, cy, 0, cx, cy, s * (0.3 + r() * 0.4));
          blot.addColorStop(0, light ? 'rgba(150,145,140,0.10)' : 'rgba(255,255,255,0.08)');
          blot.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = blot;
          g.fillRect(x, y, s, s);
        }
        for (let k = 0; k < 3; k++) {
          g.strokeStyle = light ? `rgba(110,105,100,${0.18 + r() * 0.2})` : `rgba(235,232,228,${0.16 + r() * 0.2})`;
          g.lineWidth = 0.8 + r() * 1.6;
          let px = x - 4;
          let py = y + r() * s;
          g.beginPath();
          g.moveTo(px, py);
          for (let q = 0; q < 5; q++) {
            const nx = px + s / 4.5;
            const ny = py + (r() - 0.45) * s * 0.35;
            g.quadraticCurveTo(px + (nx - px) / 2 + (r() - 0.5) * 12, py + (r() - 0.5) * 16, nx, ny);
            px = nx;
            py = ny;
          }
          g.stroke();
        }
      });
    },
    // Clean tournament print: one colour, barely any gradient.
    flat(g, x, y, s, light, theme) {
      g.fillStyle = squareGradient(g, x, y, s, light ? theme.light : theme.dark, 2, -2);
      g.fillRect(x, y, s + 0.5, s + 0.5);
    },
    // Glossy squares: a light top edge and a soft diagonal shine.
    glass(g, x, y, s, light, theme) {
      g.fillStyle = squareGradient(g, x, y, s, light ? theme.light : theme.dark, 9, -7);
      g.fillRect(x, y, s + 0.5, s + 0.5);
      clipSquare(g, x, y, s, () => {
        const sh = g.createLinearGradient(x, y, x + s * 0.7, y + s * 0.7);
        sh.addColorStop(0, 'rgba(255,255,255,0.28)');
        sh.addColorStop(0.45, 'rgba(255,255,255,0.06)');
        sh.addColorStop(0.46, 'rgba(255,255,255,0)');
        g.fillStyle = sh;
        g.fillRect(x, y, s, s);
        g.strokeStyle = 'rgba(255,255,255,0.22)';
        g.lineWidth = 2;
        g.strokeRect(x + 1.5, y + 1.5, s - 3, s - 3);
      });
    },
    // Flat squares; glowing grid lines are added over the whole board.
    neon(g, x, y, s, light, theme) {
      g.fillStyle = squareGradient(g, x, y, s, light ? theme.light : theme.dark, 4, -6);
      g.fillRect(x, y, s + 0.5, s + 0.5);
    },
    // Chess-book diagram: paper squares, dark squares hatched with ink.
    paper(g, x, y, s, light, theme) {
      g.fillStyle = theme.light;
      g.fillRect(x, y, s + 0.5, s + 0.5);
      if (light) return;
      clipSquare(g, x, y, s, () => {
        g.strokeStyle = CS.hexA(theme.dark, 0.55);
        g.lineWidth = 2.2;
        for (let d = -s; d < s * 2; d += 11) {
          g.beginPath();
          g.moveTo(x + d, y + s);
          g.lineTo(x + d + s, y);
          g.stroke();
        }
      });
    },
    // Rounded tiles with small gaps between them.
    tile(g, x, y, s, light, theme) {
      const gap = 4;
      g.fillStyle = squareGradient(g, x, y, s, light ? theme.light : theme.dark, 6, -6);
      CS.roundRect(g, x + gap / 2, y + gap / 2, s - gap, s - gap, 12);
      g.fill();
      g.save();
      CS.roundRect(g, x + gap / 2, y + gap / 2, s - gap, s - gap, 12);
      g.clip();
      const top = g.createLinearGradient(x, y, x, y + s * 0.5);
      top.addColorStop(0, 'rgba(255,255,255,0.22)');
      top.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = top;
      g.fillRect(x, y, s, s * 0.5);
      g.restore();
    },
    // Matte stone with fine speckles.
    stone(g, x, y, s, light, theme, r) {
      g.fillStyle = squareGradient(g, x, y, s, light ? theme.light : theme.dark, 4, -5);
      g.fillRect(x, y, s + 0.5, s + 0.5);
      for (let k = 0; k < 70; k++) {
        const dark = r() < 0.6;
        g.fillStyle = dark ? `rgba(0,0,0,${0.05 + r() * 0.09})` : `rgba(255,255,255,${0.06 + r() * 0.1})`;
        g.beginPath();
        g.arc(x + r() * s, y + r() * s, 0.6 + r() * 1.8, 0, Math.PI * 2);
        g.fill();
      }
    },
  };

  function drawNeonGrid(g, pad, size, theme) {
    const s = size / 8;
    g.save();
    g.strokeStyle = theme.line;
    g.shadowColor = theme.line;
    g.lineWidth = 1.6;
    g.globalAlpha = 0.75;
    for (const blur of [14, 4]) {
      g.shadowBlur = blur;
      g.beginPath();
      for (let i = 0; i <= 8; i++) {
        g.moveTo(pad + i * s, pad);
        g.lineTo(pad + i * s, pad + size);
        g.moveTo(pad, pad + i * s);
        g.lineTo(pad + size, pad + i * s);
      }
      g.stroke();
    }
    g.restore();
  }

  // ---------- board (pre-rendered once per theme) ----------
  function renderBoardCanvas(theme, orientation) {
    const { size } = L.board;
    const pad = 22;
    const c = document.createElement('canvas');
    c.width = size + pad * 2;
    c.height = size + pad * 2;
    const g = c.getContext('2d');
    const s = size / 8;

    // frame
    const fg = g.createLinearGradient(0, 0, 0, c.height);
    fg.addColorStop(0, shade(theme.frame, 18));
    fg.addColorStop(1, shade(theme.frame, -12));
    g.fillStyle = fg;
    CS.roundRect(g, 0, 0, c.width, c.height, 22);
    g.fill();
    g.strokeStyle = hexA(theme.frameEdge, 0.65);
    g.lineWidth = 2.5;
    CS.roundRect(g, pad - 7, pad - 7, size + 14, size + 14, 8);
    g.stroke();

    const r = CS.rng(42);
    const style = theme.style || 'wood';
    const drawSquare = SQUARE_STYLES[style] || SQUARE_STYLES.wood;
    if (style === 'tile') {
      g.fillStyle = shade(theme.frame, -6);
      g.fillRect(pad, pad, size, size);
    }
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const light = (row + col) % 2 === 0;
        drawSquare(g, pad + col * s, pad + row * s, s, light, theme, r);
      }
    }
    if (style === 'neon') drawNeonGrid(g, pad, size, theme);
    if (style === 'paper') {
      g.strokeStyle = theme.dark;
      g.lineWidth = 3;
      g.strokeRect(pad, pad, size, size);
    }

    // coordinates
    g.font = '600 19px Poppins';
    for (let i = 0; i < 8; i++) {
      const rankLabel = orientation === 'white' ? 8 - i : i + 1;
      const fileLabel = String.fromCharCode(97 + (orientation === 'white' ? i : 7 - i));
      g.fillStyle = i % 2 === 0 ? theme.coordLight : theme.coordDark;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillText(rankLabel, pad + 6, pad + i * s + 4);
      g.fillStyle = i % 2 === 1 ? theme.coordLight : theme.coordDark;
      g.textAlign = 'right';
      g.textBaseline = 'bottom';
      g.fillText(fileLabel, pad + (i + 1) * s - 6, pad + size - 3);
    }
    return { canvas: c, pad };
  }

  function shade(hex, pct) {
    const n = parseInt(hex.slice(1), 16);
    const f = (v) => CS.clamp(Math.round(v + (pct / 100) * 255), 0, 255);
    return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
  }

  CS.drawBoard = function (ctx, theme, orientation) {
    const key = JSON.stringify(theme) + orientation;
    if (!cache[key]) cache[key] = renderBoardCanvas(theme, orientation);
    const b = cache[key];
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 50;
    ctx.shadowOffsetY = 18;
    ctx.drawImage(b.canvas, L.board.x - b.pad, L.board.y - b.pad);
    ctx.restore();
  };

  // Slow diagonal light sweep across the board (glossy, premium feel).
  CS.drawBoardSheen = function (ctx, t) {
    const period = 7;
    const p = (t % period) / 2.2;
    if (p > 1) return;
    const { x, y, size } = L.board;
    const cx = x - size * 0.6 + p * size * 2.2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, size, size);
    ctx.clip();
    ctx.translate(cx, y + size / 2);
    ctx.rotate(-0.5);
    const g = ctx.createLinearGradient(-140, 0, 140, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.10)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-140, -size * 1.2, 280, size * 2.4);
    ctx.restore();
  };

  // ---------- pieces ----------
  CS.loadPieces = async function (set, base, data) {
    const names = ['K', 'Q', 'R', 'B', 'N', 'P'].flatMap((p) => ['w' + p, 'b' + p]);
    const px = 240;
    const out = {};
    await Promise.all(
      names.map(
        (n) =>
          new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
              const c = document.createElement('canvas');
              c.width = px;
              c.height = px;
              const g = c.getContext('2d');
              g.shadowColor = 'rgba(0,0,0,0.38)';
              g.shadowBlur = 10;
              g.shadowOffsetY = 7;
              g.drawImage(img, px * 0.04, px * 0.03, px * 0.92, px * 0.92);
              out[n] = c;
              resolve();
            };
            img.onerror = () => reject(new Error('Taş yüklenemedi: ' + n));
            img.src = data && data[n] ? data[n] : `${base}/${set}/${n}.svg`;
          })
      )
    );
    CS.pieces = out;
  };

  CS.drawPiece = function (ctx, code, cx, cy, s, opts = {}) {
    const img = CS.pieces[code];
    if (!img) return;
    const scale = opts.scale ?? 1;
    const size = s * scale;
    ctx.save();
    if (opts.alpha !== undefined) ctx.globalAlpha *= opts.alpha;
    if (opts.filter) ctx.filter = opts.filter;
    ctx.translate(cx, cy);
    if (opts.rotate) ctx.rotate(opts.rotate);
    if (opts.sx || opts.sy) ctx.scale(opts.sx || 1, opts.sy || 1);
    ctx.drawImage(img, -size / 2, -size / 2, size, size);
    ctx.restore();
  };

  // ---------- square overlays ----------
  CS.drawSquareFill = function (ctx, sq, orientation, color, alpha) {
    const p = CS.squareXY(sq, orientation);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(p.x, p.y, p.s, p.s);
    ctx.restore();
  };

  CS.drawSquareGlow = function (ctx, sq, orientation, color, alpha) {
    const c = CS.squareCenter(sq, orientation);
    const g = ctx.createRadialGradient(c.x, c.y, c.s * 0.1, c.x, c.y, c.s * 0.72);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.fillRect(c.x - c.s / 2, c.y - c.s / 2, c.s, c.s);
    ctx.restore();
  };

  CS.drawSquareRing = function (ctx, sq, orientation, color, alpha, pulse) {
    const p = CS.squareXY(sq, orientation);
    const inset = 5 - pulse * 3;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = 7;
    CS.roundRect(ctx, p.x + inset, p.y + inset, p.s - inset * 2, p.s - inset * 2, 10);
    ctx.stroke();
    ctx.restore();
  };

  // ---------- arrows ----------
  function arrowPoints(from, to, orientation) {
    const a = CS.squareCenter(from, orientation);
    const b = CS.squareCenter(to, orientation);
    const df = Math.abs(from.charCodeAt(0) - to.charCodeAt(0));
    const dr = Math.abs(parseInt(from[1], 10) - parseInt(to[1], 10));
    if ((df === 1 && dr === 2) || (df === 2 && dr === 1)) {
      // knight: go along the long leg first
      const corner = Math.abs(b.y - a.y) > Math.abs(b.x - a.x) ? { x: a.x, y: b.y } : { x: b.x, y: a.y };
      return [a, corner, b];
    }
    return [a, b];
  }

  CS.drawArrow = function (ctx, from, to, color, orientation, progress, t = 0) {
    const pts = arrowPoints(from, to, orientation);
    const s = L.board.size / 8;
    const shaft = s * 0.2;
    const headL = s * 0.42;
    const headW = s * 0.52;
    // shorten start a bit and stop the head at ~target centre
    const segs = [];
    let total = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      segs.push(len);
      total += len;
    }
    const startOff = s * 0.28;
    const endOff = s * 0.1;
    const endAt = startOff + (total - endOff - startOff) * CS.ease.outCubic(progress);
    const pointAt = (d) => {
      let acc = 0;
      for (let i = 0; i < segs.length; i++) {
        if (d <= acc + segs[i] || i === segs.length - 1) {
          const k = (d - acc) / segs[i];
          return { x: CS.lerp(pts[i].x, pts[i + 1].x, k), y: CS.lerp(pts[i].y, pts[i + 1].y, k), seg: i };
        }
        acc += segs[i];
      }
    };
    const tip = pointAt(Math.max(endAt, startOff + headL));
    const base = pointAt(Math.max(startOff, endAt - headL));
    const start = pointAt(startOff);
    const dir = Math.atan2(tip.y - base.y, tip.x - base.x);

    ctx.save();
    ctx.globalAlpha = 0.86;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = shaft;
    ctx.lineJoin = 'miter';
    ctx.shadowColor = color;
    ctx.shadowBlur = 14 + 10 * (0.5 + 0.5 * Math.sin(t * 5));
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    for (let i = start.seg + 1; i <= base.seg; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.lineTo(base.x, base.y);
    ctx.stroke();
    // arrow head
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(base.x + Math.cos(dir + Math.PI / 2) * (headW / 2), base.y + Math.sin(dir + Math.PI / 2) * (headW / 2));
    ctx.lineTo(base.x + Math.cos(dir - Math.PI / 2) * (headW / 2), base.y + Math.sin(dir - Math.PI / 2) * (headW / 2));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  // ---------- move-quality badge ----------
  function starPath(ctx, cx, cy, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
    }
    ctx.closePath();
  }

  CS.drawBadge = function (ctx, sq, glyph, orientation, p, age = 1) {
    const def = CS.GLYPHS[glyph];
    if (!def || p <= 0) return;
    const q = CS.squareXY(sq, orientation);
    const r = 27;
    const cx = Math.min(q.x + q.s - 6, L.board.x + L.board.size - r + 4);
    const cy = Math.max(q.y + 6, L.board.y + r - 4);
    const sc = CS.ease.outBack(CS.clamp(p), 2.6);
    const good = ['!!', '!', '★'].includes(glyph);
    if (good && age > 0 && age < 1.4) {
      // rotating sunburst behind the badge
      const a = Math.sin(Math.PI * CS.clamp(age / 1.4));
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(age * 1.6);
      ctx.globalAlpha = 0.75 * a;
      const rg = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 3.2);
      rg.addColorStop(0, def.bg);
      rg.addColorStop(1, CS.hexA(def.bg, 0));
      ctx.fillStyle = rg;
      for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, r * 3.2 * (0.6 + 0.4 * a), (i * Math.PI) / 6, (i * Math.PI) / 6 + 0.16);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc, sc);
    if ((glyph === '??' || glyph === '?') && age > 0 && age < 0.8) ctx.rotate(Math.sin(age * 40) * 0.35 * (1 - age / 0.8));
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = def.bg;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    ctx.fillStyle = '#fff';
    if (glyph === '★') {
      starPath(ctx, 0, 1, 16);
      ctx.fill();
    } else {
      ctx.font = `900 ${glyph.length > 1 ? 25 : 30}px Poppins`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(glyph, 0, 2);
    }
    ctx.restore();
  };

  // Label pill ("MUHTEŞEM", "BÜYÜK HATA") that pops above the badge.
  CS.drawGlyphLabel = function (ctx, sq, glyph, orientation, age) {
    const def = CS.GLYPHS[glyph];
    const life = 1.9;
    if (!def || age < 0.12 || age > life) return;
    const p = CS.ease.outBack(CS.prog(age, 0.12, 0.3), 2);
    const out = CS.prog(age, life - 0.3, 0.3);
    const q = CS.squareCenter(sq, orientation);
    ctx.save();
    ctx.font = '800 30px Poppins';
    const tw = ctx.measureText(def.label).width;
    const w = tw + 44;
    const h = 52;
    let x = CS.clamp(q.x - w / 2, L.board.x + 8, L.board.x + L.board.size - w - 8);
    let y = q.y - q.s / 2 - h - 14;
    if (y < L.board.y + 8) y = q.y + q.s / 2 + 14;
    ctx.globalAlpha = 1 - out;
    ctx.translate(x + w / 2, y + h / 2 + (1 - p) * 20);
    ctx.scale(0.6 + 0.4 * p, 0.6 + 0.4 * p);
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = def.bg;
    CS.roundRect(ctx, -w / 2, -h / 2, w, h, h / 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(def.label, 0, 2);
    ctx.restore();
  };

  // Floating "+3.2" / "-4.1" chip next to the bar after a big swing.
  CS.drawEvalDelta = function (ctx, share, delta, orientation) {
    const life = 1.6;
    if (delta.age < 0 || delta.age > life) return;
    const { x, y, w } = L.bar;
    const h = L.board.size;
    const edge = orientation === 'white' ? y + h * (1 - share) : y + h * share;
    const p = CS.ease.outBack(CS.prog(delta.age, 0, 0.3), 2);
    const out = CS.prog(delta.age, life - 0.35, 0.35);
    ctx.save();
    ctx.globalAlpha = 1 - out;
    ctx.font = '900 30px Poppins';
    const tw = ctx.measureText(delta.text).width + 28;
    const cx = x + w + 10 + tw / 2;
    const cy = CS.clamp(edge, y + 30, y + h - 30) - delta.age * 26;
    ctx.translate(cx, cy);
    ctx.scale(p, p);
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = delta.good ? '#2fbf71' : '#f2414b';
    CS.roundRect(ctx, -tw / 2, -24, tw, 48, 24);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(delta.text, 0, 2);
    ctx.restore();
  };

  // ---------- evaluation bar ----------
  CS.drawEvalBar = function (ctx, share, label, orientation, flash, t = 0) {
    const { x, y, w } = L.bar;
    const h = L.board.size;
    const whiteBottom = orientation === 'white';
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 20;
    CS.roundRect(ctx, x, y, w, h, 10);
    ctx.fillStyle = '#2b2a28';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.clip();
    const wh = h * share;
    const wy = whiteBottom ? y + h - wh : y;
    const wg = ctx.createLinearGradient(x, 0, x + w, 0);
    wg.addColorStop(0, '#ffffff');
    wg.addColorStop(1, '#d9dde3');
    ctx.fillStyle = wg;
    ctx.fillRect(x, wy, w, wh);
    // glowing edge where white meets black
    const edge = whiteBottom ? wy : wy + wh;
    const eg = ctx.createLinearGradient(0, edge - 14, 0, edge + 14);
    eg.addColorStop(0, 'rgba(255,210,90,0)');
    eg.addColorStop(0.5, `rgba(255,210,90,${0.55 + 0.25 * Math.sin(t * 4)})`);
    eg.addColorStop(1, 'rgba(255,210,90,0)');
    ctx.fillStyle = eg;
    ctx.fillRect(x, edge - 14, w, 28);
    // glass highlight
    const gl = ctx.createLinearGradient(x, 0, x + w, 0);
    gl.addColorStop(0, 'rgba(255,255,255,0.0)');
    gl.addColorStop(0.3, 'rgba(255,255,255,0.18)');
    gl.addColorStop(0.55, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = gl;
    ctx.fillRect(x, y, w, h);
    // midline
    ctx.fillStyle = 'rgba(255,80,80,0.55)';
    ctx.fillRect(x, y + h / 2 - 1, w, 2);
    if (flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${0.6 * flash})`;
      ctx.fillRect(x, y, w, h);
    }
    ctx.restore();

    const whiteAhead = share >= 0.5;
    ctx.save();
    ctx.font = '800 15px Poppins';
    ctx.textAlign = 'center';
    const atBottom = whiteAhead === whiteBottom;
    ctx.fillStyle = whiteAhead ? '#2b2a28' : '#f2f2f2';
    ctx.textBaseline = atBottom ? 'bottom' : 'top';
    ctx.fillText(label, x + w / 2, atBottom ? y + h - 8 : y + 8);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    CS.roundRect(ctx, x, y, w, h, 10);
    ctx.stroke();
    ctx.restore();
  };
})();
