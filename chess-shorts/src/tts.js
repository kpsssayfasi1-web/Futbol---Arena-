// Turns narration lines into TTS-ready prompts: mood -> ElevenLabs v4 audio
// tag, chess squares -> Turkish spoken form ("c8" -> "ce sekiz").
const LETTERS = { a: 'a', b: 'be', c: 'ce', d: 'de', e: 'e', f: 'fe', g: 'ge', h: 'he' };
const DIGITS = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz'];

// Calm narrator (default): warm and steady; mood only tints the delivery.
const CALM_TAG = {
  neutral: '[calmly]',
  smile: '[warmly]',
  excited: '[warmly]',
  shock: '[curious]',
  think: '[curious] [softly]',
  smug: '[warmly]',
  worried: '[softly]',
  sad: '[softly]',
};

// Energetic style (the old one), kept for scripts that ask for it.
const MOOD_TAG = {
  neutral: '',
  smile: '[warmly]',
  excited: '[excited]',
  shock: '[surprised] [dramatically]',
  think: '[curious]',
  smug: '[mischievously]',
  worried: '[nervous]',
  sad: '[disappointed]',
};

function speakSquares(text) {
  return text
    // a lone file letter: "h dosyası" -> "he dosyası", "b piyonuyla" -> "be piyonuyla"
    .replace(/\b([a-h])(?= (dosya|piyon))/g, (_, f) => LETTERS[f])
    .replace(/\b([a-h])([1-8])(?=$|[\s,.!?'’…:;])/g, (_, f, r) => `${LETTERS[f]} ${DIGITS[+r]}`)
    // join suffixes: "dört'e" -> "dörde" (t softens to d before a vowel), "iki'yi" -> "ikiyi"
    .replace(/dört['’]([aeıioöuü])/g, 'dörd$1')
    .replace(/(bir|iki|üç|dört|beş|altı|yedi|sekiz)['’]/g, '$1');
}

// Calm delivery: no shouting (! -> .), no ALL-CAPS emphasis.
function calmText(text) {
  return text
    .replace(/!+/g, '.')
    .replace(/\b([A-ZÇĞİÖŞÜ]{2,})\b/g, (w) => w[0] + w.slice(1).toLocaleLowerCase('tr-TR'));
}

function ttsPrompt(scene, style = 'calm') {
  if (scene.tts) return scene.tts; // hand-written override wins
  const calm = style !== 'energetic';
  const tag = (calm ? CALM_TAG : MOOD_TAG)[scene.mood || 'neutral'];
  const text = speakSquares(scene.say || '');
  return `${tag ? tag + ' ' : ''}${calm ? calmText(text) : text}`.trim();
}

module.exports = { ttsPrompt, speakSquares, calmText, MOOD_TAG, CALM_TAG };

if (require.main === module) {
  const script = require(require('path').resolve(process.argv[2]));
  script.scenes.forEach((s, i) => console.log(`${String(i + 1).padStart(2, '0')}\t${ttsPrompt(s, script.style)}`));
}
