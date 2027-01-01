// Stage D7b logic tests: the About and Privacy page has an address and real counts, its privacy sentences stay true
// (no other site is contacted, no cookies, no analytics, the same six storage keys), and docs/konusma-gorevleri.md is
// the same as the app's task data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { hashOf, viewOf } from '../../src/routing/routes.ts';
import { APP_STORAGE_KEYS } from '../../src/storage-keys.ts';
import { DOCS_FILE, speakingDocs } from '../../scripts/speaking-audio/make-docs.ts';

const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx|js|css|html)$/.test(f) ? [p] : [];
});
const code = (p: string) => readFileSync(p, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');
const APP_CODE = [...files('src'), ...files('pwa'), 'index.html'];

test('About page address', () => {
  assert.equal(hashOf({ name: 'about' }), '#/hakkinda');
  assert.deepEqual(viewOf('#/hakkinda'), { name: 'about' });
  assert.equal(viewOf('#/hakkinda/x').name, 'not-found');
});

test('real counts and the approved contact address', async () => {
  const { contentSummary, CONTACT_EMAIL, PRIVACY_POINTS } = await import('../../src/pages/about-model.ts');
  assert.equal(contentSummary(), '50 dil bilgisi konusu · 20 hikâye · 50 dinleme · 30 konuşma görevi · 30 yazma görevi · seviye testi');
  assert.equal(CONTACT_EMAIL, 'dilkoprusu.ai@gmail.com');
  assert.equal(PRIVACY_POINTS.length, 6); // H2: the sixth says what the "Görüşünü yaz" form is
});

test('privacy stays true: no request to another site, no cookies, no analytics, no live AI', () => {
  for (const p of APP_CODE) {
    const c = code(p);
    for (const [what, re] of [
      // H2: the only other address is the teacher's Google Form, a plain link in about-model.ts (nothing is sent to it).
      // I1: index.html names the site's own address (canonical, share picture) and schema.org (a name in the search data);
      // nothing is loaded from them.
      ['another site', p === 'src/pages/about-model.ts' ? /https?:\/\/(?!forms\.gle\/[\w-]+'|docs\.google\.com\/forms\/[\w/-]+')/
        : p === 'index.html' ? /https?:\/\/(?!dil-koprusu\.com\.tr\/|schema\.org")/ : /https?:\/\/(?!www\.w3\.org\/)/],
      ['cookies', /document\.cookie/],
      ['sendBeacon / WebSocket / XMLHttpRequest', /sendBeacon|WebSocket|XMLHttpRequest|EventSource/],
      ['analytics', /goatcounter|google-analytics|gtag\(|plausible/i],
      ['IndexedDB', /indexedDB/],
    ] as const) assert.ok(!re.test(c), `${p}: ${what}`);
  }
  // fetch() is used only for the site's own files: the service worker, and (D7c) the level audio download.
  const fetchers = APP_CODE.filter((p) => /\bfetch\(/.test(code(p))).sort();
  assert.deepEqual(fetchers, ['pwa/service-worker.js', 'src/audio/level-audio-box.tsx'], fetchers.join());
  const box = code('src/audio/level-audio-box.tsx');
  assert.ok(/fetch\(url\)/.test(box) && /new URL\(`\$\{import\.meta\.env\.BASE_URL\}\$\{file\}`, window\.location\.origin\)/.test(box), 'own files only');
});

test('privacy stays true: the same seven storage keys (H4 added writing:v1), microphone only from the recorder', () => {
  assert.equal(APP_STORAGE_KEYS.length, 7); // H4: writing:v1 (teacher approved)
  const mic = APP_CODE.filter((p) => /getUserMedia/.test(code(p)));
  assert.deepEqual(mic, ['src/speaking/use-recorder.ts'], mic.join());
});

test('docs/konusma-gorevleri.md is up to date (run node scripts/speaking-audio/make-docs.ts)', () => {
  const text = readFileSync(DOCS_FILE, 'utf8');
  assert.equal(text, speakingDocs());
  assert.equal((text.match(/^### /gm) ?? []).length, 30);
});
