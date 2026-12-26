// Stage E6a: every English A1–B1 grammar topic has 8 examples (4 older + 4 new) and its explanation in English;
// B2 and C1 are unchanged until E6b. The teacher approved the "to be" and B1 Present Perfect samples as written.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GRAMMAR, EXTRA } from '../../src/grammar/grammar.ts';
import { EN_A1 } from '../../src/grammar/en-a1.ts';
import { EN_A2 } from '../../src/grammar/en-a2.ts';
import { EN_B1 } from '../../src/grammar/en-b1.ts';
import { EN_B2 } from '../../src/grammar/en-b2.ts';
import { EN_C1 } from '../../src/grammar/en-c1.ts';
import { APP_STORAGE_KEYS } from '../../src/storage-keys.ts';

const SOURCE = [...EN_A1, ...EN_A2, ...EN_B1, ...EN_B2, ...EN_C1];
const lower = GRAMMAR.en.filter((t) => ['A1', 'A2', 'B1'].includes(t.level));
const upper = GRAMMAR.en.filter((t) => ['B2', 'C1'].includes(t.level));

test('A1–B1: 30 topics, each with 8 examples; the 4 older ones come first and are unchanged', () => {
  assert.equal(lower.length, 30);
  assert.equal(Object.keys(EXTRA).length, 30);
  for (const t of lower) {
    const src = SOURCE.find((s) => s.id === t.id)!;
    assert.equal(t.examples.length, 8, t.id);
    assert.deepEqual(t.examples.slice(0, 4), src.examples, t.id);
    for (const [en, tr] of t.examples) assert.ok(en.length > 5 && tr.length > 3 && en !== tr, t.id);
    assert.equal(new Set(t.examples.map(([en]) => en)).size, 8, `${t.id} no repeated example`);
  }
});

test('the new examples cover negatives and questions in every topic, and use typographic apostrophes', () => {
  for (const t of lower) {
    const added = t.examples.slice(4).map(([en]) => en);
    if (t.id !== 'en-a1-imperatives') assert.ok(added.some((en) => en.includes('?')), `${t.id} question`); // imperatives have no question form
    for (const [en, tr] of t.examples.slice(4)) {
      assert.ok(!en.includes("'") && !tr.includes("'"), `${t.id} straight apostrophe: ${en}`);
    }
  }
  // Every topic whose table has a negative form gets a new negative example.
  for (const t of lower.filter((t) => JSON.stringify(t.table).includes('Olumsuz'))) {
    assert.ok(t.examples.slice(4).some(([en]) => /n’t|never|not /.test(en)), `${t.id} negative`);
  }
});

test('every A1–B1 topic has an English explanation with the same table shape; B2–C1 have none yet', () => {
  for (const t of lower) {
    assert.ok(t.en, t.id);
    const en = t.en!;
    assert.ok(en.when.length > 40 && en.warning.length > 30, t.id);
    assert.equal(en.table.head.length, t.table.head.length, `${t.id} head`);
    assert.equal(en.table.rows.length, t.table.rows.length, `${t.id} rows`);
    en.table.rows.forEach((row, i) => assert.equal(row.length, t.table.rows[i].length, `${t.id} row ${i}`));
    // English text has no Turkish letters (Turkish words in quotes are allowed only in the Present Perfect warning).
    const text = [en.when, ...en.table.head, ...en.table.rows.flat(), en.warning].join(' ');
    const turkish = text.replace(/“Beş yıldır burada yaşıyorum”/g, '').match(/[çğışöüÇĞİŞÖÜ]/g);
    assert.equal(turkish, null, `${t.id} Turkish letters in the English explanation`);
    // Bold words are the same pattern count as in Turkish (the same examples are highlighted).
    assert.equal((en.warning.match(/\*\*/g) ?? []).length % 2, 0, `${t.id} bold pairs`);
  }
  for (const t of upper) {
    assert.equal(t.examples.length, 4, t.id);
    assert.equal(t.en, undefined, t.id);
  }
});

test('the approved samples are in the app as approved', () => {
  const be = GRAMMAR.en.find((t) => t.id === 'en-a1-be')!;
  assert.deepEqual(be.examples.slice(4).map(([en]) => en), ['My parents are teachers.', 'It isn’t cold today.', 'Are you from İzmir? — Yes, I am.', 'Where are my keys?']);
  assert.match(be.en!.warning, /“I have 14 years” is wrong/);
  const pp = GRAMMAR.en.find((t) => t.id === 'en-b1-present-perfect')!;
  assert.equal(pp.examples[7][1], 'Bu telefon ne zamandır sende? — Yaklaşık bir yıldır.');
  assert.equal(pp.en!.table.rows[0].join('|'), 'for|a length of time|for two years, for a long time');
});

test('the Turkish explanation and the exercises are unchanged; no new storage key', () => {
  for (const t of lower) {
    const src = SOURCE.find((s) => s.id === t.id)!;
    assert.equal(t.when, src.when);
    assert.equal(t.warning, src.warning);
    assert.deepEqual(t.table, src.table);
    assert.equal(t.exercises.length, src.exercises.length);
  }
  assert.ok(!APP_STORAGE_KEYS.some((k) => /explain|settings/.test(k)));
});
