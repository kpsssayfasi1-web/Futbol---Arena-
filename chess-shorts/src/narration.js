// Anlatım dili (SENARYO-VE-KURGU.md bölüm 1A) ve Shorts kuralları (FORMATLAR.md) denetimi.
//
// - styleOf(script): 1 = eski videolar (GECMIS.md'de 14 Aralık'tan önce yer alanlar ya da "legacy": true),
//   2 = yeni kurallar. Eski videolar yeniden üretilirse eski görünümüyle çıkar ve yeni kurallar onlara uyarı olarak yazılır.
// - narrationChecks(script, out): anlatım kurallarını denetler (yeni videolarda hata, eskilerde uyarı).
// - staticGaps(timeline): ekranda 4 sn'den uzun süre hiçbir şeyin değişmediği aralıklar (Shorts kuralı 10).
// - wordTimings(text, voFile, speech): altyazı için kelime zamanları (sesteki duraklamalara ve hece sayısına göre).
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { COIN } = require('./coins');
const { duyguError } = require('./tts');

const ROOT = path.join(__dirname, '..');
const RULES_SINCE = '2026-12-14';

const LIMITS = {
  sentenceWords: 14, // 1A madde 9
  firstSentenceWords: 12, // kural 8
  spokenSquares: 3, // 1A madde 13 (Shorts)
  staticGap: 4, // kural 10, saniye
  yorRun: 4, // Shorts'ta art arda en fazla kaç cümle "-yor" ile biter (1A madde 10)
  yorShare: 60, // Shorts'ta "-yor" ile biten cümlelerin en yüksek yüzdesi
};

// 1A madde 17: abartı kelimeleri (ekleriyle: "efsanevi", "şoke", "inanılmazdı" ...)
const HYPE = /(^|[^\p{L}])(efsane\p{L}*|şok\p{L}*|inanılmaz\p{L}*|muhteşem\p{L}*|çılgın\p{L}*)/iu;
const SQUARE = /(^|[^\p{L}\p{N}])([a-h][1-8])(?![\p{N}])/gu;
// izleyiciye soru serbest (2026-12-30), yoruma çağrı değil (2026-12-14): "yorumlara yaz" gibi cümle olmaz
const COMMENT_BAIT = /(^|[^\p{L}])(yorum(lara|a|da|larda|unu|unuzu)?\s*(yaz|bırak|belirt|söyle)\p{L}*|yorumlara|yorumlarda|yorumda)/iu;
// sen dili: anlatıcı izleyiciye "sen" diye seslenir; "Beyaz/Siyah ..." ile başlayan özne cümlesi yerine "senin/rakibin"
const COLOR_SUBJECT = /^(beyaz|siyah)(\s|,|$)/iu;

