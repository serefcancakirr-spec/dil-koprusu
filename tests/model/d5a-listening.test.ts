// Stage D5a logic tests: English A1–A2 listening (12 tracks, 36 questions, 24 recordings), the new key
// dil-koprusu:listening:v1 and listening words in the deck.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { EN_A1_LISTENING } from '../../src/listening/en-a1-listening.ts';
import { EN_A2_LISTENING } from '../../src/listening/en-a2-listening.ts';
import { LISTENING, SPEEDS, defaultListeningLevel, defaultSpeed, listeningLevels, trackById, tracksOf } from '../../src/listening/listening.ts';
import { audioPath, lineSentences, sentenceAt, spokenSentences, trackKeys, trackWordCount } from '../../src/listening/listening-types.ts';
import { finishTrack, loadListening, parseListening } from '../../src/listening/listening-progress.ts';
import { TIMINGS } from '../../src/listening/timings.ts';
import { cardInfo } from '../../src/reading/stories.ts';
import { headword, plain } from '../../src/reading/reading-types.ts';
import { APP_STORAGE_KEYS, LISTENING_KEY } from '../../src/storage-keys.ts';
import { clearAppData } from '../../src/profile/profile-model.ts';
import { weekOf } from '../../src/words/week.ts';

const SOURCE = [...EN_A1_LISTENING, ...EN_A2_LISTENING];
const APPROVED_A1 = [["Mrs Green", "Hello, Deniz. What would you like today?"], ["Deniz", "Hello, Mrs Green. What’s on the menu?"], ["Mrs Green", "We’ve got chicken and rice, or pasta with tomato sauce. There’s also vegetable soup."], ["Deniz", "Hmm. I don’t like tomatoes. Can I have the chicken and rice, please?"], ["Mrs Green", "Of course. Do you want a drink?"], ["Deniz", "Yes, an orange juice, please. How much is it?"], ["Mrs Green", "The lunch is four pounds, and the juice is one pound. So that’s five pounds."], ["Deniz", "Here you are. Thank you!"], ["Mrs Green", "Thank you. Enjoy your lunch!"]];
const APPROVED_A2 = [["Mr Davies", "Good morning, everyone. I have some information about our school trip to the science museum next Friday. The bus will leave from the school gate at half past eight, so please don’t be late. We will come back at about four o’clock."], ["Mr Davies", "You don’t need to bring money for the tickets, because the school has already paid for them. But please bring a packed lunch and a bottle of water. You can’t buy food inside the museum, and the café next to it is quite expensive. Remember to wear comfortable shoes, because we’ll walk a lot."], ["Mr Davies", "And one more thing: you must give me the form signed by your parents by Wednesday. If I don’t have your form, I’m afraid you can’t come. Any questions? Ask me after class."]];

