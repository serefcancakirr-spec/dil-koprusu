// Stage D0 browser tests. Runs against the GitHub Pages copy (pages-server.cjs), at the github.io sub-folder
// and at a custom domain. Usage: node tests/browser/d0-test.cjs <siteUrl>
const { chromium } = require('playwright');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const results = [];
const errors = [];
async function check(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
  } catch (e) {
    results.push({ name, ok: false, detail: String(e.message || e).split('\n').slice(0, 4).join(' | ') });
  }
}
const assert = (c, m) => { if (!c) throw new Error(m); };
const tid = (page, id) => page.locator(`[data-testid="${id}"]`);

async function open(browser, { viewport = { width: 800, height: 1280 }, at = '/' } = {}) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  // The sub-address test gets 404.html with status 404 on purpose (like GitHub Pages), so that one is not an error.
  page.on('console', (m) => { if (m.type() === 'error' && !m.location().url.includes('/some/page')) errors.push(`console: ${m.text()} ${m.location().url}`); });
  await page.goto(SITE + at);
  await page.waitForSelector('[data-testid="app-name"]');
  return { context, page };
}

(async () => {
  const browser = await chromium.launch();

  await check('page title and app name are "Dil Köprüsü", page is Turkish', async () => {
    const { context, page } = await open(browser);
    assert(await page.title() === 'Dil Köprüsü – Ücretsiz İngilizce Öğren (A1–C1, Türkçe anlatım)', `title ${await page.title()}`); // I1: longer title for search results
    assert((await tid(page, 'app-name').innerText()).includes('Dil Köprüsü'), 'name');
    assert(await page.getAttribute('html', 'lang') === 'tr', 'lang');
    await context.close();
  });

  // Since Stage D7a (teacher's choice B) German is hidden until a German teacher's check; a note says so.
  await check('language buttons: İngilizce; Almanca hidden with a note', async () => {
    const { context, page } = await open(browser);
    assert((await tid(page, 'button-language-en').innerText()).includes('İngilizce'), 'en');
    assert(!(await tid(page, 'button-language-de').count()), 'de hidden');
    assert((await tid(page, 'german-note').innerText()).includes('Almanca öğretmeni içeriği kontrol edecek'), 'note');
    await context.close();
  });

  await check('choosing a language opens its page ("yakında" parts); the language chip goes back to the choice', async () => {
    const { context, page } = await open(browser);
    for (const [id, name] of [['en', 'İngilizce']]) {
      await tid(page, `button-language-${id}`).click();
      const text = await tid(page, 'coming-soon').innerText();
      // Since Stage D6a every English part is open, so only German still says "yakında".
      assert(text.includes('Bugün ne çalışmak istersin?') && !text.includes('yakında') && name, `${id}: ${text}`); // E7a: plain wording
      await tid(page, 'language-chip').click();
      assert(await tid(page, 'button-language-en').isVisible(), 'back');
    }
    await context.close();
  });

  // Since Stage D2 choosing a language is remembered (teacher approved); a visit alone still writes nothing.
  await check('a visit saves nothing in the browser (no localStorage key)', async () => {
    const { context, page } = await open(browser);
    await page.reload();
    await page.waitForSelector('[data-testid="button-language-en"]');
    const keys = await page.evaluate(() => Object.keys(localStorage));
    assert(keys.length === 0, `keys: ${keys.join(', ')}`);
    await context.close();
  });

  await check('phone width: no sideways scrolling, buttons at least 44px high', async () => {
    const { context, page } = await open(browser, { viewport: { width: 360, height: 740 } });
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert(wide <= 0, `scrolls ${wide}px`);
    const h = await tid(page, 'button-language-en').evaluate((el) => el.getBoundingClientRect().height);
    assert(h >= 44, `height ${h}`);
    await context.close();
  });

  await check('refreshing a sub-address still opens the app (404.html copy)', async () => {
    const { context, page } = await open(browser, { at: '/some/page' });
    assert(await tid(page, 'button-language-en').isVisible(), 'app shown');
    await context.close();
  });

  await check('manifest and icons load', async () => {
    const { context, page } = await open(browser);
    const href = await page.getAttribute('link[rel="manifest"]', 'href');
    const manifestUrl = new URL(href, page.url()).href;
    const manifest = await (await context.request.get(manifestUrl)).json();
    assert(manifest.name === 'Dil Köprüsü' && manifest.display === 'standalone', 'manifest fields');
    for (const icon of manifest.icons) {
      const res = await context.request.get(new URL(icon.src, manifestUrl).href);
      assert(res.ok() && res.headers()['content-type'] === 'image/png', `icon ${icon.src}`);
    }
    await context.close();
  });

  await check('opens without internet after the first visit (service worker)', async () => {
    const { context, page } = await open(browser);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await context.setOffline(true);
    await page.reload();
    await page.waitForSelector('[data-testid="button-language-en"]');
    const keys = await page.evaluate(() => caches.keys());
    assert(keys.length > 0 && keys.every((k) => k.startsWith('dil-koprusu-')), `caches ${keys}`);
    await context.close();
  });

  await check('no page errors', async () => {
    assert(errors.length === 0, errors.join(' / '));
  });

  await browser.close();
  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.name}${r.ok ? '' : `\n     ${r.detail}`}`);
  console.log(`${results.filter((r) => r.ok).length}/${results.length} passed`);
  process.exit(results.every((r) => r.ok) ? 0 : 1);
})();
