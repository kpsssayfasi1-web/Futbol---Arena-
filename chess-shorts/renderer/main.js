// Frame composer: turns a timeline + time (seconds) into a finished frame.
// Pure function of (timeline, t) so frames can be rendered in any order / in parallel.
(function () {
  const CS = window.CS;
  const L = CS.LAYOUT;
  const MOVE_DUR = 0.34;
  let TL = null;
  let ctx = null;
  let evalEvents = [];
  let envelope = null;
  let CURRENT_STEP = null;

  CS.init = async function (timeline, opts = {}) {
    TL = timeline;
    CS.setLayout(timeline.meta.layout || 'portrait');
    const canvas = document.getElementById('c');
    canvas.width = L.W;
    canvas.height = L.H;
    ctx = canvas.getContext('2d');
    envelope = timeline.envelope || null;
    await document.fonts.load('900 40px Poppins');
    await document.fonts.load('800 40px Poppins');
    await document.fonts.load('700 40px Poppins');
    await document.fonts.load('600 40px Poppins');
    await CS.loadPieces(timeline.meta.pieceSet, opts.pieceBase || '../assets/pieces', opts.pieceData);
    CS.WATERMARK = opts.watermark ? await CS.loadImage(opts.watermark) : null;
    CS.WATERMARK_NAME_IMG = opts.watermarkName ? await CS.loadImage(opts.watermarkName) : null;
    buildEvalEvents();
    return true;
  };

  function landing(m) { return m.at + MOVE_DUR; }

  // A scene may use another board theme ("theme" in the scene); otherwise the video's theme.
  function themeOf(step) {
    return CS.THEMES[(step && step.theme) || TL.meta.theme] || CS.THEMES.walnut;
  }

  // Last-move squares: the scene's colour, else the theme's, else the classic yellow.
  function lastMoveColor(step, theme) {
    return step.lastMoveColor || theme.lastMove || '#ffd84a';
  }

  // Threatened pieces ("threat") shake twice, shortly after the scene's result.
  const THREAT_BURSTS = [0, 1.4];
  const THREAT_LEN = 0.55;
  function threatOffset(step, sq, t) {
    if (!step || !step.threat.includes(sq)) return 0;
    const age = t - threatStart(step);
    for (const b of THREAT_BURSTS) {
      const a = age - b;
      if (a >= 0 && a < THREAT_LEN) return Math.sin(a * Math.PI * 2 * 9) * 8 * (1 - a / THREAT_LEN);
    }
    return 0;
  }

  function threatStart(step) {
    return step.threatAt !== null && step.threatAt !== undefined ? step.t0 + step.threatAt : CS.fxTime(step);
  }

  function threatGlow(step, t, orient) {
    const age = t - threatStart(step);
    if (!step.threat.length || age < 0) return;
    const fade = 1 - CS.prog(t, step.t1 - 0.15, 0.15);
    const pulse = 0.55 + 0.45 * Math.sin(age * 7);
    step.threat.forEach((sq) => CS.drawSquareGlow(ctx, sq, orient, 'rgba(250,60,50,1)', 0.7 * pulse * fade * CS.prog(age, 0, 0.2)));
  }



  // Time at which a step's "result" happens (last move lands, or shortly after start).
  CS.fxTime = function (step) {
    if (step.moves.length) return landing(step.moves[step.moves.length - 1]);
    return step.t0 + (step.transition ? 1.0 : 0.3);
  };

  function buildEvalEvents() {
    evalEvents = [{ time: -1, ev: TL.steps[0].evalStart }];
    TL.steps.forEach((s) => {
      if (s.transition) evalEvents.push({ time: s.t0 + 0.5, ev: s.evalStart });
      s.moves.forEach((m) => evalEvents.push({ time: landing(m), ev: m.eval }));
    });
  }

  function evalAt(t) {
    let k = 0;
    for (let i = 0; i < evalEvents.length; i++) if (evalEvents[i].time <= t) k = i;
    const cur = evalEvents[k];
    const prev = evalEvents[Math.max(0, k - 1)];
    const p = CS.ease.outBack(CS.prog(t, cur.time, 0.9), 1.25);
    const from = CS.whiteShare(prev.ev);
    const to = CS.whiteShare(cur.ev);
    const share = CS.clamp(CS.lerp(from, to, p), 0.005, 0.995);
    const jump = Math.abs(from - to);
    const flash = jump > 0.25 ? 1 - CS.prog(t, cur.time, 0.5) : 0;
    const delta = k > 0 && jump > 0.12 ? { text: CS.evalDelta(prev.ev, cur.ev), good: to > from, age: t - cur.time } : null;
    return { share, label: CS.evalLabel(cur.ev), flash: k > 0 ? flash : 0, delta };
  }

  function stepAt(t) {
    const s = TL.steps;
    for (let i = s.length - 1; i >= 0; i--) if (t >= s[i].t0) return i;
    return 0;
  }

  // The move that defines "last move" highlight & badge at time t.
  function lastMoveAt(i, t) {
    for (let k = i; k >= 0; k--) {
      const s = TL.steps[k];
      const landed = s.moves.filter((m) => landing(m) <= t);
      if (landed.length) return landed[landed.length - 1];
      if (s.transition) return null;
    }
    return null;
  }

  function boardState(step, t) {
    const active = step.moves.filter((m) => m.at <= t);
    if (!active.length) return { pieces: CS.parseFen(step.fenStart), anim: null };
    const m = active[active.length - 1];
    const p = CS.prog(t, m.at, MOVE_DUR);
    if (p >= 1) return { pieces: CS.parseFen(m.fen), anim: null };
    return { pieces: CS.parseFen(m.fenBefore), anim: { m, p } };
  }

  function drawPieces(pieces, anim, t, orient, alpha = 1) {
    const hidden = new Set();
    if (anim) {
      hidden.add(anim.m.from);
      if (anim.m.rook) hidden.add(anim.m.rook.from);
    }
    // intro: pieces drop in one by one
    const introEnd = 0.9;
    Object.entries(pieces).forEach(([sq, code], idx) => {
      if (hidden.has(sq)) return;
      const c = CS.squareCenter(sq, orient);
      let a = alpha;
      let dy = 0;
      if (!TL.meta.modern && t < introEnd + 0.3) {
        const d = 0.05 + (idx % 32) * 0.018;
        const p = CS.ease.outBack(CS.prog(t, d, 0.35), 1.6);
        a *= CS.clamp(p);
        dy = (1 - p) * -50;
      }
      // captured piece shrinks away as the attacker arrives
      if (anim && (sq === anim.m.to || sq === anim.m.epSquare) && anim.m.captured) {
        const k = CS.prog(anim.p, 0.6, 0.4);
        a *= 1 - k;
        CS.drawPiece(ctx, code, c.x, c.y, c.s, { alpha: a, scale: 1 - 0.4 * k });
        return;
      }
      // checkmated king: stays upright and in place; its square turns red and the king fades to grey
      const mk = TL._mateKings.find((k) => k.sq === sq && t >= k.t && t < k.until);
      if (mk) {
        const k = CS.ease.outCubic(CS.prog(t, mk.t + 0.1, 0.5));
        CS.drawSquareFill(ctx, sq, orient, '#e0393e', 0.62 * k);
        CS.drawPiece(ctx, code, c.x, c.y + dy, c.s, { alpha: a * (1 - k) });
        CS.drawPiece(ctx, code, c.x, c.y + dy, c.s, { alpha: a * k, filter: code[0] === 'b' ? 'grayscale(1) brightness(3.2) contrast(0.42)' : 'grayscale(1) brightness(0.72) contrast(0.85)' });
        return;
      }
      const sq2 = CURRENT_STEP && landingSquash(sq, CURRENT_STEP, t);
      const dx = threatOffset(CURRENT_STEP, sq, t);
      CS.drawPiece(ctx, code, c.x + dx, c.y + dy + (sq2 ? (1 - sq2.sy) * c.s * 0.4 : 0), c.s, { alpha: a, sx: sq2 && sq2.sx, sy: sq2 && sq2.sy });
    });
    if (anim) {
      const { m, p } = anim;
      const e = CS.ease.inOutCubic(p);
      const a = CS.squareCenter(m.from, orient);
      const b = CS.squareCenter(m.to, orient);
      const lift = Math.sin(Math.PI * p);
      const code = m.color + m.piece.toUpperCase();
      const x = CS.lerp(a.x, b.x, e);
      const y = CS.lerp(a.y, b.y, e) - lift * 18;
      ctx.save();
      ctx.globalAlpha = 0.25 * lift;
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.ellipse(x, CS.lerp(a.y, b.y, e) + a.s * 0.34, a.s * 0.32, a.s * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (m.rook) {
        const ra = CS.squareCenter(m.rook.from, orient);
        const rb = CS.squareCenter(m.rook.to, orient);
        CS.drawPiece(ctx, m.color + 'R', CS.lerp(ra.x, rb.x, e), CS.lerp(ra.y, rb.y, e), a.s, {});
      }
      // motion trail: fading afterimages along the path
      for (let k = 3; k >= 1; k--) {
        const pe = CS.ease.inOutCubic(Math.max(0, p - k * 0.06));
        const gl = Math.sin(Math.PI * Math.max(0, p - k * 0.06));
        CS.drawPiece(ctx, code, CS.lerp(a.x, b.x, pe), CS.lerp(a.y, b.y, pe) - gl * 18, a.s, { alpha: 0.16 * (4 - k) / 3 * lift, scale: 1 + 0.12 * gl });
      }
      CS.drawPiece(ctx, code, x, y, a.s, { scale: 1 + 0.12 * lift });
    }
  }

  // Squash & settle right after a piece lands (scale factors for x / y).
  function landingSquash(sq, step, t) {
    const m = step.moves.find((mm) => mm.to === sq && t >= landing(mm) && t < landing(mm) + 0.3);
    if (!m) return null;
    const age = (t - landing(m)) / 0.3;
    const k = Math.sin(age * Math.PI) * (1 - age) * 0.16;
    return { sx: 1 + k, sy: 1 - k };
  }
  CS._landingSquash = landingSquash;

  // Promotion sparkle + landing ring on the destination square.
  function drawLandingFx(step, t, orient) {
    step.moves.forEach((m) => {
      const age = t - landing(m);
      if (age < 0 || age > 0.6) return;
      const c = CS.squareCenter(m.to, orient);
      ctx.save();
      ctx.globalAlpha = 0.55 * (1 - age / 0.6);
      ctx.strokeStyle = m.promotion ? '#ffc145' : '#ffffff';
      ctx.lineWidth = m.promotion ? 8 : 5;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.s * (0.3 + age * 0.9), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      // dust puff at the piece's base
      const dr = CS.rng(Math.floor(m.at * 977));
      for (let i = 0; i < 7; i++) {
        const side = i % 2 ? 1 : -1;
        const spd = 0.35 + dr() * 0.4;
        ctx.save();
        ctx.globalAlpha = 0.35 * (1 - age / 0.6);
        ctx.fillStyle = '#fff8ea';
        ctx.beginPath();
        ctx.arc(c.x + side * c.s * (0.18 + age * spd), c.y + c.s * 0.36 - age * 30 * dr(), c.s * (0.05 + age * 0.09), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (m.captured) {
        const r = CS.rng(m.at * 1000);
        for (let i = 0; i < 16; i++) {
          const ang = r() * Math.PI * 2;
          const d = c.s * (0.2 + age * (1.2 + r()));
          ctx.save();
          ctx.globalAlpha = 1 - age / 0.6;
          ctx.fillStyle = m.color === 'w' ? '#1b1b1b' : '#f5f5f5';
          ctx.fillRect(c.x + Math.cos(ang) * d, c.y + Math.sin(ang) * d + age * age * 120, 7, 7);
          ctx.restore();
        }
      }
    });
  }

  // Every checkmate in the video: the mated king stays marked until the board changes again
  // (the next scene with moves, a rewind or a new position), or to the end of the video.
  // Mate camera: if the mating piece is far from the king (4+ files or ranks apart) the camera first pushes in
  // on that piece, then glides over to the king; otherwise it pushes straight in on the king. It stays inside
  // the board and eases back out at the end of the mate scene. Returns null when no mate camera is running.
  const CAM = { piece: 1.5, king: 1.7, far: 4 };
  function mateCamera(t) {
    const am = TL._mateKings.find((k) => t >= k.t && t < k.stepEnd);
    if (!am) return null;
    const orient = TL.meta.orientation;
    const B = L.board;
    const lerp = (a, b, k) => a + (b - a) * k;
    const io = CS.ease.inOutCubic;
    const bc = { x: B.x + B.size / 2, y: B.y + B.size / 2 };
    const K = CS.squareCenter(am.sq, orient);
    const P = CS.squareCenter(am.piece, orient);
    const far = Math.max(Math.abs(am.sq.charCodeAt(0) - am.piece.charCodeAt(0)), Math.abs(am.sq[1] - am.piece[1])) >= CAM.far;
    const rel = t - am.t;
    let x;
    let y;
    let z;
    let arrive;
    if (far) {
      const a = io(CS.prog(rel, 0.3, 0.8));
      const b = io(CS.prog(rel, 1.5, 1.2));
      x = lerp(lerp(bc.x, P.x, a), K.x, b);
      y = lerp(lerp(bc.y, P.y, a), K.y, b);
      z = lerp(lerp(1, CAM.piece, a), CAM.king, b);
      arrive = 2.7;
    } else {
      const a = io(CS.prog(rel, 0.3, 1.1));
      x = lerp(bc.x, K.x, a);
      y = lerp(bc.y, K.y, a);
      z = lerp(1, CAM.king, a);
      arrive = 1.4;
    }
    const o = io(CS.prog(t, am.stepEnd - 0.6, 0.6));
    x = lerp(x, bc.x, o);
    y = lerp(y, bc.y, o);
    z = lerp(z, 1, o);
    const half = B.size / (2 * z);
    x = Math.min(Math.max(x, B.x + half), B.x + B.size - half);
    y = Math.min(Math.max(y, B.y + half), B.y + B.size - half);
    return { x, y, z, out: o, barAt: am.t + arrive - 0.2 };
  }

  // Önemli an kamerası (sahnede "focus"): kamera verilen karelerin ortasına yaklaşır, bekler, geri çekilir.
  //   "focus": { "squares": ["d4"], "at": 1.4, "hold": 2.2, "zoom": 1.7 }  (zamanlar sahne başından saniye)
  // Dalış ("dive": "d1" yeni pozisyonlu sahnede): önceki sahnenin son 0,45 sn'sinde kamera o kareye dalar,
  // yeni pozisyon aynı karenin içinden geri çekilerek açılır.
  const DIVE = { in: 0.45, out: 0.6, zin: 6, zout: 3.2 };
  function clampCam(x, y, z) {
    const B = L.board;
    const half = B.size / (2 * z);
    return { x: Math.min(Math.max(x, B.x + half), B.x + B.size - half), y: Math.min(Math.max(y, B.y + half), B.y + B.size - half), z };
  }
  function focusCamera(step, t) {
    const f = step.focus;
    if (!f) return null;
    const orient = TL.meta.orientation;
    const B = L.board;
    const pts = (f.squares || [f.square]).map((s) => CS.squareCenter(s, orient));
    const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
    const cy = pts.reduce((a, p) => a + p.y, 0) / pts.length;
    const at = step.t0 + (f.at ?? 0.3);
    const io = CS.ease.inOutCubic;
    const k = io(CS.prog(t, at, 0.7)) * (1 - io(CS.prog(t, at + 0.7 + (f.hold ?? 2), 0.6)));
    if (k <= 0.001) return null;
    const lerp = (a, b) => a + (b - a) * k;
    return clampCam(lerp(B.x + B.size / 2, cx), lerp(B.y + B.size / 2, cy), 1 + ((f.zoom ?? 1.7) - 1) * k);
  }
  function diveCamera(i, t) {
    const orient = TL.meta.orientation;
    const B = L.board;
    const bc = { x: B.x + B.size / 2, y: B.y + B.size / 2 };
    const next = TL.steps[i + 1];
    const step = TL.steps[i];
    let k = 0;
    let sq = null;
    let zmax = 1;
    if (next && next.dive && t >= next.t0 - DIVE.in) {
      k = CS.ease.inCubic(CS.prog(t, next.t0 - DIVE.in, DIVE.in));
      sq = next.dive;
      zmax = DIVE.zin;
    } else if (step.dive && step.transition === 'dive' && t < step.t0 + DIVE.out) {
      k = 1 - CS.ease.outCubic(CS.prog(t, step.t0, DIVE.out));
      sq = step.dive;
      zmax = DIVE.zout;
    }
    if (!sq || k <= 0.001) return null;
    const c = CS.squareCenter(sq, orient);
    const cam = clampCam(bc.x + (c.x - bc.x) * k, bc.y + (c.y - bc.y) * k, 1 + (zmax - 1) * k);
    cam.flash = k;
    return cam;
  }

  function computeMateKings() {
    TL._mateKings = [];
    TL.steps.forEach((s, i) => {
      s.moves.forEach((m) => {
        if (!m.mate) return;
        const pcs = CS.parseFen(m.fen);
        const loser = m.color === 'w' ? 'bK' : 'wK';
        const sq = Object.keys(pcs).find((k) => pcs[k] === loser);
        const next = TL.steps.slice(i + 1).find((n) => n.moves.length || n.transition);
        TL._mateKings.push({ sq, piece: m.to, t: landing(m), stepEnd: s.t1, until: next ? next.t0 : Infinity });
      });
    });
  }

  function drawBoardLayer(step, i, t) {
    const orient = TL.meta.orientation;
    const theme = themeOf(step);
    CS.drawBoard(ctx, theme, orient);

    ctx.save();
    ctx.beginPath();
    ctx.rect(L.board.x, L.board.y, L.board.size, L.board.size);
    ctx.clip();

    // camera zoom
    if (step.zoom) {
      const zin = CS.ease.inOutCubic(CS.prog(t, step.t0, 0.9));
      const zout = CS.ease.inOutCubic(CS.prog(t, step.t1 - 0.5, 0.5));
      const z = 1 + (step.zoom.scale - 1) * zin * (1 - zout);
      const c = CS.squareCenter(step.zoom.square, orient);
      ctx.translate(c.x, c.y);
      ctx.scale(z, z);
      ctx.translate(-c.x, -c.y);
      if (z > 1.001) CS.drawBoard(ctx, theme, orient);
    }

    const cam = mateCamera(t) || diveCamera(i, t) || focusCamera(step, t);
    if (cam && cam.z > 1.001) {
      ctx.translate(L.board.x + L.board.size / 2, L.board.y + L.board.size / 2);
      ctx.scale(cam.z, cam.z);
      ctx.translate(-cam.x, -cam.y);
      CS.drawBoard(ctx, theme, orient);
    }

    CS.drawBoardSheen(ctx, t);
    const last = lastMoveAt(i, t);
    if (last) {
      const g = last.glyph && CS.GLYPHS[last.glyph];
      const lc = lastMoveColor(step, theme);
      CS.drawSquareFill(ctx, last.from, orient, g ? g.bg : lc, 0.42);
      CS.drawSquareFill(ctx, last.to, orient, g ? g.bg : lc, 0.55);
    }

    const fx = CS.fxTime(step);
    const hlAge = t - fx;
    if (hlAge >= 0) {
      const fade = 1 - CS.prog(t, step.t1 - 0.15, 0.15);
      step.highlights.forEach(([sq, col]) => {
        const pulse = 0.5 + 0.5 * Math.sin(t * 6);
        CS.drawSquareGlow(ctx, sq, orient, CS.COLORS[col] || col, 0.75 * fade * CS.prog(hlAge, 0, 0.25));
        CS.drawSquareRing(ctx, sq, orient, CS.COLORS[col] || col, fade * CS.prog(hlAge, 0, 0.25), pulse);
      });
    }

    threatGlow(step, t, orient);
    CS.drawLanes(ctx, step, t, orient);

    // check glow on the king
    const bs = boardState(step, t);
    const lm = lastMoveAt(i, t);
    if (lm && lm.check && !bs.anim) {
      const pcs = bs.pieces;
      const king = lm.color === 'w' ? 'bK' : 'wK';
      const sq = Object.keys(pcs).find((k) => pcs[k] === king);
      if (sq) CS.drawSquareGlow(ctx, sq, orient, 'rgba(255,40,40,1)', 0.8 + 0.2 * Math.sin(t * 8));
    }

    // rewind crossfade (dalışta yeni pozisyon doğrudan görünür)
    if (step.transition && step.transition !== 'dive' && t < step.t0 + 0.9) {
      const prev = TL.steps[i - 1];
      const p = CS.prog(t, step.t0 + 0.3, 0.5);
      drawPieces(CS.parseFen(prev.fenEnd), null, t, orient, 1 - p);
      drawPieces(bs.pieces, bs.anim, t, orient, p);
    } else {
      drawPieces(bs.pieces, bs.anim, t, orient);
    }
    drawLandingFx(step, t, orient);
    CS.drawSpotlight(ctx, step, t, orient);

    if (hlAge >= 0) {
      step.arrows.forEach(([from, to, col], k) => {
        const delay = step.arrowsAt && step.arrowsAt[k] !== undefined ? step.t0 + step.arrowsAt[k] - fx : 0.05 + k * 0.18;
        const p = CS.prog(hlAge, delay, 0.4);
        const fade = 1 - CS.prog(t, step.t1 - 0.15, 0.15);
        ctx.save();
        ctx.globalAlpha = fade;
        if (p > 0) CS.drawArrow(ctx, from, to, CS.COLORS[col] || col, orient, p, t);
        ctx.restore();
      });
    }

    CS.drawBeams(ctx, step, t, orient);

    if (last && last.glyph) {
      CS.drawBadge(ctx, last.to, last.glyph, orient, CS.prog(t, landing(last) + 0.05, 0.35), t - landing(last) - 0.05);
    }
    ctx.restore();

    // while the mate camera is in, the board's edges darken a little (dalışta kesme anında karanlık geçiş)
    if (cam && cam.z > 1.001) {
      const B = L.board;
      const k = cam.flash !== undefined ? cam.flash * 1.4 : Math.min(1, (cam.z - 1) / (CAM.king - 1));
      ctx.save();
      ctx.beginPath();
      ctx.rect(B.x, B.y, B.size, B.size);
      ctx.clip();
      const vig = ctx.createRadialGradient(B.x + B.size / 2, B.y + B.size / 2, B.size * 0.3, B.x + B.size / 2, B.y + B.size / 2, B.size * 0.75);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, `rgba(0,0,0,${0.55 * k})`);
      ctx.fillStyle = vig;
      ctx.fillRect(B.x, B.y, B.size, B.size);
      ctx.restore();
    }

    // label pill drawn outside the zoom so it stays crisp & readable (not while the mate camera is in)
    if (last && last.glyph && !(cam && cam.z > 1.001)) CS.drawGlyphLabel(ctx, last.to, last.glyph, orient, t - landing(last));
  }

  function mascotState(i, t) {
    const step = TL.steps[i];
    const prevMood = i > 0 ? TL.steps[i - 1].mood : 'neutral';
    const speaking = t >= step.speechStart && t <= step.speechEnd;
    let env = null;
    if (envelope) {
      const fi = Math.floor(t * envelope.fps);
      env = CS.clamp((envelope.values[fi] || 0) * 1.6);
    }
    const landed = step.moves.filter((m) => landing(m) <= t);
    let look = null;
    if (landed.length) {
      const age = t - landing(landed[landed.length - 1]);
      if (age < 0.9) look = [4, 6];
    }
    const fxAge = t - CS.fxTime(step);
    const pop = step.fx.length && fxAge >= 0 && fxAge < 0.5 ? Math.sin((fxAge / 0.5) * Math.PI) : 0;
    return { t, mood: step.mood, prevMood, moodP: CS.prog(t, step.t0, 0.3), speaking, envelope: env, look, pop };
  }

  CS.renderFrame = function (t) {
    if (!TL) throw new Error('timeline not initialised');
    if (TL._mateKings === undefined) computeMateKings();
    const i = stepAt(t);
    const step = TL.steps[i];
    const theme = themeOf(step);
    CURRENT_STEP = step;
    const fx = CS.fxTime(step);
    const fxAge = t - fx;

    ctx.save();
    ctx.clearRect(0, 0, L.W, L.H);
    CS.drawBackground(ctx, t, theme);
    const shake = step.fx.includes('shake') ? CS.shakeOffset(fxAge) : [0, 0];
    ctx.translate(shake[0], shake[1]);

    CS.drawHeader(ctx, TL.meta, theme, t);
    const ev = evalAt(t);
    CS.drawEvalBar(ctx, ev.share, ev.label, TL.meta.orientation, ev.flash, t);
    drawBoardLayer(step, i, t);
    if (ev.delta) CS.drawEvalDelta(ctx, ev.share, ev.delta, TL.meta.orientation);
    // bölüm etiketi: son "tag"li sahneden itibaren tahtanın üst kenarının üstünde
    let tagStep = null;
    for (let k = i; k >= 0; k--) if (TL.steps[k].tag) { tagStep = TL.steps[k]; break; }
    if (tagStep) CS.drawTag(ctx, tagStep.tag, t - tagStep.t0, theme, tagStep.index === 0);

    if (step.timer) {
      if (step.timerStyle === 'overlay') CS.drawTimer(ctx, step.timer, t - step.t0);
      else CS.drawTimerBar(ctx, step.timer, t - step.t0, theme);
    }
    if (step.transition === 'rewind') CS.drawRewind(ctx, t - step.t0);
    if (step.transition === 'chapter') CS.drawChapterCard(ctx, step, t - step.t0, theme);
    if (step.fast) CS.drawFastForward(ctx, step, t, theme);
    // the result bar waits for the mate camera to reach the king
    const barCam = step.banner && mateCamera(t);
    const barDelay = barCam ? Math.max(0, barCam.barAt - (fx + 0.15)) : 0;
    if (step.banner) CS.drawBanner(ctx, { ...step.banner, delay: barDelay }, t - fx - 0.15, step.t1 - fx - 0.15);
    if (step.cta) CS.drawCta(ctx, TL.meta.channel || {}, t - step.t0);

    const visibleLine = step.line.slice(0, step.line.length - step.moves.filter((m) => landing(m) > t).length);
    const lastLanded = step.moves.filter((m) => landing(m) <= t).pop();
    // The think-timer bar sits where the move ribbon is: hide the ribbon meanwhile.
    const timerBar = step.timer && step.timerStyle !== 'overlay';
    let ribbonAlpha = timerBar ? 1 - CS.prog(t - step.t0, 0, 0.25) + CS.prog(t - step.t0, step.timer + 0.6, 0.35) : 1;
    // the result bar takes the ribbon's place under the board while it shows
    if (step.banner) ribbonAlpha *= 1 - CS.prog(t - fx - 0.15 - barDelay, 0, 0.25);
    if (ribbonAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = CS.clamp(ribbonAlpha);
      CS.drawRibbon(ctx, visibleLine, lastLanded ? t - landing(lastLanded) : 99);
      ctx.restore();
    }

    // yeni videolarda ilk kare dolu: maskot, başlık ve taşlar 0. saniyede yerinde
    const mp = TL.meta.modern ? 1 : CS.ease.outBack(CS.prog(t, 0.15, 0.45), 1.8);
    ctx.save();
    ctx.globalAlpha = CS.clamp(mp);
    CS.drawMascot(ctx, mascotState(i, t), (TL.meta.channel && TL.meta.channel.name) || 'CHESSLAB', theme.accent);
    ctx.restore();
    const outro = TL.meta.outro;
    if (outro && t >= outro.t) CS.drawOutro(ctx, t - outro.t, theme, (TL.meta.channel && TL.meta.channel.name) || 'CHESSLAB');
    else if (TL.meta.modern && step.words && step.words.length) CS.drawSubtitle(ctx, step, t, theme);
    else if (t >= step.t0) CS.drawBubble(ctx, step, t, theme);
    CS.drawEmote(ctx, step.mood, t - step.t0, t);
    if (L.chapters && TL.chapters && TL.chapters.length) CS.drawChapterList(ctx, TL.chapters, step.chapter, t, theme);
    ctx.restore();

    if (step.fx.includes('confetti')) CS.drawConfetti(ctx, i + 1, fxAge);
    if (step.fx.includes('flash')) CS.drawFlash(ctx, fxAge);
    CS.drawWatermark(ctx);
    // short white fade-in at the very start
    if (!TL.meta.modern && t < 0.25) {
      ctx.fillStyle = `rgba(0,0,0,${1 - t / 0.25})`;
      ctx.fillRect(0, 0, L.W, L.H);
    }
  };

  CS.MOVE_DUR = MOVE_DUR;
})();
