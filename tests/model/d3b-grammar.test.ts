// Stage D3b logic tests: English B1–B2 grammar topics (same rules as D3a), the whole English list and the first tab.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EN_B1 } from '../../src/grammar/en-b1.ts';
import { EN_B2 } from '../../src/grammar/en-b2.ts';
import { GRAMMAR, defaultGrammarLevel, grammarLevels } from '../../src/grammar/grammar.ts';
import { WHICH } from '../../src/grammar/grammar-types.ts';

const SOURCE = [...EN_B1, ...EN_B2];

test('20 topics in the approved order: 10 B1 + 10 B2 (ids are saved, never rename them)', () => {
  assert.deepEqual(EN_B1.map((t) => t.id), [
    'en-b1-present-perfect', 'en-b1-past-continuous', 'en-b1-used-to', 'en-b1-past-perfect', 'en-b1-conditionals-0-1',
    'en-b1-second-conditional', 'en-b1-obligation', 'en-b1-gerund-infinitive', 'en-b1-relative-clauses', 'en-b1-passive',
  ]);
  assert.deepEqual(EN_B2.map((t) => t.id), [
    'en-b2-present-perfect-continuous', 'en-b2-future-forms', 'en-b2-third-conditional', 'en-b2-wish', 'en-b2-reported-speech',
    'en-b2-passive-all', 'en-b2-deduction', 'en-b2-relative-non-defining', 'en-b2-linking', 'en-b2-be-used-to',
  ]);
  assert.ok(EN_B1.every((t) => t.level === 'B1') && EN_B2.every((t) => t.level === 'B2'));
  assert.deepEqual(grammarLevels('en'), ['A1', 'A2', 'B1', 'B2']);
  assert.equal(GRAMMAR.en.length, 40);
  assert.equal(new Set(GRAMMAR.en.map((t) => t.id)).size, 40);
});

test('every topic has the approved parts and every question follows the D3a rules', () => {
  for (const t of SOURCE) {
    assert.ok(t.title && t.hint && t.when.length > 40 && t.warning.length > 30, t.id);
    for (const row of t.table.rows) assert.equal(row.length, t.table.head.length, `${t.id} table row`);
    assert.equal(t.examples.length, 4, t.id);
    for (const [en, tr] of t.examples) assert.ok(en && tr && en !== tr, t.id);
    assert.equal(t.exercises.length, 5, t.id);
    for (const ex of t.exercises) {
      assert.ok(ex.prompt === WHICH || (ex.prompt.match(/____/g) ?? []).length === 1, `${t.id}: ${ex.prompt}`);
      assert.equal(new Set(ex.options).size, 4, `${t.id}: ${ex.prompt}`);
      assert.ok(ex.explanation.length > 20, `${t.id}: ${ex.explanation}`);
    }
    assert.ok(/[çğışöü]/.test(t.exercises.map((e) => e.explanation).join(' ')), `${t.id} Turkish`);
    const all = [t.title, t.hint, t.when, t.warning, ...t.table.head, ...t.table.rows.flat(), ...t.examples.flat(),
      ...t.exercises.flatMap((e) => [e.prompt, ...e.options, e.explanation])];
    for (const s of all) {
      assert.ok(!s.includes("'"), `straight apostrophe: ${s}`);
      assert.equal((s.match(/\*\*/g) ?? []).length % 2, 0, `bold: ${s}`);
    }
  }
});

test('the two approved samples are unchanged', () => {
  const pp = EN_B1[0].exercises.map((e) => [e.prompt, e.options.join(' / ')]);
  assert.deepEqual(pp, [
    ['My aunt has worked at this hospital ____ 2015.', 'since / for / from / ago'],
    ['I ____ him for ten years.', 'have known / know / am knowing / knew'],
    ['“Is Selin here?” “No, she has ____ left. You missed her by a minute.”', 'just / yet / since / ever'],
    ['Have you packed your bag ____?', 'yet / already / just / since'],
    [WHICH, 'We have been friends since we were six. / We are friends since we were six. / We have been friends for we were six. / We were friends since we were six.'],
  ]);
  const ded = EN_B2[6].exercises.map((e) => e.options[0]);
  assert.equal(EN_B2[6].id, 'en-b2-deduction');
  assert.deepEqual(ded, ['must have', 'can’t', 'might', 'can’t have', 'She might have forgotten our meeting.']);
});

test('answers over all 40 English topics are spread equally over A–D', () => {
  const counts = [0, 0, 0, 0];
  GRAMMAR.en.forEach((t) => t.exercises.forEach((ex) => { counts[ex.answer] += 1; }));
  assert.deepEqual(counts, [50, 50, 50, 50]);
  GRAMMAR.en.slice(20).forEach((t, ti) => t.exercises.forEach((ex, i) => assert.equal(ex.options[ex.answer], SOURCE[ti].exercises[i].options[0])));
});

test('first tab: the learner\'s level (B1 → B1, B2 → B2, C1 → B2)', () => {
  assert.equal(defaultGrammarLevel('en', 'B1'), 'B1');
  assert.equal(defaultGrammarLevel('en', 'B2'), 'B2');
  assert.equal(defaultGrammarLevel('en', 'C1'), 'B2');
});
