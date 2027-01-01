// Turns narration lines into TTS-ready prompts: mood -> ElevenLabs v4 audio
// tag, chess squares -> Turkish spoken form ("c8" -> "ce sekiz").
const LETTERS = { a: 'a', b: 'be', c: 'ce', d: 'de', e: 'e', f: 'fe', g: 'ge', h: 'he' };
const DIGITS = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz'];

// Calm narrator (older scripts): warm and steady; mood only tints the delivery.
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

// Minimal narrator (default since 2026-12-06): a little feeling, never much.
// At most one light tag per line; no whispering ([softly]) and no excitement
// ([excited], [dramatically]). Neutral lines get no tag at all.
const MINIMAL_TAG = {
  neutral: '',
  smile: '[warmly]',
  excited: '[warmly]',
  shock: '[curious]',
  think: '[curious]',
  smug: '[warmly]',
  worried: '[serious]',
  sad: '[serious]',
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

// Styles:
//   minimal (default): one light tag per line (MINIMAL_TAG), calm text
//   plain: no tags at all
//   calm: older soft tags, includes [softly]; kept for older scripts
//   energetic: the old excited style
const STYLES = ['minimal', 'plain', 'calm', 'energetic'];

// Light feelings a script may ask for by hand (30 December 2026): "duygu" on a scene puts one tag before its
// sentence number "duyguAt" (1 = first, the default). Used instead of the mood tag; same list as the long videos.
const DUYGU = ['warmly', 'curious', 'serious', 'slightly amused'];

function duyguError(scene) {
  if (scene.duygu === undefined) return null;
  if (!DUYGU.includes(scene.duygu)) return `izinsiz duygu etiketi "${scene.duygu}" (${DUYGU.join(', ')})`;
  const count = spokenSentences(scene.say).length;
  const at = scene.duyguAt ?? 1;
  return Number.isInteger(at) && at >= 1 && at <= count ? null : `duyguAt ${at}: sahnede ${count} cümle var`;
}

function spokenSentences(text) {
  return String(text || '').trim().split(/(?<=[.!?…])\s+/);
}

function withDuygu(scene) {
  const error = duyguError(scene);
  if (error) throw new Error(error);
  const at = scene.duyguAt ?? 1;
  return spokenSentences(calmText(speakSquares(scene.say)))
    .map((s, k) => (k === at - 1 ? `[${scene.duygu}] ${s}` : s)).join(' ');
}

// The whole narration as one text for ElevenLabs; a new paragraph starts at every scene with a "tag".
function fullText(script) {
  return script.scenes.map((s, i) => (i === 0 ? '' : s.tag ? '\n\n' : ' ') + ttsPrompt(s, script.style)).join('');
}

function ttsPrompt(scene, style = 'minimal') {
  if (scene.tts) return scene.tts; // hand-written override wins
  if (scene.duygu !== undefined && style === 'minimal') return withDuygu(scene);
  const text = speakSquares(scene.say || '');
  if (style === 'energetic') {
    const tag = MOOD_TAG[scene.mood || 'neutral'];
    return `${tag ? tag + ' ' : ''}${text}`.trim();
  }
  if (style === 'plain') return calmText(text).trim();
  const tag = (style === 'calm' ? CALM_TAG : MINIMAL_TAG)[scene.mood || 'neutral'];
  return `${tag ? tag + ' ' : ''}${calmText(text)}`.trim();
}

// ElevenLabs settings for the channel narrator (see FORMATLAR.md).
const VOICE_ID = 'vwmWyMlmlJtiiXeCVRKn';
const MODEL_ID = 'eleven_v4';

// Writes vo/<id>/NN.mp3 for every scene that has no voice file yet: one take per scene.
// Uses curl so the HTTPS proxy and its injected key are honoured.
function generate(script, root) {
  const fs = require('fs');
  const path = require('path');
  const { execFileSync } = require('child_process');
  const id = script.id;
  const dir = path.join(root, 'vo', id);
  fs.mkdirSync(dir, { recursive: true });
  script.scenes.forEach((scene, i) => {
    const file = path.join(dir, `${String(i + 1).padStart(2, '0')}.mp3`);
    if (fs.existsSync(file) && fs.statSync(file).size > 0) return;
    const body = JSON.stringify({ text: ttsPrompt(scene, script.style), model_id: MODEL_ID });
    const code = execFileSync('curl', ['-s', '-o', file, '-w', '%{http_code}', '-X', 'POST',
      `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`,
      '-H', `xi-api-key: ${process.env.ELEVENLABS_API_KEY || 'proxy'}`, '-H', 'Content-Type: application/json',
      '--data-binary', '@-'], { input: body }).toString();
    if (code !== '200') {
      const msg = fs.readFileSync(file, 'utf8').slice(0, 300);
      fs.unlinkSync(file);
      throw new Error(`Sahne ${i + 1}: ElevenLabs ${code} döndü: ${msg}`);
    }
    console.log(`${path.relative(root, file)} hazır`);
  });
}

module.exports = { ttsPrompt, fullText, duyguError, DUYGU, speakSquares, calmText, generate, MOOD_TAG, CALM_TAG, MINIMAL_TAG, STYLES, VOICE_ID, MODEL_ID };

// Usage: node src/tts.js scripts/<id>.json [--generate | --tek]   (--tek: tek parça metin)
if (require.main === module) {
  const path = require('path');
  const script = require(path.resolve(process.argv[2]));
  if (process.argv.includes('--generate')) generate(script, path.join(__dirname, '..'));
  else if (process.argv.includes('--tek')) console.log(fullText(script));
  else script.scenes.forEach((s, i) => console.log(`${String(i + 1).padStart(2, '0')}\t${ttsPrompt(s, script.style)}`));
}
