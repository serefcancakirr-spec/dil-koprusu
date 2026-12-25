// Stage E3a: four more listening tracks for A1, A2 and B1 (12 tracks, 36 questions, 24 recordings), after the 30 older ones.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { EN_A1_LISTENING } from '../../src/listening/en-a1-listening.ts';
import { EN_A2_LISTENING } from '../../src/listening/en-a2-listening.ts';
import { EN_B1_LISTENING } from '../../src/listening/en-b1-listening.ts';
import { EN_A1_LISTENING_MORE } from '../../src/listening/en-a1-listening-more.ts';
import { EN_A2_LISTENING_MORE } from '../../src/listening/en-a2-listening-more.ts';
import { EN_B1_LISTENING_MORE } from '../../src/listening/en-b1-listening-more.ts';
import { LISTENING, trackById, tracksOf } from '../../src/listening/listening.ts';
import { audioPath, spokenSentences, trackKeys, trackWordCount, type SourceTrack } from '../../src/listening/listening-types.ts';
import { TIMINGS } from '../../src/listening/timings.ts';
import { cardInfo } from '../../src/reading/stories.ts';
import { headword, plain } from '../../src/reading/reading-types.ts';
import { APP_STORAGE_KEYS } from '../../src/storage-keys.ts';
import { contentSummary } from '../../src/pages/about-model.ts';

const OLD = [...EN_A1_LISTENING, ...EN_A2_LISTENING, ...EN_B1_LISTENING];
const NEW = [...EN_A1_LISTENING_MORE, ...EN_A2_LISTENING_MORE, ...EN_B1_LISTENING_MORE];
const LENGTH: Record<string, [number, number]> = { A1: [60, 140], A2: [100, 200], B1: [150, 230] };
const ids = (level: string) => [7, 8, 9, 10].map((n) => `en-${level}-listen-${n}`);

