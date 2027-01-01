// ChessLab hamle simgeleri: kendi çizimimiz (rozet: renkli daire, beyaz çerçeve, üstte parlama, altta gölge).
// Renkler oyun dünyasında yerleşik anlamı korur: yeşil iyi, mavi/turkuaz parlak, sarı-turuncu-kırmızı hata.
// Sınıflar src/icons.js'de belirlenir; burada yalnızca çizilir.

export const ICON_STYLE = {
  brilliant: { bg: '#1fb5a3', text: '!!', positive: true },
  great: { bg: '#4f86d9', text: '!', positive: true },
  best: { bg: '#6fae3d', draw: 'star', positive: true },
  excellent: { bg: '#5fa043', draw: 'thumb', positive: true },
  good: { bg: '#86ad6a', draw: 'check', positive: true },
  book: { bg: '#a5855f', draw: 'book' },
  inaccuracy: { bg: '#efb52c', text: '?!' },
  mistake: { bg: '#ee8a2a', text: '?' },
  miss: { bg: '#e2574c', draw: 'cross' },
  blunder: { bg: '#cf3a34', text: '??' },
};

function star(g, r) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  g.closePath();
  g.fill();
}
function check(g, r) {
  g.lineWidth = r * 0.34;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(-r * 0.62, r * 0.02);
  g.lineTo(-r * 0.18, r * 0.48);
  g.lineTo(r * 0.66, -r * 0.46);
  g.stroke();
}
function cross(g, r) {
  g.lineWidth = r * 0.34;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-r * 0.5, -r * 0.5); g.lineTo(r * 0.5, r * 0.5);
  g.moveTo(r * 0.5, -r * 0.5); g.lineTo(-r * 0.5, r * 0.5);
  g.stroke();
}
function rounded(g, x, y, w, h, rad) {
  g.beginPath();
  g.moveTo(x + rad, y);
  g.arcTo(x + w, y, x + w, y + h, rad);
  g.arcTo(x + w, y + h, x, y + h, rad);
  g.arcTo(x, y + h, x, y, rad);
  g.arcTo(x, y, x + w, y, rad);
  g.closePath();
}
function thumb(g, r) {
  // başparmak yukarı: yumruk gövdesi, kalkık başparmak ve bilek
  rounded(g, -r * 0.72, -r * 0.05, r * 0.28, r * 0.7, r * 0.08);
  g.fill();
  rounded(g, -r * 0.38, -r * 0.08, r * 1.0, r * 0.74, r * 0.2);
  g.fill();
  g.beginPath();
  g.moveTo(-r * 0.36, r * 0.0);
  g.quadraticCurveTo(-r * 0.15, -r * 0.3, -r * 0.08, -r * 0.72);
  g.quadraticCurveTo(r * 0.12, -r * 0.8, r * 0.16, -r * 0.5);
  g.lineTo(r * 0.1, -r * 0.08);
  g.closePath();
  g.fill();
}
function book(g, r) {
  g.lineWidth = r * 0.1;
  g.lineJoin = 'round';
  [-1, 1].forEach((s) => {
    g.beginPath();
    g.moveTo(0, -r * 0.38);
    g.quadraticCurveTo(s * r * 0.34, -r * 0.56, s * r * 0.7, -r * 0.42);
    g.lineTo(s * r * 0.7, r * 0.46);
    g.quadraticCurveTo(s * r * 0.34, r * 0.32, 0, r * 0.52);
    g.closePath();
    g.fill();
  });
}

// size: tuvalin kenarı (kare); çizim ortada, gölge için kenarda pay bırakılır
export function drawIcon(g, name, size) {
  const def = ICON_STYLE[name];
  if (!def) return;
  const r = size * 0.4;
  g.save();
  g.translate(size / 2, size / 2 - size * 0.02);
  // gölge
  g.fillStyle = 'rgba(0,0,0,0.28)';
  g.beginPath(); g.arc(0, size * 0.035, r * 1.02, 0, Math.PI * 2); g.fill();
  // beyaz çerçeve ve renkli gövde
  g.fillStyle = '#ffffff';
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  g.fillStyle = def.bg;
  g.beginPath(); g.arc(0, 0, r * 0.86, 0, Math.PI * 2); g.fill();
  // üstte parlama
  const gl = g.createLinearGradient(0, -r, 0, r * 0.1);
  gl.addColorStop(0, 'rgba(255,255,255,0.38)');
  gl.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gl;
  g.beginPath(); g.ellipse(0, -r * 0.38, r * 0.66, r * 0.42, 0, 0, Math.PI * 2); g.fill();
  // simge
  g.fillStyle = '#ffffff';
  g.strokeStyle = '#ffffff';
  const ir = r * 0.62;
  if (def.text) {
    g.font = `900 ${Math.round(r * (def.text.length > 1 ? 0.95 : 1.15))}px Poppins`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.shadowColor = 'rgba(0,0,0,0.18)';
    g.shadowOffsetY = r * 0.04;
    g.fillText(def.text, 0, r * 0.06);
  } else if (def.draw === 'star') star(g, ir * 1.05);
  else if (def.draw === 'check') check(g, ir);
  else if (def.draw === 'cross') cross(g, ir);
  else if (def.draw === 'thumb') thumb(g, ir);
  else if (def.draw === 'book') book(g, ir);
  g.restore();
}
