// Shared helpers: easing, deterministic randomness, geometry, layout.
(function () {
  const CS = (window.CS = window.CS || {});

  // Layouts: "portrait" for Shorts (1080x1920), "landscape" for long YouTube videos
  // (1920x1080: board on the left, narrator, captions and chapter list on the right).
  CS.LAYOUTS = {
    portrait: {
      W: 1080,
      H: 1920,
      header: { y: 140, cx: 540, w: 880 },
      // The board stops at x=950: YouTube Shorts draws its like/comment/share
      // buttons over the lower-right edge, so nothing important lives there.
      mascot: { x: 36, y: 292, w: 252, h: 252 },
      bubble: { x: 316, y: 292, w: 728, h: 252 },
      bar: { x: 36, y: 590, w: 36 },
      board: { x: 86, y: 590, size: 864 },
      ribbon: { y: 1482, h: 64 },
      watermark: { x: 30, y: 14, h: 114, alpha: 0.32 },
      chapters: null,
      ctaLabel: ['TAKİP ET', '✓ TAKİPTESİN'],
    },
    landscape: {
      W: 1920,
      H: 1080,
      header: { y: 56, cx: 1450, w: 820 },
      mascot: { x: 1046, y: 262, w: 236, h: 236 },
      bubble: { x: 1312, y: 250, w: 562, h: 262 },
      bar: { x: 56, y: 72, w: 34 },
      board: { x: 106, y: 72, size: 864 },
      ribbon: { y: 974, h: 64 },
      watermark: { x: 1800, y: 22, h: 92, alpha: 0.32 },
      chapters: { x: 1046, y: 560, w: 828, h: 440 },
      ctaLabel: ['ABONE OL', '✓ ABONE OLDUN'],
    },
  };

  // Copies a layout into CS.LAYOUT in place: every module keeps a reference to it.
  CS.setLayout = function (name) {
    const src = CS.LAYOUTS[name] || CS.LAYOUTS.portrait;
    Object.keys(src).forEach((k) => {
      const v = src[k];
      CS.LAYOUT[k] = v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : v;
    });
    CS.LAYOUT.name = CS.LAYOUTS[name] ? name : 'portrait';
    return CS.LAYOUT;
  };

  CS.LAYOUT = {};
  CS.setLayout('portrait');

  CS.loadImage = (src) => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Görsel yüklenemedi'));
    img.src = src;
  });

  CS.THEMES = {
    walnut: { light: '#efd9b6', dark: '#bb8d68', frame: '#3b2416', frameEdge: '#d9a75f', coordLight: '#bb8d68', coordDark: '#f3e1c4', bgTop: '#0d1328', bgBottom: '#05070f', accent: '#ffc145' },
    emerald: { light: '#eeeed2', dark: '#81ac66', frame: '#1f2b1a', frameEdge: '#a8d07b', coordLight: '#81ac66', coordDark: '#eeeed2', bgTop: '#0b1a1d', bgBottom: '#03080a', accent: '#7cf2c2', lastMove: '#f5f682' },
    ocean: { light: '#dee6ef', dark: '#7796b9', frame: '#14233a', frameEdge: '#8fb7e6', coordLight: '#7796b9', coordDark: '#dee6ef', bgTop: '#0b1430', bgBottom: '#04060f', accent: '#6cc6ff', lastMove: '#8fd8ff' },
    // lastMove: colour of the last move's squares on that board (walnut keeps the classic yellow).
    // Square styles (board.js): wood (default grain), marble, flat, glass, neon, paper, tile, stone.
    marble: { style: 'marble', light: '#eeebe6', dark: '#9e9c99', frame: '#1d1d21', frameEdge: '#d4d7de', coordLight: '#7d7a77', coordDark: '#f1eee9', bgTop: '#15161b', bgBottom: '#060608', accent: '#f0d58c', lastMove: '#f0d58c' },
    burgundy: { style: 'flat', light: '#f3e4d0', dark: '#b84352', frame: '#2a0f14', frameEdge: '#e0a96d', coordLight: '#b84352', coordDark: '#f3e4d0', bgTop: '#220b12', bgBottom: '#080305', accent: '#f2b880', lastMove: '#f2b880' },
    lavender: { style: 'glass', light: '#ece5f8', dark: '#a18bcf', frame: '#1e1433', frameEdge: '#c9b2ff', coordLight: '#a18bcf', coordDark: '#ece5f8', bgTop: '#1a1035', bgBottom: '#07040f', accent: '#c59bff', lastMove: '#ffd27a' },
    neon: { style: 'neon', light: '#c3cbf5', dark: '#7479ba', line: '#3ff0ff', frame: '#0a0b1e', frameEdge: '#ff4fd8', coordLight: '#7479ba', coordDark: '#dfe4ff', bgTop: '#0c0820', bgBottom: '#020107', accent: '#ff4fd8', lastMove: '#3ff0ff' },
    paper: { style: 'paper', light: '#f6f1e4', dark: '#2a2723', frame: '#e9e1cc', frameEdge: '#2a2723', coordLight: '#6d665b', coordDark: '#6d665b', bgTop: '#1b1a17', bgBottom: '#080807', accent: '#e8c46a', lastMove: '#e8c46a' },
    coral: { style: 'tile', light: '#fdf0e8', dark: '#e99a8a', frame: '#0f2b2f', frameEdge: '#7fd6c8', coordLight: '#c4624f', coordDark: '#fdf0e8', bgTop: '#0b2a2e', bgBottom: '#030b0c', accent: '#ffb38a', lastMove: '#4fd1c5' },
    slate: { style: 'stone', light: '#d9d6cf', dark: '#848a95', frame: '#24262b', frameEdge: '#ff9a4a', coordLight: '#848a95', coordDark: '#e4e1da', bgTop: '#14161b', bgBottom: '#050607', accent: '#ff9a4a', lastMove: '#ff9a4a' },
    royal: { style: 'glass', light: '#efdfae', dark: '#6683b0', frame: '#121a2e', frameEdge: '#ffd36b', coordLight: '#6683b0', coordDark: '#efdfae', bgTop: '#0c1328', bgBottom: '#03050c', accent: '#ffd36b', lastMove: '#ffd36b' },
  };

  CS.COLORS = {
    green: 'rgba(129, 196, 76, 0.85)',
    red: 'rgba(250, 70, 60, 0.85)',
    yellow: 'rgba(255, 190, 40, 0.88)',
    blue: 'rgba(70, 160, 255, 0.85)',
    gold: '#ffc145',
    white: '#ffffff',
  };

  CS.GLYPHS = {
    '!!': { bg: '#1baca6', label: 'MUHTEŞEM', sfx: 'brilliant' },
    '!': { bg: '#5c8bb0', label: 'HARİKA', sfx: 'good' },
    '★': { bg: '#81b64c', label: 'EN İYİ HAMLE', sfx: 'good' },
    '!?': { bg: '#7aa6d6', label: 'İLGİNÇ', sfx: 'good' },
    '?!': { bg: '#f0b630', label: 'ŞÜPHELİ', sfx: 'dubious' },
    '?': { bg: '#ff9a3c', label: 'HATA', sfx: 'blunder' },
    '??': { bg: '#fa412d', label: 'BÜYÜK HATA', sfx: 'blunder' },
  };

  CS.clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  CS.lerp = (a, b, p) => a + (b - a) * p;
  CS.prog = (t, start, dur) => CS.clamp((t - start) / dur);

  CS.ease = {
    outCubic: (p) => 1 - Math.pow(1 - p, 3),
    inCubic: (p) => p * p * p,
    inOutCubic: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    outBack: (p, s = 1.7) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2),
    outElastic: (p) => (p === 0 || p === 1 ? p : Math.pow(2, -10 * p) * Math.sin((p * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1),
    outQuint: (p) => 1 - Math.pow(1 - p, 5),
  };

  // Deterministic PRNG so every frame renders identically on every run.
  CS.rng = function (seed) {
    let s = seed >>> 0 || 1;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let r = Math.imul(s ^ (s >>> 15), 1 | s);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  };

  CS.roundRect = function (ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  };

  // Square name -> top-left pixel inside the board, honouring orientation.
  CS.squareXY = function (sq, orientation) {
    const { x, y, size } = CS.LAYOUT.board;
    const s = size / 8;
    const file = sq.charCodeAt(0) - 97;
    const rank = parseInt(sq[1], 10) - 1;
    const col = orientation === 'white' ? file : 7 - file;
    const row = orientation === 'white' ? 7 - rank : rank;
    return { x: x + col * s, y: y + row * s, s };
  };

  CS.squareCenter = function (sq, orientation) {
    const p = CS.squareXY(sq, orientation);
    return { x: p.x + p.s / 2, y: p.y + p.s / 2, s: p.s };
  };

  // FEN board -> { e4: 'wP', ... }
  CS.parseFen = function (fen) {
    const out = {};
    const rows = fen.split(' ')[0].split('/');
    rows.forEach((row, r) => {
      let f = 0;
      for (const ch of row) {
        if (/\d/.test(ch)) { f += parseInt(ch, 10); continue; }
        const color = ch === ch.toUpperCase() ? 'w' : 'b';
        out[String.fromCharCode(97 + f) + (8 - r)] = color + ch.toUpperCase();
        f++;
      }
    });
    return out;
  };

  // Stockfish score -> share of the bar owned by white (0..1), Lichess curve.
  CS.whiteShare = function (ev) {
    if (!ev) return 0.5;
    if (ev.mate !== null && ev.mate !== undefined) {
      if (ev.mate === 0) return ev.winner === 'w' ? 1 : 0;
      return ev.mate > 0 ? 1 : 0;
    }
    const w = 2 / (1 + Math.exp(-0.00368208 * ev.cp)) - 1;
    return CS.clamp(0.5 + 0.5 * w, 0.02, 0.98);
  };

  CS.evalLabel = function (ev) {
    if (!ev) return '0.0';
    if (ev.mate !== null && ev.mate !== undefined) {
      if (ev.mate === 0) return ev.winner === 'w' ? '1-0' : '0-1';
      return 'M' + Math.abs(ev.mate);
    }
    const v = Math.abs(ev.cp / 100);
    return v >= 10 ? Math.round(v).toString() : v.toFixed(1);
  };

  // Change in evaluation as a short label, from white's point of view.
  CS.evalDelta = function (a, b) {
    const val = (ev) => {
      if (!ev) return 0;
      if (ev.mate !== null && ev.mate !== undefined) return ev.mate === 0 ? (ev.winner === 'w' ? 99 : -99) : ev.mate > 0 ? 99 : -99;
      return ev.cp / 100;
    };
    if (b && b.mate !== null && b.mate !== undefined) return b.mate === 0 ? 'MAT' : 'M' + Math.abs(b.mate);
    const d = val(b) - val(a);
    return (d >= 0 ? '+' : '−') + Math.abs(d).toFixed(1);
  };

  CS.upperTr = (s) => s.toLocaleUpperCase('tr-TR');
})();