test('12 new tracks (7–10 for A1, A2, B1) after the 30 older ones; ids are saved, never rename them', () => {
  assert.deepEqual(NEW.map((t) => t.id), [...ids('a1'), ...ids('a2'), ...ids('b1')]);
  assert.equal(LISTENING.en.length, 42);
  assert.deepEqual(LISTENING.en.slice(30).map((t) => t.id), NEW.map((t) => t.id));
  for (const level of ['A1', 'A2', 'B1'] as const) assert.deepEqual(tracksOf('en', level).map((t) => t.number), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  for (const level of ['B2', 'C1'] as const) assert.equal(tracksOf('en', level).length, 6, `${level} comes in E3b`);
  assert.equal(trackById('en-b1-listen-10')?.title, 'A Problem with an Online Order');
  assert.equal(LISTENING.de.length, 0);
  assert.equal(contentSummary(), '50 dil bilgisi konusu · 20 hikâye · 42 dinleme · 30 konuşma görevi · seviye testi');
  assert.equal(APP_STORAGE_KEYS.length, 6, 'no new storage key');
});

test('the approved samples are kept word for word', () => {
  const a = EN_A1_LISTENING_MORE[0];
  assert.equal(a.title, 'A Birthday Present');
  assert.equal(plain(a.lines[1].text), 'Yes, please. It’s my brother’s birthday on Saturday. I want to buy him a book.');
  assert.equal(plain(a.lines.at(-1)!.text), 'Blue, please. It’s his favourite colour.');
  assert.deepEqual(a.questions[0].options, ['It costs more than she has.', 'Her brother doesn’t like dogs.', 'It hasn’t got any pictures.', 'It is for older children.']);
  const b = EN_B1_LISTENING_MORE[0];
  assert.equal(b.title, 'Volunteers Wanted');
  assert.ok(plain(b.lines[1].text).startsWith('On Saturday the twelfth, our school is taking part in the city’s beach clean-up'));
  assert.ok(plain(b.lines[3].text).endsWith('which you can add to your school record. Thank you!'));
  assert.deepEqual(b.questions[2].options, ['Bring a form signed by a parent', 'Ask the library for permission', 'Pay for the bus', 'Come with a parent']);
});

test('every track: a known speaker per line, a Turkish situation, words by level (A1 60–140, A2 100–200, B1 150–230), all four kinds', () => {
  for (const t of NEW) {
    assert.ok(t.title && /^[A-ZÇĞİÖŞÜ].+\.$/.test(t.situation), t.id);
    for (const l of t.lines) assert.ok(t.voices[l.speaker], `${t.id}: ${l.speaker}`);
    assert.ok(Object.keys(t.voices).every((s) => t.lines.some((l) => l.speaker === s)), `${t.id}: a voice nobody uses`);
    const [min, max] = LENGTH[t.level];
    const n = trackWordCount(t);
    assert.ok(n >= min && n <= max, `${t.id}: ${n} words`);
    for (const l of t.lines) assert.ok(!/\b(Mr|Mrs|Dr|Ms)\./.test(l.text), `${t.id}: write Mr/Mrs without a full stop`);
  }
  for (const level of ['A1', 'A2', 'B1']) assert.ok(new Set(NEW.filter((t) => t.level === level).map((t) => t.kind)).size >= 3, level);
});

test('glossed words: each marked once, 7–10 per track; no headword glossed in an older track of the level, none twice', () => {
  const words = (list: SourceTrack[], level: string) => list.filter((t) => t.level === level)
    .flatMap((t) => trackKeys(t).map((k) => headword(k, t.glosses[k])));
  for (const t of NEW) {
    const keys = trackKeys(t);
    assert.equal(new Set(keys).size, keys.length, `${t.id}: a word marked twice`);
    assert.deepEqual([...keys].sort(), Object.keys(t.glosses).sort(), t.id);
    assert.ok(keys.length >= 7 && keys.length <= 10, `${t.id}: ${keys.length} words`);
    for (const k of keys) {
      assert.match(headword(k, t.glosses[k]), /^[a-z][a-z ]*$/, `${t.id}: ${k}`);
      assert.ok(t.glosses[k].tr.trim(), `${t.id}: ${k}`);
    }
  }
  for (const level of ['A1', 'A2', 'B1']) {
    const before = new Set(words(OLD, level));
    const added = words(NEW, level);
    assert.deepEqual(added.filter((w) => before.has(w)), [], `${level}: already in an older track`);
    assert.equal(new Set(added).size, added.length, `${level}: twice in the new tracks`);
  }
});

test('three questions per track, four options, Turkish explanations that never name a letter; answers spread, older ones unmoved', () => {
  const positions = new Map<number, number>();
  LISTENING.en.slice(30).forEach((t, i) => {
    assert.equal(t.questions.length, 3, t.id);
    t.questions.forEach((q, qi) => {
      assert.equal(new Set(q.options).size, 4, `${t.id}: ${q.prompt}`);
      assert.ok(q.prompt.endsWith('?'), q.prompt);
      assert.match(q.explanation, /[çğıöşüÇĞİÖŞÜ]/, `${t.id}: Turkish`);
      assert.doesNotMatch(q.explanation, /(^|[\s(“"])[A-D](\)| şık| seçene)|(^|\s)şık/, `${t.id}: names a letter`);
      assert.equal(q.options[q.answer], NEW[i].questions[qi].options[0], `${t.id} ${qi}`);
      positions.set(q.answer, (positions.get(q.answer) ?? 0) + 1);
    });
  });
  assert.deepEqual([...positions.keys()].sort(), [0, 1, 2, 3]);
  assert.ok(Math.max(...positions.values()) <= 12, JSON.stringify([...positions]));
  assert.deepEqual(LISTENING.en[0].questions.map((q) => q.answer), [1, 0, 3], 'first track as before');
});

test('every new track has both recordings and one timing per sentence, in order; slow is longer', () => {
  for (const t of NEW) {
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

test('word cards from the new tracks: "<title> · Dinleme" and the sentence', () => {
  const info = cardInfo('en-a2-listen-10:platform');
  assert.equal(info?.source, 'Platform Change · Dinleme');
  assert.equal(info?.gloss.tr, 'peron');
  assert.ok(plain(info!.sentence).includes('This train will now leave from platform six'), info?.sentence);
});
