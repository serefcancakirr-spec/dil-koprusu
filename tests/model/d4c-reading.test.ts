// Stage D4c logic tests: English C1 stories (4 stories, 12 chapters). English reading is complete (A1–C1). No new key.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EN_C1_STORIES } from '../../src/reading/en-c1-stories.ts';
import { STORIES, defaultReadingLevel, readingLevels, storiesOf } from '../../src/reading/stories.ts';
import { headword, markedKeys, plain, sentenceOf, wordCount } from '../../src/reading/reading-types.ts';
import { APP_STORAGE_KEYS } from '../../src/storage-keys.ts';

const SOURCE = EN_C1_STORIES;

test('4 C1 stories, 3 chapters each, after B2; English reading is complete; ids are saved, never rename them', () => {
  assert.deepEqual(SOURCE.map((s) => s.id), ['en-c1-interpreter', 'en-c1-algorithm', 'en-c1-restoration', 'en-c1-off-the-grid']);
  assert.ok(SOURCE.every((s) => s.level === 'C1' && s.chapters.length === 3 && s.title && s.summary));
  assert.deepEqual(readingLevels('en'), ['A1', 'A2', 'B1', 'B2', 'C1']);
  // Stage E2 adds 8 stories after these 12 (checked in e2-reading-more.test.ts).
  assert.equal(STORIES.en.slice(0, 12).reduce((n, s) => n + s.chapters.length, 0), 36);
  assert.deepEqual(STORIES.en[11].id, 'en-c1-off-the-grid');
  assert.deepEqual(storiesOf('en', 'C1').map((s) => s.chapters[0].id), ['en-c1-interpreter-1', 'en-c1-algorithm-1', 'en-c1-restoration-1', 'en-c1-off-the-grid-1']);
  assert.equal(defaultReadingLevel('en', 'C1'), 'C1');
  assert.equal(APP_STORAGE_KEYS.indexOf('dil-koprusu:listening:v1'), 4, 'no new key in this stage (D5a adds listening as the 5th)');
});

test('the approved samples are kept word for word', () => {
  const a = EN_C1_STORIES[0].chapters[0];
  assert.equal(a.title, 'A Last-Minute Call');
  assert.ok(plain(a.paragraphs[0]).startsWith('The call came at half past six on a Sunday morning.'));
  assert.ok(plain(a.paragraphs[1]).startsWith('Never before had she interpreted at an event of that size.'));
  assert.ok(plain(a.paragraphs[3]).endsWith('It’s to never lose the thread.”'));
  assert.equal(a.questions[0].options[0], 'The interpreter who had been booked was ill.');
  const b = EN_C1_STORIES[1].chapters[0];
  assert.equal(b.title, 'The Internship');
  assert.ok(plain(b.paragraphs[3]).endsWith('With two hundred thousand applications in front of him, he could not.'));
  assert.equal(b.questions[1].options[0], 'He was working with a very large number of applications.');
  assert.equal(markedKeys(a).length, 13);
  assert.equal(markedKeys(b).length, 12);
});

test('chapter length: C1 195–240 words', () => {
  for (const s of SOURCE) for (const c of s.chapters) {
    const n = wordCount(c);
    assert.ok(n >= 195 && n <= 240, `${s.id} ${c.title}: ${n}`);
  }
});

test('every marked word has a Turkish gloss, marked once; its sentence is whole and short enough for a card', () => {
  for (const s of SOURCE) for (const c of s.chapters) {
    const keys = markedKeys(c);
    assert.equal(new Set(keys).size, keys.length, `${c.title}: a word marked twice`);
    assert.deepEqual([...keys].sort(), Object.keys(c.glosses).sort(), c.title);
    assert.ok(keys.length >= 12 && keys.length <= 13, `${c.title}: ${keys.length} words`);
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
  for (const s of STORIES.en.slice(8, 12)) for (const c of s.chapters) c.questions.forEach((q, i) => {
    const source = SOURCE.find((x) => x.id === s.id)!.chapters[c.number - 1].questions[i];
    assert.equal(q.options[q.answer], source.options[0], 'correct option moved, not changed');
    positions.set(q.answer, (positions.get(q.answer) ?? 0) + 1);
  });
  assert.deepEqual([...positions.keys()].sort(), [0, 1, 2, 3]);
  assert.ok(Math.max(...positions.values()) <= 8);
});
