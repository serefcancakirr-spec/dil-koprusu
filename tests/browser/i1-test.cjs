// Stage I1 browser tests: the built site serves robots.txt, sitemap.xml and og-image.png; the page's title and share
// tags are there; the intro text is in the page before the app starts and is replaced by the app; the service worker
// does not keep the search files offline; no page errors.
// Usage: node tests/browser/i1-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', locale: 'tr-TR' });
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

  await check('robots.txt, sitemap.xml and the share picture are served', async () => {
    // The test server does not name every file type (GitHub Pages does), so the start of each file is checked.
    for (const [file, start] of [['robots.txt', 'User-agent: *'], ['sitemap.xml', '<?xml'], ['og-image.png', '\x89PNG']]) {
      const res = await page.request.get(`${SITE}/${file}`);
      const body = (await res.body()).toString('latin1');
      assert(res.status() === 200 && body.startsWith(start), `${file} ${res.status()} ${body.slice(0, 12)}`);
    }
  });

  await check('the intro is in the page before the app starts, then the app replaces it', async () => {
    const raw = await (await page.request.get(`${SITE}/`)).text();
    assert(raw.includes('Dil Köprüsü: ücretsiz İngilizce') && raw.includes('og:image'), 'intro and share tags in the served page');
    await page.goto(`${SITE}/`);
    await tid(page, 'app-name').waitFor();
    assert(await page.title() === 'Dil Köprüsü – Ücretsiz İngilizce Öğren (A1–C1, Türkçe anlatım)', await page.title());
    assert(!(await page.locator('#root').innerText()).includes('Uygulama açılıyor…'), 'intro gone');
    assert(await page.locator('h1').count() === 1, `one h1: ${await page.locator('h1').count()}`);
  });

  await check('the service worker does not keep the search files offline', async () => {
    const sw = await (await page.request.get(`${SITE}/sw.js`)).text();
    for (const f of ['robots.txt', 'sitemap.xml', 'og-image.png']) assert(!sw.includes(f), f);
  });

  await check('no page errors', async () => { assert(errors.length === 0, errors.join(' / ')); });
  await browser.close();
  report('i1-test');
})();
