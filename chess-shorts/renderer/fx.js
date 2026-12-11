// Light effects and the tilted camera.
//   beams:     [[from, to, colour]]  a thin glowing beam runs from a piece to its target, with a flare there
//   lanes:     [[from, to, colour]]  every square on the line from..to lights up in turn, like a lit lane
//   spotlight: [squares]             the rest of the board dims, these squares stay lit
//   camera:    { type: 'intro' | 'push', square, tilt, rotate, zoom, dur, at }
//              intro: the scene starts with the camera low and tilted near `square`, then it rises to
//              the flat top view in `dur` seconds. push: the camera tilts in at `at`, holds, and
//              comes back to the flat view at the end of the scene.
// Colours keep their fixed meaning (red attack, green protection, blue plan, yellow attention).
(function () {
  const CS = window.CS;
  const L = CS.LAYOUT;

  // brighter, opaque versions of the arrow colours for light
  const LIGHT = {
    red: [255, 84, 70],
    green: [140, 230, 90],
    blue: [90, 180, 255],
    yellow: [255, 205, 70],
    gold: [255, 200, 90],
    white: [255, 255, 255],
  };
  const rgb = (col) => LIGHT[col] || LIGHT.white;
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const fileRank = (sq) => [sq.charCodeAt(0) - 97, Number(sq[1]) - 1];
  const sqName = (f, r) => String.fromCharCode(97 + f) + (r + 1);

  // Squares on the straight line from `from` to `to`, both included.
  CS.lineSquares = function (from, to) {
    const [f0, r0] = fileRank(from);
    const [f1, r1] = fileRank(to);
    const n = Math.max(Math.abs(f1 - f0), Math.abs(r1 - r0));
    const df = Math.sign(f1 - f0);
    const dr = Math.sign(r1 - r0);
    return Array.from({ length: n + 1 }, (_, k) => sqName(f0 + k * df, r0 + k * dr));
  };

  // Each item appears at its own time: `at` (seconds from the scene start) or one after another.
  function startOf(step, list, k, fx) {
    return list && list[k] !== undefined ? step.t0 + list[k] : fx + 0.05 + k * 0.25;
  }

  function fadeOut(step, t) {
    return 1 - CS.prog(t, step.t1 - 0.2, 0.2);
  }

  CS.drawLanes = function (ctx, step, t, orient) {
    const fx = CS.fxTime(step);
    const sq = L.board.size / 8;
    (step.lanes || []).forEach(([from, to, col], k) => {
      const start = startOf(step, step.lanesAt, k, fx);
      if (t < start) return;
      const c = rgb(col);
      const squares = CS.lineSquares(from, to);
      const fade = fadeOut(step, t);
      squares.forEach((s, j) => {
        const a = CS.prog(t, start + j * 0.06, 0.25) * fade;
        if (a <= 0) return;
        const p = CS.squareCenter(s, orient);
        const pulse = 0.85 + 0.15 * Math.sin(t * 5 - j * 0.6);
        ctx.save();
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, sq * 0.75);
        g.addColorStop(0, rgba(c, 0.55 * a * pulse));
        g.addColorStop(0.6, rgba(c, 0.28 * a * pulse));
        g.addColorStop(1, rgba(c, 0));
        ctx.fillStyle = g;
        ctx.fillRect(p.x - sq / 2, p.y - sq / 2, sq, sq);
        ctx.strokeStyle = rgba(c, 0.7 * a);
        ctx.lineWidth = 3;
        ctx.shadowColor = rgba(c, 1);
        ctx.shadowBlur = 18 * a;
        ctx.strokeRect(p.x - sq / 2 + 4, p.y - sq / 2 + 4, sq - 8, sq - 8);
        ctx.restore();
      });
    });
  };

  CS.drawSpotlight = function (ctx, step, t, orient) {
    if (!step.spotlight || !step.spotlight.length) return;
    const fx = CS.fxTime(step);
    const a = CS.prog(t, fx, 0.45) * fadeOut(step, t);
    if (a <= 0) return;
    const B = L.board;
    const sq = B.size / 8;
    ctx.save();
    ctx.beginPath();
    ctx.rect(B.x, B.y, B.size, B.size);
    step.spotlight.forEach((s) => {
      const p = CS.squareCenter(s, orient);
      ctx.moveTo(p.x + sq * 0.62, p.y);
      ctx.arc(p.x, p.y, sq * 0.62, 0, Math.PI * 2, true);
    });
    ctx.fillStyle = `rgba(4,6,14,${0.55 * a})`;
    ctx.fill('evenodd');
    // soft warm light on the lit squares
    step.spotlight.forEach((s) => {
      const p = CS.squareCenter(s, orient);
      const g = ctx.createRadialGradient(p.x, p.y, sq * 0.2, p.x, p.y, sq * 0.9);
      g.addColorStop(0, `rgba(255,245,220,${0.18 * a})`);
      g.addColorStop(1, 'rgba(255,245,220,0)');
      ctx.fillStyle = g;
      ctx.fillRect(p.x - sq, p.y - sq, sq * 2, sq * 2);
    });
    ctx.restore();
  };

  function flare(ctx, x, y, c, age, sq) {
    if (age < 0 || age > 1.2) return;
    const a = age < 0.15 ? age / 0.15 : 1 - CS.prog(age, 0.15, 1.05);
    const r = sq * (0.35 + 0.5 * CS.ease.outCubic(CS.prog(age, 0, 0.5)));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba([255, 255, 255], 0.9 * a));
    g.addColorStop(0.25, rgba(c, 0.7 * a));
    g.addColorStop(1, rgba(c, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    // four thin rays
    ctx.strokeStyle = rgba([255, 255, 255], 0.55 * a);
    ctx.lineWidth = 2;
    for (let k = 0; k < 4; k++) {
      const ang = k * Math.PI / 2 + Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * r * 1.3, y + Math.sin(ang) * r * 1.3);
      ctx.stroke();
    }
    ctx.restore();
  }

  CS.drawBeams = function (ctx, step, t, orient) {
    const fx = CS.fxTime(step);
    const sq = L.board.size / 8;
    (step.beams || []).forEach(([from, to, col], k) => {
      const start = startOf(step, step.beamsAt, k, fx);
      if (t < start) return;
      const c = rgb(col);
      const a0 = CS.squareCenter(from, orient);
      const b = CS.squareCenter(to, orient);
      const len = Math.hypot(b.x - a0.x, b.y - a0.y);
      const travel = Math.min(0.7, 0.18 + len / 2200);
      const p = CS.ease.outCubic(CS.prog(t, start, travel));
      const fade = fadeOut(step, t);
      const x = a0.x + (b.x - a0.x) * p;
      const y = a0.y + (b.y - a0.y) * p;
      const shimmer = 0.85 + 0.15 * Math.sin(t * 9 + k);
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.lineCap = 'round';
      ctx.globalCompositeOperation = 'lighter';
      // wide soft glow, then a narrow bright core
      [[26, 0.16], [12, 0.32], [4, 0.95]].forEach(([w, al], j) => {
        ctx.strokeStyle = j === 2 ? rgba([255, 250, 235], al * shimmer) : rgba(c, al * shimmer);
        ctx.lineWidth = w;
        ctx.shadowColor = rgba(c, 1);
        ctx.shadowBlur = j === 2 ? 14 : 0;
        ctx.beginPath();
        ctx.moveTo(a0.x, a0.y);
        ctx.lineTo(x, y);
        ctx.stroke();
      });
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = fade;
      if (p < 1) flare(ctx, x, y, c, 0.15, sq * 0.6); // the running tip
      flare(ctx, b.x, b.y, c, t - start - travel, sq);
      // the target square keeps a soft glow
      if (p >= 1) {
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, sq * 0.7);
        g.addColorStop(0, rgba(c, 0.35 * shimmer));
        g.addColorStop(1, rgba(c, 0));
        ctx.fillStyle = g;
        ctx.fillRect(b.x - sq, b.y - sq, sq * 2, sq * 2);
      }
      ctx.restore();
    });
  };

  // ---- tilted camera ----------------------------------------------------------------
  const FLAT = { tilt: 0, rotate: 0, zoom: 1 };
  const DIST = 1500; // camera distance in pixels: smaller = stronger perspective

  // The camera pose at time t, or null when the view is flat.
  CS.cameraPose = function (step, t) {
    const cam = step.camera;
    if (!cam) return null;
    const pose = { tilt: cam.tilt ?? 55, rotate: cam.rotate ?? -15, zoom: cam.zoom ?? 1.7, square: cam.square };
    let k; // 1 = full camera pose, 0 = flat
    if (cam.type === 'push') {
      const start = step.t0 + (cam.at || 0);
      k = CS.ease.inOutCubic(CS.prog(t, start, cam.dur || 1.1)) * (1 - CS.ease.inOutCubic(CS.prog(t, step.t1 - 0.7, 0.7)));
    } else {
      k = 1 - CS.ease.inOutCubic(CS.prog(t, step.t0 + (cam.hold || 0.4), cam.dur || 2.6));
    }
    if (k <= 0.001) return null;
    return {
      tilt: FLAT.tilt + (pose.tilt - FLAT.tilt) * k,
      rotate: FLAT.rotate + (pose.rotate - FLAT.rotate) * k,
      zoom: FLAT.zoom + (pose.zoom - FLAT.zoom) * k,
      square: pose.square,
      k,
    };
  };

  let layerA = null;
  let layerB = null;
  function offscreen(c) {
    if (!c || c.width !== L.W || c.height !== L.H) {
      c = document.createElement('canvas');
      c.width = L.W;
      c.height = L.H;
    }
    return c;
  }

  // Draws `draw(layerCtx)` (the board layer) through the camera onto ctx.
  CS.drawThroughCamera = function (ctx, pose, orient, draw) {
    layerA = offscreen(layerA);
    layerB = offscreen(layerB);
    const a = layerA.getContext('2d');
    a.setTransform(1, 0, 0, 1, 0, 0);
    a.clearRect(0, 0, L.W, L.H);
    draw(a);

    const B = L.board;
    const centre = { x: B.x + B.size / 2, y: B.y + B.size / 2 };
    const focus = pose.square ? CS.squareCenter(pose.square, orient) : centre;
    // the point of the board in the middle of the screen moves from the focus square to the board centre
    const pivot = { x: centre.x + (focus.x - centre.x) * pose.k, y: centre.y + (focus.y - centre.y) * pose.k };

    // B: the layer turned in its own plane, with the pivot in the middle
    const b = layerB.getContext('2d');
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.clearRect(0, 0, L.W, L.H);
    b.translate(L.W / 2, L.H / 2);
    b.rotate((pose.rotate * Math.PI) / 180);
    b.translate(-pivot.x, -pivot.y);
    b.drawImage(layerA, 0, 0);

    // tilt back around the horizontal line through the pivot, row by row
    const th = (pose.tilt * Math.PI) / 180;
    const sin = Math.sin(th);
    const cos = Math.cos(th);
    // rows land on whole pixels and touch each other, so no seams show between them
    const strip = 2;
    const rowY = (ys) => centre.y + ((pose.zoom * DIST) / (DIST - ys * sin)) * ys * cos;
    ctx.save();
    ctx.imageSmoothingQuality = 'high';
    for (let ys = -L.H / 2; ys < L.H / 2; ys += strip) {
      const depth = DIST - ys * sin;
      if (depth < 200 || DIST - (ys + strip) * sin < 200) continue;
      const k = (pose.zoom * DIST) / depth;
      const y0 = Math.floor(rowY(ys));
      const y1 = Math.ceil(rowY(ys + strip));
      if (y1 < 0 || y0 > L.H || y1 <= y0) continue;
      ctx.drawImage(layerB, 0, L.H / 2 + ys, L.W, strip, centre.x - (k * L.W) / 2, y0, k * L.W, y1 - y0);
    }
    ctx.restore();
  };
})();
