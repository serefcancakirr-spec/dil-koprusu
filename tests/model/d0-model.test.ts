// Stage D0 logic tests (node:test; Node runs TypeScript directly). Run: node --test tests/model/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LANGUAGES, LEVELS, comingSoonText, languageById } from '../../src/languages.ts';
import { createPwaStore, serviceWorkerUrl, showInstallButton } from '../../src/pwa/pwa-state.ts';

test('the app starts with English and German', () => {
  assert.deepEqual(LANGUAGES.map((l) => l.id), ['en', 'de']);
  assert.deepEqual(LANGUAGES.map((l) => l.name), ['İngilizce', 'Almanca']);
});

test('language ids are unique and found by id', () => {
  assert.equal(new Set(LANGUAGES.map((l) => l.id)).size, LANGUAGES.length);
  assert.equal(languageById('de')?.nativeName, 'Deutsch');
  assert.equal(languageById('fr'), undefined);
});

test('levels start at A1 and go up in CEFR order', () => {
  assert.deepEqual([...LEVELS], ['A1', 'A2', 'B1', 'B2', 'C1']);
});

test('coming-soon text names the language', () => {
  assert.match(comingSoonText(LANGUAGES[1]), /^Almanca dersleri yakında/);
});

test('service worker address works at / and at /dil-koprusu/', () => {
  assert.deepEqual(serviceWorkerUrl('/'), { url: '/sw.js', scope: '/' });
  assert.deepEqual(serviceWorkerUrl('/dil-koprusu'), { url: '/dil-koprusu/sw.js', scope: '/dil-koprusu/' });
});

test('install button only when the browser offers it and the app is not installed', () => {
  assert.equal(showInstallButton({ standalone: false, canInstall: true, updateReady: false }), true);
  assert.equal(showInstallButton({ standalone: true, canInstall: true, updateReady: false }), false);
  assert.equal(showInstallButton({ standalone: false, canInstall: false, updateReady: false }), false);
});

test('pwa store tells listeners only about real changes', () => {
  const store = createPwaStore({ standalone: false, canInstall: false, updateReady: false });
  let calls = 0;
  store.subscribe(() => { calls += 1; });
  store.set({ canInstall: false });
  store.set({ updateReady: true });
  assert.equal(calls, 1);
  assert.equal(store.get().updateReady, true);
});
