// Stage D5b logic tests: English B1–B2 listening (12 tracks, 36 questions, 24 recordings), the approved samples,
// natural speed first and B1/B2 words in the deck. The key dil-koprusu:listening:v1 is unchanged (tested in D5a).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { EN_A1_LISTENING } from '../../src/listening/en-a1-listening.ts';
import { EN_A2_LISTENING } from '../../src/listening/en-a2-listening.ts';
import { EN_B1_LISTENING } from '../../src/listening/en-b1-listening.ts';
import { EN_B2_LISTENING } from '../../src/listening/en-b2-listening.ts';
import { LISTENING, SPEEDS, defaultListeningLevel, defaultSpeed, listeningLevels, trackById, tracksOf } from '../../src/listening/listening.ts';
import { audioPath, spokenSentences, trackKeys, trackWordCount } from '../../src/listening/listening-types.ts';
import { TIMINGS } from '../../src/listening/timings.ts';
import { cardInfo } from '../../src/reading/stories.ts';
import { headword, plain } from '../../src/reading/reading-types.ts';

const SOURCE = [...EN_B1_LISTENING, ...EN_B2_LISTENING];
const ALL = [...EN_A1_LISTENING, ...EN_A2_LISTENING, ...SOURCE];
const FIRST = 12; // B1 starts at track 12 of all English tracks
const APPROVED_B1 = [["Mum", "Kaan, have you decided about the summer yet? The language school needs an answer by Friday."], ["Kaan", "Not yet. I keep changing my mind. The course in Malta sounds amazing, but it’s really expensive."], ["Mum", "Don’t worry about the money too much. Your grandparents have offered to help. What else is bothering you?"], ["Kaan", "Well, Uncle Ali asked me to work in his shop in July. I’d earn some money, and I’d learn how a business works."], ["Mum", "That’s true. But you said you wanted to improve your English before university."], ["Kaan", "I know. And in Malta I’d speak English all day, not just in class. The school also organises trips at the weekends."], ["Mum", "So what’s the problem?"], ["Kaan", "Uncle Ali has always been really kind to me. I don’t want to let him down."], ["Mum", "Why don’t you talk to him? Maybe you could work in the shop in August instead. The course is only four weeks."], ["Kaan", "That’s a good idea. I’ll call him tonight. If he agrees, I’ll book the course tomorrow."]];
const APPROVED_B2_START = 'Have you ever spent an evening learning new words, only to find that most of them had disappeared a week later?';
const APPROVED_B2_END = 'In short, forgetting isn’t a failure. It’s a normal part of learning, and with the right timing, we can work with it rather than against it.';

const ids = (level: string) => [1, 2, 3, 4, 5, 6].map((n) => `en-${level}-listen-${n}`);

test('6 tracks per level (B1, B2) after A1–A2; ids are saved, never rename them; C1 comes later', () => {
  assert.deepEqual(SOURCE.map((t) => t.id), [...ids('b1'), ...ids('b2')]);
  assert.deepEqual(LISTENING.en.map((t) => t.id), ALL.map((t) => t.id));
  assert.deepEqual(listeningLevels('en'), ['A1', 'A2', 'B1', 'B2']);
  assert.deepEqual(tracksOf('en', 'B2').map((t) => t.number), [1, 2, 3, 4, 5, 6]);
  assert.equal(defaultListeningLevel('en', 'B1'), 'B1');
  assert.equal(defaultListeningLevel('en', 'B2'), 'B2');
  assert.equal(defaultListeningLevel('en', 'C1'), 'B2');
  assert.equal(defaultSpeed('B1'), 'natural');
  assert.equal(defaultSpeed('B2'), 'natural');
  assert.deepEqual(SPEEDS.B1, { slow: 0.85, natural: 1 });
  assert.deepEqual(SPEEDS.B2, { slow: 0.9, natural: 1 });
  assert.equal(trackById('en-b2-listen-5')?.title, 'Train Strike Tomorrow');
});

test('the approved samples are kept word for word, with their voices and words', () => {
  const b1 = EN_B1_LISTENING[0];
  assert.equal(b1.title, 'A Summer Decision');
  assert.deepEqual(b1.lines.map((l) => [l.speaker, plain(l.text)]), APPROVED_B1);
  assert.deepEqual(b1.voices, { Mum: 'af_sarah', Kaan: 'am_puck' });
  assert.deepEqual(trackKeys(b1), ['changing my mind', 'offered', 'bothering', 'earn', 'improve', 'organises', 'let him down', 'instead', 'agrees']);
  assert.equal(b1.questions[2].options[0], 'Work in his uncle’s shop');
  const b2 = EN_B2_LISTENING[0];
  assert.equal(b2.title, 'Why We Forget');
  assert.deepEqual(b2.voices, { Laura: 'af_bella' });
  assert.ok(plain(b2.lines[0].text).startsWith(APPROVED_B2_START));
  assert.equal(plain(b2.lines.at(-1)!.text), APPROVED_B2_END);
  assert.equal(trackWordCount(b2), 221);
  assert.equal(trackKeys(b2).length, 12);
  assert.equal(b2.questions[1].options[0], 'Trying to remember it');
});

