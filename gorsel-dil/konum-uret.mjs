// node konum-uret.mjs → konum.mjs: senaryodaki her sahnenin sonundaki konum
import { Chess } from 'chess.js'; import fs from 'node:fs';
const s = JSON.parse(fs.readFileSync('../chess-shorts/scripts/kopyaci-rakip.json')), c = new Chess(), k = {}, h = [];
s.scenes.forEach((x, i) => { (x.moves || (x.move ? [x.move] : [])).forEach((m) => { const y = c.move(m); h.push({ san: y.san, nereden: y.from, nereye: y.to, alinan: !!y.captured, fen: y.after }); }); k[i + 1] = c.fen(); });
const l = new Chess(); 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#'.split(' ').forEach((m) => l.move(m)); if (!l.isCheckmate() || !c.isCheckmate()) throw new Error('mat değil');
fs.writeFileSync('konum.mjs', `// konum-uret.mjs yazar, elle değiştirme\nexport const KONUM = ${JSON.stringify(k, null, 1)};\nexport const HAMLELER = ${JSON.stringify(h, null, 1)};\nexport const LEGAL = '${l.fen()}';\n`);
