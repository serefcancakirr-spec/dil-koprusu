// Stage D7a logic tests: every screen has an address (#/…), the address opens the same screen again, finished screens and
// results go back to their list, unknown addresses and ids are "not found", German stays hidden, nothing new is saved.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hashOf, replacesPrevious, viewOf, type View } from '../../src/routing/routes.ts';
import { LANGUAGE_PUBLISHED, PLACEMENT_PUBLISHED } from '../../src/languages.ts';
import { APP_STORAGE_KEYS } from '../../src/storage-keys.ts';
import { GRAMMAR } from '../../src/grammar/grammar.ts';
import { STORIES } from '../../src/reading/stories.ts';
import { LISTENING } from '../../src/listening/listening.ts';
import { SPEAKING } from '../../src/speaking/speaking.ts';

test('screens that stay the same after a refresh: address → same screen', () => {
  const views: View[] = [
    { name: 'language' }, { name: 'choose' }, { name: 'pick' }, { name: 'roadmap' }, { name: 'words' }, { name: 'test' },
    { name: 'grammar' }, { name: 'grammar', level: 'A2' }, { name: 'reading', level: 'B1' }, { name: 'listening', level: 'C1' },
    { name: 'speaking' }, { name: 'speaking', level: 'B2' },
    { name: 'topic', id: GRAMMAR.en[3].id }, { name: 'chapter', chapterId: STORIES.en[2].chapters[1].id },
    { name: 'track', trackId: 'en-b1-listen-2' }, { name: 'shadow', shadowId: 'en-a1-listen-1' }, { name: 'task', taskId: 'en-c1-speak-6' },
  ];
  for (const v of views) assert.deepEqual(viewOf(hashOf(v)), v, hashOf(v));
  assert.equal(hashOf({ name: 'track', trackId: 'en-b1-listen-2' }), '#/dinle/en-b1-listen-2');
  assert.equal(hashOf({ name: 'grammar', level: 'A2' }), '#/dil-bilgisi/A2');
  assert.equal(hashOf({ name: 'language' }), '#/');
});

test('every lesson of every part has a working address', () => {
  for (const t of GRAMMAR.en) assert.equal(viewOf(hashOf({ name: 'topic', id: t.id })).name, 'topic');
  for (const s of STORIES.en) for (const c of s.chapters) assert.equal(viewOf(hashOf({ name: 'chapter', chapterId: c.id })).name, 'chapter');
  for (const t of LISTENING.en) {
    assert.equal(viewOf(hashOf({ name: 'track', trackId: t.id })).name, 'track');
    assert.equal(viewOf(hashOf({ name: 'shadow', shadowId: t.id })).name, 'shadow');
  }
  for (const t of SPEAKING.en) assert.equal(viewOf(hashOf({ name: 'task', taskId: t.id })).name, 'task');
});

test('half-done and finished screens: a practice starts again, results and "finished" screens go back to their list', () => {
  const topic = GRAMMAR.en[0].id;
  assert.deepEqual(viewOf(hashOf({ name: 'practice', id: topic, run: 1 }), 42), { name: 'practice', id: topic, run: 42 });
  assert.deepEqual(viewOf(hashOf({ name: 'grammar-result', id: topic, correct: 4 })), { name: 'topic', id: topic });
  assert.deepEqual(viewOf(hashOf({ name: 'result', level: 'B1', counts: [4, 4, 3, null, null] })), { name: 'language' });
  const chapter = STORIES.en.find((s) => s.level === 'B2')!.chapters[0].id;
  assert.deepEqual(viewOf(hashOf({ name: 'chapter-done', chapterId: chapter, correct: 2 })), { name: 'reading', level: 'B2' });
  assert.deepEqual(viewOf(hashOf({ name: 'track-done', trackId: 'en-a2-listen-3', correct: 3 })), { name: 'listening', level: 'A2' });
  assert.deepEqual(viewOf(hashOf({ name: 'speaking-done', kind: 'shadow', doneId: 'en-b1-listen-1' })), { name: 'speaking', level: 'B1' });
  assert.deepEqual(viewOf(hashOf({ name: 'speaking-done', kind: 'tasks', doneId: 'en-c1-speak-2' })), { name: 'speaking', level: 'C1' });
  assert.deepEqual(viewOf(hashOf({ name: 'review', start: ['x'] })), { name: 'words' });
  for (const name of ['result', 'grammar-result', 'chapter-done', 'track-done', 'speaking-done'] as const) {
    assert.ok(replacesPrevious({ name } as View), name);
  }
  assert.ok(!replacesPrevious({ name: 'topic', id: topic }));
});

test('empty, unknown, mistyped addresses and unknown ids', () => {
  for (const h of ['', '#', '#/']) assert.deepEqual(viewOf(h), { name: 'language' });
  for (const h of ['#/xyz', '#/konu/yok', '#/dinle/en-a1-listen-99', '#/gorev/en-a1-speak-0', '#/dil-bilgisi/D1', '#/okuma/A1/fazla',
    '#/konusma-bitti/gorev/en-a1-listen-1', '#/bolum', '#/diller/de']) {
    assert.equal(viewOf(h).name, 'not-found', h);
  }
});

test('German hidden until a German teacher’s check; no new storage key; addresses are not saved', () => {
  assert.deepEqual(LANGUAGE_PUBLISHED, { en: true, de: false });
  assert.equal(PLACEMENT_PUBLISHED.de, false);
  assert.equal(APP_STORAGE_KEYS.length, 7); // H4: writing:v1 (teacher approved)
  const src = readFileSync('src/routing/routes.ts', 'utf8') + readFileSync('src/App.tsx', 'utf8');
  assert.ok(!/sessionStorage|localStorage/.test(src.replace(/\/\/.*$/gm, '')), 'routing saves nothing');
});

test('no stale "yakında" / "deneme sürümü" texts; descriptions name only what is ready', () => {
  assert.ok(!readFileSync('src/pages/roadmap.tsx', 'utf8').includes('yakında'));
  assert.ok(!readFileSync('src/App.tsx', 'utf8').includes('deneme sürümü'));
  for (const file of ['index.html', 'public/manifest.webmanifest']) {
    const text = readFileSync(file, 'utf8');
    assert.ok(text.includes('İngilizce A1') && !text.includes('Almanca'), file);
  }
});
