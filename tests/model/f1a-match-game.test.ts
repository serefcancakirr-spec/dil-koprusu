// Stage F1a: "Kelime eşleştirme" (teacher's choice: both ways to play; nothing saved). Words from each level's stories and
// listening tracks (or the learner's deck); a round is 6 words with 6 different meanings; addresses #/eslestir/<A1|deste>
// and #/hafiza/<A1|deste>; no new storage key.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/languages.ts';
import {
  ROUND_SIZE, columnsOf, deckPlayable, isPair, levelWords, memoryCards, pickRound, shortMeaning, uniqueWords,
} from '../../src/games/match-model.ts';
import { cardInfo } from '../../src/reading/stories.ts';
import { hashOf, viewOf } from '../../src/routing/routes.ts';
import { APP_STORAGE_KEYS } from '../../src/storage-keys.ts';

test('every English level has at least 150 different words, each a real deck card id with a short meaning', () => {
  for (const level of LEVELS) {
    const words = levelWords('en', level);
    assert.ok(words.length >= 150, `${level}: ${words.length}`);
    assert.equal(uniqueWords(words).length, words.length);
    for (const w of words) {
      assert.ok(cardInfo(w.id), `${w.id} is a deck card`);
      assert.ok(w.tr.length >= 2 && w.tr.length <= 36 && !w.tr.includes('('), `${w.id}: ${w.tr}`);
    }
  }
});

test('shortMeaning drops notes in brackets and keeps only the first meaning of a long one', () => {
  assert.equal(shortMeaning('beklemek (birini/bir şeyi)'), 'beklemek');
  assert.equal(shortMeaning('hoş geldin (welcome cake: hoş geldin pastası)'), 'hoş geldin');
  assert.equal(shortMeaning('el yordamıyla aramak, beceriksizce yoklamak'), 'el yordamıyla aramak');
  assert.equal(shortMeaning('menü, yemek listesi'), 'menü, yemek listesi');
});

test('a round: 6 words, 6 different meanings, the same for the same seed, different for another', () => {
  const pool = levelWords('en', 'A1');
  for (let seed = 1; seed <= 200; seed += 1) {
    const round = pickRound(pool, seed);
    assert.equal(round.length, ROUND_SIZE);
    assert.equal(new Set(round.map((w) => w.tr.toLocaleLowerCase('tr'))).size, ROUND_SIZE);
    assert.equal(new Set(round.map((w) => w.word.toLowerCase())).size, ROUND_SIZE);
  }
  assert.deepEqual(pickRound(pool, 7), pickRound(pool, 7));
  assert.notDeepEqual(pickRound(pool, 7).map((w) => w.id), pickRound(pool, 8).map((w) => w.id));
});

test('columns are in two different orders; memory has 12 cards, each word and its meaning once', () => {
  const round = pickRound(levelWords('en', 'B1'), 42);
  for (let seed = 1; seed <= 100; seed += 1) {
    const { left, right } = columnsOf(round, seed);
    assert.deepEqual([...left].map((w) => w.id).sort(), round.map((w) => w.id).sort());
    assert.deepEqual([...right].map((w) => w.id).sort(), round.map((w) => w.id).sort());
    assert.ok(right.some((w, i) => w.id !== left[i].id), 'not the same order');
  }
  const cards = memoryCards(round, 3);
  assert.equal(cards.length, 12);
  assert.equal(new Set(cards.map((c) => c.key)).size, 12);
  const en = cards.find((c) => c.side === 'en')!;
  const tr = cards.find((c) => c.side === 'tr' && c.wordId === en.wordId)!;
  assert.ok(isPair(en, tr));
  assert.ok(!isPair(en, en));
  assert.ok(!isPair(en, cards.find((c) => c.side === 'tr' && c.wordId !== en.wordId)!));
});

test('the deck can be played only with 6 different words', () => {
  const words = levelWords('en', 'A2');
  assert.equal(deckPlayable(words.slice(0, 5)), false);
  assert.equal(deckPlayable(words.slice(0, 6)), true);
  assert.equal(deckPlayable([...words.slice(0, 5), { ...words[0], id: 'x' }]), false, 'same word twice counts once');
});

test('addresses: #/oyunlar, #/eslestir/A2, #/hafiza/deste; unknown → not found; no new storage key', () => {
  assert.equal(hashOf({ name: 'games' }), '#/oyunlar');
  assert.deepEqual(viewOf('#/oyunlar'), { name: 'games' });
  assert.deepEqual(viewOf('#/eslestir/A2', 5), { name: 'match', mode: 'columns', source: 'A2', run: 5 });
  assert.deepEqual(viewOf('#/hafiza/deste', 6), { name: 'match', mode: 'memory', source: 'deck', run: 6 });
  assert.equal(hashOf({ name: 'match', mode: 'memory', source: 'deck', run: 1 }), '#/hafiza/deste');
  assert.equal(hashOf({ name: 'match', mode: 'columns', source: 'C1', run: 1 }), '#/eslestir/C1');
  assert.equal(viewOf('#/eslestir/D1').name, 'not-found');
  assert.equal(viewOf('#/hafiza').name, 'not-found');
  assert.ok(!APP_STORAGE_KEYS.some((k) => /game|oyun|match/.test(k)));
});
