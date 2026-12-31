// English SAN -> Turkish figurine letters: K=Şah, Q=Vezir, R=Kale, B=Fil, N=At.
const PIECE_TR = { K: 'Ş', Q: 'V', R: 'K', B: 'F', N: 'A' };

function toTurkishSan(san) {
  return san.replace(/[KQRBN]/g, (ch) => PIECE_TR[ch]);
}

module.exports = { toTurkishSan, PIECE_TR };
