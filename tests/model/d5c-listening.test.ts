// Stage D5c logic tests: English C1 listening (6 tracks, 18 questions, 12 recordings), the two approved samples,
// natural speed first, every level open and C1 words in the deck. The key dil-koprusu:listening:v1 is unchanged (tested in D5a).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { EN_A1_LISTENING } from '../../src/listening/en-a1-listening.ts';
import { EN_A2_LISTENING } from '../../src/listening/en-a2-listening.ts';
import { EN_B1_LISTENING } from '../../src/listening/en-b1-listening.ts';
import { EN_B2_LISTENING } from '../../src/listening/en-b2-listening.ts';
import { EN_C1_LISTENING } from '../../src/listening/en-c1-listening.ts';
import { LISTENING, SPEEDS, defaultListeningLevel, defaultSpeed, listeningLevels, trackById, tracksOf } from '../../src/listening/listening.ts';
import { audioPath, spokenSentences, trackKeys, trackWordCount } from '../../src/listening/listening-types.ts';
import { TIMINGS } from '../../src/listening/timings.ts';
import { cardInfo } from '../../src/reading/stories.ts';
import { headword, plain } from '../../src/reading/reading-types.ts';
import { LEVELS } from '../../src/languages.ts';

const SOURCE = EN_C1_LISTENING;
const ALL = [...EN_A1_LISTENING, ...EN_A2_LISTENING, ...EN_B1_LISTENING, ...EN_B2_LISTENING, ...SOURCE];
const FIRST = 24; // C1 starts at track 24 of all English tracks
const APPROVED_C1_1_START = 'Welcome back to Work in Progress. Several companies have recently tested a four-day working week, with staff paid the same for fewer hours.';
const APPROVED_C1_1_END = 'Run a pilot for six months, measure what matters before you begin, and be prepared to drop it if it doesn’t work. Treat it as an experiment rather than a reward.';
const APPROVED_C1_2_START = 'Most of us are rather proud of our ability to multitask.';
const APPROVED_C1_2_END = 'But the work you finish will probably be better, and you may well finish sooner.';

test('6 C1 tracks after A1–B2; ids are saved, never rename them; every level is open', () => {
  assert.deepEqual(SOURCE.map((t) => t.id), [1, 2, 3, 4, 5, 6].map((n) => `en-c1-listen-${n}`));
  // Stage E3 adds tracks after these 30 (checked in e3a-listening-more.test.ts).
  assert.deepEqual(LISTENING.en.slice(0, 30).map((t) => t.id), ALL.map((t) => t.id));
  assert.deepEqual(listeningLevels('en'), [...LEVELS]);
  assert.deepEqual(tracksOf('en', 'C1').slice(0, 6).map((t) => t.number), [1, 2, 3, 4, 5, 6]); // E3b adds 7–10
  assert.equal(defaultListeningLevel('en', 'C1'), 'C1');
  assert.equal(defaultSpeed('C1'), 'natural');
  assert.deepEqual(SPEEDS.C1, { slow: 0.9, natural: 1.05 });
  assert.equal(trackById('en-c1-listen-4')?.title, 'Welcome to the Conference');
  assert.equal(LISTENING.de.length, 0, 'German waits for a German teacher');
});

test('the approved samples are kept word for word, with their voices and words', () => {
  const [one, two] = SOURCE;
  assert.equal(one.title, 'The Four-Day Week');
  assert.deepEqual(one.voices, { Host: 'bm_daniel', 'Professor Clarke': 'bf_alice' });
  assert.equal(plain(one.lines[0].text).slice(0, APPROVED_C1_1_START.length), APPROVED_C1_1_START);
  assert.equal(plain(one.lines.at(-1)!.text), APPROVED_C1_1_END);
  assert.equal(trackWordCount(one), 262);
  assert.deepEqual(trackKeys(one), ['fad', 'wary of', 'consistently', 'resign', 'misconception', 'interruptions', 'creep back', 'drawbacks', 'intense', 'generalising', 'pilot']);
  assert.equal(one.questions[2].options[0], 'It is promising, but it should be tested carefully.');
  assert.equal(two.title, 'The Myth of Multitasking');
  assert.deepEqual(two.voices, { Nadia: 'af_nova' });
  assert.ok(plain(two.lines[0].text).startsWith(APPROVED_C1_2_START));
  assert.ok(plain(two.lines.at(-1)!.text).endsWith(APPROVED_C1_2_END));
  assert.equal(trackWordCount(two), 272);
  assert.equal(trackKeys(two).length, 12);
  assert.equal(two.questions[1].options[0], 'Walking and listening to a podcast');
});

