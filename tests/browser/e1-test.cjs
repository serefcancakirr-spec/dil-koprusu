// Stage E1 browser tests: "Alıştırma 1" and "Alıştırma 2" on every grammar topic. Two buttons on the topic page, practice 2
// shows the new questions ("Alıştırma 2 · Soru 1 / 5"), its result is saved in the same shape (5 questions), the result
// offers the other practice, #/alistirma/<id>/2 opens practice 2 again after a refresh, readable text on tablet and phone.
// Usage: node tests/browser/e1-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast } = require('./helpers.cjs');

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

const GRAMMAR = 'dil-koprusu:grammar:v1';
/** The correct option's place in practice 2: (topic number from 0 + (5 + question) × 3 + 1) mod 4, as in grammar-types.ts. */
const right2 = (seed, i) => (seed + (5 + i) * 3 + 1) % 4;

async function answer(page, seed, rightCount) {
  for (let i = 0; i < 5; i += 1) {
    const right = right2(seed, i);
    await tid(page, `practice-option-${i < rightCount ? right : (right + 1) % 4}`).click();
    await tid(page, 'button-practice-next').click();
  }
  await page.waitForSelector('[data-testid="grammar-result"]');
}

(async () => {
  const browser = await chromium.launch();

  await check('topic page: two practices with 5 questions each; the list says "iki alıştırma"', async () => {
    const { context, page } = await open(browser, { path: '/#/dil-bilgisi/A1', ready: 'grammar-list', seed: { [PROFILE]: profile('A1') } });
    assert((await tid(page, 'grammar-list').innerText()).includes('5’er soruluk iki alıştırma'), 'list text');
    await page.goto(`${SITE}/#/konu/en-a1-be`);
    await page.waitForSelector('[data-testid="grammar-topic"]');
    assert((await tid(page, 'button-start-practice').innerText()).includes('Alıştırma 1 (5 soru)'), await tid(page, 'button-start-practice').innerText());
    assert((await tid(page, 'button-start-practice-2').innerText()).includes('Alıştırma 2 (5 yeni soru)'), 'practice 2 button');
    const bad = await page.evaluate(contrast);
    assert(!bad.length, bad.join(' | '));
    await context.close();
  });

  await check('practice 2 shows the new questions, saves 4 / 5 in the same shape and offers practice 1', async () => {
    const { context, page } = await open(browser, { path: '/#/konu/en-a1-be', ready: 'grammar-topic', seed: { [PROFILE]: profile('A1') } });
    await tid(page, 'button-start-practice-2').click();
    assert(await hash(page) === '#/alistirma/en-a1-be/2', await hash(page));
    assert((await tid(page, 'practice-counter').innerText()).includes('Alıştırma 2 · Soru 1 / 5'), await tid(page, 'practice-counter').innerText());
    assert((await tid(page, 'grammar-practice').innerText()).includes('My brother ____ ten years old.'), 'first new question');
    await answer(page, 0, 4);
    assert((await tid(page, 'grammar-result-hero').innerText()).includes('5’te 4 doğru'), await tid(page, 'grammar-result-hero').innerText());
    const data = JSON.parse(await saved(page, GRAMMAR));
    assert(JSON.stringify(Object.keys(data.topics['en-a1-be']).sort()) === '["correct","date","total"]', 'shape');
    assert(data.topics['en-a1-be'].correct === 4 && data.topics['en-a1-be'].total === 5, JSON.stringify(data));
    assert((await tid(page, 'button-other-practice').innerText()).includes('Alıştırma 1’i çöz'), 'other practice');
    await tid(page, 'button-other-practice').click();
    assert((await tid(page, 'practice-counter').innerText()).includes('Alıştırma 1 · Soru 1 / 5'), 'practice 1 opened');
    assert((await tid(page, 'grammar-practice').innerText()).includes('My parents ____ teachers.'), 'old first question');
    await context.close();
  });

  await check('practice 1 result offers practice 2; the topic list shows the topic as done', async () => {
    const { context, page } = await open(browser, { path: '/#/konu/en-b2-wish', ready: 'grammar-topic', seed: { [PROFILE]: profile('B2') } });
    await tid(page, 'button-start-practice').click();
    for (let i = 0; i < 5; i += 1) {
      await tid(page, 'practice-option-0').click();
      await tid(page, 'button-practice-next').click();
    }
    await page.waitForSelector('[data-testid="grammar-result"]');
    assert((await tid(page, 'button-other-practice').innerText()).includes('Alıştırma 2’yi çöz'), 'other practice');
    await tid(page, 'button-other-practice').click();
    assert(await hash(page) === '#/alistirma/en-b2-wish/2', await hash(page));
    assert((await tid(page, 'grammar-practice').innerText()).includes('I wish I ____ so much money on clothes last month.'), 'B2 new question');
    await context.close();
  });

  await check('refresh on #/alistirma/<id>/2 starts practice 2 again; phone layout readable', async () => {
    const { context, page } = await open(browser, { path: '/#/alistirma/en-c1-inversion/2', ready: 'grammar-practice', seed: { [PROFILE]: profile('C1') }, viewport: { width: 390, height: 844 } });
    assert((await tid(page, 'grammar-practice').innerText()).includes('Rarely ____ such a thoughtful question.'), 'C1 new question');
    await tid(page, `practice-option-${right2(40, 0)}`).click();
    assert((await tid(page, 'practice-explanation').innerText()).includes('does a student ask'), 'explanation');
    const bad = await page.evaluate(contrast);
    assert(!bad.length, bad.join(' | '));
    await page.reload();
    await page.waitForSelector('[data-testid="grammar-practice"]');
    assert((await tid(page, 'practice-counter').innerText()).includes('Alıştırma 2 · Soru 1 / 5'), 'starts again');
    await page.goto(`${SITE}/#/alistirma/en-c1-inversion/3`);
    await page.waitForSelector('[data-testid="not-found"]');
    await context.close();
  });

  await check('no page errors', async () => {
    assert(errors.length === 0, errors.join(' / '));
  });

  await browser.close();
  report();
})();
