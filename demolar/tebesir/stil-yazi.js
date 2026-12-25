// Üç başlık yazısı ve gövde alfabesi yan yana
import { RENK as R } from './tebesir.js'; import { yaz } from './harf.js';
export const AYAR = { W: 16, H: 9, en: 1920, boy: 1080, fps: 30, sure: 1, tema: 'siyah' };
const izler = [
  ...yaz('1', 130, 400, 150, { renk: R.sari }), ...yaz('Tebeşir', 360, 420, 250, { stil: 'duz', kal: 0.2 }),
  ...yaz('2', 150, 830, 150, { renk: R.sari }), ...yaz('Tebeşir', 360, 850, 250, { stil: 'golge', kal: 0.2, ikinci: R.kirmizi }),
  ...yaz('3', 150, 1260, 150, { renk: R.sari }), ...yaz('Tebeşir', 360, 1300, 235, { stil: 'kontur', kal: 0.3, ikinci: R.mavi, sik: 1.3 }),
  ...yaz('abcçdefgğhı', 1930, 330, 98), ...yaz('ijklmnoöprsş', 1930, 540, 98), ...yaz('tuüvyz', 1930, 750, 98), ...yaz('0123456789', 1930, 960, 98, { renk: R.sari }), ...yaz('Küçük hata,', 1930, 1240, 98, { renk: R.mavi }), ...yaz('büyük felaket!', 1930, 1450, 98, { renk: R.kirmizi }),
];
export const durum = () => ({ zaman: 1, tahta: [{ izler, oran: 1 }], kamera: { p: [0, -0.1, 15.6], h: [0, -0.1, 0] } });
