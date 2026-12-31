// Stage H4 logic tests: 30 writing tasks (6 per level, approved samples word for word), every model text is in its level's
// word range, uses its helper phrases and passes its own sentence check; the checks only count (words, helper phrases,
// capital letters, end punctuation); the new key dil-koprusu:writing:v1 keeps only finish dates and never overwrites an
// unreadable value; addresses; the learner's text is never saved or sent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LEVELS } from '../../src/languages.ts';
import { WORD_RANGE, checkSentences, checkWriting, phrasesUsed, wordCount } from '../../src/writing/writing-types.ts';
import { WRITING, defaultWritingLevel, writingById, writingOf } from '../../src/writing/writing.ts';
import { finishWriting, loadWriting, parseWriting } from '../../src/writing/writing-progress.ts';
import { APP_STORAGE_KEYS, WRITING_KEY } from '../../src/storage-keys.ts';
import { idsOf } from '../../src/content/content-model.ts';
import { hashOf, viewOf } from '../../src/routing/routes.ts';

class Store {
  data: Record<string, string>;
  constructor(data: Record<string, string> = {}) { this.data = { ...data }; }
  getItem(k: string) { return k in this.data ? this.data[k] : null; }
  setItem(k: string, v: string) { this.data[k] = v; }
  removeItem(k: string) { delete this.data[k]; }
}

test('30 tasks, 6 per level, ids in order; German waits', () => {
  assert.equal(WRITING.en.length, 30);
  for (const level of LEVELS) {
    const list = writingOf('en', level);
    assert.deepEqual(list.map((t) => t.id), [1, 2, 3, 4, 5, 6].map((n) => `en-${level.toLowerCase()}-write-${n}`));
  }
  assert.equal(WRITING.de.length, 0);
  assert.deepEqual(idsOf('en', 'writing'), WRITING.en.map((t) => t.id));
  assert.equal(defaultWritingLevel('en', 'B2'), 'B2');
  assert.equal(defaultWritingLevel('en', undefined), 'A1');
});

test('the approved samples are word for word', () => {
  const a1 = writingById('en-a1-write-1')!;
  assert.equal(a1.title, 'Hafta sonu planım');
  assert.equal(a1.model, 'Hi Ece! On Saturday, I’m going to visit my grandmother. We usually make a cake together. On Sunday morning, I’m going to play football in the park with my brother. Do you want to come? See you!');
  assert.deepEqual(a1.selfCheck, ['İki günün planını da yazdım.', 'Arkadaşıma bir soru sordum.', 'Mesajı bir selamla bitirdim.']);
  const b2 = writingById('en-b2-write-1')!;
  assert.equal(b2.title, 'Okul kantini hakkında öneri');
  assert.ok(b2.model.startsWith('Dear Mrs Aydın,\nI am writing to share some ideas about our school canteen.') && b2.model.endsWith('Yours sincerely,\nDeniz Kaya, 10-B'));
  assert.equal(wordCount(b2.model), 116);
  assert.deepEqual(b2.phrases, ['I am writing to …', 'One problem is that …', 'It would be helpful if …', 'This would mean that …', 'I look forward to hearing from you.']);
});

test('every model text: in the word range, uses all its helper phrases, passes the sentence check', () => {
  for (const t of WRITING.en) {
    const c = checkWriting(t.model, t);
    assert.equal(c.length, 'ok', `${t.id}: ${c.words} words, range ${WORD_RANGE[t.level].join('–')}`);
    assert.deepEqual(c.used, t.phrases, t.id);
    assert.deepEqual([c.sentences.noCapital, c.sentences.noEnd], [[], []], t.id);
    assert.ok(t.task && t.selfCheck.length === 3 && t.phrases.length >= 4 && t.icon && t.kind, t.id);
  }
  assert.equal(new Set(WRITING.en.map((t) => t.title)).size, 30, 'titles differ');
});

test('word count, helper phrases (with "…" gaps), capital letters and end punctuation', () => {
  assert.equal(wordCount('I’m 13 years old.'), 3); // numbers alone are not words
  assert.deepEqual(phrasesUsed('my name is Ali. i’m thirteen years old', ['My name is …', 'I’m … years old.', 'Write soon!']), ['My name is …', 'I’m … years old.']);
  assert.deepEqual(phrasesUsed('I live in Ankara', ['I like …']), [], 'no partial words');
  assert.deepEqual(phrasesUsed('I liked it', ['I like …']), [], 'whole words only');
  const s = checkSentences('Dear Sam,\nhello from Izmir. The sea is warm\nLove,\nMert');
  assert.deepEqual([s.sentences, s.noCapital, s.noEnd], [2, ['hello'], ['warm']]);
  const c = checkWriting('Hi.', { level: 'A1', phrases: [] });
  assert.deepEqual([c.words, c.length, c.range], [1, 'short', [25, 40]]);
});

test('saved progress: only finish dates; an unreadable value is never overwritten', () => {
  assert.equal(WRITING_KEY, 'dil-koprusu:writing:v1');
  assert.equal(APP_STORAGE_KEYS[APP_STORAGE_KEYS.length - 1], WRITING_KEY, 'last, so "verilerimi sil" and backups include it');
  const store = new Store();
  const empty = loadWriting(store);
  assert.equal(empty.status, 'empty');
  const done = finishWriting(store, empty, 'en-a1-write-1', '2026-12-31');
  assert.deepEqual(JSON.parse(store.data[WRITING_KEY]), { version: 1, tasks: { 'en-a1-write-1': '2026-12-31' }, days: ['2026-12-31'] });
  assert.equal(done.status, 'ok');
  for (const bad of ['{', '{"version":2,"tasks":{},"days":[]}', '{"version":1,"tasks":{"x":"2026-01-01"},"days":[]}', '{"version":1,"tasks":{},"days":[],"text":"hi"}']) {
    const s = new Store({ [WRITING_KEY]: bad });
    const state = loadWriting(s);
    assert.equal(state.status, 'unreadable', bad);
    finishWriting(s, state, 'en-a1-write-2', '2026-12-31');
    assert.equal(s.data[WRITING_KEY], bad, 'kept');
  }
  assert.equal(parseWriting(null).status, 'empty');
});

test('addresses: list, task, finished screen; unknown ids are "not found"', () => {
  assert.equal(hashOf({ name: 'writing', level: 'B1' }), '#/yazma/B1');
  assert.equal(hashOf({ name: 'write', writeId: 'en-b1-write-2' }), '#/yaz/en-b1-write-2');
  assert.deepEqual(viewOf('#/yazma'), { name: 'writing' });
  assert.deepEqual(viewOf('#/yaz/en-c1-write-6'), { name: 'write', writeId: 'en-c1-write-6' });
  assert.deepEqual(viewOf('#/yazma-bitti/en-a2-write-3'), { name: 'writing', level: 'A2' }, 'a finished screen is shown once');
  assert.deepEqual(viewOf('#/yaz/en-a1-write-9'), { name: 'not-found' });
});

test('the learner’s text is never saved or sent', () => {
  const page = readFileSync('src/pages/writing-pages.tsx', 'utf8');
  assert.ok(!/localStorage|fetch\(|sendBeacon|XMLHttpRequest/.test(page), 'page');
  const progress = readFileSync('src/writing/writing-progress.ts', 'utf8');
  assert.ok(!/text/.test(progress.replace(/Never the learner's text\./, '')), 'progress keeps no text');
});
