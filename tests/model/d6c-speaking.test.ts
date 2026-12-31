// Stage D6c logic tests: English C1 "30 saniye konuş" (6 tasks, 12 recordings), the two approved samples, every level has
// tasks now (30 in all), no new key.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { SPEAKING, taskById, taskLevels, tasksOf } from '../../src/speaking/speaking.ts';
import { TASK_SECONDS, modelWordCount } from '../../src/speaking/speaking-types.ts';
import { APP_STORAGE_KEYS } from '../../src/storage-keys.ts';
import { audioPath } from '../../src/listening/listening-types.ts';
import { LEVELS } from '../../src/languages.ts';

const C = tasksOf('en', 'C1');
const APPROVED_C1_1 = 'It’s often said that artificial intelligence will make students lazy, and I think there’s some truth in that. If a chatbot writes your essay, you obviously learn very little. Having said that, I’d argue the tool itself isn’t the problem; it’s how we use it. Used wisely, it can explain a difficult idea in five different ways until it finally makes sense. So rather than banning it, schools should teach students when to rely on it, and when to think for themselves.';
const APPROVED_C1_2 = 'To me, success isn’t really about money or fame, although I admit that’s what most people picture first. I’d define it as getting better at something that genuinely matters to you. Take my grandmother, for instance. She never had a career, but she learned to read at sixty, and I can’t think of anyone more successful. Of course, society tends to measure success by results we can see. Personally, though, I think effort and growth deserve far more credit than they get.';

test('6 C1 tasks last; every level has 6 tasks (30); ids saved (never rename); no new key; German waits', () => {
  assert.deepEqual(C.map((t) => t.id), [1, 2, 3, 4, 5, 6].map((n) => `en-c1-speak-${n}`));
  assert.deepEqual(SPEAKING.en.slice(24).map((t) => t.id), C.map((t) => t.id));
  assert.equal(SPEAKING.en.length, 30);
  assert.deepEqual(taskLevels('en'), [...LEVELS]);
  for (const level of LEVELS) assert.equal(tasksOf('en', level).length, 6, level);
  assert.equal(SPEAKING.de.length, 0);
  assert.equal(APP_STORAGE_KEYS.length, 7); // H4: writing:v1 (teacher approved)
  assert.equal(taskById('en-c1-speak-4')?.title, 'Bir sözü yorumla');
});

test('the two approved samples are kept word for word', () => {
  const [one, two] = C;
  assert.equal(one.title, 'Yapay zekâ ve öğrenme');
  assert.deepEqual(one.phrases, ['It’s often said that …', 'There’s some truth in that.', 'Having said that, I’d argue …', 'Rather than …, we should …']);
  assert.equal(one.model.text, APPROVED_C1_1);
  assert.equal(one.model.voice, 'af_heart');
  assert.equal(two.title, 'Başarı nedir?');
  assert.equal(two.task, 'Sence başarı nedir? Kendi tanımını yap, bir örnekle açıkla ve toplumun bakışıyla karşılaştır.');
  assert.equal(two.model.text, APPROVED_C1_2);
  assert.equal(two.model.voice, 'bm_daniel');
});

test('every C1 task: Turkish task, 4–5 phrases, 70–90 words, six voices, nothing repeated', () => {
  for (const t of C) {
    assert.ok(t.task.endsWith('.') || t.task.endsWith('?'), t.id);
    assert.ok(t.phrases.length >= 4 && t.phrases.length <= 5, t.id);
    const words = modelWordCount(t);
    assert.ok(words >= 70 && words <= 90, `${t.id}: ${words} words`);
    assert.ok(!/\b(Ms|Dr|Mr|Mrs)\b|p\.m\.|a\.m\./.test(t.model.text), t.id);
    assert.ok(!t.model.text.includes("'"), `${t.id}: use ’`);
  }
  assert.equal(new Set(C.map((t) => t.model.voice)).size, 6);
  assert.equal(new Set(SPEAKING.en.map((t) => t.title)).size, 30);
  assert.equal(new Set(SPEAKING.en.map((t) => t.model.text)).size, 30);
});

test('both recordings of every C1 task, the natural one under 30 seconds; 60 speaking recordings in all', () => {
  for (const t of C) {
    for (const speed of ['slow', 'natural'] as const) {
      const file = `public/${audioPath(t.id, speed)}`;
      assert.ok(existsSync(file), file);
      const seconds = statSync(file).size / 5000;
      assert.ok(seconds > 20 && seconds < (speed === 'natural' ? TASK_SECONDS : 33), `${file}: about ${seconds.toFixed(1)} s`);
    }
  }
  assert.equal(readdirSync('public/audio/en').filter((f) => /-c1-speak-/.test(f)).length, 12);
  assert.equal(readdirSync('public/audio/en').filter((f) => f.includes('-speak-')).length, 60);
});
