// Filmdeki olayların kesin zamanları (sesler bunlara oturur): node ses/olaylar.mjs > cikti/olaylar.json
import * as H from '../hikaye.mjs';
const gec = (z) => { const r = []; let a = H.hikayeZamani(0); for (let i = 1; i <= H.T * 1000; i++) { const t = i / 1000, b = H.hikayeZamani(t); if (a < z && b >= z && b - a < .1) r.push(t); a = b; } return r; };
const hamle = H.MOVES.flatMap((m) => gec(m.land).map((t) => ({ t, san: m.san, al: !!m.al, kim: m.kim, tur: m.tur ?? null, kalkis: t - (m.land - m.launch) })));
console.log(JSON.stringify({ T: H.T, KES: H.KES, hamle, misina: gec(H.MISINA.bas), misinaAcik: gec(H.MISINA.acik), rozet: H.ROZETLER.flatMap((r) => gec(r.at).map((t) => ({ t, ad: r.ad ?? r.simge }))), replik: H.LINES.map((l) => ({ at: l.at, no: l.no, sure: l.sure })), alan: Object.keys(H.LINES[0]) }));
