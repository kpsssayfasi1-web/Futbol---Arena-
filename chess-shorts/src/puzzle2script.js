#!/usr/bin/env node
// Turns a generated puzzle into a ready-to-render video script (hook, think
// timer, step-by-step solution, mate banner, call to action). The narration is
// a sensible template: polish the "say" lines before recording the voice.
//
// Usage: node src/puzzle2script.js <index> <number> [--theme ocean] [--in puzzles/candidates.json]
const fs = require('fs');
const path = require('path');
const { Chess } = require('chess.js');

const PIECE = { p: 'piyon', n: 'at', b: 'fil', r: 'kale', q: 'vezir', k: 'şah' };
const NUMBER = ['', 'bir', 'iki', 'üç', 'dört', 'beş'];

function puzzleToScript(puzzle, number, opts = {}) {
  const chess = new Chess(puzzle.fen);
  const white = chess.turn() === 'w';
  const side = white ? 'Beyaz' : 'Siyah';
  const n = puzzle.mateIn;
  const goal = puzzle.kind === 'mate' ? `${n} hamlede mat` : 'kazanır';
  const id = `bulmaca-${String(number).padStart(2, '0')}`;
  const scenes = [
    {
      say: `${side} oynar ve ${puzzle.kind === 'mate' ? NUMBER[n] + ' hamlede mat eder' : 'kazanır'}. Bakalım ilk hamleyi bulabilecek misin?`,
      caption: `${side.toLocaleUpperCase('tr-TR')} OYNAR: *${goal.toLocaleUpperCase('tr-TR')}*`,
      mood: 'smile',
    },
    { say: 'Süren başladı. Acele etme, bütün şahları ve tehditleri kontrol et.', caption: 'SÜREN BAŞLADI: *DÜŞÜN!*', mood: 'think', timer: 6 },
  ];
  const cap = (w) => w[0].toLocaleUpperCase('tr-TR') + w.slice(1);
  puzzle.solution.forEach((san, i) => {
    const mv = chess.move(san);
    const attacker = i % 2 === 0;
    const mate = chess.isCheckmate();
    const what = `${cap(PIECE[mv.piece])} ${mv.to}${mv.promotion ? ', ' + PIECE[mv.promotion] + ' oluyor' : ''}`;
    const scene = {
      move: mv.san,
      say: i === 0 ? `Cevap: ${what.toLocaleLowerCase('tr-TR')}.` : mate ? `${what}. Ve bu mat.` : `${attacker ? '' : 'Siyah: '}${what}.`,
      caption: `${mv.san}${i === 0 ? '!!' : ''}`,
      mood: i === 0 || mate ? 'excited' : attacker ? 'smug' : 'think',
    };
    if (i === 0) Object.assign(scene, { glyph: '!!', fx: ['flash'] });
    if (mate) Object.assign(scene, { banner: { text: 'MAT!', color: 'gold' }, fx: ['confetti'] });
    scenes.push(scene);
  });
  scenes.push({ say: 'Kaç saniyede buldun? Cevabını yorumlara yaz. Daha fazla bulmaca için takipte kal.', caption: 'KAÇ SANİYEDE BULDUN? *YORUMLARA YAZ!*', mood: 'smile', cta: true });
  return {
    id,
    title: `BULMACA #${number}`,
    subtitle: `${side} oynar · ${goal}`,
    fen: puzzle.fen,
    orientation: white ? 'white' : 'black',
    theme: opts.theme || 'ocean',
    pieceSet: 'cburnett',
    style: 'calm',
    source: 'Kendi bulmacamız: Stockfish oyunlarından üretildi, tek çözümü derin analizle doğrulandı.',
    scenes,
    cover: {
      scene: 1,
      lines: [goal.toLocaleUpperCase('tr-TR'), '*BULABİLİR MİSİN?*'],
      chip: `${side} oynar · Bulmaca #${number}`,
      sticker: { text: '?', color: 'gold' },
      mascot: { mood: 'think', side: 'right' },
      badge: false,
    },
  };
}

module.exports = { puzzleToScript };

if (require.main === module) {
  const args = process.argv.slice(2);
  const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
  const [index, number] = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--'));
  if (index === undefined || number === undefined) {
    console.error('Kullanım: node src/puzzle2script.js <aday-sırası> <bulmaca-no> [--theme ocean]');
    process.exit(1);
  }
  const list = JSON.parse(fs.readFileSync(opt('in', path.join(__dirname, '..', 'puzzles', 'candidates.json')), 'utf8'));
  const script = puzzleToScript(list[+index], +number, { theme: opt('theme') });
  const out = path.join(__dirname, '..', 'scripts', `${script.id}.json`);
  fs.writeFileSync(out, JSON.stringify(script, null, 2));
  console.log('Senaryo yazıldı: ' + out);
}
