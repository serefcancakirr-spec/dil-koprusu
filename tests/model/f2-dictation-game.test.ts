// Stage F2: "Dinle ve yaz" (1B = a glossed word when there is one, else another meaningful word; 2A = one missing word).
// Sentences from the listening recordings with their own timing; 5 sentences from 5 recordings; #/dinle-yaz/<level>;
// case and apostrophe style do not matter, one or two letters off = close; nothing saved.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/languages.ts';
import {
  DICTATION_ROUND, MAX_WORDS, checkWord, dictationPool, editDistance, gapOf, hintOf, normalWord, pickDictation,
} from '../../src/games/dictation-model.ts';
import { LISTENING } from '../../src/listening/listening.ts';
import { spokenSentences } from '../../src/listening/listening-types.ts';
import { TIMINGS } from '../../src/listening/timings.ts';
import { cardInfo } from '../../src/reading/stories.ts';
import { hashOf, viewOf } from '../../src/routing/routes.ts';
import { APP_STORAGE_KEYS } from '../../src/storage-keys.ts';

test('every level has at least 100 sentences from all its recordings; each has a timing and rebuilds its sentence', () => {
  for (const level of LEVELS) {
    const pool = dictationPool('en', level);
    assert.ok(pool.length >= 100, `${level}: ${pool.length}`);
    assert.equal(new Set(pool.map((x) => x.trackId)).size, LISTENING.en.filter((t) => t.level === level).length);
    assert.ok(pool.filter((x) => x.tr).length >= 20, `${level}: glossed gaps`);
    for (const x of pool) {
      const track = LISTENING.en.find((t) => t.id === x.trackId)!;
      const spoken = spokenSentences(track)[x.index];
      const text = spoken.text.replace(/\[\[([^\]]+)\]\]/g, '$1');
      assert.equal(`${x.before}${x.answer}${x.after}`, text, x.id);
      assert.equal(x.speaker, spoken.speaker);
      const [start, end] = TIMINGS[x.trackId].slow[x.index];
      assert.ok(end > start, x.id);
      assert.ok(TIMINGS[x.trackId].natural[x.index], x.id);
      assert.match(x.answer, /^[a-z]{3,}$/, x.id);
      assert.ok(text.split(/\s+/).length <= MAX_WORDS[level], x.id);
      if (x.cardId) assert.ok(cardInfo(x.cardId), `${x.cardId} is a deck card`);
      else assert.ok(x.answer.length >= 4, x.id);
    }
  }
});

test('the gap: a glossed word first (1B), else the longest meaningful word; never a name or a small common word', () => {
  assert.deepEqual(gapOf('Do you want a [[drink]]?', { drink: {} }), { start: 14, word: 'drink', key: 'drink' });
  assert.deepEqual(gapOf('My sister drinks tea.', {}), { start: 3, word: 'sister' });
  assert.equal(gapOf('Hi Olive, how are you?', {}), undefined);
  assert.equal(gapOf('I think that they would.', {})?.word, undefined);
  assert.equal(gapOf('See you on [[Monday]] at the [[station]].', { station: {} })?.word, 'station');
});

test('checking: case and apostrophe style do not matter; one or two letters off is close; empty is empty', () => {
  assert.equal(checkWord('Improve', 'improve'), 'right');
  assert.equal(checkWord('  drink. ', 'drink'), 'right');
  assert.equal(normalWord('Don’t'), "don't");
  assert.equal(checkWord('imporve', 'improve'), 'close');
  assert.equal(checkWord('drik', 'drink'), 'close');
  assert.equal(checkWord('widny', 'windy'), 'close', 'two letters swapped');
  assert.equal(editDistance('widny', 'windy'), 1);
  assert.equal(checkWord('drk', 'drink'), 'wrong', 'two off in a short word');
  assert.equal(checkWord('banana', 'drink'), 'wrong');
  assert.equal(checkWord('   ', 'drink'), 'empty');
  assert.equal(editDistance('kitten', 'sitting'), 3);
  assert.equal(hintOf('drink', 1), 'd');
  assert.equal(hintOf('drink', 9), 'drin', 'never the whole word');
});

test('a round: 5 sentences from 5 different recordings, the same for the same seed', () => {
  for (const level of LEVELS) {
    const pool = dictationPool('en', level);
    for (let seed = 1; seed <= 100; seed += 1) {
      const round = pickDictation(pool, seed);
      assert.equal(round.length, DICTATION_ROUND);
      assert.equal(new Set(round.map((x) => x.trackId)).size, DICTATION_ROUND);
    }
    assert.deepEqual(pickDictation(pool, 5), pickDictation(pool, 5));
  }
});

test('address #/dinle-yaz/A2; unknown level → not found; no new storage key', () => {
  assert.equal(hashOf({ name: 'dictation', level: 'A2', run: 1 }), '#/dinle-yaz/A2');
  assert.deepEqual(viewOf('#/dinle-yaz/A2', 3), { name: 'dictation', level: 'A2', run: 3 });
  assert.equal(viewOf('#/dinle-yaz/Z1').name, 'not-found');
  assert.equal(viewOf('#/dinle-yaz').name, 'not-found');
  assert.ok(!APP_STORAGE_KEYS.some((k) => /game|oyun|dict|dinle-yaz/.test(k)));
});
