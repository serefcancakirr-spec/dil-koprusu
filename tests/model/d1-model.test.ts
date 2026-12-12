// Stage D1 logic tests: the six parts of the app shown as "yakında" tiles.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SECTIONS } from '../../src/languages.ts';

test('six sections in the approved order', () => {
  assert.deepEqual(SECTIONS.map((s) => s.name), ['Dil bilgisi', 'Okuma', 'Dinleme', 'Konuşma', 'Kelime destem', 'Yol haritası']);
});

test('section ids are unique and every section names its planned stage', () => {
  assert.equal(new Set(SECTIONS.map((s) => s.id)).size, SECTIONS.length);
  for (const s of SECTIONS) assert.match(s.stage, /^D[2-6]$/);
});

test('no gamification words in the section texts (no hearts, streaks, leagues, XP)', () => {
  const text = SECTIONS.map((s) => `${s.name} ${s.note}`).join(' ').toLowerCase();
  for (const word of ['can', 'seri', 'lig', 'xp', 'puan']) assert.ok(!new RegExp(`\\b${word}\\b`).test(text), word);
});
