// Stage E6b + E7b: every English B2–C1 grammar topic has 8 examples (4 older + 4 new) and its explanation in English, and its
// Turkish "Ne zaman?" text is rewritten in the plain "sınıftaki öğretmen" style (E7b, teacher's choice: B2–C1 together with E6b).
// The teacher approved the B2 Present Perfect Continuous and C1 inversion samples as written. Rules, tables, warnings and
// exercises stay the same.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GRAMMAR } from '../../src/grammar/grammar.ts';
import { EN_EXTRA_B2_C1 } from '../../src/grammar/en-explain-b2-c1.ts';
import { EN_B2 } from '../../src/grammar/en-b2.ts';
import { EN_C1 } from '../../src/grammar/en-c1.ts';
import { APP_STORAGE_KEYS } from '../../src/storage-keys.ts';

const SOURCE = [...EN_B2, ...EN_C1];
const upper = GRAMMAR.en.filter((t) => ['B2', 'C1'].includes(t.level));

test('B2–C1: 20 topics, each with 8 examples; the 4 older ones come first; every English topic now has 8 and an English explanation', () => {
  assert.equal(upper.length, 20);
  assert.equal(Object.keys(EN_EXTRA_B2_C1).length, 20);
  for (const t of upper) {
    const src = SOURCE.find((s) => s.id === t.id)!;
    assert.equal(t.examples.length, 8, t.id);
    assert.deepEqual(t.examples.slice(0, 4), src.examples, t.id);
    assert.equal(new Set(t.examples.map(([en]) => en)).size, 8, `${t.id} no repeated example`);
    for (const [en, tr] of t.examples.slice(4)) {
      assert.ok(en.length > 5 && tr.length > 3 && en !== tr, t.id);
      assert.ok(!en.includes("'") && !tr.includes("'"), `${t.id} straight apostrophe: ${en}`);
    }
  }
  for (const t of GRAMMAR.en) {
    assert.equal(t.examples.length, 8, t.id);
    assert.ok(t.en, t.id);
  }
});

test('topics whose table has a negative get a new negative example', () => {
  for (const t of upper.filter((t) => JSON.stringify(t.table).includes('Olumsuz'))) {
    assert.ok(t.examples.slice(4).some(([en]) => /n’t|never|not /.test(en)), `${t.id} negative`);
  }
});

test('English explanation: same table shape, no Turkish letters except quoted Turkish, bold pairs', () => {
  for (const t of upper) {
    const en = t.en!;
    assert.ok(en.when.length > 40 && en.warning.length > 30, t.id);
    assert.equal(en.table.head.length, t.table.head.length, `${t.id} head`);
    assert.equal(en.table.rows.length, t.table.rows.length, `${t.id} rows`);
    en.table.rows.forEach((row, i) => assert.equal(row.length, t.table.rows[i].length, `${t.id} row ${i}`));
    const text = [en.when, ...en.table.head, ...en.table.rows.flat(), en.warning].join(' ')
      .replace(/“[^”]*”/g, '').replace(/\([^)]*Ali’ydi\)/g, '').replace(/İzmir/g, '');
    assert.equal(text.match(/[çğışöüÇĞİŞÖÜ]/g), null, `${t.id} Turkish letters in the English explanation`);
    assert.equal((en.warning.match(/\*\*/g) ?? []).length % 2, 0, `${t.id} bold pairs`);
    assert.doesNotMatch(JSON.stringify(en.table), /3\. hâl|yalın|özne|Olumsuz|Karışık/, `${t.id} Turkish term in the English table`);
  }
});

test('E7b: every B2–C1 Turkish "Ne zaman?" text is new and plain; table, warning and exercises unchanged', () => {
  const pp = GRAMMAR.en.find((t) => t.id === 'en-b2-present-perfect-continuous')!;
  assert.match(pp.when, /^Bir iş geçmişte başladı ve hâlâ sürüyorsa/);
  assert.match(pp.when, /“Koşuyor muydun\?”/);
  const inv = GRAMMAR.en.find((t) => t.id === 'en-c1-inversion')!;
  assert.match(inv.when, /Günlük konuşmada pek duymazsın/);
  for (const t of upper) {
    assert.doesNotMatch(t.when, /eylemler için|karşılığıdır|vurguladığımız|kısıtlayıcı bir ifade|karıştırılmamalıdır/, `${t.id} old wording`);
    assert.ok(t.when.length > 60, t.id);
    assert.match(t.when, /[çğışöüÇĞİŞÖÜ]/, `${t.id} Turkish`);
    assert.equal(t.exercises.length, 5, t.id);
  }
  assert.equal(inv.examples[4][0], 'Not only did they lose the match, but they also lost their best player.');
  assert.equal(inv.en!.table.rows[2][1], 'had + subject + past participle');
  assert.ok(!APP_STORAGE_KEYS.some((k) => /explain|settings/.test(k)));
});
