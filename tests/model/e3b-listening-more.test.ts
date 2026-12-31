// Stage E3b: four more listening tracks for B2 and C1 (8 tracks, 24 questions, 16 recordings), after the E3a tracks. Every level has 10.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { EN_B2_LISTENING } from '../../src/listening/en-b2-listening.ts';
import { EN_C1_LISTENING } from '../../src/listening/en-c1-listening.ts';
import { EN_B2_LISTENING_MORE } from '../../src/listening/en-b2-listening-more.ts';
import { EN_C1_LISTENING_MORE } from '../../src/listening/en-c1-listening-more.ts';
import { LISTENING, trackById, tracksOf } from '../../src/listening/listening.ts';
import { audioPath, spokenSentences, trackKeys, trackWordCount, type SourceTrack } from '../../src/listening/listening-types.ts';
import { TIMINGS } from '../../src/listening/timings.ts';
import { cardInfo } from '../../src/reading/stories.ts';
import { headword, plain } from '../../src/reading/reading-types.ts';
import { APP_STORAGE_KEYS } from '../../src/storage-keys.ts';
import { contentSummary } from '../../src/pages/about-model.ts';

const OLD = [...EN_B2_LISTENING, ...EN_C1_LISTENING];
const NEW = [...EN_B2_LISTENING_MORE, ...EN_C1_LISTENING_MORE];
const LENGTH: Record<string, [number, number]> = { B2: [200, 280], C1: [250, 350] };
const ids = (level: string) => [7, 8, 9, 10].map((n) => `en-${level}-listen-${n}`);

test('8 new tracks (7–10 for B2, C1) after the E3a tracks; every level has 10; ids are saved, never rename them', () => {
  assert.deepEqual(NEW.map((t) => t.id), [...ids('b2'), ...ids('c1')]);
  assert.equal(LISTENING.en.length, 50);
  assert.deepEqual(LISTENING.en.slice(42).map((t) => t.id), NEW.map((t) => t.id));
  for (const level of ['A1', 'A2', 'B1', 'B2', 'C1'] as const) assert.deepEqual(tracksOf('en', level).map((t) => t.number), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(trackById('en-c1-listen-10')?.title, 'Welcome to the Robotics Final');
  assert.equal(contentSummary(), '50 dil bilgisi konusu · 20 hikâye · 50 dinleme · 30 konuşma görevi · 30 yazma görevi · seviye testi');
  assert.equal(LISTENING.de.length, 0);
  assert.equal(APP_STORAGE_KEYS.length, 7, 'no new storage key'); // H4: writing:v1 (teacher approved)
});

test('the approved samples are kept word for word', () => {
  const a = EN_B2_LISTENING_MORE[0];
  assert.equal(a.title, 'Should Homework Be Banned?');
  assert.deepEqual(Object.keys(a.voices), ['Ms Carter', 'Arda', 'Lily']);
  assert.ok(plain(a.lines[2].text).endsWith('At home, on my own, I realise what I still need to work on.'));
  assert.equal(plain(a.lines.at(-1)!.text), 'Well, it sounds as though you two agree more than you expected. Thanks, both of you.');
  assert.deepEqual(a.questions[2].options, ['Better planned, shorter homework', 'Banning homework completely', 'Having homework only at weekends', 'Doing all homework at school']);
  const b = EN_C1_LISTENING_MORE[1];
  assert.equal(b.id, 'en-c1-listen-8');
  assert.equal(b.title, 'Why Cities Plant Trees');
  assert.ok(plain(b.lines[0].text).startsWith('When people hear that a city is planting ten thousand trees'));
  assert.ok(plain(b.lines[3].text).endsWith('Looking after trees is where the real commitment lies.'));
  assert.equal(trackWordCount(b), 258);
});

test('every track: a known speaker per line, a Turkish situation, words by level (B2 200–280, C1 250–350), all four kinds', () => {
  for (const t of NEW) {
    assert.ok(t.title && /^[A-ZÇĞİÖŞÜ].+\.$/.test(t.situation), t.id);
    for (const l of t.lines) assert.ok(t.voices[l.speaker], `${t.id}: ${l.speaker}`);
    assert.ok(Object.keys(t.voices).every((s) => t.lines.some((l) => l.speaker === s)), `${t.id}: a voice nobody uses`);
    const [min, max] = LENGTH[t.level];
    const n = trackWordCount(t);
    assert.ok(n >= min && n <= max, `${t.id}: ${n} words`);
    for (const l of t.lines) assert.ok(!/\b(Mr|Mrs|Dr|Ms)\./.test(l.text), `${t.id}: write Mr/Mrs without a full stop`);
  }
  for (const level of ['B2', 'C1']) assert.equal(new Set(NEW.filter((t) => t.level === level).map((t) => t.kind)).size, 4, level);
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
  for (const level of ['B2', 'C1']) {
    const before = new Set(words(OLD, level));
    const added = words(NEW, level);
    assert.deepEqual(added.filter((w) => before.has(w)), [], `${level}: already in an older track`);
    assert.equal(new Set(added).size, added.length, `${level}: twice in the new tracks`);
  }
});

test('three questions per track, four options, Turkish explanations that never name a letter; answers spread, older ones unmoved', () => {
  const positions = new Map<number, number>();
  LISTENING.en.slice(42).forEach((t, i) => {
    assert.ok(t.questions.length >= 3, t.id);
    t.questions.slice(0, 3).forEach((q, qi) => { // Stage E8: the older three
      assert.equal(new Set(q.options).size, 4, `${t.id}: ${q.prompt}`);
      assert.ok(q.prompt.endsWith('?'), q.prompt);
      assert.match(q.explanation, /[çğıöşüÇĞİÖŞÜ]/, `${t.id}: Turkish`);
      assert.doesNotMatch(q.explanation, /(^|[\s(“"])[A-D](\)| şık| seçene)|(^|\s)şık/, `${t.id}: names a letter`);
      assert.equal(q.options[q.answer], NEW[i].questions[qi].options[0], `${t.id} ${qi}`);
      positions.set(q.answer, (positions.get(q.answer) ?? 0) + 1);
    });
  });
  assert.deepEqual([...positions.keys()].sort(), [0, 1, 2, 3]);
  assert.ok(Math.max(...positions.values()) <= 9, JSON.stringify([...positions]));
  assert.deepEqual(LISTENING.en[0].questions.slice(0, 3).map((q) => q.answer), [1, 0, 3], 'first track as before');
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
  const info = cardInfo('en-c1-listen-8:soak up');
  assert.equal(info?.source, 'Why Cities Plant Trees · Dinleme');
  assert.equal(info?.gloss.tr, 'emmek, çekmek (su)');
  assert.ok(plain(info!.sentence).startsWith('Trees also soak up rainwater.'), info?.sentence);
});