test('every track: a known speaker per line, a Turkish situation, B1 150–230 words, B2 200–280 words, all four kinds', () => {
  for (const t of SOURCE) {
    assert.ok(t.title && /^[A-ZÇĞİÖŞÜ].+\.$/.test(t.situation), t.id);
    for (const l of t.lines) assert.ok(t.voices[l.speaker], `${t.id}: ${l.speaker}`);
    assert.ok(Object.keys(t.voices).every((s) => t.lines.some((l) => l.speaker === s)), `${t.id}: a voice nobody uses`);
    const n = trackWordCount(t);
    const [min, max] = t.level === 'B1' ? [150, 230] : [200, 280];
    assert.ok(n >= min && n <= max, `${t.id}: ${n} words`);
    for (const l of t.lines) {
      assert.ok(!/\b(Mr|Mrs|Dr|Ms)\./.test(l.text), `${t.id}: write Mr/Mrs without a full stop`);
      assert.ok(!/\bMs\b|\b[ap]\.m\./.test(l.text), `${t.id}: the voice spells "Ms" and "p.m." letter by letter`);
    }
  }
  for (const level of ['B1', 'B2']) assert.equal(new Set(SOURCE.filter((t) => t.level === level).map((t) => t.kind)).size, 4, level);
});

test('glossed words: each marked once, 8–12 per track, a Turkish meaning and a plain headword', () => {
  for (const t of SOURCE) {
    const keys = trackKeys(t);
    assert.equal(new Set(keys).size, keys.length, `${t.id}: a word marked twice`);
    assert.deepEqual([...keys].sort(), Object.keys(t.glosses).sort(), t.id);
    assert.ok(keys.length >= 8 && keys.length <= 12, `${t.id}: ${keys.length} words`);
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
  LISTENING.en.slice(FIRST, FIRST + SOURCE.length).forEach((t, i) => {
    t.questions.forEach((q, qi) => {
      assert.equal(q.answer, (FIRST + i + 3 * qi + 1) % 4, `${t.id} ${qi}: position`);
      assert.equal(q.options[q.answer], SOURCE[i].questions[qi].options[0], `${t.id} ${qi}`);
      positions.set(q.answer, (positions.get(q.answer) ?? 0) + 1);
    });
  });
  assert.deepEqual([...positions.values()], [9, 9, 9, 9]);
});

test('every track has both recordings and one timing per sentence, in order; no timings for removed tracks', () => {
  for (const t of SOURCE) {
    const spoken = spokenSentences(t);
    for (const speed of ['slow', 'natural'] as const) {
      const file = new URL(`../../public/${audioPath(t.id, speed)}`, import.meta.url);
      assert.ok(existsSync(file), `${t.id}-${speed}.mp3`);
      assert.ok(statSync(file).size > 150_000 && statSync(file).size < 800_000, `${t.id}-${speed}.mp3 size`);
      const marks = TIMINGS[t.id]?.[speed];
      assert.equal(marks?.length, spoken.length, `${t.id} ${speed}: timings`);
      marks.forEach(([a, b], i) => {
        assert.ok(b > a, `${t.id} ${speed} ${i}`);
        if (i) assert.ok(a >= marks[i - 1][1], `${t.id} ${speed} ${i}: order`);
      });
    }
    assert.ok(TIMINGS[t.id].slow.at(-1)![1] > TIMINGS[t.id].natural.at(-1)![1], `${t.id}: slow is longer`);
  }
  assert.deepEqual(Object.keys(TIMINGS).sort(), ALL.map((t) => t.id).sort());
});

test('deck cards from a B1/B2 listening word: sentence and source come from the track', () => {
  const info = cardInfo('en-b1-listen-1:let him down')!;
  assert.equal(headword(info.key, info.gloss), 'let someone down');
  assert.equal(info.source, 'A Summer Decision · Dinleme');
  assert.equal(plain(info.sentence), 'I don’t want to let him down.');
  const b2 = cardInfo('en-b2-listen-1:counterproductive')!;
  assert.equal(b2.source, 'Why We Forget · Dinleme');
  assert.equal(plain(b2.sentence), 'So staying up all night before an exam may actually be counterproductive.');
});
