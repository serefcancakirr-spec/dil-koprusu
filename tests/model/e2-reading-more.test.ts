// Stage E2: two more stories for A1, A2, B1 and B2 (8 stories, 24 chapters, 48 questions), after the 12 older stories.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EN_A1_STORIES } from '../../src/reading/en-a1-stories.ts';
import { EN_A2_STORIES } from '../../src/reading/en-a2-stories.ts';
import { EN_B1_STORIES } from '../../src/reading/en-b1-stories.ts';
import { EN_B2_STORIES } from '../../src/reading/en-b2-stories.ts';
import { EN_C1_STORIES } from '../../src/reading/en-c1-stories.ts';
import { EN_A1_STORIES_MORE } from '../../src/reading/en-a1-stories-more.ts';
import { EN_A2_STORIES_MORE } from '../../src/reading/en-a2-stories-more.ts';
import { EN_B1_STORIES_MORE } from '../../src/reading/en-b1-stories-more.ts';
import { EN_B2_STORIES_MORE } from '../../src/reading/en-b2-stories-more.ts';
import { STORIES, cardInfo, cardId, chapterById, storiesOf } from '../../src/reading/stories.ts';
import { headword, markedKeys, plain, sentenceOf, wordCount, type SourceStory } from '../../src/reading/reading-types.ts';
import { APP_STORAGE_KEYS } from '../../src/storage-keys.ts';
import { contentSummary } from '../../src/pages/about-model.ts';

const OLD = [...EN_A1_STORIES, ...EN_A2_STORIES, ...EN_B1_STORIES, ...EN_B2_STORIES, ...EN_C1_STORIES];
const NEW = [...EN_A1_STORIES_MORE, ...EN_A2_STORIES_MORE, ...EN_B1_STORIES_MORE, ...EN_B2_STORIES_MORE];
const LENGTH: Record<string, [number, number]> = { A1: [80, 110], A2: [100, 145], B1: [110, 175], B2: [155, 215] };

test('8 new stories (2 per level A1–B2), 3 chapters each, after the 12 older ones; ids are saved, never rename them', () => {
  assert.deepEqual(NEW.map((s) => s.id), ['en-a1-market', 'en-a1-school-garden', 'en-a2-snow-day', 'en-a2-new-player',
    'en-b1-volunteer', 'en-b1-exchange-student', 'en-b2-the-app', 'en-b2-lighthouse']);
  assert.ok(NEW.every((s) => s.chapters.length === 3 && s.title && /[çğıöşü]/.test(s.summary)));
  assert.equal(STORIES.en.length, 20);
  assert.deepEqual(STORIES.en.slice(0, 12).map((s) => s.id), OLD.map((s) => s.id), 'older stories first, in the same order');
  assert.deepEqual(STORIES.en.slice(12).map((s) => s.id), NEW.map((s) => s.id));
  for (const level of ['A1', 'A2', 'B1', 'B2'] as const) assert.equal(storiesOf('en', level).length, 4, level);
  assert.equal(storiesOf('en', 'C1').length, 4);
  assert.equal(chapterById('en-b2-lighthouse-3')?.chapter.title, 'What the Island Remembered');
  assert.equal(STORIES.de.length, 0, 'German stories wait for a German teacher');
  assert.equal(contentSummary(), '50 dil bilgisi konusu · 20 hikâye · 50 dinleme · 30 konuşma görevi · 30 yazma görevi · seviye testi');
});

test('the approved samples are kept word for word', () => {
  const m = EN_A1_STORIES_MORE[0].chapters[0];
  assert.equal(m.title, 'An Early Start');
  assert.equal(plain(m.paragraphs[0]), 'It is Sunday morning, and it is only six o’clock. Mert’s mother wakes him up. “Come on, Mert! The market opens at seven.” Mert is tired, but he gets dressed quickly. His mother has got a small stall at the Sunday market. She sells fruit and vegetables from their garden.');
  assert.ok(plain(m.paragraphs[1]).endsWith('“Good morning!” Mert says with a big smile.'));
  assert.deepEqual(markedKeys(m).length, 11);
  assert.deepEqual(m.questions[1].options, ['He writes the prices on small cards.', 'He drives the car.', 'He buys apples for his mother.', 'He sells the basket to an old man.']);
  const v = EN_B1_STORIES_MORE[0].chapters[0];
  assert.equal(v.title, 'Too Many Dogs');
  assert.ok(plain(v.paragraphs[0]).startsWith('Ahmet had always wanted a dog, but pets were not allowed in their building.'));
  assert.ok(plain(v.paragraphs[2]).endsWith('He doesn’t trust people yet.”'));
  assert.equal(markedKeys(v).length, 11);
  assert.deepEqual(v.questions[0].options, ['Pets weren’t allowed in their building.', 'His father was afraid of dogs.', 'Dogs were too expensive for his family.', 'He lived too far from the shelter.']);
});

