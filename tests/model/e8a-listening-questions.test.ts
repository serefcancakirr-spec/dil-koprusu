// Stage E8a: every English A1–B1 listening track has 6 questions (3 older + 3 new, teacher's choice A, same page); B2–C1
// keep 3 until E8b. The older three keep their options and answer places; the new ones follow the same rules.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LISTENING, MORE_QUESTIONS } from '../../src/listening/listening.ts';
import { EN_LISTENING_MORE_A1_B1 } from '../../src/listening/en-questions-more-a1-b1.ts';
import { APP_STORAGE_KEYS } from '../../src/storage-keys.ts';

const lower = LISTENING.en.filter((t) => ['A1', 'A2', 'B1'].includes(t.level));
const upper = LISTENING.en.filter((t) => ['B2', 'C1'].includes(t.level));

test('A1–B1: 30 tracks with 6 questions each (90 new); B2–C1 still 3', () => {
  assert.equal(lower.length, 30);
  assert.equal(Object.keys(EN_LISTENING_MORE_A1_B1).length, 30);
  assert.equal(Object.values(MORE_QUESTIONS).flat().length, 90);
  for (const t of lower) assert.equal(t.questions.length, 6, t.id);
  for (const t of upper) assert.equal(t.questions.length, 3, t.id);
  for (const id of Object.keys(MORE_QUESTIONS)) assert.ok(lower.some((t) => t.id === id), id);
});

test('new questions: a question mark, 4 different options, Turkish explanation that never names a letter, typographic apostrophes', () => {
  for (const [id, qs] of Object.entries(EN_LISTENING_MORE_A1_B1)) {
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
  for (const t of lower) {
    const prompts = t.questions.map((q) => q.prompt.toLowerCase());
    assert.equal(new Set(prompts).size, 6, t.id);
  }
});

test('the correct option is the first source option; answers spread over A–D; the older three are unchanged', () => {
  const positions = new Map<number, number>();
  for (const t of lower) {
    t.questions.slice(3).forEach((q, i) => {
      assert.equal(q.options[q.answer], MORE_QUESTIONS[t.id][i].options[0], `${t.id} ${i + 4}`);
      positions.set(q.answer, (positions.get(q.answer) ?? 0) + 1);
    });
  }
  assert.deepEqual([...positions.keys()].sort(), [0, 1, 2, 3]);
  assert.ok(Math.min(...positions.values()) >= 18, JSON.stringify([...positions]));
  assert.deepEqual(LISTENING.en[0].questions.slice(0, 3).map((q) => q.answer), [1, 0, 3]);
});

test('the approved samples are in the app as approved; no new storage key', () => {
  const canteen = LISTENING.en.find((t) => t.id === 'en-a1-listen-1')!;
  assert.equal(canteen.questions[3].prompt, 'Which food is NOT on the menu today?');
  assert.equal(canteen.questions[4].options[canteen.questions[4].answer], 'He is giving Mrs Green the money.');
  const summer = LISTENING.en.find((t) => t.id === 'en-b1-listen-1')!;
  assert.equal(summer.questions[5].options[summer.questions[5].answer], 'Relieved, because he now has a plan');
  assert.ok(!APP_STORAGE_KEYS.some((k) => /question/.test(k)));
});
