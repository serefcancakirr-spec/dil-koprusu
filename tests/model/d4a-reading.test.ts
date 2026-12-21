// Stage D4a logic tests: English A1–A2 stories, reading progress (dil-koprusu:reading:v1), the word deck
// (dil-koprusu:words:v1: 1, 3, 7, 14, 30 days, at most 20 reviews a day) and the weekly view.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EN_A1_STORIES } from '../../src/reading/en-a1-stories.ts';
import { EN_A2_STORIES } from '../../src/reading/en-a2-stories.ts';
import { STORIES, cardInfo, chapterById, defaultReadingLevel, readingLevels } from '../../src/reading/stories.ts';
import { glossNote, headword, markedKeys, plain, sentenceOf, wordCount } from '../../src/reading/reading-types.ts';
import { finishChapter, loadReading, nextChapterIndex, parseReading } from '../../src/reading/reading-progress.ts';
import { DAILY_LIMIT, addCard, answerCard, dueCards, loadWords, nextDue, parseWords, reviewsToday } from '../../src/words/words-model.ts';
import { addDay, mondayOf, plusDays, weekOf } from '../../src/words/week.ts';
import { APP_STORAGE_KEYS, READING_KEY, WORDS_KEY } from '../../src/storage-keys.ts';
import { clearAppData } from '../../src/profile/profile-model.ts';

const SOURCE = [...EN_A1_STORIES, ...EN_A2_STORIES];