function legacyIds(since = RULES_SINCE) {
  try {
    const md = fs.readFileSync(path.join(ROOT, 'GECMIS.md'), 'utf8');
    const ids = new Set();
    for (const m of md.matchAll(/^\|\s*\d+\s*\|\s*(\d{4}-\d{2}-\d{2})\s*\|\s*`([^`]+)`/gm)) {
      if (m[1] < since) ids.add(m[2]);
    }
    return ids;
  } catch {
    return new Set();
  }
}

function styleOf(script) {
  if (script.legacy === true) return 1;
  if (script.legacy === false) return 2;
  return legacyIds().has(script.id) ? 1 : 2;
}

function sentences(text) {
  return String(text || '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?…])\s+/).filter((s) => /[\p{L}\p{N}]/u.test(s));
}

function wordsOf(text) {
  return String(text || '').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
}

// geniş zaman ile biten cümle ("Kale d4'e geçer."); koşul cümleleri ("çekilirse ... çeker") olağandır
const AORIST_END = /(\p{L}+[aeıioöuü]r|\p{L}+(maz|mez))$/u;
const AORIST_OK = new Set(['var', 'bir', 'kadar', 'için', 'yer', 'birer', 'ister', 'beraber', 'berabere', 'öncekiler', 'diğer', 'gibiler',
  'kare', 'kareler', 'taşlar', 'piyonlar', 'şahlar', 'filler', 'atlar', 'kaleler', 'vezirler', 'hamleler', 'oyuncular', 'ustalar', 'yıllar', 'onlar', 'bunlar', 'şunlar']);
function isAorist(sentence) {
  const ws = wordsOf(sentence.replace(/[.!?…,;:"'’]+/g, ' '));
  const last = (ws[ws.length - 1] || '').toLocaleLowerCase('tr-TR');
  if (!AORIST_END.test(last) || /yor$/.test(last) || AORIST_OK.has(last) || /(lar|ler)$/.test(last)) return false;
  // koşul: "-se/-sa", "-ince/-ınca/-unca/-ünce" ile kurulan cümleler geniş zamanla biter
  return !ws.some((w) => /(s[ae]|[ıiuü]nc[ae]|d[ıiuü]kç[ae])$/u.test(w.toLocaleLowerCase('tr-TR')));
}

// "-yor" ile biten cümleler: şimdiki zaman doğrudur ama hepsi böyle biterse anlatım tekdüze olur
const YOR_END = /yor(um|sun|uz|sunuz|lar)?$/iu;

function rhythm(script) {
  const ends = (script.scenes || []).flatMap((scene) => sentences(scene.say))
    .map((s) => YOR_END.test(s.replace(/[^\p{L}\p{N}]+$/u, '')));
  let run = 0;
  const longest = ends.reduce((max, yor) => { run = yor ? run + 1 : 0; return Math.max(max, run); }, 0);
  return { longest, share: ends.length ? Math.round((100 * ends.filter(Boolean).length) / ends.length) : 0, count: ends.length };
}

function narrationChecks(script, out) {
  const style = styleOf(script);
  const portrait = script.layout !== 'landscape';
  const report = (i, msg) => {
    const text = `${i === null ? '' : `Sahne ${i + 1}: `}${msg} (anlatım kuralı)`;
    if (style >= 2) out.errors.push(text);
    else out.warnings.push(text);
  };
  const scenes = script.scenes || [];
  let squares = 0;

  scenes.forEach((scene, i) => {
    const say = scene.say || '';
    const skip = new Set(scene.lintOk || []);
    sentences(say).forEach((s, k) => {
      const n = wordsOf(s).length;
      if (n > LIMITS.sentenceWords) report(i, `cümle ${n} kelime, en fazla ${LIMITS.sentenceWords}: "${s}"`);
      if (portrait && i === 0 && k === 0 && n > LIMITS.firstSentenceWords) {
        report(i, `ilk cümle ${n} kelime, en fazla ${LIMITS.firstSentenceWords} (sonucu ya da çelişkiyi kısa söyle)`);
      }
      if (!skip.has('tense') && isAorist(s)) {
        out.warnings.push(`Sahne ${i + 1}: cümle geniş zamanla bitiyor: "${s}". Olay anlatılıyorsa şimdiki zaman kullan ("geçer" değil "geçiyor"); genel söz ya da sohbetse doğru (sahneye "lintOk": ["tense"])`);
      }
    });
    const feeling = duyguError(scene);
    if (feeling) report(i, feeling);
    const hype = say.match(HYPE);
    if (hype) report(i, `abartı kelimesi "${hype[2]}" (efsane, şok, inanılmaz, muhteşem, çılgın kullanılmaz)`);
    const bait = say.match(COMMENT_BAIT);
    if (bait) report(i, `yorum çağrısı yok ("${bait[2]}"); izleyici yoruma çağrılmaz`);
    if (style >= 2 && script.anlatim !== 'ucuncu') {
      sentences(say).filter((s) => COLOR_SUBJECT.test(s.trim())).forEach((s) => {
        out.warnings.push(`Sahne ${i + 1}: sen dili: "${s}" yerine izleyicinin tarafı "sen", karşı taraf "rakip" (bilerek üçüncü kişi anlatımsa senaryoya "anlatim": "ucuncu")`);
      });
    }
    if (portrait && /abone\s+ol/i.test(say)) report(i, 'sesli "abone ol" yok; kapanış yazısı videonun sonunda kendiliğinden çıkar');
    if (portrait && scene.cta && style >= 2) report(i, '"cta" sahnesi yok; video doruk anında biter, 1,5 sn kapanış yazısı kendiliğinden eklenir');
    squares += [...say.matchAll(SQUARE)].length;
  });

  if (portrait && squares > LIMITS.spokenSquares) {
    report(null, `anlatımda ${squares} kare adı sesli okunuyor, Short'ta en fazla ${LIMITS.spokenSquares} (notasyon zaten ekranda)`);
  }
  const { longest, share, count } = rhythm(script);
  if (portrait && style >= 2 && (longest > LIMITS.yorRun || (count >= 10 && share > LIMITS.yorShare))) {
    out.warnings.push(`anlatım tekdüze: cümlelerin %${share} kadarı "-yor" ile bitiyor, art arda en çok ${longest} (sınır %${LIMITS.yorShare} ve ${LIMITS.yorRun}); araya fiilsiz ya da emirli kısa cümle girsin`);
  }
  // sorunun cevabı videoda gelir: son cümle soru olamaz
  const spoken = scenes.flatMap((scene, i) => sentences(scene.say).map((s) => ({ i, s })));
  const last = spoken[spoken.length - 1];
  if (last && /\?/.test(last.s)) report(last.i, `video soruyla bitmez, cevabı videoda verilir: "${last.s}"`);
  return style;
}

