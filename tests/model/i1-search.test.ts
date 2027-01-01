// Stage I1 logic tests: what Google and link previews read. A clear title and description, the site's one address
// (canonical), share picture tags (1200×630 file), search data (WebApplication, free, Turkish), robots.txt and sitemap.xml
// with the real address, a short Turkish intro inside #root until the app starts, and these files are not kept offline.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync('index.html', 'utf8');
const SITE = 'https://dil-koprusu.com.tr/';

test('title and description name what the site is', () => {
  assert.equal(html.match(/<title>(.*)<\/title>/)![1], 'Dil Köprüsü – Ücretsiz İngilizce Öğren (A1–C1, Türkçe anlatım)');
  const description = html.match(/<meta name="description" content="([^"]*)"/)![1];
  assert.ok(description.length >= 120 && description.length <= 200, `${description.length} characters`);
  for (const w of ['İngilizce', 'Türkçe', 'Ücretsiz', 'reklamsız']) assert.ok(description.includes(w), w);
  assert.ok(!/Almanca|MEB onaylı|yapay zek/i.test(html), 'only what is ready, no approval claims');
});

test('one address, share picture tags, search data', () => {
  assert.ok(html.includes(`<link rel="canonical" href="${SITE}" />`));
  assert.ok(html.includes('<meta name="google-site-verification" content="2ed2rip5kM4csdOF_6GRyAsDODioyXvTZQq9uoV1PTc" />'), 'Search Console tag (teacher sent it)');
  assert.ok(html.includes(`<meta property="og:url" content="${SITE}" />`) && html.includes(`<meta property="og:image" content="${SITE}og-image.png" />`));
  const png = readFileSync('public/og-image.png');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630], 'picture size');
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]);
  assert.equal(data['@type'], 'WebApplication');
  assert.equal(data.url, SITE);
  assert.equal(data.isAccessibleForFree, true);
  assert.equal(data.offers.price, '0');
  assert.equal(data.inLanguage, 'tr');
  assert.ok(!('aggregateRating' in data) && !('review' in data), 'no invented ratings');
});

test('robots.txt allows everything and names the sitemap; the sitemap has the home address', () => {
  assert.equal(readFileSync('public/robots.txt', 'utf8'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
  const sitemap = readFileSync('public/sitemap.xml', 'utf8');
  assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]), [SITE]);
});

test('a short intro in #root until the app starts; no noindex', () => {
  const root = html.match(/<div id="root">([\s\S]*?)<\/div>\s*<script/)![1];
  assert.ok(root.includes('<h1') && root.includes('A1’den C1’e') && root.includes('Ücretsiz, reklamsız, üyelik yok.'));
  assert.ok(!/noindex|nofollow/.test(html));
});

test('search files are not kept offline', () => {
  assert.ok(readFileSync('pwa/vite-plugin.ts', 'utf8').includes("['robots.txt', 'sitemap.xml', 'og-image.png']"));
});
