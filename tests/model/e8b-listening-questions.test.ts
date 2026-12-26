// Stage E8b: every English B2–C1 listening track has 6 questions (3 older + 3 new, teacher's choice A, same page), so now
// all 60 English tracks have 6. The older three keep their options and answer places; the new ones follow the same rules.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LISTENING, MORE_QUESTIONS } from '../../src/listening/listening.ts';
import { EN_LISTENING_MORE_B2_C1 } from '../../src/listening/en-questions-more-b2-c1.ts';

const upper = LISTENING.en.filter((t) => ['B2', 'C1'].includes(t.level));

test('B2–C1: 20 tracks with 6 questions each (60 new); all 50 English tracks now have 6 (150 new)', () => {
  assert.equal(upper.length, 20);
  assert.equal(Object.keys(EN_LISTENING_MORE_B2_C1).length, 20);
  for (const id of Object.keys(EN_LISTENING_MORE_B2_C1)) assert.ok(upper.some((t) => t.id === id), id);
  for (const t of LISTENING.en) assert.equal(t.questions.length, 6, t.id);
  assert.equal(Object.values(MORE_QUESTIONS).flat().length, 150);
});

test('new questions: a question mark, 4 different options, Turkish explanation that never names a letter, typographic apostrophes', () => {
  for (const [id, qs] of Object.entries(EN_LISTENING_MORE_B2_C1)) {
    assert.equal(qs.length, 3, id);
    for (const q of qs) {
      assert.ok(q.prompt.endsWith('?'), `${id}: ${q.prompt}`);
      assert.equal(new Set(q.options).size, 4, `${id}: ${q.prompt}`);
      assert.match(q.explanation, /[çğıöşüÇĞİÖŞÜ]/, `${id}: Turkish`);
      assert.doesNotMatch(q.explanation, /(^|[\s(“"])[A-D](\)| şık| seçene)|(^|\s)şık/, `${id}: names a letter`);
      assert.ok(![q.prompt, ...q.options, q.explanation].some((s) => s.includes("'")), `${id}: straight apostrophe`);
    }
  }
});

test('no new question repeats a question of the same track', () => {
  for (const t of upper) assert.equal(new Set(t.questions.map((q) => q.prompt.toLowerCase())).size, 6, t.id);
});

test('the correct option is the first source option; answers spread over A–D; the older three are unchanged', () => {
  const positions = new Map<number, number>();
  for (const t of upper) {
    t.questions.slice(3).forEach((q, i) => {
      assert.equal(q.options[q.answer], EN_LISTENING_MORE_B2_C1[t.id][i].options[0], `${t.id} ${i + 4}`);
      positions.set(q.answer, (positions.get(q.answer) ?? 0) + 1);
    });
  }
  assert.deepEqual([...positions.keys()].sort(), [0, 1, 2, 3]);
  assert.ok(Math.min(...positions.values()) >= 12, JSON.stringify([...positions]));
  const forget = LISTENING.en.find((t) => t.id === 'en-b2-listen-1')!;
  assert.equal(forget.questions[0].options[forget.questions[0].answer], 'We forget much new information within a day.');
});
