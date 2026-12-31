// Stage E4: the English placement test has 30 questions, 6 per level (2 grammar, 2 vocabulary, 2 reading).
// Teacher chose 4 of 6 to pass a level; the test stops after a level with fewer than 3 correct.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/languages.ts';
import { PLACEMENT_EN } from '../../src/placement/placement-en.ts';
import { PLACEMENT } from '../../src/placement/placement.ts';
import { MAX_PER_LEVEL, finalCounts, isFinished, rulesFor, rulesOf, suggestedLevel, type Answer } from '../../src/placement/placement-model.ts';
import { parseProfile } from '../../src/profile/profile-model.ts';
import { APP_STORAGE_KEYS } from '../../src/storage-keys.ts';

const qs = PLACEMENT.en;
const { pass } = rulesOf(qs);
function answersFor(perLevel: number[]): Answer[] {
  return perLevel.flatMap((correct, li) => [0, 1, 2, 3, 4, 5].map((k) => (k < correct ? qs[li * 6 + k].answer : null)));
}

test('30 English questions; the 20 older ones keep their ids and come first in each level; 2 of each skill per level', () => {
  assert.equal(qs.length, 30);
  for (const level of LEVELS) {
    const ids = qs.filter((q) => q.level === level).map((q) => q.id);
    assert.deepEqual(ids, [1, 2, 3, 4, 5, 6].map((n) => `en-${level.toLowerCase()}-${n}`));
    for (const skill of ['grammar', 'vocabulary', 'reading']) assert.equal(PLACEMENT_EN.filter((q) => q.level === level && q.skill === skill).length, 2, `${level} ${skill}`);
  }
});

test('the approved new questions, word for word (first one and last one)', () => {
  const first = PLACEMENT_EN.find((q) => q.id === 'en-a1-5')!;
  assert.equal(first.prompt, 'My grandmother is my mother’s ____.');
  assert.deepEqual(first.options, ['mother', 'sister', 'daughter', 'aunt']);
  const last = PLACEMENT_EN.find((q) => q.id === 'en-c1-6')!;
  assert.equal(last.prompt, 'What do the sceptics suggest?');
  assert.equal(last.options[0], 'The benefits may not justify the cost.');
});

test('rules: 6 per level → pass 4, stop below 3; 4 per level (German, D2) → pass 3, stop below 2', () => {
  assert.deepEqual(rulesOf(qs), { perLevel: 6, pass: 4, stopBelow: 3 });
  assert.deepEqual(rulesOf(PLACEMENT.de), { perLevel: 4, pass: 3, stopBelow: 2 });
  assert.throws(() => rulesFor(5));
});

test('all correct → C1 after 30 questions', () => {
  const a = answersFor([6, 6, 6, 6, 6]);
  assert.ok(!isFinished(qs, a.slice(0, 29)));
  assert.ok(isFinished(qs, a));
  assert.deepEqual(finalCounts(qs, a), [6, 6, 6, 6, 6]);
  assert.equal(suggestedLevel(finalCounts(qs, a), pass), 'C1');
});

test('4 of 6 passes a level, 3 does not but the test goes on, 2 stops it', () => {
  const a = answersFor([6, 4, 3, 2]);
  assert.ok(!isFinished(qs, a.slice(0, 18)), '3 correct in B1 does not stop the test');
  assert.ok(isFinished(qs, a), '2 correct in B2 stops it');
  assert.deepEqual(finalCounts(qs, a), [6, 4, 3, 2, null]);
  assert.equal(suggestedLevel(finalCounts(qs, a), pass), 'A2');
});

test('a gap keeps the suggestion below it; nothing known stops after A1', () => {
  assert.equal(suggestedLevel([5, 3, 6, 6, 4], pass), 'A1');
  const a = answersFor([2]);
  assert.ok(isFinished(qs, a));
  assert.deepEqual(finalCounts(qs, a), [2, null, null, null, null]);
  assert.equal(suggestedLevel(finalCounts(qs, a), pass), 'A1');
});

test('saved counts: up to 6 are readable now, older results (out of 4) still are; no new storage key', () => {
  assert.equal(MAX_PER_LEVEL, 6);
  const profile = (counts: unknown) => JSON.stringify({ version: 1, current: 'en', languages: { en: { level: 'B1', source: 'test', testedAt: '2026-12-01', counts } } });
  assert.equal(parseProfile(profile([6, 6, 4, 2, null])).status, 'ok');
  assert.equal(parseProfile(profile([4, 4, 3, 1, null])).status, 'ok');
  assert.equal(parseProfile(profile([7, 4, 3, 1, null])).status, 'unreadable');
  assert.equal(APP_STORAGE_KEYS.length, 7); // H4: writing:v1 (teacher approved)
});
