// Channel mascot: a vector-drawn chess coach with moods, blinking,
// eye direction and lip movement driven by the narration.
(function () {
  const CS = window.CS;

  const SKIN = '#f3c29c';
  const SKIN_SHADE = '#e0a57d';
  const HAIR = '#2f1d14';
  const HOODIE = '#17b39a';
  const HOODIE_DARK = '#0e7f6d';

  // Facial parameters per mood; blended when the mood changes.
  const MOODS = {
    neutral: { brow: 0, browTilt: 0, browAsym: 0, eye: 1, lid: 0, smile: 0.35, open: 0, round: 0, smirk: 0, look: [0, 0] },
    smile: { brow: 3, browTilt: 0, browAsym: 0, eye: 0.92, lid: 0.1, smile: 0.9, open: 0.1, round: 0, smirk: 0, look: [0, 0] },
    excited: { brow: 8, browTilt: -0.05, browAsym: 0, eye: 1.12, lid: 0, smile: 1, open: 0.45, round: 0, smirk: 0, look: [0, -1] },
    shock: { brow: 13, browTilt: -0.12, browAsym: 0, eye: 1.28, lid: 0, smile: -0.1, open: 0.75, round: 1, smirk: 0, look: [0, 0] },
    think: { brow: 3, browTilt: 0, browAsym: 8, eye: 0.95, lid: 0.15, smile: 0.05, open: 0, round: 0, smirk: 0.5, look: [-4, -5] },
    smug: { brow: 2, browTilt: 0.1, browAsym: 7, eye: 0.85, lid: 0.45, smile: 0.6, open: 0, round: 0, smirk: 1, look: [3, 0] },
    worried: { brow: 6, browTilt: -0.28, browAsym: 0, eye: 1.05, lid: 0, smile: -0.35, open: 0.12, round: 0, smirk: 0, look: [2, 3] },
    sad: { brow: 4, browTilt: -0.35, browAsym: 0, eye: 0.95, lid: 0.25, smile: -0.8, open: 0, round: 0, smirk: 0, look: [0, 4] },
  };

  function mix(a, b, p) {
    const o = {};
    for (const k of Object.keys(a)) {
      o[k] = Array.isArray(a[k]) ? [CS.lerp(a[k][0], b[k][0], p), CS.lerp(a[k][1], b[k][1], p)] : CS.lerp(a[k], b[k], p);
    }
    return o;
  }

  // Natural-looking syllable rhythm when no voice track is available.
  function syntheticMouth(t) {
    const a = Math.abs(Math.sin(t * 11.3));
    const b = 0.55 + 0.45 * Math.sin(t * 3.7 + 1.3);
    const c = Math.sin(t * 1.9) > -0.75 ? 1 : 0.15; // short breath gaps
    return CS.clamp(a * b * c);
  }

  CS.mascotFace = function (state) {
    const from = MOODS[state.prevMood] || MOODS.neutral;
    const to = MOODS[state.mood] || MOODS.neutral;
    return mix(from, to, CS.ease.outCubic(CS.clamp(state.moodP)));
  };

  CS.drawMascot = function (ctx, state, channelName, accent) {
    const { x, y, w, h } = CS.LAYOUT.mascot;
    const t = state.t;
    const f = CS.mascotFace(state);
    let talk = 0;
    if (state.speaking) talk = state.envelope !== null && state.envelope !== undefined ? state.envelope : syntheticMouth(t);

    // card
    ctx.save();
    const pop = state.pop || 0;
    ctx.translate(x + w / 2, y + h / 2);
    ctx.scale(1 + pop * 0.05, 1 + pop * 0.05);
    ctx.translate(-w / 2, -h / 2);
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 10;
    if (state.bust) { // kartsız büst: yalnız gövde ve baş (Neden kartının köşesinde durur)
      const oyna = Math.sin(t * 2.1) * 2.2 + Math.sin(t * 9) * talk * 1.2 - pop * 6;
      ctx.beginPath(); ctx.rect(-60, -120, w + 120, h + 120); ctx.clip();
      ctx.shadowColor = 'transparent';
      drawBody(ctx, oyna * 0.4);
      ctx.translate(126, 150 + oyna); ctx.rotate(Math.sin(t * 0.9) * 0.03 + 0.035 * (f.smirk || 0)); ctx.translate(-126, -150);
      drawHead(ctx, f, talk, state);
      ctx.restore();
      return;
    }
    const cg = ctx.createLinearGradient(0, 0, 0, h);
    cg.addColorStop(0, '#26335e');
    cg.addColorStop(1, '#111a33');
    ctx.fillStyle = cg;
    CS.roundRect(ctx, 0, 0, w, h, 38);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.save();
    CS.roundRect(ctx, 0, 0, w, h, 38);
    ctx.clip();

    // light rays behind head
    const rg = ctx.createRadialGradient(126, 110, 10, 126, 110, 170);
    rg.addColorStop(0, CS.hexA(accent, 0.35));
    rg.addColorStop(1, CS.hexA(accent, 0));
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);

    const bob = Math.sin(t * 2.1) * 2.2 + Math.sin(t * 9) * talk * 1.2 - pop * 6;
    const tilt = Math.sin(t * 0.9) * 0.03 + (f.smirk ? 0.035 * f.smirk : 0);

    drawBody(ctx, bob * 0.4);
    ctx.save();
    ctx.translate(126, 150 + bob);
    ctx.rotate(tilt);
    ctx.translate(-126, -150);
    drawHead(ctx, f, talk, state);
    ctx.restore();
    ctx.restore();

    ctx.strokeStyle = CS.hexA(accent, 0.55);
    ctx.lineWidth = 3;
    CS.roundRect(ctx, 1.5, 1.5, w - 3, h - 3, 37);
    ctx.stroke();

    // name plate
    if (channelName) {
      ctx.font = '800 21px Poppins';
      const tw = ctx.measureText(channelName).width + 34;
      ctx.fillStyle = accent;
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = 10;
      CS.roundRect(ctx, w / 2 - tw / 2, h - 22, tw, 40, 20);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#121a33';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(channelName, w / 2, h - 1);
    }
    ctx.restore();
  };

  function drawBody(ctx, dy) {
    ctx.save();
    ctx.translate(0, dy);
    // neck
    ctx.fillStyle = SKIN_SHADE;
    ctx.fillRect(108, 168, 36, 36);
    // hoodie
    const hg = ctx.createLinearGradient(0, 186, 0, 260);
    hg.addColorStop(0, HOODIE);
    hg.addColorStop(1, HOODIE_DARK);
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(8, 262);
    ctx.quadraticCurveTo(14, 202, 78, 190);
    ctx.lineTo(174, 190);
    ctx.quadraticCurveTo(238, 202, 244, 262);
    ctx.closePath();
    ctx.fill();
    // hood collar
    ctx.strokeStyle = HOODIE_DARK;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(84, 192);
    ctx.quadraticCurveTo(126, 228, 168, 192);
    ctx.stroke();
    // strings
    ctx.strokeStyle = '#f2f2f2';
    ctx.lineWidth = 4;
    [[112, 208, 108, 236], [140, 208, 144, 236]].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
    // knight emblem
    if (CS.pieces && CS.pieces.wN) CS.drawPiece(ctx, 'wN', 176, 214, 40, {});
    ctx.restore();
  }

  function drawHead(ctx, f, talk, state) {
    // ears
    ctx.fillStyle = SKIN_SHADE;
    [[63, 124], [189, 124]].forEach(([ex, ey]) => {
      ctx.beginPath();
      ctx.ellipse(ex, ey, 12, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    // face
    const fg = ctx.createRadialGradient(112, 100, 10, 126, 120, 85);
    fg.addColorStop(0, '#fbd5b5');
    fg.addColorStop(1, SKIN);
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.ellipse(126, 120, 62, 70, 0, 0, Math.PI * 2);
    ctx.fill();

    drawHair(ctx);

    // cheeks
    ctx.fillStyle = 'rgba(240,110,110,0.22)';
    [[90, 150], [162, 150]].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 11 + f.smile * 2, 0, Math.PI * 2);
      ctx.fill();
    });

    drawEyes(ctx, f, state);
    drawBrows(ctx, f);

    // nose
    ctx.strokeStyle = SKIN_SHADE;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(126, 130);
    ctx.quadraticCurveTo(120, 146, 128, 148);
    ctx.stroke();

    drawMouth(ctx, f, talk);
  }

  function drawHair(ctx) {
    ctx.fillStyle = HAIR;
    ctx.beginPath();
    ctx.moveTo(62, 124);
    ctx.bezierCurveTo(52, 70, 86, 38, 126, 40);
    ctx.bezierCurveTo(170, 38, 202, 70, 190, 124);
    ctx.bezierCurveTo(186, 100, 180, 86, 170, 80);
    ctx.bezierCurveTo(150, 92, 112, 90, 96, 76);
    ctx.bezierCurveTo(80, 86, 70, 100, 62, 124);
    ctx.fill();
    // curls on top
    const curls = [[74, 66, 18], [96, 48, 20], [124, 40, 21], [152, 46, 20], [176, 64, 18], [108, 62, 16], [140, 60, 16]];
    curls.forEach(([cx, cy, r]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    [[100, 44, 8], [130, 36, 8], [158, 44, 7]].forEach(([cx, cy, r]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function blinkAmount(t) {
    const period = 3.4;
    const local = (t + Math.sin(Math.floor(t / period) * 12.9898) * 0.9) % period;
    if (local < 0 || local > 0.16) return 0;
    return Math.sin((local / 0.16) * Math.PI);
  }

  function drawEyes(ctx, f, state) {
    const blink = blinkAmount(state.t);
    const open = Math.max(0.06, f.eye * (1 - f.lid * 0.55) * (1 - blink));
    const look = state.look || f.look;
    [[102, 124], [150, 124]].forEach(([ex, ey], i) => {
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 13, 14 * open, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.clip();
      const pr = f.round ? 6 : 7.5;
      ctx.fillStyle = '#4a2c1a';
      ctx.beginPath();
      ctx.arc(ex + look[0], ey + look[1], pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(ex + look[0], ey + look[1], pr * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ex + look[0] + 2.5, ey + look[1] - 2.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
      // upper lid for smug / sleepy looks
      if (f.lid > 0.05) {
        ctx.fillStyle = SKIN;
        ctx.fillRect(ex - 16, ey - 16, 32, 16 * f.lid * 1.4);
      }
      ctx.restore();
      void i;
    });
    // glasses
    ctx.strokeStyle = '#1b1b24';
    ctx.lineWidth = 4.5;
    [[102, 124], [150, 124]].forEach(([ex, ey]) => {
      ctx.beginPath();
      ctx.arc(ex, ey, 21, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(123, 122);
    ctx.quadraticCurveTo(126, 117, 129, 122);
    ctx.moveTo(81, 120);
    ctx.lineTo(66, 116);
    ctx.moveTo(171, 120);
    ctx.lineTo(186, 116);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    [[96, 116], [144, 116]].forEach(([gx, gy]) => {
      ctx.beginPath();
      ctx.ellipse(gx, gy, 7, 4, -0.6, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawBrows(ctx, f) {
    ctx.strokeStyle = HAIR;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    [[-1, 102], [1, 150]].forEach(([side, bx]) => {
      const lift = f.brow + (side === -1 ? f.browAsym : -f.browAsym * 0.3);
      const by = 94 - lift;
      const tilt = f.browTilt * side * -1;
      ctx.beginPath();
      ctx.moveTo(bx - 14, by + Math.sin(tilt) * -14 * side);
      ctx.quadraticCurveTo(bx, by - 5, bx + 14, by + Math.sin(tilt) * 14 * side);
      ctx.stroke();
    });
  }

  function drawMouth(ctx, f, talk) {
    const cx = 126 + f.smirk * 5;
    const cy = 166;
    const open = CS.clamp(f.open + talk * 0.85);
    const width = (f.round ? 18 : 30) + f.smile * 6 - open * (f.round ? 0 : 4);
    const curve = f.smile * 12;
    const tiltY = f.smirk * 5;
    if (open < 0.08) {
      ctx.strokeStyle = '#7a3b2a';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - width, cy + tiltY);
      ctx.quadraticCurveTo(cx, cy + curve, cx + width, cy - tiltY);
      ctx.stroke();
      return;
    }
    const hgt = 6 + open * 24;
    ctx.save();
    ctx.fillStyle = '#5b1f1a';
    ctx.beginPath();
    if (f.round) {
      ctx.ellipse(cx, cy + 4, width * (0.8 + open * 0.2), hgt * 0.9, 0, 0, Math.PI * 2);
    } else {
      ctx.moveTo(cx - width, cy - curve * 0.25 + tiltY);
      ctx.quadraticCurveTo(cx, cy + curve * 0.35 - 3, cx + width, cy - curve * 0.25 - tiltY);
      ctx.quadraticCurveTo(cx, cy + hgt + curve * 0.7, cx - width, cy - curve * 0.25 + tiltY);
    }
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - width, cy - 20, width * 2, 22 - (f.round ? 14 : 0));
    ctx.fillStyle = '#e06a6a';
    ctx.beginPath();
    ctx.ellipse(cx, cy + hgt + 4, width * 0.6, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  CS.MOODS = MOODS;
})();