// ---------- ekranda durgunluk (kural 10) ----------
// Görsel olaylar: hamleler, oklar, işaretli kareler, ışıklar, tehdit, afiş, efekt, bölüm/geri sarma geçişi.
// Altyazının değişmesi sayılmaz: tahtada ya da görselde bir şey olmalı.
function visualEvents(step) {
  const ev = [];
  step.moves.forEach((m) => ev.push(m.at));
  const at = (list, times) => list.forEach((_, k) => ev.push(step.t0 + (times && times[k] !== undefined ? times[k] : 0.05)));
  at(step.arrows, step.arrowsAt);
  at(step.beams, step.beamsAt);
  at(step.lanes, step.lanesAt);
  at(step.rings || [], step.ringsAt); // karede açılan halka (3B)
  if (step.highlights.length || step.spotlight.length || step.zoom || step.transition || step.image || step.tag) ev.push(step.t0);
  if (step.focus) ev.push(step.t0 + (step.focus.at ?? 0.3));
  // threatAt kare başına bir zaman listesi ya da tek sayı olabilir
  if (step.threat.length) {
    const ta = step.threatAt;
    if (Array.isArray(ta)) ta.forEach((v) => ev.push(step.t0 + v));
    else ev.push(step.t0 + (ta ?? 0));
  }
  if (step.coins) { // yağmur boyunca ekran hareketli: ilk sikkenin bırakılışı, ortası ve son iniş
    const at0 = step.t0 + (step.coins.at || 0);
    ev.push(at0, at0 + COIN.spread / 2, at0 + COIN.spread + COIN.fall);
  }
  if (step.coinsOff != null) ev.push(step.t0 + step.coinsOff);
  if (step.banner || step.fx.length) ev.push(step.t0 + 0.3);
  return ev;
}

function staticGaps(timeline, limit = LIMITS.staticGap) {
  const times = [0, ...timeline.steps.flatMap(visualEvents), timeline.contentEnd ?? timeline.duration].sort((a, b) => a - b);
  const gaps = [];
  for (let k = 1; k < times.length; k++) {
    if (times[k] - times[k - 1] > limit) gaps.push({ from: times[k - 1], to: times[k] });
  }
  return gaps;
}

// ---------- altyazı: kelime zamanları ----------
function syllables(word) {
  const w = word.toLocaleLowerCase('tr-TR');
  const v = (w.match(/[aeıioöuüâîû]/g) || []).length;
  const d = (w.match(/\d/g) || []).length; // "1497" → "bin dört yüz doksan yedi"
  return Math.max(1, v + d * 2);
}

function silences(file) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', 'silencedetect=noise=-38dB:d=0.12', '-f', 'null', '-']);
  if (r.status !== 0) throw new Error(`Ses dosyası okunamadı: ${file}`);
  const txt = String(r.stderr || '');
  const out = [];
  let start = null;
  for (const line of txt.split('\n')) {
    const s = line.match(/silence_start: ([\d.]+)/);
    const e = line.match(/silence_end: ([\d.]+)/);
    if (s) start = parseFloat(s[1]);
    if (e && start !== null) { out.push({ start, end: parseFloat(e[1]) }); start = null; }
  }
  if (start !== null) out.push({ start, end: Infinity });
  return out;
}

