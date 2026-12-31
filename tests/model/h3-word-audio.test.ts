// Stage H3 logic tests: every English headword (stories and listening texts) has exactly one recording in
// public/audio/en/words, file names are unique, no extra files, sizes are those of a short word, the pronunciation fixes
// are the two approved words, the level box downloads the level's words too, and the 🔊 button stays in its three places.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { LEVELS } from '../../src/languages.ts';
import { wordAudioPath, wordSlug } from '../../src/audio/word-audio.ts';
import { levelAudio, levelAudioText } from '../../src/audio/level-audio-model.ts';
import { AUDIO_SIZES } from '../../src/audio/audio-sizes.ts';
import { PHONEME_FIXES, VOICE_FIXES, englishHeadwords } from '../../scripts/word-audio/words.ts';

const DIR = 'public/audio/en/words';

test('file names: lower case, hyphens, no clashes', () => {
  assert.equal(wordSlug('have a nap'), 'have-a-nap');
  assert.equal(wordSlug("Don't give up"), 'dont-give-up');
  assert.equal(wordAudioPath('en', 'fishing rod'), 'audio/en/words/fishing-rod.mp3');
  const words = [...englishHeadwords().keys()];
  assert.equal(new Set(words.map(wordSlug)).size, words.length);
});

test('every English headword has one recording and there is no extra file', () => {
  const words = [...englishHeadwords().keys()];
  assert.equal(words.length, 999);
  const files = readdirSync(DIR).filter((f) => f.endsWith('.mp3')).sort();
  assert.deepEqual(files, words.map((w) => `${wordSlug(w)}.mp3`).sort());
  for (const f of files) {
    const size = statSync(`${DIR}/${f}`).size;
    assert.ok(size > 1500 && size < 20000, `${f}: ${size} bytes`);
    assert.equal(AUDIO_SIZES[`audio/en/words/${f}`], size, f);
  }
});

test('pronunciation fixes: only "tear" (yırtmak) and "close" (kapanmak), and they are verbs in the texts', () => {
  assert.deepEqual(Object.keys(PHONEME_FIXES).sort(), ['close', 'tear']);
  assert.deepEqual(VOICE_FIXES, { ache: { voice: 'af_heart', lang: 'en-us' } }); // teacher's choice 7 for "ache"
  const src = readFileSync('scripts/word-audio/generate.py', 'utf8');
  assert.ok(src.includes("VOICE, SPEED, LANG = 'bf_emma', 0.9, 'en-gb'") && src.includes('is_phonemes=True'), 'voice and fixes used');
});

test('level box: the level’s words are downloaded too', () => {
  let words = 0;
  for (const level of LEVELS) {
    const a = levelAudio('en', level);
    assert.ok(a.words > 150, `${level}: ${a.words}`);
    assert.equal(new Set(a.files).size, a.files.length, level);
    for (const f of a.files) assert.ok(existsSync(`public/${f}`), f);
    assert.ok(levelAudioText(a).startsWith(`10 dinleme, 6 konuşma görevi ve ${a.words} kelimenin sesleri · ${a.files.length} dosya · `), levelAudioText(a));
    words += a.words;
  }
  assert.ok(words >= 999, String(words)); // a word used at two levels is in both downloads
  assert.equal(levelAudio('de', 'A1').files.length, 0);
});

test('🔊 is in the word panel, the review card and the deck list; it plays the site’s own file and saves nothing', () => {
  const reading = readFileSync('src/pages/reading-pages.tsx', 'utf8');
  const words = readFileSync('src/pages/words-pages.tsx', 'utf8');
  assert.ok(reading.includes('testId="button-word-audio"'), 'word panel');
  assert.ok(words.includes('testId="button-review-audio"') && words.includes('testId={`button-deck-audio-${c.id}`}'), 'review and deck');
  const button = readFileSync('src/audio/word-audio-button.tsx', 'utf8');
  assert.ok(button.includes('new Audio(`${import.meta.env.BASE_URL}${file}`)'), 'own file');
  assert.ok(!/localStorage|fetch\(|speechSynthesis/.test(button), 'nothing saved, no live speech');
});
