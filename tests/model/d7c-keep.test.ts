// Stage D7c logic tests: back up and restore (file shape = raw saved text, summary with real numbers, restore replaces
// the data and puts the old data back when the browser refuses, bad files refused), the level audio box (real file
// counts and sizes, every file exists, the same cache as the service worker), no new storage key.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { backupDate, backupFileName, makeBackup, parseBackup, readAll, restoreBackup, summaryOf, MAX_BACKUP_BYTES } from '../../src/backup/backup-model.ts';
import { APP_STORAGE_KEYS, GRAMMAR_KEY, PROFILE_KEY, SPEAKING_KEY, WORDS_KEY } from '../../src/storage-keys.ts';
import { levelAudio, levelAudioText, megabytes } from '../../src/audio/level-audio-model.ts';
import { LEVELS } from '../../src/languages.ts';
import { SIZES_FILE, audioSizesSource } from '../../scripts/audio-sizes.ts';

class Store {
  map = new Map<string, string>();
  failOn: string | null = null;
  constructor(init: Record<string, string> = {}) { for (const [k, v] of Object.entries(init)) this.map.set(k, v); }
  getItem(k: string) { return this.map.get(k) ?? null; }
  setItem(k: string, v: string) { if (k === this.failOn) throw new Error('quota'); this.map.set(k, v); }
  removeItem(k: string) { this.map.delete(k); }
}

const PROFILE = JSON.stringify({ version: 1, current: 'en', languages: { en: { level: 'B1', source: 'self' } } });
const GRAMMAR = JSON.stringify({ version: 1, topics: { 'en-a1-be': { correct: 4, total: 5, date: '2026-12-10' }, 'en-a1-have-got': { correct: 5, total: 5, date: '2026-12-11' } } });
const SPEAKING = JSON.stringify({ version: 1, shadow: { 'en-a1-listen-1': '2026-12-11' }, tasks: { 'en-a1-speak-1': '2026-12-11' }, days: ['2026-12-11'] });

test('backup file: raw saved text of every existing key, other sites untouched; file name with the local date', () => {
  const store = new Store({ [PROFILE_KEY]: PROFILE, [GRAMMAR_KEY]: GRAMMAR, 'other-site': 'x' });
  const text = makeBackup(store, new Date('2026-12-24T09:30:00+03:00'));
  const b = JSON.parse(text);
  assert.deepEqual(Object.keys(b), ['app', 'version', 'createdAt', 'data']);
  assert.equal(b.app, 'dil-koprusu');
  assert.deepEqual(b.data, { [PROFILE_KEY]: PROFILE, [GRAMMAR_KEY]: GRAMMAR });
  assert.equal(backupFileName(new Date(2026, 11, 24, 9)), 'dil-koprusu-yedek-2026-12-24.json');
  assert.equal(backupDate('2026-12-20T10:00:00.000Z'), '20 Aralık 2026');
});

test('summary: real numbers only', () => {
  assert.deepEqual(summaryOf({ [PROFILE_KEY]: PROFILE, [GRAMMAR_KEY]: GRAMMAR, [SPEAKING_KEY]: SPEAKING }),
    ['seviyen (B1)', '2 dil bilgisi sonucu', '1 gölge konuşma', '1 konuşma görevi']);
  assert.deepEqual(summaryOf({ [PROFILE_KEY]: JSON.stringify({ version: 1, current: 'en', languages: {} }) }), ['dil seçimin']);
  assert.deepEqual(summaryOf({}), []);
});

test('restore replaces this device’s data (only this app’s keys); refused write → old data back', () => {
  const backup = parseBackup(makeBackup(new Store({ [PROFILE_KEY]: PROFILE, [SPEAKING_KEY]: SPEAKING }), new Date()));
  assert.ok(backup.ok);
  const store = new Store({ [GRAMMAR_KEY]: GRAMMAR, [WORDS_KEY]: '{"broken"', 'other-site': 'x' });
  assert.equal(restoreBackup(store, backup.backup), true);
  assert.deepEqual(Object.fromEntries(store.map), { 'other-site': 'x', [PROFILE_KEY]: PROFILE, [SPEAKING_KEY]: SPEAKING });
  const failing = new Store({ [GRAMMAR_KEY]: GRAMMAR, 'other-site': 'x' });
  failing.failOn = SPEAKING_KEY;
  assert.equal(restoreBackup(failing, backup.backup), false);
  assert.deepEqual(Object.fromEntries(failing.map), { [GRAMMAR_KEY]: GRAMMAR, 'other-site': 'x' });
});

