// Stage D2: the saved profile (`dil-koprusu:profile:v1`).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  APP_STORAGE_KEYS, PROFILE_KEY, chooseLanguage, clearAppData, loadProfile, localDate, parseProfile, saveProfile,
  setProgress, turkishDate, type KeyStore,
} from '../../src/profile/profile-model.ts';

function memory(initial: Record<string, string> = {}): KeyStore & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => { data.set(k, v); }, removeItem: (k) => { data.delete(k); } };
}

test('the key name and the list of app keys', () => {
  assert.equal(PROFILE_KEY, 'dil-koprusu:profile:v1');
  assert.deepEqual([...APP_STORAGE_KEYS].slice(0, 2), ['dil-koprusu:profile:v1', 'dil-koprusu:grammar:v1']); // D4a adds reading and words
});

test('nothing saved → empty; a good value → ok', () => {
  assert.deepEqual(loadProfile(memory()), { status: 'empty', profile: null });
  const p = setProgress(chooseLanguage(null, 'en'), 'en', { level: 'B1', source: 'test', testedAt: '2026-12-12', counts: [4, 4, 3, 1, null] });
  const state = loadProfile(memory({ [PROFILE_KEY]: JSON.stringify(p) }));
  assert.equal(state.status, 'ok');
  assert.deepEqual(state.profile, p);
});

test('anything else is unreadable', () => {
  for (const raw of ['not json', '[]', '{}', '{"version":2,"current":"en","languages":{}}', '{"version":1,"current":"fr","languages":{}}',
    '{"version":1,"current":"en","languages":{"en":{"level":"C2","source":"self"}}}',
    '{"version":1,"current":"en","languages":{"en":{"level":"A1","source":"test","counts":[1,2]}}}',
    '{"version":1,"current":"en","languages":{"xx":{"level":"A1","source":"self"}}}']) {
    assert.equal(parseProfile(raw).status, 'unreadable', raw);
  }
});

test('an unreadable value is never overwritten; choices stay in memory', () => {
  const store = memory({ [PROFILE_KEY]: 'broken' });
  const state = loadProfile(store);
  const next = saveProfile(store, state, chooseLanguage(null, 'de'));
  assert.equal(store.data.get(PROFILE_KEY), 'broken');
  assert.equal(next.status, 'unreadable');
  assert.equal(next.profile?.current, 'de');
});

test('choosing a language keeps the levels of the other language', () => {
  const a = setProgress(chooseLanguage(null, 'en'), 'en', { level: 'A2', source: 'self' });
  const b = chooseLanguage(a, 'de');
  assert.equal(b.current, 'de');
  assert.deepEqual(b.languages.en, { level: 'A2', source: 'self' });
});

test('saving writes JSON that reads back the same', () => {
  const store = memory();
  const p = setProgress(null, 'de', { level: 'A1', source: 'start' });
  const state = saveProfile(store, loadProfile(store), p);
  assert.equal(state.status, 'ok');
  assert.deepEqual(parseProfile(store.data.get(PROFILE_KEY) ?? null).profile, p);
});

test('deleting removes only the app keys', () => {
  const store = memory({ [PROFILE_KEY]: '{}', 'ai-exam-survival:quiz-center:v1': 'keep', other: 'keep' });
  assert.deepEqual(clearAppData(store), { status: 'empty', profile: null });
  assert.deepEqual([...store.data.keys()].sort(), ['ai-exam-survival:quiz-center:v1', 'other']);
});

test('dates', () => {
  assert.equal(localDate(new Date(2026, 11, 2)), '2026-12-02');
  assert.equal(turkishDate('2026-12-12'), '12 Aralık 2026');
  assert.equal(turkishDate('2027-01-05'), '5 Ocak 2027');
});