test('chapter length by level: A1 80–110, A2 100–145, B1 110–175, B2 155–215 words', () => {
  for (const s of NEW) for (const c of s.chapters) {
    const [lo, hi] = LENGTH[s.level];
    const n = wordCount(c);
    assert.ok(n >= lo && n <= hi, `${s.id} ${c.title}: ${n}`);
  }
});

test('every marked word has a Turkish gloss, marked once (9–12 per chapter); its sentence is whole and short enough for a card', () => {
  for (const s of NEW) for (const c of s.chapters) {
    const keys = markedKeys(c);
    assert.equal(new Set(keys).size, keys.length, `${c.title}: a word marked twice`);
    assert.deepEqual([...keys].sort(), Object.keys(c.glosses).sort(), c.title);
    assert.ok(keys.length >= 9 && keys.length <= 12, `${c.title}: ${keys.length} words`);
    for (const k of keys) {
      const g = c.glosses[k];
      assert.ok(g.tr && /^(isim|fiil|sıfat|zarf|edat|kalıp)$/.test(g.pos), `${c.title} ${k}`);
      const sentence = plain(sentenceOf(c, k));
      assert.ok(sentence.length > 5 && sentence.length <= 230, `${k}: ${sentence}`);
      assert.equal((sentence.match(/“/g) ?? []).length, (sentence.match(/”/g) ?? []).length, `${k}: quotes ${sentence}`);
      assert.match(sentence, /[.!?”]$/, `${k}: ends a sentence`);
      assert.match(headword(k, g), /^[a-z][a-z ]*$/, `${k}: headword in lower case`);
    }
  }
});

test('new words only: no headword glossed in an earlier story of the same level, and none twice in the new stories of a level', () => {
  const words = (list: SourceStory[], level: string) => list.filter((s) => s.level === level)
    .flatMap((s) => s.chapters.flatMap((c) => markedKeys(c).map((k) => headword(k, c.glosses[k]))));
  for (const level of ['A1', 'A2', 'B1', 'B2']) {
    const before = new Set(words(OLD, level));
    const added = words(NEW, level);
    assert.deepEqual(added.filter((w) => before.has(w)), [], `${level}: already in an earlier story`);
    assert.equal(new Set(added).size, added.length, `${level}: twice in the new stories`);
    assert.ok(added.length >= 55, `${level}: ${added.length} new words`);
  }
});

test('two questions per chapter, 4 different options, Turkish explanation; answers spread over A–D; older answers did not move', () => {
  const positions = new Map<number, number>();
  for (const s of STORIES.en.slice(12)) for (const c of s.chapters) {
    assert.equal(c.questions.length, 2, c.title);
    c.questions.forEach((q, i) => {
      const source = NEW.find((x) => x.id === s.id)!.chapters[c.number - 1].questions[i];
      assert.equal(new Set(q.options).size, 4, q.prompt);
      assert.match(q.explanation, /[çğıöşüÇĞİÖŞÜ]/, `${q.prompt}: Turkish`);
      assert.ok(q.prompt.endsWith('?'), q.prompt);
      assert.doesNotMatch(q.explanation, /(^|[\s(“"])[A-D](\)| şık| seçene)|(^|\s)şık/, `${q.prompt}: names a letter`);
      assert.equal(q.options[q.answer], source.options[0], 'correct option moved, not changed');
      positions.set(q.answer, (positions.get(q.answer) ?? 0) + 1);
    });
  }
  assert.deepEqual([...positions.keys()].sort(), [0, 1, 2, 3]);
  assert.ok(Math.max(...positions.values()) <= 15);
  // The first chapter's answers are the same as before Stage E2.
  assert.deepEqual(STORIES.en[0].chapters[0].questions.map((q) => q.answer), [1, 0]);
});

test('word cards from the new chapters work and nothing new is saved', () => {
  const info = cardInfo(cardId('en-b1-volunteer-1', 'shelter'));
  assert.equal(info?.gloss.tr, 'barınak');
  assert.equal(info?.source, 'The Volunteer · Bölüm 1');
  const scarf = cardInfo(cardId('en-a2-snow-day-1', 'scarves'))!;
  assert.equal(headword(scarf.key, scarf.gloss), 'scarf');
  assert.equal(APP_STORAGE_KEYS.length, 7, 'no new storage key'); // H4: writing:v1 (teacher approved)
});
