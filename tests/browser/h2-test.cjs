// Stage H2 browser tests: "Görüşünü yaz" (the teacher's Google Form) in every footer and on the About page, opening in a
// new tab as a plain link; the About page says what the form is; without internet a short note; the app never contacts
// the form itself. Usage: node tests/browser/h2-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = JSON.stringify({ version: 1, current: 'en', languages: { en: { level: 'A2', source: 'test' } } });
const FORM = /^https:\/\/(forms\.gle\/[\w-]+|docs\.google\.com\/forms\/[\w/-]+)$/;

async function open(browser, hash = '#/', seed = true) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', locale: 'tr-TR' });
  if (seed) await context.addInitScript((p) => localStorage.setItem('dil-koprusu:profile:v1', p), PROFILE);
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  const outside = [];
  page.on('request', (r) => { if (!r.url().startsWith('http://127.0.0.1')) outside.push(r.url()); });
  await page.goto(`${SITE}/${hash}`);
  await tid(page, 'footer').waitFor();
  await settled(page);
  return { context, page, outside };
}

async function isFormLink(link) {
  const href = await link.getAttribute('href');
  assert(FORM.test(href || ''), `href ${href}`);
  assert(await link.getAttribute('target') === '_blank', 'new tab');
  assert((await link.getAttribute('rel') || '').split(' ').includes('noopener'), 'noopener');
  assert((await link.innerText()).trim() === 'Görüşünü yaz', 'text');
}

(async () => {
  const browser = await chromium.launch();

  await check('every footer has "Görüşünü yaz" next to "Hakkında · Gizlilik" (also before a language is chosen)', async () => {
    for (const [hash, seed] of [['#/', true], ['#/dil-bilgisi/A2', true], ['#/oyunlar', true], ['#/hakkinda', true], ['#/', false]]) {
      const { context, page, outside } = await open(browser, hash, seed);
      await isFormLink(tid(page, 'link-footer-feedback'));
      assert(await tid(page, 'link-footer-about').count() === 1, 'about link stays');
      assert(outside.length === 0, `requests to other sites: ${outside.join(', ')}`);
      await context.close();
    }
  });

  await check('About: the link under "Bir hata mı buldun?" and a sixth privacy point about the form', async () => {
    const { context, page } = await open(browser, '#/hakkinda');
    assert((await tid(page, 'about-feedback').innerText()).includes('Adını yazmadan'), 'about text');
    await isFormLink(tid(page, 'link-about-feedback'));
    const p6 = await tid(page, 'privacy-6').innerText();
    assert(p6.includes('Google Formlar') && p6.includes('adını yazmana gerek yok') && p6.includes('hiçbir şey göndermez'), p6);
    assert(await tid(page, 'privacy-1').innerText().then((t) => t.includes('Adını, e-postanı veya yaşını hiç sormuyoruz')), 'point 1 still true');
    await context.close();
  });

  await check('without internet: "(internet gerekiyor)" next to the link; back online it goes away', async () => {
    const { context, page } = await open(browser, '#/');
    assert(await tid(page, 'link-footer-feedback-offline').count() === 0, 'online: no note');
    await context.setOffline(true);
    await tid(page, 'link-footer-feedback-offline').waitFor();
    assert((await tid(page, 'link-footer-feedback-offline').innerText()) === '(internet gerekiyor)', 'note');
    await context.setOffline(false);
    await tid(page, 'link-footer-feedback-offline').waitFor({ state: 'detached' });
    await context.close();
  });

  await check('tapping it opens the form in a new tab; the app page stays and nothing is saved', async () => {
    const { context, page } = await open(browser, '#/');
    await context.route(/forms\.gle|docs\.google\.com/, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<p>form</p>' }));
    const before = await page.evaluate(() => JSON.stringify(localStorage));
    const [tab] = await Promise.all([context.waitForEvent('page'), tid(page, 'link-footer-feedback').click()]);
    await tab.waitForLoadState();
    assert(FORM.test(tab.url()) || /docs\.google\.com\/forms/.test(tab.url()), `tab ${tab.url()}`);
    assert(await tid(page, 'level-actions').count() === 1, 'app page stays');
    assert(await page.evaluate(() => JSON.stringify(localStorage)) === before, 'nothing saved');
    await context.close();
  });

  await check('no page errors', async () => {
    assert(errors.length === 0, errors.join(' / '));
  });

  await browser.close();
  report('h2-test');
})();
