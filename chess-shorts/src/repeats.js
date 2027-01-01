// Keeps the channel from repeating itself: a new script must not reuse a starting position
// or a title (on-screen or YouTube) of any other script in scripts/. verify.js runs this.
// A compilation that reuses earlier positions on purpose sets "verify": { "allowRepeat": true }
// (repeats are then warnings).
const fs = require('fs');
const path = require('path');

const SCRIPTS_DIR = path.join(__dirname, '..', 'scripts');
// Every game starts here, so it is no repeat.
const START_POSITION = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w';

// "Satrancın en nadir matı: rokla mat ♟️" and "satrancin en nadir mati rokla mat" compare equal.
function normalizeTitle(text) {
  return String(text || '')
    .toLocaleLowerCase('tr')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/ı/g, 'i')
    .replace(/\|\s*(chesslab|chess lab|satranç|satranc)\s*$/u, '')
    .replace(/[^a-z0-9#+=!?]+/g, ' ')
    .trim();
}

// Placement and side to move: the same position with other move counters is still the same.
function positionKey(fen) {
  return String(fen || '').trim().split(/\s+/).slice(0, 2).join(' ');
}

function fingerprint(script) {
  const scenes = script.scenes || [];
  const fens = [script.fen, ...scenes.map((s) => s.fen)].filter(Boolean);
  const titles = [
    { where: 'ekrandaki başlık', text: script.title },
    ...((script.youtube && script.youtube.titles) || []).map((t) => ({ where: 'YouTube başlığı', text: t })),
  ].filter((t) => normalizeTitle(t.text));
  return {
    positions: new Set(fens.map(positionKey).filter((k) => k !== START_POSITION)),
    titles: titles.map((t) => ({ ...t, key: normalizeTitle(t.text) })),
  };
}

function loadOtherScripts(exceptId, dir = SCRIPTS_DIR) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => ({ id: path.basename(f, '.json'), file: path.join(dir, f) }))
    .filter((s) => s.id !== exceptId)
    .map((s) => ({ ...JSON.parse(fs.readFileSync(s.file, 'utf8')), id: s.id }));
}

// Returns messages, one per repeat found against the other scripts.
function findRepeats(script, others) {
  const mine = fingerprint(script);
  const found = [];
  for (const other of others) {
    const theirs = fingerprint(other);
    // a compilation or a cut ("allowRepeat") borrows its positions from another script on purpose: that
    // script is not a repeat of it (the original is still checked against every other script)
    const borrowed = other.verify && other.verify.allowRepeat;
    for (const pos of borrowed ? [] : mine.positions) {
      if (theirs.positions.has(pos)) found.push(`pozisyon "${pos}" daha önce "${other.id}" videosunda kullanıldı`);
    }
    const theirTitles = new Set(theirs.titles.map((t) => t.key));
    for (const t of mine.titles) {
      if (theirTitles.has(t.key)) found.push(`${t.where} "${t.text}" daha önce "${other.id}" videosunda kullanıldı`);
    }
  }
  return found;
}

function repeatChecks(script, out, dir = SCRIPTS_DIR) {
  const allow = script.verify && script.verify.allowRepeat;
  const sink = allow ? out.warnings : out.errors;
  findRepeats(script, loadOtherScripts(script.id, dir)).forEach((m) => sink.push(`Tekrar: ${m}`));
}

module.exports = { normalizeTitle, positionKey, findRepeats, repeatChecks, loadOtherScripts };
