// Stage D2: the placement tests and their rules. Since Stage E4 the English test has 30 questions (6 per level, rules in
// e4-placement-30.test.ts); the D2 rules (4 per level: pass 3, stop below 2) are checked here with the hidden German test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, PLACEMENT_PUBLISHED } from '../../src/languages.ts';
import { PLACEMENT_DE } from '../../src/placement/placement-de.ts';
import { PLACEMENT_EN } from '../../src/placement/placement-en.ts';
import { PLACEMENT } from '../../src/placement/placement.ts';
import { finalCounts, isFinished, suggestedLevel, type Answer, type Question } from '../../src/placement/placement-model.ts';

for (const [name, source, per] of [['English', PLACEMENT_EN, 6], ['German', PLACEMENT_DE, 4]] as const) {
  test(`${name}: ${per * 5} questions, ${per} per level, unique ids and prompts, 4 different options`, () => {
    assert.equal(source.length, per * 5);
    for (const level of LEVELS) assert.equal(source.filter((q) => q.level === level).length, per, level);
    assert.equal(new Set(source.map((q) => q.id)).size, per * 5);
    assert.equal(new Set(source.map((q) => q.prompt + (q.text ?? ''))).size, per * 5);
    for (const q of source) {
      assert.equal(new Set(q.options).size, 4, q.id);
      assert.ok(q.id.startsWith(`${name === 'English' ? 'en' : 'de'}-${q.level.toLowerCase()}-`), q.id);
      if (q.skill === 'reading') assert.ok(q.text, `${q.id} reading needs a text`);
    }
  });

  test(`${name}: explanations are Turkish and never name an option by its letter`, () => {
    for (const q of source) {
      assert.ok(q.explanation.length > 30, q.id);
      assert.ok(!/\b(şık|seçenek)\s*[A-D]\b|\b[A-D]\s*(şıkkı|seçeneği)\b|\(([A-D])\)/i.test(q.explanation), q.id);
      assert.ok(/[çğıöşü]/i.test(q.explanation), `${q.id} explanation should be Turkish`);
    }
  });

  test(`${name}: correct answers end up spread over A–D`, () => {
    const qs = PLACEMENT[name === 'English' ? 'en' : 'de'];
    const places = [0, 0, 0, 0];
    for (const q of qs) {
      places[q.answer] += 1;
      assert.equal(q.options[q.answer], source.find((s) => s.id === q.id)!.options[0], q.id);
    }
    assert.deepEqual(places, per === 6 ? [8, 8, 7, 7] : [5, 5, 5, 5]);
  });
}

test('test order is A1 → C1', () => {
  assert.deepEqual(PLACEMENT.en.map((q) => q.level), LEVELS.flatMap((l) => [l, l, l, l, l, l]));
  assert.deepEqual(PLACEMENT.de.map((q) => q.level), LEVELS.flatMap((l) => [l, l, l, l]));
});

test('German test stays hidden until a German teacher has checked it', () => {
  assert.deepEqual(PLACEMENT_PUBLISHED, { en: true, de: false });
});

const qs: Question[] = PLACEMENT.de; // 4 per level (the D2 rules)
/** Answers giving `perLevel[i]` correct answers in level i (wrong = "Bilmiyorum"). */
function answersFor(perLevel: number[]): Answer[] {
  return perLevel.flatMap((correct, li) => [0, 1, 2, 3].map((k) => (k < correct ? qs[li * 4 + k].answer : null)));
}

test('all correct → C1, 20 questions', () => {
  const a = answersFor([4, 4, 4, 4, 4]);
  assert.ok(isFinished(qs, a));
  assert.deepEqual(finalCounts(qs, a), [4, 4, 4, 4, 4]);
  assert.equal(suggestedLevel(finalCounts(qs, a), 3), 'C1');
});

test('the approved sample: A1 4, A2 4, B1 3, B2 1 → stops after B2, suggests B1, C1 not asked', () => {
  const a = answersFor([4, 4, 3, 1]);
  assert.ok(isFinished(qs, a));
  assert.ok(!isFinished(qs, a.slice(0, 15)));
  assert.deepEqual(finalCounts(qs, a), [4, 4, 3, 1, null]);
  assert.equal(suggestedLevel(finalCounts(qs, a), 3), 'B1');
});

test('a level with 2 correct does not stop the test, but the suggestion stays below it', () => {
  const a = answersFor([4, 2]);
  assert.ok(!isFinished(qs, a));
  assert.equal(suggestedLevel([4, 2, 4, 4, 1], 3), 'A1');
});

test('nothing known: stops after A1, suggests A1', () => {
  const a = answersFor([0]);
  assert.ok(isFinished(qs, a));
  assert.deepEqual(finalCounts(qs, a), [0, null, null, null, null]);
  assert.equal(suggestedLevel(finalCounts(qs, a), 3), 'A1');
});

test('a wrong option counts like "Bilmiyorum"', () => {
  const wrong = qs.slice(0, 4).map((q) => (q.answer + 1) % 4);
  assert.deepEqual(finalCounts(qs, wrong), [0, null, null, null, null]);
});
