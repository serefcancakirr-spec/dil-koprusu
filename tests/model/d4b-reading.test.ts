// Stage D4b logic tests: English B1–B2 stories (4 stories, 12 chapters). No new storage key.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EN_B1_STORIES } from '../../src/reading/en-b1-stories.ts';
import { EN_B2_STORIES } from '../../src/reading/en-b2-stories.ts';
import { STORIES, defaultReadingLevel, readingLevels, storiesOf } from '../../src/reading/stories.ts';
import { headword, markedKeys, plain, sentenceOf, wordCount } from '../../src/reading/reading-types.ts';
import { APP_STORAGE_KEYS } from '../../src/storage-keys.ts';

const SOURCE = [...EN_B1_STORIES, ...EN_B2_STORIES];

test('4 stories (2 B1, 2 B2), 3 chapters each, after A1–A2; ids are saved, never rename them', () => {
  assert.deepEqual(SOURCE.map((s) => s.id), ['en-b1-last-bus', 'en-b1-summer-job', 'en-b2-viral-video', 'en-b2-debate']);
  assert.deepEqual(SOURCE.map((s) => s.level), ['B1', 'B1', 'B2', 'B2']);
  assert.ok(SOURCE.every((s) => s.chapters.length === 3 && s.title && s.summary));
  assert.deepEqual(readingLevels('en').slice(0, 4), ['A1', 'A2', 'B1', 'B2']); // D4c adds C1
  assert.deepEqual(STORIES.en.slice(4, 8).map((s) => s.id), SOURCE.map((s) => s.id));
  assert.deepEqual(storiesOf('en', 'B2').slice(0, 2).map((s) => s.chapters[2].id), ['en-b2-viral-video-3', 'en-b2-debate-3']);
  assert.equal(defaultReadingLevel('en', 'B2'), 'B2');
  assert.equal(defaultReadingLevel('en', 'B1'), 'B1');
  assert.equal(APP_STORAGE_KEYS.indexOf('dil-koprusu:listening:v1'), 4, 'no new key in this stage (D5a adds listening as the 5th)');
});

test('the approved samples are kept word for word', () => {
  const bus = EN_B1_STORIES[0].chapters[0];
  assert.equal(plain(bus.paragraphs[0]),
    'Kerem had never missed the last bus before. He had stayed late at the library to finish his history project, and when he finally looked at his phone, it was already 11:15. The bus left at 11:10. He ran to the stop anyway, hoping the driver had been late, but the street was empty. His phone battery was at three percent. He could call his mother, but she would be worried, and she had told him not to stay out late. He decided to walk. It was only four kilometres, after all. As he turned into the dark road beside the park, he noticed that someone was walking behind him. When he stopped, the footsteps stopped too.');
  assert.deepEqual(bus.questions[0].options, ['He stayed at the library too long.', 'The bus came early.', 'He lost his phone.', 'He was talking to a friend.']);
  assert.deepEqual(bus.questions[1].options, ['He didn’t want her to worry.', 'His phone was broken.', 'She was asleep.', 'He didn’t know her number.']);
  const video = EN_B2_STORIES[0].chapters[0];
  assert.equal(video.title, 'Forty Thousand Views');
  assert.ok(plain(video.paragraphs[2]).endsWith('but he realised he didn’t have a good reply.'));
  assert.deepEqual(markedKeys(video), ['noticed', 'by eye', 'edited', 'subtitles', 'buzzing', 'blogger', 'treasure', 'puzzled', 'realised', 'reply']);
  assert.equal(video.questions[1].options[0], 'He posted the video without asking her.');
});

test('chapter length: B1 110–170 words, B2 155–210 words', () => {
  for (const s of SOURCE) for (const c of s.chapters) {
    const n = wordCount(c);
    if (s.level === 'B1') assert.ok(n >= 110 && n <= 170, `${s.id} ${c.title}: ${n}`);
    else assert.ok(n >= 155 && n <= 210, `${s.id} ${c.title}: ${n}`);
  }
});

test('every marked word has a Turkish gloss, marked once; its sentence is whole and short enough for a card', () => {
  for (const s of SOURCE) for (const c of s.chapters) {
    const keys = markedKeys(c);
    assert.equal(new Set(keys).size, keys.length, `${c.title}: a word marked twice`);
    assert.deepEqual([...keys].sort(), Object.keys(c.glosses).sort(), c.title);
    assert.ok(keys.length >= 10 && keys.length <= 12, `${c.title}: ${keys.length} words`);
    for (const k of keys) {
      const g = c.glosses[k];
      assert.ok(g.tr && /^(isim|fiil|sıfat|zarf|edat|kalıp)$/.test(g.pos), `${c.title} ${k}`);
      const sentence = plain(sentenceOf(c, k));
      assert.ok(sentence.length > 5 && sentence.length <= 170, `${k}: ${sentence}`);
      assert.equal((sentence.match(/“/g) ?? []).length, (sentence.match(/”/g) ?? []).length, `${k}: quotes ${sentence}`);
      assert.match(sentence, /[.!?”]$/, `${k}: ends a sentence`);
      assert.match(headword(k, g), /^[a-z][a-z ]*$/, `${k}: headword in lower case`);
    }
  }
});

test('two questions per chapter, 4 different options, Turkish explanation; answers spread over A–D', () => {
  const positions = new Map<number, number>();
  for (const s of SOURCE) for (const c of s.chapters) {
    assert.equal(c.questions.length, 2, c.title);
    for (const q of c.questions) {
      assert.equal(new Set(q.options).size, 4, q.prompt);
      assert.match(q.explanation, /[çğıöşüÇĞİÖŞÜ]/, `${q.prompt}: Turkish`);
      assert.ok(q.prompt.endsWith('?'), q.prompt);
    }
  }
  for (const s of STORIES.en.slice(4, 8)) for (const c of s.chapters) c.questions.forEach((q, i) => {
    const source = SOURCE.find((x) => x.id === s.id)!.chapters[c.number - 1].questions[i];
    assert.equal(q.options[q.answer], source.options[0], 'correct option moved, not changed');
    positions.set(q.answer, (positions.get(q.answer) ?? 0) + 1);
  });
  assert.deepEqual([...positions.keys()].sort(), [0, 1, 2, 3]);
  assert.ok(Math.max(...positions.values()) <= 8);
});