test('every track: a known speaker per line, a Turkish situation, 250–350 words, all four kinds', () => {
  for (const t of SOURCE) {
    assert.ok(t.title && /^[A-ZÇĞİÖŞÜ].+\.$/.test(t.situation), t.id);
    for (const l of t.lines) assert.ok(t.voices[l.speaker], `${t.id}: ${l.speaker}`);
    assert.ok(Object.keys(t.voices).every((s) => t.lines.some((l) => l.speaker === s)), `${t.id}: a voice nobody uses`);
    const n = trackWordCount(t);
    assert.ok(n >= 250 && n <= 350, `${t.id}: ${n} words`);
    for (const l of t.lines) {
      assert.ok(!/\b(Mr|Mrs|Dr|Ms)\./.test(l.text), `${t.id}: write Mr/Mrs without a full stop`);
      assert.ok(!/\bMs\b|\bDr\b|\b[ap]\.m\./.test(l.text), `${t.id}: the voice spells "Ms", "Dr" and "p.m." letter by letter`);
    }
  }
  assert.equal(new Set(SOURCE.map((t) => t.kind)).size, 4);
});

test('glossed words: each marked once, 10–12 per track, a Turkish meaning and a plain headword', () => {
  for (const t of SOURCE) {
    const keys = trackKeys(t);
    assert.equal(new Set(keys).size, keys.length, `${t.id}: a word marked twice`);
    assert.deepEqual([...keys].sort(), Object.keys(t.glosses).sort(), t.id);
    assert.ok(keys.length >= 10 && keys.length <= 12, `${t.id}: ${keys.length} words`);
    for (const k of keys) {
      assert.match(headword(k, t.glosses[k]), /^[a-z][a-z ]*$/, `${t.id}: ${k}`);
      assert.ok(t.glosses[k].tr.trim(), `${t.id}: ${k}`);
    }
  }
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
  LISTENING.en.slice(FIRST, 30).forEach((t, i) => {
    t.questions.slice(0, 3).forEach((q, qi) => { // Stage E8: the older three
      assert.equal(q.answer, (FIRST + i + 3 * qi + 1) % 4, `${t.id} ${qi}: position`);
      assert.equal(q.options[q.answer], SOURCE[i].questions[qi].options[0], `${t.id} ${qi}`);
      positions.set(q.answer, (positions.get(q.answer) ?? 0) + 1);
    });
  });
  assert.deepEqual([...positions.keys()].sort(), [0, 1, 2, 3]);
  assert.ok(Math.min(...positions.values()) >= 4, JSON.stringify([...positions]));
});

test('every track has both recordings and one timing per sentence, in order; no timings for removed tracks', () => {
  for (const t of SOURCE) {
    const spoken = spokenSentences(t);
    for (const speed of ['slow', 'natural'] as const) {
      const file = new URL(`../../public/${audioPath(t.id, speed)}`, import.meta.url);
      assert.ok(existsSync(file), `${t.id}-${speed}.mp3`);
      assert.ok(statSync(file).size > 250_000 && statSync(file).size < 900_000, `${t.id}-${speed}.mp3 size`);
      const marks = TIMINGS[t.id]?.[speed];
      assert.equal(marks?.length, spoken.length, `${t.id} ${speed}: timings`);
      marks.forEach(([a, b], i) => {
        assert.ok(b > a, `${t.id} ${speed} ${i}`);
        if (i) assert.ok(a >= marks[i - 1][1], `${t.id} ${speed} ${i}: order`);
      });
    }
    assert.ok(TIMINGS[t.id].slow.at(-1)![1] > TIMINGS[t.id].natural.at(-1)![1], `${t.id}: slow is longer`);
  }
  assert.deepEqual(Object.keys(TIMINGS).sort(), LISTENING.en.map((t) => t.id).sort()); // every current track (E3 adds more)
});

test('deck cards from a C1 listening word: sentence and source come from the track', () => {
  const info = cardInfo('en-c1-listen-1:wary of')!;
  assert.equal(headword(info.key, info.gloss), 'be wary of');
  assert.equal(info.source, 'The Four-Day Week · Dinleme');
  assert.equal(plain(info.sentence), 'Well, I’d be wary of calling it either.');
  const c6 = cardInfo('en-c1-listen-6:Aptitude')!;
  assert.equal(headword(c6.key, c6.gloss), 'aptitude');
  assert.equal(c6.source, 'Learning a Language as an Adult · Dinleme');
  assert.equal(plain(c6.sentence), 'Aptitude does vary, but it’s overrated.');
});