function memory(init: Record<string, string> = {}) {
  const data = new Map(Object.entries(init));
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

test('4 stories (2 A1, 2 A2), 3 chapters each; ids are saved, never rename them', () => {
  assert.deepEqual(SOURCE.map((s) => s.id), ['en-a1-new-neighbour', 'en-a1-grandpa-village', 'en-a2-lost-phone', 'en-a2-cooking-contest']);
  assert.deepEqual(SOURCE.map((s) => s.level), ['A1', 'A1', 'A2', 'A2']);
  assert.ok(SOURCE.every((s) => s.chapters.length === 3 && s.title && s.summary));
  assert.deepEqual(STORIES.en[0].chapters.map((c) => c.id), ['en-a1-new-neighbour-1', 'en-a1-new-neighbour-2', 'en-a1-new-neighbour-3']);
  assert.deepEqual(readingLevels('en').slice(0, 2), ['A1', 'A2']); // D4b adds B1–B2
  assert.equal(STORIES.de.length, 0, 'German stories wait for a German teacher');
});

test('the approved sample "A Truck Next Door" is kept word for word', () => {
  const c = EN_A1_STORIES[0].chapters[0];
  assert.equal(c.title, 'A Truck Next Door');
  assert.equal(c.paragraphs.map(plain).join(' / '),
    'It is Saturday morning. Elif is in her room. She hears a noise outside. She looks out of the window. There is a big truck in front of the house next door. Two men are carrying a sofa. A girl is standing near the truck. She has got a small dog. The dog is brown and very happy. / Elif goes outside. “Hello! I’m Elif,” she says. “Hi! I’m Maya. We are your new neighbours,” the girl says. “And this is Toffee.” Toffee jumps up and licks Elif’s hand. Elif laughs.');
  assert.deepEqual(markedKeys(c), ['hears', 'noise', 'outside', 'truck', 'next door', 'carrying', 'sofa', 'standing', 'neighbours', 'jumps', 'licks', 'laughs']);
  assert.deepEqual(c.questions[0].options, ['A big truck', 'A bus', 'A bike', 'A taxi']);
  assert.deepEqual(c.questions[1].options, ['Maya’s dog', 'Elif’s cat', 'Maya’s brother', 'One of the men']);
  assert.equal(c.glosses.neighbours.word, 'neighbour');
  assert.equal(glossNote('neighbours', c.glosses.neighbours), 'çoğulu: neighbours');
});

test('chapter length: A1 80–110 words, A2 110–150 words', () => {
  for (const s of SOURCE) for (const c of s.chapters) {
    const n = wordCount(c);
    if (s.level === 'A1') assert.ok(n >= 80 && n <= 110, `${s.id} ${c.title}: ${n}`);
    else assert.ok(n >= 110 && n <= 150, `${s.id} ${c.title}: ${n}`);
  }
});

test('every marked word has a Turkish gloss and every gloss is marked exactly once; its sentence is whole', () => {
  for (const s of SOURCE) for (const c of s.chapters) {
    const keys = markedKeys(c);
    assert.equal(new Set(keys).size, keys.length, `${c.title}: a word marked twice`);
    assert.deepEqual([...keys].sort(), Object.keys(c.glosses).sort(), c.title);
    assert.ok(keys.length >= 8 && keys.length <= 12, `${c.title}: ${keys.length} words`);
    for (const k of keys) {
      const g = c.glosses[k];
      assert.ok(g.tr && /^(isim|fiil|sıfat|zarf|edat|kalıp)$/.test(g.pos), `${c.title} ${k}`);
      const sentence = plain(sentenceOf(c, k));
      assert.ok(sentence.length > 5 && sentence.length < 170, `${k}: ${sentence}`);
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
  for (const s of STORIES.en.slice(0, 4)) for (const c of s.chapters) for (const q of c.questions) {
    const source = SOURCE.find((x) => x.id === s.id)!.chapters[c.number - 1].questions[c.questions.indexOf(q)];
    assert.equal(q.options[q.answer], source.options[0], 'correct option moved, not changed');
    positions.set(q.answer, (positions.get(q.answer) ?? 0) + 1);
  }
  assert.deepEqual([...positions.keys()].sort(), [0, 1, 2, 3]);
  assert.ok(Math.max(...positions.values()) <= 8);
});

test('default level: the learner’s level or the highest level with stories below it', () => {
  assert.equal(defaultReadingLevel('en', undefined), 'A1');
  assert.equal(defaultReadingLevel('en', 'A1'), 'A1');
  assert.equal(defaultReadingLevel('en', 'A2'), 'A2');
  assert.ok(['A2', 'B2', 'C1'].includes(defaultReadingLevel('en', 'C1')!)); // the highest level with stories
  assert.equal(defaultReadingLevel('de', 'A1'), undefined);
});

test('reading progress: saved only on finish, continues at the first unfinished chapter, unreadable data left alone', () => {
  const store = memory();
  let state = loadReading(store);
  assert.equal(state.status, 'empty');
  assert.equal(store.data.size, 0, 'reading saves nothing');
  const ids = STORIES.en[0].chapters.map((c) => c.id);
  assert.equal(nextChapterIndex(state.progress, ids), 0);
  state = finishChapter(store, state, ids[0], '2026-12-12');
  assert.deepEqual(JSON.parse(store.getItem(READING_KEY)!), { version: 1, chapters: { [ids[0]]: '2026-12-12' }, days: ['2026-12-12'] });
  assert.equal(nextChapterIndex(state.progress, ids), 1);
  state = finishChapter(store, state, ids[0], '2026-12-13');
  assert.deepEqual(state.progress.days, ['2026-12-12', '2026-12-13']);
  assert.equal(parseReading(store.getItem(READING_KEY)).status, 'ok');

  for (const bad of ['{', '[]', '{"version":2,"chapters":{},"days":[]}', '{"version":1,"chapters":{"x":"2026-12-12"},"days":[]}',
    '{"version":1,"chapters":{},"days":["12.12.2026"]}', '{"version":1,"chapters":{},"days":[],"extra":1}']) {
    const s = memory({ [READING_KEY]: bad });
    const st = finishChapter(s, loadReading(s), ids[0], '2026-12-12');
    assert.equal(st.status, 'unreadable', bad);
    assert.equal(s.getItem(READING_KEY), bad, 'left alone');
    assert.ok(st.progress.chapters[ids[0]], 'kept in memory for this visit');
  }
});

test('deck cards point to a story word; the headword and its sentence come from the story', () => {
  const info = cardInfo('en-a1-new-neighbour-1:neighbours')!;
  assert.equal(info.story.title, 'The New Neighbour');
  assert.equal(info.chapter.number, 1);
  assert.equal(headword(info.key, info.gloss), 'neighbour');
  assert.equal(plain(sentenceOf(info.chapter, info.key)), '“Hi! I’m Maya. We are your new neighbours,” the girl says.');
  assert.equal(cardInfo('en-a1-new-neighbour-1:nothing'), undefined);
  assert.equal(cardInfo('nonsense'), undefined);
  assert.ok(chapterById('en-a2-cooking-contest-3'));
});

test('word deck: add, "Biliyorum" after 1, 3, 7, 14, 30, 30 days, "Tekrar göster" stays today', () => {
  const store = memory();
  let state = loadWords(store);
  const id = 'en-a1-new-neighbour-1:truck';
  state = addCard(store, state, id, '2026-12-12');
  assert.deepEqual(JSON.parse(store.getItem(WORDS_KEY)!), {
    version: 1, cards: { [id]: { added: '2026-12-12', due: '2026-12-12', step: 0 } }, reviews: { date: '2000-01-01', count: 0 }, days: [],
  });
  assert.equal(addCard(store, state, id, '2026-12-13'), state, 'adding twice changes nothing');
  assert.deepEqual(dueCards(state.progress, '2026-12-12'), [id]);

  state = answerCard(store, state, id, false, '2026-12-12');
  assert.deepEqual(state.progress.cards[id], { added: '2026-12-12', due: '2026-12-12', step: 0 });
  assert.equal(reviewsToday(state.progress, '2026-12-12'), 1);

  let day = '2026-12-12';
  const gaps: number[] = [];
  for (let i = 0; i < 6; i += 1) {
    state = answerCard(store, state, id, true, day);
    const due = state.progress.cards[id].due;
    gaps.push(Math.round((Date.parse(due) - Date.parse(day)) / 86400000));
    assert.deepEqual(dueCards(state.progress, day), [], 'not due again the same day');
    day = due;
  }
  assert.deepEqual(gaps, [1, 3, 7, 14, 30, 30]);
  state = answerCard(store, state, id, false, day);
  assert.equal(state.progress.cards[id].step, 0, '"Tekrar göster" starts again from 1 day');
  assert.equal(parseWords(store.getItem(WORDS_KEY)).status, 'ok');
  assert.ok(state.progress.days.includes(day) && state.progress.days.length <= 14);
});

test('at most 20 reviews a day; a new day starts again from 0', () => {
  const store = memory();
  let state = loadWords(store);
  const id = 'en-a1-new-neighbour-1:sofa';
  state = addCard(store, state, id, '2026-12-12');
  for (let i = 0; i < 25; i += 1) state = answerCard(store, state, id, false, '2026-12-12');
  assert.equal(reviewsToday(state.progress, '2026-12-12'), DAILY_LIMIT);
  assert.equal(DAILY_LIMIT, 20);
  assert.equal(reviewsToday(state.progress, '2026-12-13'), 0);
  state = answerCard(store, state, id, true, '2026-12-13');
  assert.deepEqual(state.progress.reviews, { date: '2026-12-13', count: 1 });
});

test('due order and the next review date', () => {
  const store = memory();
  let state = loadWords(store);
  state = addCard(store, state, 'en-a1-new-neighbour-1:truck', '2026-12-10');
  state = addCard(store, state, 'en-a1-new-neighbour-1:sofa', '2026-12-11');
  state = addCard(store, state, 'en-a1-new-neighbour-1:noise', '2026-12-12');
  state = answerCard(store, state, 'en-a1-new-neighbour-1:noise', true, '2026-12-12');
  assert.deepEqual(dueCards(state.progress, '2026-12-12'), ['en-a1-new-neighbour-1:truck', 'en-a1-new-neighbour-1:sofa']);
  assert.deepEqual(dueCards(state.progress, '2026-12-12', (i) => !i.endsWith('truck')), ['en-a1-new-neighbour-1:sofa']);
  assert.equal(nextDue(state.progress, '2026-12-12'), '2026-12-13');
});

test('unreadable deck data is never overwritten; changes stay in memory', () => {
  for (const bad of ['{', 'null', '{"version":1,"cards":{},"reviews":{"date":"2026-12-12","count":0}}',
    '{"version":1,"cards":{"en-a1-x-1:truck":{"added":"2026-12-12","due":"2026-12-12"}},"reviews":{"date":"2026-12-12","count":0},"days":[]}',
    '{"version":1,"cards":{},"reviews":{"date":"2026-12-12","count":-1},"days":[]}']) {
    const store = memory({ [WORDS_KEY]: bad });
    let state = loadWords(store);
    assert.equal(state.status, 'unreadable', bad);
    state = addCard(store, state, 'en-a1-new-neighbour-1:truck', '2026-12-12');
    state = answerCard(store, state, 'en-a1-new-neighbour-1:truck', true, '2026-12-12');
    assert.equal(store.getItem(WORDS_KEY), bad, 'left alone');
    assert.equal(state.progress.cards['en-a1-new-neighbour-1:truck'].step, 1, 'in memory');
  }
});

test('weekly view: Monday–Sunday, days from reading and the deck together, Menti only on Sunday with a day', () => {
  assert.equal(mondayOf('2026-12-12'), '2026-12-07'); // Saturday
  assert.equal(mondayOf('2026-12-13'), '2026-12-07'); // Sunday
  assert.equal(mondayOf('2026-12-14'), '2026-12-14'); // Monday
  assert.equal(plusDays('2026-12-31', 1), '2027-01-01');
  const w = weekOf('2026-12-12', ['2026-12-08', '2026-12-01'], ['2026-12-08', '2026-12-12']);
  assert.deepEqual(w.dates, ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13']);
  assert.deepEqual(w.studied, [false, true, false, false, false, true, false]);
  assert.equal(w.count, 2);
  assert.equal(w.today, 5);
  assert.equal(w.weekEnd, false);
  assert.equal(weekOf('2026-12-13', ['2026-12-08']).weekEnd, true);
  assert.equal(weekOf('2026-12-13', []).weekEnd, false, 'no praise for an empty week, and no blame');
  assert.equal(weekOf('2026-12-14', ['2026-12-08']).count, 0, 'a new week starts empty; nothing is lost');
  assert.deepEqual(addDay(Array.from({ length: 14 }, (_, i) => plusDays('2026-11-01', i)), '2026-12-12').length, 14);
});

test('"Verilerimi sil" removes the two new keys too', () => {
  assert.deepEqual([...APP_STORAGE_KEYS].slice(0, 4), ['dil-koprusu:profile:v1', 'dil-koprusu:grammar:v1', 'dil-koprusu:reading:v1', 'dil-koprusu:words:v1']); // D5a adds listening
  const store = memory({ [READING_KEY]: '{}', [WORDS_KEY]: '{}', other: 'keep' });
  clearAppData(store);
  assert.equal(store.getItem(READING_KEY), null);
  assert.equal(store.getItem(WORDS_KEY), null);
  assert.equal(store.getItem('other'), 'keep');
});
