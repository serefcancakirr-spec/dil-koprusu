// Stage H1: the generated content index is up to date and gives the same answers as the content itself, and the
// files the first screen needs do not import any content (so the first file stays small).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { contentIndexSource, INDEX_FILE } from '../../scripts/content-index.ts';
import { deckIdsOf, exists, idsOf, isCard, levelOf, levelsOf, topicHasMore } from '../../src/content/content-model.ts';
import { GRAMMAR, grammarLevels, topicById, topicsOf } from '../../src/grammar/grammar.ts';
import { STORIES, cardInfo, chapterById, readingLevels } from '../../src/reading/stories.ts';
import { LISTENING, listeningLevels, trackById } from '../../src/listening/listening.ts';
import { SPEAKING, taskById } from '../../src/speaking/speaking.ts';
import { CHATS, chatById } from '../../src/speaking/chats.ts';
import { LANGUAGES, LEVELS } from '../../src/languages.ts';
import { viewOf } from '../../src/routing/routes.ts';

test('content-index.ts is up to date (run node scripts/content-index.ts after changing content)', () => {
  assert.equal(readFileSync(INDEX_FILE, 'utf8'), contentIndexSource());
});

test('the index gives the same counts, levels and ids as the content', () => {
  for (const { id: lang } of LANGUAGES) {
    assert.deepEqual(idsOf(lang, 'topics'), GRAMMAR[lang].map((t) => t.id));
    assert.deepEqual(idsOf(lang, 'stories'), STORIES[lang].map((s) => s.id));
    assert.deepEqual(idsOf(lang, 'chapters'), STORIES[lang].flatMap((s) => s.chapters.map((c) => c.id)));
    assert.deepEqual(idsOf(lang, 'tracks'), LISTENING[lang].map((t) => t.id));
    assert.deepEqual(idsOf(lang, 'tasks'), SPEAKING[lang].map((t) => t.id));
    assert.deepEqual(idsOf(lang, 'chats'), CHATS[lang].map((c) => c.id));
    assert.deepEqual(levelsOf(lang, 'topics'), grammarLevels(lang));
    assert.deepEqual(levelsOf(lang, 'stories'), readingLevels(lang));
    assert.deepEqual(levelsOf(lang, 'tracks'), listeningLevels(lang));
    for (const l of LEVELS) assert.deepEqual(idsOf(lang, 'topics', l), topicsOf(lang, l).map((t) => t.id));
  }
  for (const t of GRAMMAR.en) { assert.equal(levelOf('topics', t.id), t.level); assert.equal(topicHasMore(t.id), t.more.length > 0); }
  for (const s of STORIES.en) for (const c of s.chapters) assert.equal(levelOf('chapters', c.id), chapterById(c.id)!.story.level);
  for (const t of LISTENING.en) assert.equal(levelOf('tracks', t.id), trackById(t.id)!.level);
  for (const t of SPEAKING.en) assert.equal(levelOf('tasks', t.id), taskById(t.id)!.level);
  for (const c of CHATS.en) assert.equal(levelOf('chats', c.id), chatById(c.id)!.level);
  assert.equal(exists('topics', 'en-a2-nope'), Boolean(topicById('en-a2-nope')));
});

test('word cards: the index knows exactly the cards the content knows', () => {
  const ids: string[] = [];
  for (const s of STORIES.en) for (const c of s.chapters) for (const k of Object.keys(c.glosses)) ids.push(`${c.id}:${k}`);
  for (const t of LISTENING.en) for (const k of Object.keys(t.glosses)) ids.push(`${t.id}:${k}`);
  assert.ok(ids.length > 1000);
  for (const id of ids) assert.equal(isCard(id), Boolean(cardInfo(id)), id);
  for (const id of ['en-a2-lost-phone-1:nope', 'nope:coach', 'en-a2-lost-phone-1', ':', 'en-a1-listen-1:']) assert.equal(isCard(id), Boolean(cardInfo(id)), id);
  const cards = Object.fromEntries([...ids.slice(0, 30), 'en-a2-lost-phone-1:nope', 'de-x:y'].map((id) => [id, {}]));
  assert.deepEqual(deckIdsOf(cards, 'en').sort(), ids.slice(0, 30).sort());
});

test('addresses still open the same screens (and unknown ids are "not found")', () => {
  const t = GRAMMAR.en.find((x) => x.more.length)!;
  assert.deepEqual(viewOf(`#/konu/${t.id}`, 1), { name: 'topic', id: t.id });
  assert.deepEqual(viewOf(`#/alistirma/${t.id}/2`, 1), { name: 'practice', id: t.id, run: 1, part: 2 });
  assert.deepEqual(viewOf('#/bolum-bitti/en-c1-glass-1', 1).name, chapterById('en-c1-glass-1') ? 'reading' : 'not-found');
  assert.deepEqual(viewOf('#/dinleme-bitti/en-b2-listen-3', 1), { name: 'listening', level: 'B2' });
  assert.deepEqual(viewOf('#/konusma-bitti/gorev/en-c1-speak-2', 1), { name: 'speaking', level: 'C1' });
  assert.deepEqual(viewOf('#/sohbet/en-b2-chat-1', 1), { name: 'chat', chatId: 'en-b2-chat-1' });
  for (const bad of ['#/konu/x', '#/alistirma/x', '#/bolum/x', '#/dinle/x', '#/golge/x', '#/gorev/x', '#/sohbet/x', '#/konusma-bitti/gorev/x']) {
    assert.equal(viewOf(bad, 1).name, 'not-found', bad);
  }
});

// The files the first screen loads, followed from src/main.tsx through static imports (not `import()`).
const CONTENT = ['grammar/grammar.ts', 'reading/stories.ts', 'listening/listening.ts', 'speaking/speaking.ts', 'speaking/chats.ts', 'writing/writing.ts',
  'placement/placement.ts', 'listening/timings.ts', 'speaking/chat-timings.ts'];
test('the first screen imports no content file', () => {
  const root = new URL('../../src/', import.meta.url);
  const seen = new Set<string>();
  const visit = (rel: string) => {
    if (seen.has(rel)) return;
    seen.add(rel);
    const src = readFileSync(new URL(rel, root), 'utf8');
    for (const m of src.matchAll(/^\s*import\s+(?!type\b)[^;]*?from\s+'(\.[^']+)'/gm)) {
      const dir = rel.includes('/') ? rel.slice(0, rel.lastIndexOf('/') + 1) : '';
      const target = new URL(m[1], new URL(dir, root)).pathname.replace(root.pathname, '');
      for (const ext of ['', '.ts', '.tsx']) {
        try { readFileSync(new URL(target + ext, root)); visit(target + ext); break; } catch { /* try next */ }
      }
    }
  };
  visit('main.tsx');
  assert.ok(seen.has('App.tsx') && seen.has('content/content-index.ts'), [...seen].join(' '));
  for (const c of CONTENT) assert.ok(!seen.has(c), `${c} is loaded by the first screen`);
});