test('bad files are refused: not JSON, another app, unknown key, non-text value, empty, too big', () => {
  const ok = { app: 'dil-koprusu', version: 1, createdAt: '2026-12-20T10:00:00.000Z', data: { [PROFILE_KEY]: PROFILE } };
  assert.ok(parseBackup(JSON.stringify(ok)).ok);
  const reason = (v: unknown, bytes?: number) => { const r = parseBackup(typeof v === 'string' ? v : JSON.stringify(v), bytes); return r.ok ? 'ok' : r.reason; };
  assert.equal(reason('not json'), 'not-backup');
  assert.equal(reason({ ...ok, app: 'ai-exam-survival' }), 'not-backup');
  assert.equal(reason({ ...ok, version: 2 }), 'not-backup');
  assert.equal(reason({ ...ok, createdAt: 'yesterday' }), 'not-backup');
  assert.equal(reason({ ...ok, data: { 'other-site': 'x' } }), 'not-backup');
  assert.equal(reason({ ...ok, data: { [PROFILE_KEY]: { version: 1 } } }), 'not-backup');
  assert.equal(reason({ ...ok, data: [] }), 'not-backup');
  assert.equal(reason({ ...ok, data: {} }), 'empty');
  assert.equal(reason(ok, MAX_BACKUP_BYTES + 1), 'too-big');
  assert.equal(MAX_BACKUP_BYTES, 5 * 1024 * 1024);
});

test('readAll reads only the six keys; no new storage key', () => {
  assert.equal(APP_STORAGE_KEYS.length, 7); // H4: writing:v1 (teacher approved)
  const store = new Store(Object.fromEntries([...APP_STORAGE_KEYS.map((k) => [k, 'v']), ['x', 'y']]));
  assert.deepEqual(Object.keys(readAll(store)), [...APP_STORAGE_KEYS]);
});

test('level audio: every listening track and speaking task of the level (slow and natural) and its words, real sizes, every file exists', () => {
  // Stage E3: every level has 10 listening tracks (32 files); Stage H3 adds the words of the level's stories and listening texts.
  const expected = { A1: [190, '6,4 MB'], A2: [200, '7,4 MB'], B1: [208, '8,8 MB'], B2: [219, '10,9 MB'], C1: [243, '12,7 MB'] } as const;
  let all = 0;
  for (const level of LEVELS) {
    const [words, size] = expected[level];
    const files = 32 + words;
    const a = levelAudio('en', level);
    assert.equal(a.files.length, files, level);
    assert.equal(new Set(a.files).size, files, level);
    for (const f of a.files) assert.ok(existsSync(`public/${f}`), f);
    assert.equal(megabytes(a.bytes), size, level);
    assert.equal(levelAudioText(a), `10 dinleme, 6 konuşma görevi ve ${words} kelimenin sesleri · ${files} dosya · ${size}`);
    all += a.files.length;
  }
  assert.equal(all, 160 + 1060);
  assert.equal(levelAudio('de', 'A1').files.length, 0);
});

test('audio-sizes.ts is up to date (node scripts/audio-sizes.ts); the box uses the service worker’s audio cache', () => {
  assert.equal(readFileSync(SIZES_FILE, 'utf8'), audioSizesSource());
  const sw = readFileSync('pwa/service-worker.js', 'utf8');
  assert.ok(sw.includes("const PREFIX = 'dil-koprusu-';") && sw.includes('const AUDIO_CACHE = `${PREFIX}audio-v1`;'), 'service worker cache');
  assert.ok(readFileSync('src/audio/level-audio-box.tsx', 'utf8').includes("export const AUDIO_CACHE = 'dil-koprusu-audio-v1';"), 'box cache');
});
