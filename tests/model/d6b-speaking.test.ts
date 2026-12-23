// Stage D6b logic tests: English B1–B2 "30 saniye konuş" (12 tasks, 24 recordings), the two approved samples, no new key.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { SPEAKING, taskById, taskLevels, tasksOf } from '../../src/speaking/speaking.ts';
import { TASK_SECONDS, modelWordCount } from '../../src/speaking/speaking-types.ts';
import { APP_STORAGE_KEYS } from '../../src/storage-keys.ts';
import { audioPath } from '../../src/listening/listening-types.ts';

const B = SPEAKING.en.filter((t) => t.level === 'B1' || t.level === 'B2');
const APPROVED_B1_1 = 'I’ll never forget the day I went camping with my cousins last summer. At first, everything went wrong. It started raining as soon as we arrived, and we had put our tent in the wrong place. But then the family next to us invited us into their big tent, and we played card games until midnight. The best part was waking up to a clear blue sky. Looking back, the rain actually made it more fun.';
const APPROVED_B2_1 = 'Some people think homework should be banned, but I don’t completely agree. On the one hand, too much homework can be stressful, and it leaves students with little time for sport or rest. On the other hand, a small amount of homework helps us remember what we learned in class. In my opinion, the real problem is not homework itself, but how much we get. If teachers gave shorter, more useful tasks, most students would be happy to do them.';

test('6 B1 and 6 B2 tasks after A1–A2; ids saved (never rename); C1 comes in D6c; no new key', () => {
  assert.deepEqual(B.map((t) => t.id), [
    ...[1, 2, 3, 4, 5, 6].map((n) => `en-b1-speak-${n}`),
    ...[1, 2, 3, 4, 5, 6].map((n) => `en-b2-speak-${n}`),
  ]);
  assert.deepEqual(SPEAKING.en.slice(12).map((t) => t.id), B.map((t) => t.id));
  assert.deepEqual(taskLevels('en'), ['A1', 'A2', 'B1', 'B2']);
  assert.equal(tasksOf('en', 'C1').length, 0);
  assert.equal(SPEAKING.de.length, 0);
  assert.equal(APP_STORAGE_KEYS.length, 6, 'speaking:v1 from D6a, nothing new');
  assert.equal(taskById('en-b2-speak-5')?.title, 'Bir günlüğüne belediye başkanı');
});

test('the two approved samples are kept word for word', () => {
  const b1 = taskById('en-b1-speak-1')!;
  assert.equal(b1.title, 'Unutamadığın bir gün');
  assert.equal(b1.task, 'Unutamadığın bir günü anlat: ne oldu, kiminle birlikteydin ve neden unutamıyorsun?');
  assert.deepEqual(b1.phrases, ['I’ll never forget the day …', 'At first, … but then …', 'The best part was …', 'Looking back, …']);
  assert.equal(b1.model.text, APPROVED_B1_1);
  assert.equal(b1.model.voice, 'af_sky');
  const b2 = taskById('en-b2-speak-1')!;
  assert.equal(b2.title, 'Ödevler kaldırılmalı mı?');
  assert.deepEqual(b2.phrases, ['Some people think …, but I …', 'On the one hand, …', 'On the other hand, …', 'In my opinion, …', 'If …, … would …']);
  assert.equal(b2.model.text, APPROVED_B2_1);
  assert.equal(b2.model.voice, 'af_sarah');
});

test('every task: Turkish task, 4–5 phrases, 60–85 words, six voices per level, nothing repeated', () => {
  for (const t of B) {
    assert.ok(t.task.endsWith('.') || t.task.endsWith('?'), t.id);
    assert.ok(t.phrases.length >= 4 && t.phrases.length <= 5, t.id);
    const words = modelWordCount(t);
    assert.ok(words >= 60 && words <= 85, `${t.id}: ${words} words`);
    assert.ok(!/\b(Ms|Dr|Mr|Mrs)\b|p\.m\.|a\.m\./.test(t.model.text), t.id);
    assert.ok(!t.model.text.includes("'"), `${t.id}: use ’`);
  }
  for (const level of ['B1', 'B2'] as const) {
    assert.equal(new Set(tasksOf('en', level).map((t) => t.model.voice)).size, 6, level);
  }
  const all = SPEAKING.en;
  assert.equal(new Set(all.map((t) => t.title)).size, all.length);
  assert.equal(new Set(all.map((t) => t.model.text)).size, all.length);
});

test('both recordings of every B1–B2 task, the natural one under 30 seconds', () => {
  for (const t of B) {
    for (const speed of ['slow', 'natural'] as const) {
      const file = `public/${audioPath(t.id, speed)}`;
      assert.ok(existsSync(file), file);
      const seconds = statSync(file).size / 5000;
      assert.ok(seconds > 15 && seconds < (speed === 'natural' ? TASK_SECONDS : 32), `${file}: about ${seconds.toFixed(1)} s`);
    }
  }
  assert.equal(readdirSync('public/audio/en').filter((f) => /-b[12]-speak-/.test(f)).length, 24);
  assert.equal(readdirSync('public/audio/en').filter((f) => f.includes('-speak-')).length, 48);
});
