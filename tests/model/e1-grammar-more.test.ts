// Stage E1 logic tests: five more questions per English grammar topic ("Alıştırma 2"): counts, shape, no repeats or
// look-alikes, the approved samples, the first five unchanged, the practice split, addresses and the unchanged saved shape.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EN_A1 } from '../../src/grammar/en-a1.ts';
import { EN_A2 } from '../../src/grammar/en-a2.ts';
import { EN_B1 } from '../../src/grammar/en-b1.ts';
import { EN_B2 } from '../../src/grammar/en-b2.ts';
import { EN_C1 } from '../../src/grammar/en-c1.ts';
import { GRAMMAR, MORE, topicById } from '../../src/grammar/grammar.ts';
import { WHICH, arrangeTopic, practiceOf } from '../../src/grammar/grammar-types.ts';
import { parseGrammar, recordTopic } from '../../src/grammar/grammar-progress.ts';
import { hashOf, viewOf } from '../../src/routing/routes.ts';
import { APP_STORAGE_KEYS, GRAMMAR_KEY } from '../../src/storage-keys.ts';

const SOURCE = [...EN_A1, ...EN_A2, ...EN_B1, ...EN_B2, ...EN_C1];
const words = (t: string) => new Set(t.toLowerCase().replace(/[^a-z’' ]/g, ' ').split(/\s+/).filter((w) => w.length > 2));
function overlap(a: string, b: string) {
  const x = words(a), y = words(b);
  const common = [...x].filter((w) => y.has(w)).length;
  return common / Math.max(1, new Set([...x, ...y]).size);
}

test('every one of the 50 topics has exactly 5 new questions (250), and nothing else', () => {
  assert.equal(GRAMMAR.en.length, 50);
  assert.deepEqual(Object.keys(MORE).sort(), GRAMMAR.en.map((t) => t.id).sort());
  for (const t of GRAMMAR.en) assert.equal(t.more.length, 5, t.id);
  assert.equal(GRAMMAR.en.reduce((n, t) => n + t.more.length, 0), 250);
});

test('shape: 4 different options, a gap or "Hangi cümle doğru?", Turkish explanation that never names a letter; at least one "Hangi cümle doğru?" per topic', () => {
  for (const [id, list] of Object.entries(MORE)) {
    assert.ok(list.some((e) => e.prompt === WHICH), `${id} has a "Hangi cümle doğru?" question`);
    assert.ok(/[çğışöüİ]/.test(list.map((e) => e.explanation).join(' ')), `${id} Turkish explanations`);
    assert.ok(list.every((e) => e.explanation.length >= 25), `${id} explanations are not empty`);
    for (const e of list) {
      assert.equal(new Set(e.options).size, 4, `${id}: ${e.prompt}`);
      assert.ok(e.options.every((o) => o.trim() === o && o.length > 0), `${id}: ${e.prompt}`);
      if (e.prompt !== WHICH) assert.ok(e.prompt.includes('____'), `${id} gap: ${e.prompt}`);
      assert.ok(!/(^|[\s(“"])[A-D](\)| şık| seçene)/.test(e.explanation) && !/(^|\s)şık/.test(e.explanation), `${id} names a letter: ${e.explanation}`);
    }
  }
});

test('no repeats: no new question repeats or looks like (shared words ≥ 0.7 of all their words) a question of its topic or any other prompt', () => {
  const all = SOURCE.flatMap((t) => [...t.exercises, ...MORE[t.id]].map((e) => ({ id: t.id, e })));
  const seenWhich = new Set<string>();
  for (const { id, e } of all) {
    if (e.prompt === WHICH) {
      const key = e.options[0];
      assert.ok(!seenWhich.has(key), `${id} repeats the sentence ${key}`);
      seenWhich.add(key);
    }
  }
  for (const t of SOURCE) {
    for (const n of MORE[t.id]) {
      const text = n.prompt === WHICH ? n.options[0] : n.prompt;
      for (const { id, e } of all) {
        if (e === n) continue;
        const other = e.prompt === WHICH ? e.options[0] : e.prompt;
        assert.notEqual(text, other, `${t.id} repeats ${id}: ${text}`);
        assert.ok(overlap(text, other) < 0.7, `${t.id} looks like ${id}: “${text}” / “${other}”`);
      }
    }
  }
});

test('the approved samples (A1 to be, B1 Present Perfect, C1 inversion) are the new questions, word for word', () => {
  assert.deepEqual(MORE['en-a1-be'].map((e) => e.prompt), ['My brother ____ ten years old.', 'Where ____ my keys? I can’t find them.',
    '“Are you from Ankara?” “No, ____. I’m from İzmir.”', WHICH, 'How old ____ your sister?']);
  assert.deepEqual(MORE['en-a1-be'][3].options, ['She is not at school today.', 'She not at school today.', 'She is no at school today.', 'She doesn’t at school today.']);
  assert.deepEqual(MORE['en-b1-present-perfect'].map((e) => e.options[0]), ['since', 'already', 'have you lived', 'I haven’t finished my homework yet.', 'for']);
  assert.deepEqual(MORE['en-c1-inversion'].map((e) => e.options[0]), ['does a student ask', 'should you open', 'did I understand',
    'Scarcely had the film started when the lights went out.', 'did she know']);
  assert.equal(MORE['en-c1-inversion'][4].explanation, '“Little” burada “hiç” anlamında olumsuzdur (hiç bilmiyordu); devrik yapı gelir: **did she know**.');
});

test('the first five questions and their answer places are unchanged; the new ones keep counting places and spread over all four', () => {
  GRAMMAR.en.forEach((t, i) => assert.deepEqual(t.exercises, arrangeTopic(SOURCE[i], i).exercises, t.id));
  const counts = [0, 0, 0, 0];
  GRAMMAR.en.forEach((t, i) => t.more.forEach((e, k) => {
    assert.equal(e.answer, (i + (5 + k) * 3 + 1) % 4);
    assert.equal(e.options[e.answer], MORE[t.id][k].options[0]);
    counts[e.answer] += 1;
  }));
  assert.ok(counts.every((c) => c >= 55), counts.join());
});

test('practices: 1 = the first five, 2 = the new five; addresses #/alistirma/<id> and #/alistirma/<id>/2', () => {
  const t = topicById('en-b2-wish')!;
  assert.equal(practiceOf(t, 1).exercises, t.exercises);
  assert.equal(practiceOf(t, 2).exercises, t.more);
  assert.equal(hashOf({ name: 'practice', id: t.id, run: 1 }), '#/alistirma/en-b2-wish');
  assert.equal(hashOf({ name: 'practice', id: t.id, run: 1, part: 2 }), '#/alistirma/en-b2-wish/2');
  assert.deepEqual(viewOf('#/alistirma/en-b2-wish/2', 7), { name: 'practice', id: t.id, run: 7, part: 2 });
  assert.deepEqual(viewOf('#/alistirma/en-b2-wish', 7), { name: 'practice', id: t.id, run: 7 });
  assert.equal(viewOf('#/alistirma/en-b2-wish/3').name, 'not-found');
  assert.equal(viewOf('#/alistirma/en-b2-wish/2/x').name, 'not-found');
});

test('saved data: same key and shape; a practice 2 result (5 questions) is saved like before; no new key', () => {
  const data = new Map<string, string>();
  const store = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
  const next = recordTopic(store, parseGrammar(null), 'en-a1-be', { correct: 4, total: 5, date: '2026-12-24' });
  assert.equal(next.status, 'ok');
  assert.equal(data.get(GRAMMAR_KEY), JSON.stringify({ version: 1, topics: { 'en-a1-be': { correct: 4, total: 5, date: '2026-12-24' } } }));
  assert.equal(parseGrammar(data.get(GRAMMAR_KEY)!).status, 'ok');
  assert.equal(APP_STORAGE_KEYS.length, 7); // H4: writing:v1 (teacher approved)
});
