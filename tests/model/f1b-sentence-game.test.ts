// Stage F1b: "Cümle kur". Sentences from the grammar examples of a level (no "—" dialogues, 3 to 8–12 words), a round is
// 5 sentences from 5 different topics, words mixed never in their own order, the end mark fixed; #/cumle-kur/<level>;
// nothing saved.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/languages.ts';
import {
  MAX_WORDS, SENTENCE_ROUND, isRight, mixedChips, pickSentences, placesRight, sentencePool, splitSentence,
} from '../../src/games/sentence-model.ts';
import { hashOf, viewOf } from '../../src/routing/routes.ts';
import { APP_STORAGE_KEYS } from '../../src/storage-keys.ts';

test('every level has at least 50 sentences from all 10 topics; each sentence rebuilds its example exactly', () => {
  for (const level of LEVELS) {
    const pool = sentencePool('en', level);
    assert.ok(pool.length >= 50, `${level}: ${pool.length}`);
    assert.equal(new Set(pool.map((s) => s.topicId)).size, 10);
    for (const s of pool) {
      assert.ok(!s.text.includes('—'), s.text);
      assert.ok(s.words.length >= 3 && s.words.length <= MAX_WORDS[level], s.text);
      assert.equal(`${s.words.join(' ')}${s.end}`, s.text, 'nothing lost');
      assert.match(s.tr, /\S/);
    }
  }
});

test('splitSentence keeps the end mark apart and commas on their word', () => {
  assert.deepEqual(splitSentence('Where are my keys?'), { words: ['Where', 'are', 'my', 'keys'], end: '?' });
  assert.deepEqual(splitSentence('While I was cooking, he slept.'), { words: ['While', 'I', 'was', 'cooking,', 'he', 'slept'], end: '.' });
});

test('a round: 5 sentences from 5 different topics, the same for the same seed', () => {
  for (const level of LEVELS) {
    const pool = sentencePool('en', level);
    for (let seed = 1; seed <= 100; seed += 1) {
      const round = pickSentences(pool, seed);
      assert.equal(round.length, SENTENCE_ROUND);
      assert.equal(new Set(round.map((s) => s.topicId)).size, SENTENCE_ROUND);
    }
    assert.deepEqual(pickSentences(pool, 9), pickSentences(pool, 9));
  }
});

test('mixed words are all there and never in the sentence order; checking compares words by place', () => {
  for (const level of LEVELS) {
    for (const s of sentencePool('en', level)) {
      for (const seed of [1, 2, 3]) {
        const chips = mixedChips(s, seed);
        assert.deepEqual(chips.map((c) => c.index).sort((a, b) => a - b), s.words.map((_, i) => i));
        assert.notEqual(chips.map((c) => c.word).join(' '), s.words.join(' '), s.text);
      }
    }
  }
  const s = sentencePool('en', 'A1').find((x) => x.text === 'Where are my keys?')!;
  assert.ok(isRight(s, ['Where', 'are', 'my', 'keys']));
  assert.ok(!isRight(s, ['Where', 'my', 'are', 'keys']));
  assert.ok(!isRight(s, ['Where', 'are', 'my']), 'not finished');
  assert.deepEqual(placesRight(s, ['Where', 'my', 'are', 'keys']), [true, false, false, true]);
});

test('address #/cumle-kur/B1; unknown level → not found; no new storage key', () => {
  assert.equal(hashOf({ name: 'sentences', level: 'B1', run: 1 }), '#/cumle-kur/B1');
  assert.deepEqual(viewOf('#/cumle-kur/B1', 4), { name: 'sentences', level: 'B1', run: 4 });
  assert.equal(viewOf('#/cumle-kur/X9').name, 'not-found');
  assert.equal(viewOf('#/cumle-kur').name, 'not-found');
  assert.ok(!APP_STORAGE_KEYS.some((k) => /game|oyun|sentence|cumle/.test(k)));
});
