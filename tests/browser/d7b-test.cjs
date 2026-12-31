// Stage D7b browser tests: "Hakkında ve Gizlilik" (#/hakkinda). Footer link on every page (with and without a language),
// opens for a first visit too, back button / "Geri" / refresh work, real counts, contact address, privacy sentences, the
// delete link is still there, nothing is saved by a visit, readable text on tablet and phone.
// Usage: node tests/browser/d7b-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const profile = (level) => JSON.stringify({ version: 1, current: 'en', languages: { en: { level, source: 'self' } } });

async function open(browser, { path = '/', seed = {}, init, ready = 'app-name', viewport = { width: 800, height: 1280 } } = {}) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce' });
  await context.clock.install({ time: new Date('2026-12-12T10:00:00+03:00') });
  await context.addInitScript((pairs) => {
    if (location.protocol !== 'http:') return; // not on about:blank after leaving the app
    if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); for (const [k, v] of pairs) localStorage.setItem(k, v); }
  }, Object.entries(seed));
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(`${SITE}${path}`);
  await page.waitForSelector(`[data-testid="${ready}"]`);
  return { context, page };
}
const saved = (page, key) => page.evaluate((k) => localStorage.getItem(k), key);
const hash = (page) => page.evaluate(() => location.hash);
const allData = (page) => page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));

(async () => {
  const browser = await chromium.launch();

  await check('first visit: footer link opens About and Privacy; "Dil seçimine dön"; nothing saved', async () => {
    const { context, page } = await open(browser);
    await tid(page, 'link-footer-about').click();
    assert(await hash(page) === '#/hakkinda', await hash(page));
    assert((await page.locator('h1').innerText()) === 'Hakkında ve Gizlilik', 'title');
    assert((await tid(page, 'about-updated').innerText()) === 'Son güncelleme: Aralık 2026', 'updated');
    assert((await tid(page, 'about-hero').innerText()).includes('AI Kulübü'), 'club');
    await tid(page, 'button-about-back').click();
    await page.waitForSelector('[data-testid="button-language-en"]');
    assert(await allData(page) === '[["seeded","1"]]' || await allData(page) === '[]', await allData(page));
    await context.close();
  });

  await check('a link to #/hakkinda opens it without a chosen language; refresh keeps it', async () => {
    const { context, page } = await open(browser, { path: '/#/hakkinda' });
    await page.waitForSelector('[data-testid="about-page"]');
    await page.reload();
    await page.waitForSelector('[data-testid="about-page"]');
    assert(!(await tid(page, 'language-chip').count()), 'no language chip');
    assert(await saved(page, PROFILE) === null, 'nothing saved');
    await context.close();
  });

  await check('with a language: real counts, contact address, five privacy points, hosting, delete, parents; back button returns', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B1') } });
    await tid(page, 'section-reading').click();
    await settled(page);
    await tid(page, 'link-footer-about').click();
    assert((await tid(page, 'about-counts').innerText()) === '50 dil bilgisi konusu · 20 hikâye · 50 dinleme · 30 konuşma görevi · 30 yazma görevi · seviye testi', 'counts');
    assert((await tid(page, 'about-email').getAttribute('href')) === 'mailto:dilkoprusu.ai@gmail.com', 'mailto');
    assert((await tid(page, 'about-email').innerText()) === 'dilkoprusu.ai@gmail.com', 'email');
    assert((await tid(page, 'privacy-4').innerText()).includes('Ses kaydın sadece o an cihazının belleğinde durur'), 'audio');
    assert(await page.locator('[data-testid^="privacy-"]').count() === 6, 'six points'); // H2: the form
    assert((await tid(page, 'about-hosting').innerText()).includes('GitHub Pages'), 'hosting');
    assert((await tid(page, 'about-german').innerText()).includes('Almanca öğretmeni'), 'german');
    assert((await tid(page, 'button-about-back').innerText()).includes('İngilizce sayfasına dön'), 'back label');
    await page.goBack();
    await page.waitForSelector('[data-testid="button-reading-back"]');
    await tid(page, 'link-footer-about').click();
    await tid(page, 'button-about-back').click();
    await page.waitForSelector('[data-testid="section-grammar"]');
    assert(await saved(page, PROFILE) === profile('B1'), 'profile untouched');
    await context.close();
  });

  await check('footer: "Hakkında · Gizlilik" and "Bu cihazdaki verilerimi sil" side by side; delete still asks first', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1') } });
    assert(await tid(page, 'link-footer-about').isVisible() && await tid(page, 'button-delete-data').isVisible(), 'both links');
    await tid(page, 'button-delete-data').click();
    assert(await tid(page, 'delete-confirm').isVisible(), 'asks');
    await tid(page, 'button-delete-no').click();
    assert(await saved(page, PROFILE) === profile('A1'), 'kept');
    await context.close();
  });

  await check('readable text on the About page (tablet and phone)', async () => {
    for (const viewport of [{ width: 800, height: 1280 }, { width: 390, height: 844 }]) {
      const { context, page } = await open(browser, { path: '/#/hakkinda', ready: 'about-page', viewport });
      const bad = await page.evaluate(contrast);
      assert(!bad.length, `${viewport.width}: ${bad.join(' | ')}`);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
      assert(!wide, `${viewport.width}: sideways scroll`);
      await context.close();
    }
  });

  await check('no page errors', async () => {
    assert(errors.length === 0, errors.join(' / '));
  });

  await browser.close();
  report();
})();
