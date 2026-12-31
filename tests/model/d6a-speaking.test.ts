// Stage D6a logic tests: speaking without AI. 12 "30 saniye konuş" tasks (A1–A2) with their model answers (24 recordings),
// the approved A1 sample, shadowing over every listening track, and the new key dil-koprusu:speaking:v1 (teacher approved,
// option A: only finished items and days, never audio; an unreadable value is never overwritten).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { SPEAKING, defaultSpeakingLevel, speakingLevels, taskById, taskLevels, tasksOf } from '../../src/speaking/speaking.ts';
import { SELF_CHECK, SHADOW_SECONDS, TASK_SECONDS, modelWordCount } from '../../src/speaking/speaking-types.ts';
import { finishSpeaking, loadSpeaking, parseSpeaking } from '../../src/speaking/speaking-progress.ts';
import { APP_STORAGE_KEYS, SPEAKING_KEY } from '../../src/storage-keys.ts';
import { LISTENING } from '../../src/listening/listening.ts';
import { audioPath, spokenSentences } from '../../src/listening/listening-types.ts';
import { TIMINGS } from '../../src/listening/timings.ts';
import { LEVELS } from '../../src/languages.ts';
import { weekOf } from '../../src/words/week.ts';

const APPROVED_A1_1 = 'Hi! My name is Deniz. I’m fourteen years old. I live in a small flat in Izmir with my mum, my dad and my little brother. I like football and music. I play football with my friends every Saturday, because it’s fun. And I love pizza! That’s me.';

