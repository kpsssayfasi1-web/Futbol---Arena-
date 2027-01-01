#!/usr/bin/env node
// "Beyazla Başlamak Hile mi?" deneyi: iki tarafta aynı motor ve aynı güç, tek fark renk.
// 20 maç önceden sabitlenmiş listeyle bir kez oynanır; kaydı olan maç yeniden oynanmaz.
// Kullanım: node src/renk.js [ad ...]     Çıktı: maclar/renk/<ad>.json
const fs = require('fs');
const path = require('path');
const { Chess } = require('chess.js');
const { playGame } = require('./handicap');

const KLASOR = path.join(__dirname, '..', 'maclar', 'renk');
const ILK_HAMLE = ['e4', 'd4', 'c4', 'Nf3'];
const GUC = {
  acemi: { skill: 0, depth: 1 },
  kulup: { skill: 6, depth: 6 },
  usta: { skill: 14, depth: 12 },
  tam: { skill: 20, depth: 20 },
};
const FAZLADAN = ['e4', 'd4', 'Nf3', 'Nc3', 'Bc4'];

// Beyaz üst üste hamle yapar; siyah ancak sonra başlar.
function ustUste(hamleler) {
  const c = new Chess();
  hamleler.forEach((san) => {
    if (c.turn() !== 'w') c.load(c.fen().replace(' b ', ' w ').replace(/ [a-h][36] /, ' - '));
    c.move(san);
  });
  return c.fen();
}

function macListesi() {
  const duz = Object.entries(GUC).flatMap(([guc, ayar]) => ILK_HAMLE.map((san, i) => ({ ad: `${guc}-${i + 1}`, guc, ayar, beyaz: [san] })));
  const fazla = [2, 3, 4, 5].map((n) => ({ ad: `fazladan-${n}`, guc: 'tam', ayar: GUC.tam, beyaz: FAZLADAN.slice(0, n) }));
  return [...duz, ...fazla];
}

module.exports = { macListesi, ustUste };

async function oyna({ ad, guc, ayar, beyaz }) {
  const dosya = path.join(KLASOR, `${ad}.json`);
  if (fs.existsSync(dosya)) return console.log(`${ad}: kaydı var, yeniden oynanmaz`);
  const startFen = ustUste(beyaz);
  const mac = await playGame({ startFen, strongColor: 'w', strong: ayar, weak: ayar });
  fs.writeFileSync(dosya, JSON.stringify({ ad, guc, ayar: `Stockfish, beceri ${ayar.skill}, derinlik ${ayar.depth}, iki tarafta aynı`, beyaz, oynandi: new Date().toISOString(), startFen, ...mac }, null, 1));
  return console.log(`${ad}: ${mac.result} (${mac.reason}, ${Math.ceil(mac.moves.length / 2)} hamle)`);
}

if (require.main === module) {
  (async () => {
    fs.mkdirSync(KLASOR, { recursive: true });
    const secilen = process.argv.slice(2);
    for (const mac of macListesi().filter((m) => !secilen.length || secilen.includes(m.ad))) await oyna(mac);
  })().catch((hata) => { console.error(hata); process.exit(1); });
}
