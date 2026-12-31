// Stage D8 browser tests: "Uygulamayı nasıl kurarım?" (#/kurulum). Link on the language choice, the language page and the
// About page (hidden inside the installed app), opens without a language, the device's tab first (Android, iPhone), tabs and
// the true storage note, back / refresh, the printed A4 sheet (only on paper, QR code + address + steps), nothing saved,
// readable text on tablet and phone.
// Usage: node tests/browser/d8-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const profile = (level) => JSON.stringify({ version: 1, current: 'en', languages: { en: { level, source: 'self' } } });

async function open(browser, { path = '/', seed = {}, init, ready = 'app-name', viewport = { width: 800, height: 1280 }, userAgent } = {}) {
  const context = await browser.newContext({ viewport, ...(userAgent ? { userAgent } : {}), timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce' });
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

const ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-X200) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

(async () => {
  const browser = await chromium.launch();

  await check('first visit (Android): link under the language choice opens the guide with the Android tab; back returns; nothing saved', async () => {
    const { context, page } = await open(browser, { userAgent: ANDROID });
    await tid(page, 'link-install-guide').click();
    assert(await hash(page) === '#/kurulum', await hash(page));
    assert((await tid(page, 'install-tab-android').getAttribute('aria-selected')) === 'true', 'android first');
    assert(await page.locator('[data-testid^="install-step-"]').count() === 4, 'four steps');
    assert((await tid(page, 'install-step-1').innerText()).includes(SITE.replace(/^https?:\/\//, '')), await tid(page, 'install-step-1').innerText());
    assert((await tid(page, 'install-storage-note').innerText()).includes('kurduğun uygulamada da durur'), 'android note');
    await page.reload();
    await page.waitForSelector('[data-testid="install-guide"]');
    await page.goBack();
    await page.waitForSelector('[data-testid="button-language-en"]');
    assert(await allData(page) === '[["seeded","1"]]' || await allData(page) === '[]', await allData(page));
    await context.close();
  });

  await check('iPhone opens on its tab; tabs switch steps and the storage note; "Dil seçimine dön"', async () => {
    const { context, page } = await open(browser, { path: '/#/kurulum', ready: 'install-guide', userAgent: IPHONE, viewport: { width: 390, height: 844 } });
    assert((await tid(page, 'install-tab-ios').getAttribute('aria-selected')) === 'true', 'ios first');
    assert((await tid(page, 'install-step-3').innerText()).includes('“Ana Ekrana Ekle”yi seç'), 'ios step 3');
    assert((await tid(page, 'install-storage-note').innerText()).includes('Safari’deki kayıtlarını görmez'), 'ios note');
    await tid(page, 'install-tab-computer').click();
    assert(await page.locator('[data-testid^="install-step-"]').count() === 3, 'computer steps');
    const bad = await page.evaluate(contrast);
    assert(!bad.length, bad.join(' | '));
    await tid(page, 'button-install-back').click();
    await page.waitForSelector('[data-testid="button-language-en"]');
    await context.close();
  });

  await check('with a language: link on the language page and on About (not on other pages); "İngilizce sayfasına dön"', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A2') } });
    assert(await tid(page, 'link-install-guide').isVisible(), 'language page');
    await tid(page, 'section-listening').click();
    await settled(page);
    assert(!(await tid(page, 'link-install-guide').count()), 'not on the listening list');
    await tid(page, 'link-footer-about').click();
    await tid(page, 'link-about-install').click();
    await page.waitForSelector('[data-testid="install-guide"]');
    assert((await tid(page, 'button-install-back').innerText()).includes('İngilizce sayfasına dön'), 'back label');
    const bad = await page.evaluate(contrast);
    assert(!bad.length, bad.join(' | '));
    assert(await saved(page, PROFILE) === profile('A2'), 'profile untouched');
    await context.close();
  });

  await check('inside the installed app the guide links are hidden', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A2') }, init: () => { Object.defineProperty(navigator, 'standalone', { value: true, configurable: true }); } });
    await page.waitForSelector('[data-testid="section-grammar"]');
    assert(!(await tid(page, 'link-install-guide').count()), 'language page');
    await tid(page, 'link-footer-about').click();
    assert(!(await tid(page, 'about-install').count()), 'about');
    await context.close();
  });

  await check('print: only the A4 sheet on paper (QR code, address, Android and iPhone steps, e-mail); hidden on screen', async () => {
    const { context, page } = await open(browser, { path: '/#/kurulum', ready: 'install-guide', init: () => { window.print = () => { window.__printed = (window.__printed || 0) + 1; }; } });
    await tid(page, 'button-install-print').click();
    await page.waitForFunction(() => window.__printed === 1);
    assert(await page.evaluate(() => document.documentElement.classList.contains('install-printing')), 'printing class');
    const sheet = tid(page, 'install-print');
    assert(!(await sheet.isVisible()), 'hidden on screen');
    assert(await tid(page, 'install-print-qr').locator('svg path').count() > 0, 'QR svg');
    await page.emulateMedia({ media: 'print' });
    assert(await sheet.isVisible(), 'visible on paper');
    assert(!(await tid(page, 'install-guide').isVisible()), 'page hidden on paper');
    const text = await sheet.innerText();
    for (const part of ['Dil Köprüsü’nü telefonuna kur', SITE.replace(/^https?:\/\//, ''), 'Android (Chrome)', 'iPhone / iPad (Safari)', '“Ana Ekrana Ekle”yi seç', 'dilkoprusu.ai@gmail.com', 'AI Kulübü']) {
      assert(text.includes(part), part);
    }
    const color = await sheet.evaluate((el) => getComputedStyle(el).color);
    assert(color === 'rgb(0, 0, 0)', color);
    assert(await page.evaluate(() => getComputedStyle(document.body).backgroundColor) === 'rgb(255, 255, 255)', 'white paper');
    assert(await sheet.locator('ol').first().evaluate((el) => getComputedStyle(el).listStyleType) === 'decimal', 'numbered steps');
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    await page.emulateMedia({ media: 'screen' });
    assert(!(await page.evaluate(() => document.documentElement.classList.contains('install-printing'))), 'class removed');
    await context.close();
  });

  await check('no page errors', async () => {
    assert(errors.length === 0, errors.join(' / '));
  });

  await browser.close();
  report();
})();
