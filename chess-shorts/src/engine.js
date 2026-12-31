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

  /**
   * Multi-line analysis from the SIDE TO MOVE's point of view.
   * Returns [{ move: 'e2e4', cp, mate, pv: ['e2e4', ...] }] best first.
   */
  async analyse(fen, { depth = 18, multipv = 3 } = {}) {
    const lines = {};
    const onInfo = (line) => {
      if (!line.startsWith('info') || !line.includes(' pv ') || /upperbound|lowerbound/.test(line)) return;
      const k = parseInt((line.match(/ multipv (\d+)/) || [0, 1])[1], 10);
      const sc = line.match(/ score (cp|mate) (-?\d+)/);
      const pv = line.split(' pv ')[1].trim().split(' ');
      if (!sc) return;
      const v = parseInt(sc[2], 10);
      lines[k] = { move: pv[0], cp: sc[1] === 'cp' ? v : null, mate: sc[1] === 'mate' ? v : null, pv };
    };
    this.listeners.push(onInfo);
    this.send(`setoption name MultiPV value ${multipv}`);
    this.send(`position fen ${fen}`);
    this.send(`go depth ${depth}`);
    await this.waitFor((l) => l.startsWith('bestmove'));
    this.listeners = this.listeners.filter((f) => f !== onInfo);
    this.send('setoption name MultiPV value 1');
    return Object.keys(lines).sort((a, b) => a - b).map((k) => lines[k]);
  }

  /**
   * Like analyse(), but from a cleared hash and with the best move of every depth, so it shows
   * how early the engine sees a move. only: restrict the search to one move ('e2e4').
   * Returns { lines: [{ move, cp, mate }], byDepth: [{ depth, best }] }.
   */
  async profile(fen, { depth = 16, multipv = 1, only = null } = {}) {
    const lines = {};
    const best = {};
    const onInfo = (line) => {
      if (!line.startsWith('info') || !line.includes(' pv ') || /upperbound|lowerbound/.test(line)) return;
      const rank = parseInt((line.match(/ multipv (\d+)/) || [0, 1])[1], 10);
      const score = line.match(/ score (cp|mate) (-?\d+)/);
      const reached = parseInt((line.match(/ depth (\d+)/) || [0, 0])[1], 10);
      if (!score) return;
      const value = parseInt(score[2], 10);
      const move = line.split(' pv ')[1].trim().split(' ')[0];
      lines[rank] = { move, cp: score[1] === 'cp' ? value : null, mate: score[1] === 'mate' ? value : null };
      if (rank === 1) best[reached] = move;
    };
    this.listeners.push(onInfo);
    this.send(`setoption name MultiPV value ${multipv}`);
    this.send('ucinewgame');
    this.send(`position fen ${fen}`);
    this.send(`go depth ${depth}${only ? ` searchmoves ${only}` : ''}`);
    await this.waitFor((l) => l.startsWith('bestmove'));
    this.listeners = this.listeners.filter((f) => f !== onInfo);
    this.send('setoption name MultiPV value 1');
    return {
      lines: Object.keys(lines).sort((a, b) => a - b).map((k) => lines[k]),
      byDepth: Object.keys(best).map(Number).sort((a, b) => a - b).map((d) => ({ depth: d, best: best[d] })),
    };
  }

  quit() { this.send('quit'); }
}

module.exports = { Engine };
