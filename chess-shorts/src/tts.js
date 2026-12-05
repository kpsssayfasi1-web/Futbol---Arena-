// Turns narration lines into TTS-ready prompts: mood -> ElevenLabs v4 audio
// tag, chess squares -> Turkish spoken form ("c8" -> "ce sekiz").
const LETTERS = { a: 'a', b: 'be', c: 'ce', d: 'de', e: 'e', f: 'fe', g: 'ge', h: 'he' };
const DIGITS = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz'];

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
    .replace(/\b([a-h])([1-8])(?=$|[\s,.!?'’…:;])/g, (_, f, r) => `${LETTERS[f]} ${DIGITS[+r]}`)
    // join suffixes: "dört'e" -> "dörde" (t softens to d before a vowel), "iki'yi" -> "ikiyi"
    .replace(/dört['’]([aeıioöuü])/g, 'dörd$1')
    .replace(/(bir|iki|üç|dört|beş|altı|yedi|sekiz)['’]/g, '$1');
}

function ttsPrompt(scene) {
  if (scene.tts) return scene.tts; // hand-written override wins
  const tag = MOOD_TAG[scene.mood || 'neutral'];
  return `${tag ? tag + ' ' : ''}${speakSquares(scene.say || '')}`.trim();
}

module.exports = { ttsPrompt, speakSquares, MOOD_TAG };

if (require.main === module) {
  const script = require(require('path').resolve(process.argv[2]));
  script.scenes.forEach((s, i) => console.log(`${String(i + 1).padStart(2, '0')}\t${ttsPrompt(s)}`));
}
