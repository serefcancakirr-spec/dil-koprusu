// Stage D3a logic tests: English A1–A2 grammar topics and the saved progress (dil-koprusu:grammar:v1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EN_A1 } from '../../src/grammar/en-a1.ts';
import { EN_A2 } from '../../src/grammar/en-a2.ts';
import { GRAMMAR, defaultGrammarLevel, grammarLevels, topicById, topicsOf } from '../../src/grammar/grammar.ts';
import { WHICH } from '../../src/grammar/grammar-types.ts';
import { doneCount, loadGrammar, parseGrammar, recordTopic } from '../../src/grammar/grammar-progress.ts';
import { APP_STORAGE_KEYS, GRAMMAR_KEY } from '../../src/storage-keys.ts';
import { clearAppData } from '../../src/profile/profile-model.ts';

const SOURCE = [...EN_A1, ...EN_A2];

function memory(init: Record<string, string> = {}) {
  const data = new Map(Object.entries(init));
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

test('20 topics in the approved order: 10 A1 + 10 A2 (ids are saved, never rename them)', () => {
  assert.deepEqual(EN_A1.map((t) => t.id), [
    'en-a1-be', 'en-a1-have-got', 'en-a1-present-simple', 'en-a1-present-continuous', 'en-a1-there-is',
    'en-a1-articles', 'en-a1-plurals', 'en-a1-possessives', 'en-a1-can', 'en-a1-imperatives',
  ]);
  assert.deepEqual(EN_A2.map((t) => t.id), [
    'en-a2-past-be', 'en-a2-past-simple', 'en-a2-going-to', 'en-a2-will', 'en-a2-comparatives',
    'en-a2-quantifiers', 'en-a2-frequency', 'en-a2-time-prepositions', 'en-a2-object-pronouns', 'en-a2-present-perfect-intro',
  ]);
  assert.ok(EN_A1.every((t) => t.level === 'A1') && EN_A2.every((t) => t.level === 'A2'));
  assert.deepEqual(grammarLevels('en').slice(0, 2), ['A1', 'A2']);
  assert.equal(GRAMMAR.de.length, 0, 'German grammar waits for a German teacher');
});

test('every topic has the approved parts: when, table, 4 examples, warning, 5 questions', () => {
  for (const t of SOURCE) {
    assert.ok(t.title && t.hint && t.when.length > 40 && t.warning.length > 30, t.id);
    assert.ok(t.table.head.length >= 2 && t.table.rows.length >= 1, t.id);
    for (const row of t.table.rows) assert.equal(row.length, t.table.head.length, `${t.id} table row`);
    assert.equal(t.examples.length, 4, t.id);
    for (const [en, tr] of t.examples) assert.ok(en && tr && en !== tr, t.id);
    assert.equal(t.exercises.length, 5, t.id);
  }
});

test('questions: a gap "____" or "Hangi cümle doğru?", 4 different options, a Turkish explanation', () => {
  for (const t of SOURCE) {
    for (const ex of t.exercises) {
      assert.ok(ex.prompt === WHICH || (ex.prompt.match(/____/g) ?? []).length === 1, `${t.id}: ${ex.prompt}`);
      assert.equal(new Set(ex.options).size, 4, `${t.id}: ${ex.prompt}`);
      assert.ok(ex.explanation.length > 20, `${t.id}: ${ex.explanation}`);
    }
    assert.ok(t.exercises.every((e) => /[a-z]/i.test(e.explanation)) && /[çğışöü]/.test(t.exercises.map((e) => e.explanation).join(' ')), `${t.id} Turkish`);
    const prompts = t.exercises.map((e) => e.prompt).filter((p) => p !== WHICH);
    assert.equal(new Set(prompts).size, prompts.length, `${t.id} repeated prompt`);
  }
});

test('texts: typographic apostrophes only, **bold** marks closed, no gamification words', () => {
  const all = SOURCE.flatMap((t) => [t.title, t.hint, t.when, t.warning, ...t.table.head, ...t.table.rows.flat(), ...t.examples.flat(),
    ...t.exercises.flatMap((e) => [e.prompt, ...e.options, e.explanation])]);
  for (const s of all) {
    assert.ok(!s.includes("'"), `straight apostrophe: ${s}`);
    assert.equal((s.match(/\*\*/g) ?? []).length % 2, 0, `bold: ${s}`);
  }
  const text = all.join(' ').toLowerCase();
  for (const word of ['xp', 'puan', 'lig', 'seri', 'kalp']) assert.ok(!new RegExp(`(^|\\s)${word}(\\s|$)`).test(text), word);
});

test('the two approved samples are unchanged (to be, Past Simple)', () => {
  const be = EN_A1[0].exercises.map((e) => [e.prompt, e.options[0]]);
  assert.deepEqual(be, [['My parents ____ teachers.', 'are'], ['____ it cold today?', 'Is'], ['I ____ hungry. I just had lunch.', 'am not'],
    [WHICH, 'I am 13 years old.'], ['Ali and I ____ in the same class.', 'are']]);
  const past = EN_A2[1].exercises.map((e) => [e.prompt, e.options.join(' / ')]);
  assert.deepEqual(past, [
    ['I ____ my keys yesterday.', 'lost / lose / losed / have lost'],
    ['She didn’t ____ the email.', 'send / sent / sends / sending'],
    ['____ you call your mother last night?', 'Did / Do / Were / Have'],
    ['They ____ in İzmir from 2018 to 2022.', 'lived / live / have lived / are living'],
    [WHICH, 'We went to the beach two days ago. / We goed to the beach two days ago. / We have gone to the beach two days ago. / We did went to the beach two days ago.'],
  ]);
  assert.equal(EN_A1[0].warning, 'Yaş “be” ile söylenir: **I am 14.** ya da **I am 14 years old.** — “I have 14 years” yanlıştır.');
});

test('in the app the right answer is the source\'s first option, spread over A–D', () => {
  const counts = [0, 0, 0, 0];
  GRAMMAR.en.slice(0, 20).forEach((t, ti) => t.exercises.forEach((ex, i) => {
    const src = SOURCE[ti].exercises[i];
    assert.equal(ex.options[ex.answer], src.options[0]);
    assert.deepEqual([...ex.options].sort(), [...src.options].sort());
    counts[ex.answer] += 1;
  }));
  assert.deepEqual(counts, [25, 25, 25, 25]);
});

test('topic lookup and the first tab follow the learner\'s level', () => {
  assert.equal(topicById('en-a2-will')?.title, 'will / won’t');
  assert.equal(topicsOf('en', 'A1').length, 10);
  assert.equal(defaultGrammarLevel('en', undefined), 'A1');
  assert.equal(defaultGrammarLevel('en', 'A1'), 'A1');
  assert.equal(defaultGrammarLevel('en', 'A2'), 'A2');
  assert.equal(defaultGrammarLevel('en', 'C1'), 'C1'); // since D3c
  assert.equal(defaultGrammarLevel('de', 'B1'), undefined);
});

test('progress: nothing saved → empty; a finished practice saves {correct, total, date} and replaces the old result', () => {
  const store = memory();
  let state = loadGrammar(store);
  assert.equal(state.status, 'empty');
  assert.equal(store.data.size, 0);
  state = recordTopic(store, state, 'en-a1-be', { correct: 3, total: 5, date: '2026-12-12' });
  state = recordTopic(store, state, 'en-a1-be', { correct: 5, total: 5, date: '2026-12-13' });
  state = recordTopic(store, state, 'en-a2-will', { correct: 0, total: 5, date: '2026-12-13' });
  assert.deepEqual(JSON.parse(store.data.get(GRAMMAR_KEY) ?? ''), {
    version: 1, topics: { 'en-a1-be': { correct: 5, total: 5, date: '2026-12-13' }, 'en-a2-will': { correct: 0, total: 5, date: '2026-12-13' } },
  });
  assert.deepEqual(loadGrammar(store), state);
  assert.equal(doneCount(state.progress, GRAMMAR.en.map((t) => t.id)), 2);
});

test('unreadable saved progress is never overwritten (results kept in memory for the visit)', () => {
  for (const raw of ['{', '[]', '{"version":2,"topics":{}}', '{"version":1}', '{"version":1,"topics":{"en-a1-be":{"correct":6,"total":5,"date":"2026-12-12"}}}',
    '{"version":1,"topics":{"en-a1-be":{"correct":1,"total":5}}}', '{"version":1,"topics":{"x":{"correct":1,"total":5,"date":"2026-12-12"}}}',
    '{"version":1,"topics":{"en-a1-be":{"correct":1,"total":5,"date":"2026-12-12","extra":1}}}']) {
    const store = memory({ [GRAMMAR_KEY]: raw });
    const state = loadGrammar(store);
    assert.equal(state.status, 'unreadable', raw);
    const next = recordTopic(store, state, 'en-a1-be', { correct: 4, total: 5, date: '2026-12-12' });
    assert.equal(store.data.get(GRAMMAR_KEY), raw);
    assert.equal(next.progress.topics['en-a1-be'].correct, 4);
  }
  assert.equal(parseGrammar('{"version":1,"topics":{"de-b2-passiv":{"correct":2,"total":5,"date":"2027-01-02"}}}').status, 'ok', 'future topics stay readable');
});

test('"verilerimi sil" also removes the grammar key, and only the app keys', () => {
  assert.deepEqual([...APP_STORAGE_KEYS].slice(0, 2), ['dil-koprusu:profile:v1', 'dil-koprusu:grammar:v1']); // D4a adds reading and words
  const store = memory({ [GRAMMAR_KEY]: '{}', 'dil-koprusu:profile:v1': '{}', other: 'keep' });
  clearAppData(store);
  assert.deepEqual([...store.data.keys()], ['other']);
});