function memoryStore(init: Record<string, string> = {}) {
  const data = new Map(Object.entries(init));
  return { data, getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
}

test('12 tasks: 6 for A1 and 6 for A2, ids saved (never rename); German waits for a German teacher', () => {
  assert.deepEqual(SPEAKING.en.slice(0, 12).map((t) => t.id), [
    ...[1, 2, 3, 4, 5, 6].map((n) => `en-a1-speak-${n}`),
    ...[1, 2, 3, 4, 5, 6].map((n) => `en-a2-speak-${n}`),
  ]);
  assert.deepEqual(taskLevels('en').slice(0, 2), ['A1', 'A2']); // D6b adds B1–B2
  assert.equal(tasksOf('en', 'A1').length + tasksOf('en', 'A2').length, 12);
  assert.equal(SPEAKING.de.length, 0);
  assert.equal(taskById('en-a2-speak-5')?.title, 'Yol tarifi');
});

test('the approved sample is kept word for word', () => {
  const one = SPEAKING.en[0];
  assert.equal(one.title, 'Kendini tanıt');
  assert.equal(one.task, 'Adını, yaşını, nerede ve kimle yaşadığını, sevdiğin bir şeyi ve nedenini söyle.');
  assert.deepEqual(one.phrases, ['My name is …', 'I’m … years old.', 'I live in … with …', 'I like … because …', 'That’s me!']);
  assert.equal(one.model.text, APPROVED_A1_1);
  assert.equal(one.model.voice, 'am_puck');
});

test('every task: Turkish task text, 4–5 helper phrases, a short model answer; titles and texts not repeated', () => {
  const A = SPEAKING.en.filter((t) => t.level === 'A1' || t.level === 'A2');
  for (const t of A) {
    assert.ok(t.title && t.icon && /[çğıöşüÇĞİÖŞÜ]|[a-z]/.test(t.task), t.id);
    assert.ok(t.task.endsWith('.') || t.task.endsWith('?'), `${t.id} task ends a sentence`);
    assert.ok(t.phrases.length >= 4 && t.phrases.length <= 5, t.id);
    const words = modelWordCount(t);
    assert.ok(words >= 40 && words <= 70, `${t.id}: ${words} words`);
    assert.ok(!/\b(Ms|Dr|Mr|Mrs)\b|p\.m\.|a\.m\./.test(t.model.text), `${t.id}: words the voice reads letter by letter`);
    assert.ok(!t.model.text.includes("'"), `${t.id}: use ’`);
  }
  assert.equal(new Set(A.map((t) => t.title)).size, 12);
  assert.equal(new Set(A.map((t) => t.model.text)).size, 12);
  assert.equal(new Set(SPEAKING.en.filter((t) => t.level === 'A1').map((t) => t.model.voice)).size, 6, 'six voices per level');
});

test('every model answer has both recordings, each under 30 seconds at the natural speed (MP3 40 kbit/s)', () => {
  for (const t of SPEAKING.en.filter((x) => x.level === 'A1' || x.level === 'A2')) {
    for (const speed of ['slow', 'natural'] as const) {
      const file = `public/${audioPath(t.id, speed)}`;
      assert.ok(existsSync(file), file);
      const seconds = statSync(file).size / 5000; // 40 kbit/s = 5000 bytes per second
      assert.ok(seconds > 10 && seconds < (speed === 'natural' ? TASK_SECONDS : 32), `${file}: about ${seconds.toFixed(1)} s`);
    }
  }
  const files = readdirSync('public/audio/en').filter((f) => /-a[12]-speak-/.test(f));
  assert.equal(files.length, 24, 'no stray recordings');
});

test('shadowing: every level with listening tracks, each sentence has a timing in both recordings', () => {
  assert.deepEqual(speakingLevels('en'), [...LEVELS]);
  assert.equal(defaultSpeakingLevel('en', 'B2'), 'B2');
  assert.equal(defaultSpeakingLevel('en', undefined), 'A1');
  assert.equal(defaultSpeakingLevel('de', 'A1'), undefined);
  for (const track of LISTENING.en) {
    const n = spokenSentences(track).length;
    assert.equal(TIMINGS[track.id].slow.length, n, track.id);
    assert.equal(TIMINGS[track.id].natural.length, n, track.id);
  }
  assert.equal(TASK_SECONDS, 30);
  assert.equal(SHADOW_SECONDS, 10);
  assert.equal(SELF_CHECK.length, 3);
});

test('the new key: last in the list, so "verilerimi sil" removes it', () => {
  assert.equal(SPEAKING_KEY, 'dil-koprusu:speaking:v1');
  assert.deepEqual([...APP_STORAGE_KEYS], ['dil-koprusu:profile:v1', 'dil-koprusu:grammar:v1', 'dil-koprusu:reading:v1', 'dil-koprusu:words:v1', 'dil-koprusu:listening:v1', SPEAKING_KEY, 'dil-koprusu:writing:v1']); // H4: writing:v1 (teacher approved) last
});

test('progress: empty, finishing writes only ids and dates (never audio), days feed the weekly view', () => {
  const store = memoryStore();
  let state = loadSpeaking(store);
  assert.equal(state.status, 'empty');
  assert.equal(store.data.size, 0, 'reading writes nothing');
  state = finishSpeaking(store, state, 'tasks', 'en-a1-speak-1', '2026-12-12');
  state = finishSpeaking(store, state, 'shadow', 'en-a1-listen-2', '2026-12-12');
  state = finishSpeaking(store, state, 'tasks', 'en-a2-speak-3', '2026-12-13');
  const saved = JSON.parse(store.data.get(SPEAKING_KEY)!);
  assert.deepEqual(saved, {
    version: 1,
    shadow: { 'en-a1-listen-2': '2026-12-12' },
    tasks: { 'en-a1-speak-1': '2026-12-12', 'en-a2-speak-3': '2026-12-13' },
    days: ['2026-12-12', '2026-12-13'],
  });
  assert.ok(store.data.get(SPEAKING_KEY)!.length < 300, 'small: no sound inside');
  assert.deepEqual(parseSpeaking(store.data.get(SPEAKING_KEY)!), { status: 'ok', progress: saved });
  assert.equal(weekOf('2026-12-13', [], [], [], saved.days).count, 2);
});

test('an unreadable value is never overwritten; finishing then keeps progress in memory only', () => {
  for (const raw of ['{', '[]', '{"version":2,"shadow":{},"tasks":{},"days":[]}', '{"version":1,"shadow":{},"tasks":{},"days":[],"audio":"x"}',
    '{"version":1,"shadow":{"en-a1-speak-1":"2026-12-12"},"tasks":{},"days":[]}', '{"version":1,"shadow":{},"tasks":{"x":"2026-12-12"},"days":[]}',
    '{"version":1,"shadow":{},"tasks":{},"days":["yesterday"]}']) {
    const store = memoryStore({ [SPEAKING_KEY]: raw });
    const state = loadSpeaking(store);
    assert.equal(state.status, 'unreadable', raw);
    const next = finishSpeaking(store, state, 'tasks', 'en-a1-speak-1', '2026-12-12');
    assert.equal(next.status, 'unreadable');
    assert.equal(next.progress.tasks['en-a1-speak-1'], '2026-12-12');
    assert.equal(store.data.get(SPEAKING_KEY), raw, 'kept untouched');
  }
});

test('the learner’s sound is never stored: the recorder makes in-memory blob URLs only, no storage or network calls', () => {
  const src = readFileSync('src/speaking/use-recorder.ts', 'utf8');
  assert.ok(src.includes('URL.createObjectURL') && src.includes('revokeObjectURL'));
  for (const banned of ['localStorage', 'indexedDB', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'SpeechRecognition', 'caches']) {
    assert.ok(!src.includes(banned), banned);
  }
  const page = readFileSync('src/pages/speaking-pages.tsx', 'utf8');
  for (const banned of ['localStorage', 'fetch(', 'SpeechRecognition', 'webkitSpeechRecognition']) assert.ok(!page.includes(banned), banned);
});
