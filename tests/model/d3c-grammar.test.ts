// Stage D3c logic tests: English C1 grammar (10 topics, same rules as D3a/D3b); English grammar is complete A1–C1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EN_C1 } from '../../src/grammar/en-c1.ts';
import { GRAMMAR, defaultGrammarLevel, grammarLevels } from '../../src/grammar/grammar.ts';
import { WHICH } from '../../src/grammar/grammar-types.ts';
import { LEVELS } from '../../src/languages.ts';

test('10 C1 topics in the approved order (ids are saved, never rename them)', () => {
  assert.deepEqual(EN_C1.map((t) => t.id), [
    'en-c1-inversion', 'en-c1-cleft', 'en-c1-reporting-passive', 'en-c1-participle-clauses', 'en-c1-unreal',
    'en-c1-modal-perfects', 'en-c1-advanced-conditionals', 'en-c1-future-in-past', 'en-c1-advanced-relatives', 'en-c1-ellipsis-substitution',
  ]);
  assert.ok(EN_C1.every((t) => t.level === 'C1'));
});

test('English grammar is complete: every level A1–C1, 10 topics each, 50 different ids', () => {
  assert.deepEqual(grammarLevels('en'), [...LEVELS]);
  for (const level of LEVELS) assert.equal(GRAMMAR.en.filter((t) => t.level === level).length, 10, level);
  assert.equal(new Set(GRAMMAR.en.map((t) => t.id)).size, 50);
  assert.equal(defaultGrammarLevel('en', 'C1'), 'C1');
});

test('every C1 topic has the approved parts and every question follows the rules', () => {
  for (const t of EN_C1) {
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

test('the two approved samples are unchanged (inversion, participle clauses)', () => {
  assert.deepEqual(EN_C1[0].exercises.map((e) => e.options.join(' / ')), [
    'have I seen / I have seen / I saw / seen I have', 'did she pass / she passed / she did pass / passed she',
    'than / when / that / then',
    'Only after the meeting did I realise my mistake. / Only after the meeting I realised my mistake. / Only after the meeting I did realise my mistake. / Only after the meeting realised I my mistake.',
    'Hardly / No sooner / Never / Only',
  ]);
  assert.deepEqual(EN_C1[3].exercises.map((e) => e.options[0]), ['Hearing', 'Founded', 'Having finished', 'Looking out of the window, I saw a strange light.', 'taking part']);
});

test('in the app the right answer is the source\'s first option; all 250 English answers spread over A–D', () => {
  GRAMMAR.en.slice(40).forEach((t, ti) => t.exercises.forEach((ex, i) => assert.equal(ex.options[ex.answer], EN_C1[ti].exercises[i].options[0])));
  const counts = [0, 0, 0, 0];
  GRAMMAR.en.forEach((t) => t.exercises.forEach((ex) => { counts[ex.answer] += 1; }));
  assert.ok(Math.max(...counts) - Math.min(...counts) <= 5, counts.join());
});
