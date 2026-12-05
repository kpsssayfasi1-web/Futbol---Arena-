// Thin UCI wrapper around a local Stockfish binary.
const { spawn } = require('child_process');

const STOCKFISH_PATHS = ['/usr/games/stockfish', '/usr/bin/stockfish', 'stockfish'];

function findStockfish() {
  const fs = require('fs');
  return STOCKFISH_PATHS.find((p) => p === 'stockfish' || fs.existsSync(p));
}

class Engine {
  constructor(bin = process.env.STOCKFISH || findStockfish()) {
    this.proc = spawn(bin);
    this.buffer = '';
    this.listeners = [];
    this.proc.stdout.on('data', (d) => {
      this.buffer += d.toString();
      const lines = this.buffer.split('\n');
      this.buffer = lines.pop();
      lines.forEach((l) => this.listeners.forEach((fn) => fn(l.trim())));
    });
    this.proc.on('error', (e) => { throw new Error(`Stockfish başlatılamadı: ${e.message}`); });
    this.send('uci');
    this.send('setoption name Threads value 4');
    this.send('setoption name Hash value 256');
  }

  send(cmd) { this.proc.stdin.write(cmd + '\n'); }

  waitFor(predicate) {
    return new Promise((resolve) => {
      const fn = (line) => {
        if (predicate(line)) {
          this.listeners = this.listeners.filter((f) => f !== fn);
          resolve(line);
        }
      };
      this.listeners.push(fn);
    });
  }

  /**
   * Evaluate a FEN. Returns score from WHITE's point of view:
   * { cp: number|null, mate: number|null, best: 'e2e4' }
   */
  async evaluate(fen, depth = 22) {
    let last = { cp: 0, mate: null };
    const sideToMove = fen.split(' ')[1];
    const onInfo = (line) => {
      const m = line.match(/ score (cp|mate) (-?\d+)/);
      if (line.startsWith('info') && m && !line.includes('upperbound') && !line.includes('lowerbound')) {
        const v = parseInt(m[2], 10) * (sideToMove === 'w' ? 1 : -1);
        last = m[1] === 'cp' ? { cp: v, mate: null } : { cp: null, mate: v };
      }
    };
    this.listeners.push(onInfo);
    this.send('ucinewgame');
    this.send(`position fen ${fen}`);
    this.send(`go depth ${depth}`);
    const bestLine = await this.waitFor((l) => l.startsWith('bestmove'));
    this.listeners = this.listeners.filter((f) => f !== onInfo);
    return { ...last, best: bestLine.split(' ')[1] };
  }

  quit() { this.send('quit'); }
}

module.exports = { Engine };