// Kelime başına { text, start, end } (sesin başından saniye). Cümle ve virgül sınırları sesteki duraklamalara
// oturtulur (önce cümle sonları), aradaki kelimeler hece sayısıyla paylaştırılır (Türkçede hece süresi düzenlidir).
function wordTimings(text, voFile, speech) {
  const sents = sentences(text).map(wordsOf).filter((w) => w.length);
  if (!sents.length) return [];
  // Whisper zamanları varsa (vo/<id>/NN.words.json, src/align.js) gerçek konuşma zamanları kullanılır
  const heard = voFile && require('./align').loadWords(voFile);
  if (heard) {
    const flat = sents.flatMap((ws, si) => ws.map((w) => ({ w, si })));
    const times = require('./align').alignedTimes(flat.map((x) => x.w), heard, syllables, speech);
    if (times) return flat.map((x, k) => ({ text: x.w, start: times[k].start, end: times[k].end, sentence: x.si }));
  }
  // bölümler: cümle sonunda ve virgülde biten kelime grupları
  const parts = [];
  sents.forEach((ws, si) => {
    let cur = [];
    ws.forEach((w, k) => {
      cur.push(w);
      if (k === ws.length - 1) { parts.push({ words: cur, si, end: 'sentence' }); cur = []; } else if (/[,;:]$/.test(w)) { parts.push({ words: cur, si, end: 'comma' }); cur = []; }
    });
  });
  let on = 0;
  let off = speech;
  let pauses = [];
  if (voFile) {
    silences(voFile).forEach((sl) => {
      if (sl.start <= 0.05) on = Math.max(on, sl.end);
      else if (sl.end === Infinity || sl.end >= speech - 0.05) off = Math.min(off, sl.start);
      else pauses.push(sl);
    });
    pauses = pauses.filter((p) => p.start > on && p.end < off);
  }
  const weight = (ws) => ws.reduce((a, w) => a + syllables(w), 0);
  const total = parts.reduce((a, p) => a + weight(p.words), 0);
  let acc = 0;
  const bounds = parts.slice(0, -1).map((p, k) => {
    acc += weight(p.words);
    return { k, kind: p.end, expect: on + ((off - on) * acc) / total, anchor: null };
  });
  // önce cümle sonları, sonra virgüller en yakın duraklamaya; sıralama bozulmaz
  const used = new Set();
  ['sentence', 'comma'].forEach((kind) => {
    bounds.filter((b) => b.kind === kind).forEach((b) => {
      const tol = kind === 'sentence' ? 1.2 : 0.6;
      const prev = bounds.slice(0, b.k).reverse().find((x) => x.anchor);
      const next = bounds.slice(b.k + 1).find((x) => x.anchor);
      let best = null;
      pauses.forEach((p, i) => {
        if (used.has(i)) return;
        const mid = (p.start + p.end) / 2;
        if (Math.abs(mid - b.expect) > tol) return;
        if (prev && p.start <= prev.anchor.next) return;
        if (next && p.end >= next.anchor.end) return;
        if (!best || Math.abs(mid - b.expect) < Math.abs(best.mid - b.expect)) best = { i, mid, p };
      });
      if (best) { used.add(best.i); b.anchor = { end: best.p.start, next: best.p.end }; }
    });
  });
  // bağlanmamış sınırlar: komşu bağlı sınırlar arasında hece oranıyla
  const fixed = [{ pos: 0, t: on }];
  let w0 = 0;
  const cum = parts.map((p) => (w0 += weight(p.words)));
  bounds.forEach((b) => { if (b.anchor) fixed.push({ pos: cum[b.k], t: b.anchor.end, next: b.anchor.next }); });
  fixed.push({ pos: total, t: off });
  const at = (pos) => {
    for (let i = 1; i < fixed.length; i++) {
      const a = fixed[i - 1];
      const z = fixed[i];
      if (pos <= z.pos) {
        const from = a.next ?? a.t;
        return from + ((z.t - from) * (pos - a.pos)) / Math.max(1e-6, z.pos - a.pos);
      }
    }
    return off;
  };
  const out = [];
  let pos = 0;
  parts.forEach((p, k) => {
    const b = bounds[k - 1];
    let t = k === 0 ? on : b && b.anchor ? b.anchor.next : at(pos);
    p.words.forEach((w) => {
      const end = at(pos + syllables(w));
      out.push({ text: w, start: t, end, sentence: p.si });
      pos += syllables(w);
      t = end;
    });
  });
  return out;
}

// Altyazı parçaları: en fazla 2 satır (~30 karakter/satır), cümle sonunda ve virgülde bölünür.
function chunkWords(words, maxChars = 30, maxLines = 2) {
  const chunks = [];
  let cur = [];
  let len = 0;
  const flush = () => { if (cur.length) chunks.push(cur); cur = []; len = 0; };
  words.forEach((w, k) => {
    const add = (cur.length ? 1 : 0) + w.text.length;
    if (cur.length && (len + add > maxChars * maxLines || w.sentence !== words[cur[0]].sentence)) flush();
    cur.push(k);
    len += (cur.length > 1 ? 1 : 0) + w.text.length;
    if (/[,;:]$/.test(w.text) && len > maxChars * 0.8) flush();
  });
  flush();
  return chunks;
}

module.exports = {
  syllables, legacyIds, COMMENT_BAIT, styleOf, narrationChecks, rhythm, staticGaps, wordTimings, chunkWords, sentences, isAorist, LIMITS, RULES_SINCE };