function memory(init: Record<string, string> = {}) {
  const data = new Map(Object.entries(init));
  return {
    getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

const ids = (level: string) => [1, 2, 3, 4, 5, 6].map((n) => `en-${level}-listen-${n}`);

test('6 tracks per level (A1, A2); ids are saved, never rename them; German waits for a German teacher', () => {
  assert.deepEqual(SOURCE.map((t) => t.id), [...ids('a1'), ...ids('a2')]);
  assert.deepEqual(listeningLevels('en').slice(0, 2), ['A1', 'A2']);
  assert.equal(LISTENING.de.length, 0);
  assert.deepEqual(tracksOf('en', 'A2').slice(0, 6).map((t) => t.number), [1, 2, 3, 4, 5, 6]); // E3a adds 7–10
  assert.equal(defaultListeningLevel('en', 'A2'), 'A2');
  assert.equal(defaultListeningLevel('en', 'A1'), 'A1');
  assert.equal(defaultListeningLevel('en', undefined), 'A1');
  assert.equal(defaultSpeed('A1'), 'slow');
  assert.equal(defaultSpeed('B1'), 'natural');
  assert.deepEqual(SPEEDS.A1, { slow: 0.75, natural: 0.92 });
  assert.deepEqual(SPEEDS.A2, { slow: 0.8, natural: 0.97 });
  assert.equal(trackById('en-a2-listen-3')?.title, 'Lost Property');
});

test('the approved samples are kept word for word', () => {
  assert.equal(EN_A1_LISTENING[0].title, 'Lunch at the Canteen');
  assert.deepEqual(EN_A1_LISTENING[0].lines.map((l) => [l.speaker, plain(l.text)]), APPROVED_A1);
  assert.deepEqual(EN_A1_LISTENING[0].voices, { 'Mrs Green': 'bf_isabella', Deniz: 'am_puck' });
  assert.equal(EN_A2_LISTENING[0].title, 'The School Trip');
  assert.deepEqual(EN_A2_LISTENING[0].lines.map((l) => [l.speaker, plain(l.text)]), APPROVED_A2);
  assert.deepEqual(EN_A2_LISTENING[0].voices, { 'Mr Davies': 'bm_daniel' });
  assert.equal(EN_A1_LISTENING[0].questions[2].options[0], 'Five pounds');
  assert.equal(EN_A2_LISTENING[0].questions[2].options[0], 'Give Mr Davies a form signed by their parents');
});

test('every track: a known speaker per line, a Turkish situation, A1 60–140 words, A2 100–200 words, all four kinds', () => {
  for (const t of SOURCE) {
    assert.ok(t.title && /^[A-ZÇĞİÖŞÜ].+\.$/.test(t.situation), t.id);
    for (const l of t.lines) assert.ok(t.voices[l.speaker], `${t.id}: ${l.speaker}`);
    assert.ok(Object.keys(t.voices).every((s) => t.lines.some((l) => l.speaker === s)), `${t.id}: a voice nobody uses`);
    const n = trackWordCount(t);
    const [min, max] = t.level === 'A1' ? [60, 140] : [100, 200];
    assert.ok(n >= min && n <= max, `${t.id}: ${n} words`);
    for (const l of t.lines) assert.ok(!/\b(Mr|Mrs|Dr|Ms)\./.test(l.text), `${t.id}: write Mr/Mrs without a full stop`);
  }
  assert.equal(new Set(SOURCE.map((t) => t.kind)).size, 4);
});

test('glossed words: each marked once, 7–10 per track, a Turkish meaning and a plain headword', () => {
  let total = 0;
  for (const t of SOURCE) {
    const keys = trackKeys(t);
    assert.equal(new Set(keys).size, keys.length, `${t.id}: a word marked twice`);
    assert.deepEqual([...keys].sort(), Object.keys(t.glosses).sort(), t.id);
    assert.ok(keys.length >= 7 && keys.length <= 10, `${t.id}: ${keys.length} words`);
    for (const k of keys) {
      assert.match(headword(k, t.glosses[k]), /^[a-z][a-z ]*$/, `${t.id}: ${k}`);
      assert.ok(t.glosses[k].tr.trim(), `${t.id}: ${k}`);
    }
    total += keys.length;
  }
  assert.ok(total >= 90, `${total}`);
});

test('three questions per track: four different options, Turkish explanations that never name a letter', () => {
  for (const t of SOURCE) {
    assert.equal(t.questions.length, 3, t.id);
    for (const q of t.questions) {
      assert.equal(new Set(q.options).size, 4, `${t.id}: ${q.prompt}`);
      assert.ok(/[çğıöşüÇĞİÖŞÜ]/.test(q.explanation), `${t.id}: ${q.prompt}`);
      assert.ok(!/\b[A-D] (seçeneği|şıkkı)|\([A-D]\)/.test(q.explanation), `${t.id}: ${q.prompt}`);
    }
  }
});

test('answers are spread over A–D and the correct option is the first source option', () => {
  const positions = new Map<number, number>();
  LISTENING.en.slice(0, SOURCE.length).forEach((t, i) => {
    t.questions.slice(0, 3).forEach((q, qi) => { // Stage E8: the older three
      assert.equal(q.options[q.answer], SOURCE[i].questions[qi].options[0], `${t.id} ${qi}`);
      positions.set(q.answer, (positions.get(q.answer) ?? 0) + 1);
    });
  });
  assert.deepEqual([...positions.keys()].sort(), [0, 1, 2, 3]);
  assert.ok(Math.min(...positions.values()) >= 7, JSON.stringify([...positions]));
});

test('every track has both recordings and one timing per sentence, in order', () => {
  for (const t of SOURCE) {
    const spoken = spokenSentences(t);
    for (const speed of ['slow', 'natural'] as const) {
      const file = new URL(`../../public/${audioPath(t.id, speed)}`, import.meta.url);
      assert.ok(existsSync(file), `${t.id}-${speed}.mp3`);
      assert.ok(statSync(file).size > 50_000 && statSync(file).size < 600_000, `${t.id}-${speed}.mp3 size`);
      const marks = TIMINGS[t.id]?.[speed];
      assert.equal(marks?.length, spoken.length, `${t.id} ${speed}: timings`);
      marks.forEach(([a, b], i) => {
        assert.ok(b > a, `${t.id} ${speed} ${i}`);
        if (i) assert.ok(a >= marks[i - 1][1], `${t.id} ${speed} ${i}: order`);
      });
    }
    assert.ok(TIMINGS[t.id].slow.at(-1)![1] > TIMINGS[t.id].natural.at(-1)![1], `${t.id}: slow is longer`);
  }
});

test('sentences: split after . ! ? before a capital or a marked word; the sentence playing at a time', () => {
  assert.deepEqual(lineSentences('Yes, please. [[How much]] is it? Hmm. OK!'), ['Yes, please.', '[[How much]] is it?', 'Hmm.', 'OK!']);
  assert.deepEqual(lineSentences('Hello, Mrs Green. What’s on the [[menu]]?'), ['Hello, Mrs Green.', 'What’s on the [[menu]]?']);
  const marks: [number, number][] = [[0, 1.5], [1.8, 3], [3.5, 5]];
  assert.equal(sentenceAt(marks, 0), 0);
  assert.equal(sentenceAt(marks, 1.6), 0);
  assert.equal(sentenceAt(marks, 1.8), 1);
  assert.equal(sentenceAt(marks, 9), 2);
  assert.equal(sentenceAt([], 1), -1);
});

test('dil-koprusu:listening:v1: written only by finishing, unreadable data never overwritten, removed by "Verilerimi sil"', () => {
  assert.equal(LISTENING_KEY, 'dil-koprusu:listening:v1');
  assert.deepEqual([...APP_STORAGE_KEYS].slice(0, 5), ['dil-koprusu:profile:v1', 'dil-koprusu:grammar:v1', 'dil-koprusu:reading:v1', 'dil-koprusu:words:v1', 'dil-koprusu:listening:v1']); // D6a adds speaking
  const store = memory();
  const empty = loadListening(store);
  assert.equal(empty.status, 'empty');
  assert.equal(store.getItem(LISTENING_KEY), null, 'a visit writes nothing');
  const done = finishTrack(store, empty, 'en-a1-listen-2', '2026-12-12');
  assert.deepEqual(JSON.parse(store.getItem(LISTENING_KEY)!), { version: 1, tracks: { 'en-a1-listen-2': '2026-12-12' }, days: ['2026-12-12'] });
  assert.deepEqual(parseListening(store.getItem(LISTENING_KEY)), done);
  const bads = ['{', '[]', '{"version":2,"tracks":{},"days":[]}', '{"version":1,"tracks":{"en-a1-new-neighbour-1":"2026-12-12"},"days":[]}', '{"version":1,"tracks":{},"days":["x"]}', '{"version":1,"tracks":{},"days":[],"extra":1}'];
  for (const bad of bads) {
    const s = memory({ [LISTENING_KEY]: bad });
    const st = loadListening(s);
    assert.equal(st.status, 'unreadable', bad);
    const after = finishTrack(s, st, 'en-a1-listen-1', '2026-12-12');
    assert.equal(s.getItem(LISTENING_KEY), bad, 'left alone');
    assert.ok(after.progress.tracks['en-a1-listen-1'], 'kept in memory for this visit');
  }
  const all = memory({ [LISTENING_KEY]: '{}', other: 'keep' });
  clearAppData(all);
  assert.equal(all.getItem(LISTENING_KEY), null);
  assert.equal(all.getItem('other'), 'keep');
});

test('listening days count in the weekly view', () => {
  const week = weekOf('2026-12-12', [], [], ['2026-12-08', '2026-12-12']);
  assert.equal(week.count, 2);
  assert.deepEqual(week.studied, [false, true, false, false, false, true, false]);
});

test('deck cards from a listening word: sentence and source come from the track', () => {
  const info = cardInfo('en-a1-listen-1:How much')!;
  assert.equal(headword(info.key, info.gloss), 'how much');
  assert.equal(info.source, 'Lunch at the Canteen · Dinleme');
  assert.equal(plain(info.sentence), 'How much is it?');
  assert.equal(cardInfo('en-a2-listen-6:Shall we')!.sentence, '[[Shall we]] meet in front of the library at two?');
  assert.equal(cardInfo('en-a1-listen-1:nothing'), undefined);
  assert.equal(cardInfo('en-a1-new-neighbour-1:neighbours')!.source, 'The New Neighbour · Bölüm 1');
});
