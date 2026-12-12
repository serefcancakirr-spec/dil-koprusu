// Stage D2 browser tests: remembered language and level (dil-koprusu:profile:v1), placement test, result,
// level picker, road map, German test hidden, delete my data, unreadable saved data left alone, readable text.
// Usage: node tests/browser/d2-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, answerTest } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const KEY = 'dil-koprusu:profile:v1';

async function open(browser, { viewport = { width: 800, height: 1280 }, seed } = {}) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce' });
  await context.clock.install({ time: new Date('2026-12-12T10:00:00+03:00') });
  if (seed !== undefined) {
    await context.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem(k, v); } }, [KEY, seed]);
  }
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(`${SITE}/`);
  await page.waitForSelector('[data-testid="app-name"]');
  return { context, page };
}
const saved = (page) => page.evaluate((k) => localStorage.getItem(k), KEY);

(async () => {
  const browser = await chromium.launch();

  await check('choosing English saves only {version, current} and the page opens again after a refresh', async () => {
    const { context, page } = await open(browser);
    assert(await saved(page) === null, 'nothing before choosing');
    await tid(page, 'button-language-en').click();
    assert(JSON.stringify(JSON.parse(await saved(page))) === JSON.stringify({ version: 1, current: 'en', languages: {} }), await saved(page));
    await page.reload();
    await page.waitForSelector('[data-testid="find-level"]');
    assert((await tid(page, 'language-chip').innerText()).includes('İngilizce'), 'chip after refresh');
    await context.close();
  });

  await check('placement test: the approved sample (A1 4, A2 4, B1 3, B2 1) → B1, C1 "sorulmadı", saved with the date', async () => {
    const { context, page } = await open(browser);
    await tid(page, 'button-language-en').click();
    await tid(page, 'button-start-test').click();
    assert((await tid(page, 'question-counter').innerText()).includes('Soru 1 / 20 · A1'), 'counter');
    assert(await tid(page, 'button-next').isDisabled(), 'next disabled before choosing');
    await answerTest(page, [4, 4, 3, 1]);
    await page.waitForSelector('[data-testid="placement-result"]');
    assert((await tid(page, 'result-hero').innerText()).includes('Önerilen seviyen: B1'), 'level');
    assert((await tid(page, 'result-row-B1').innerText()).includes('3 / 4'), 'B1 row');
    assert((await tid(page, 'result-row-C1').innerText()).includes('sorulmadı'), 'C1 row');
    assert((await tid(page, 'result-rule').innerText()).includes('B2’de 1 doğru olduğu için test burada bitti'), 'rule');
    const p = JSON.parse(await saved(page));
    assert(JSON.stringify(p.languages.en) === JSON.stringify({ level: 'B1', source: 'test', testedAt: '2026-12-12', counts: [4, 4, 3, 1, null] }), JSON.stringify(p));
    await tid(page, 'button-result-start').click();
    assert((await tid(page, 'roadmap-step-B1').getAttribute('data-state')) === 'now', 'road map B1 now');
    assert((await tid(page, 'roadmap-step-A2').getAttribute('data-state')) === 'done', 'A2 done');
    assert((await tid(page, 'roadmap-basis').innerText()).includes('12 Aralık 2026'), 'date');
    await context.close();
  });

  await check('all correct → C1 after 20 questions; "Bilmiyorum" everywhere → A1 after 4', async () => {
    let { context, page } = await open(browser);
    await tid(page, 'button-language-en').click();
    await tid(page, 'button-start-test').click();
    await answerTest(page, [4, 4, 4, 4, 4]);
    assert((await tid(page, 'result-hero').innerText()).includes('C1'), 'C1');
    await context.close();
    ({ context, page } = await open(browser));
    await tid(page, 'button-language-en').click();
    await tid(page, 'button-start-test').click();
    await answerTest(page, [0]);
    assert((await tid(page, 'result-hero').innerText()).includes('Önerilen seviyen: A1'), 'A1');
    assert(await tid(page, 'result-hero').locator('[data-pose="encourage"]').count() === 1, 'Menti encourages');
    await context.close();
  });

  await check('leaving the test asks first and saves nothing', async () => {
    const { context, page } = await open(browser);
    await tid(page, 'button-language-en').click();
    await tid(page, 'button-start-test').click();
    await tid(page, 'button-dont-know').click();
    await tid(page, 'button-quit-test').click();
    await tid(page, 'button-quit-no').click();
    assert((await tid(page, 'question-counter').innerText()).includes('Soru 2'), 'still in test');
    await tid(page, 'button-quit-test').click();
    await tid(page, 'button-quit-yes').click();
    await page.waitForSelector('[data-testid="find-level"]');
    assert(!JSON.parse(await saved(page)).languages.en, 'no level saved');
    await context.close();
  });

  await check('German: test hidden with a note; pick level B2 → saved as own choice; English level kept', async () => {
    const seed = JSON.stringify({ version: 1, current: 'en', languages: { en: { level: 'A2', source: 'self' } } });
    const { context, page } = await open(browser, { seed });
    await page.waitForSelector('[data-testid="level-actions"]');
    await tid(page, 'language-chip').click();
    assert((await tid(page, 'button-language-en').innerText()).includes('A2'), 'level shown on English button');
    await tid(page, 'button-language-de').click();
    assert(await tid(page, 'button-start-test').count() === 0, 'no German test button');
    assert((await tid(page, 'test-hidden-note').innerText()).includes('Almanca öğretmeni kontrol ettikten sonra'), 'note');
    await tid(page, 'button-pick-level').click();
    await tid(page, 'button-level-B2').click();
    const p = JSON.parse(await saved(page));
    assert(p.current === 'de' && p.languages.de.level === 'B2' && p.languages.de.source === 'self' && p.languages.en.level === 'A2', JSON.stringify(p));
    assert((await tid(page, 'language-chip').innerText()).includes('Almanca · B2'), 'chip');
    await context.close();
  });

  await check('"A1’den başla" saves A1; road map says so', async () => {
    const { context, page } = await open(browser);
    await tid(page, 'button-language-de').click();
    await tid(page, 'button-start-a1').click();
    assert(JSON.parse(await saved(page)).languages.de.source === 'start', 'start');
    await tid(page, 'button-roadmap').click();
    assert((await tid(page, 'roadmap-basis').innerText()).includes('A1’den başladın'), 'basis');
    assert((await tid(page, 'roadmap-step-A1').getAttribute('data-state')) === 'now', 'A1 now');
    await context.close();
  });

  await check('"Bu cihazdaki verilerimi sil" asks first, then removes only the app key', async () => {
    const { context, page } = await open(browser);
    await page.evaluate(() => localStorage.setItem('other-site-data', 'keep'));
    await tid(page, 'button-language-en').click();
    await tid(page, 'button-delete-data').click();
    await tid(page, 'button-delete-no').click();
    assert(await saved(page) !== null, 'kept after Vazgeç');
    await tid(page, 'button-delete-data').click();
    await tid(page, 'button-delete-yes').click();
    assert(await saved(page) === null, 'deleted');
    assert(await page.evaluate(() => localStorage.getItem('other-site-data')) === 'keep', 'other key kept');
    assert(await tid(page, 'deleted-note').isVisible(), 'note');
    await context.close();
  });

  await check('unreadable saved data: a note, never overwritten, the app still works for the visit', async () => {
    const { context, page } = await open(browser, { seed: '{broken' });
    assert(await tid(page, 'unreadable-note').isVisible(), 'note');
    await tid(page, 'button-language-en').click();
    await tid(page, 'button-start-a1').click();
    assert((await tid(page, 'language-chip').innerText()).includes('A1'), 'works in memory');
    assert(await saved(page) === '{broken', 'left alone');
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) and no sideways scroll on ${label}: test, result, picker, road map`, async () => {
      const { context, page } = await open(browser, { viewport });
      const bad = [];
      const look = async (where) => {
        bad.push(...(await page.evaluate(contrast)).map((b) => `${where}: ${b}`));
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (wide > 0) bad.push(`${where}: scrolls ${wide}px`);
      };
      await tid(page, 'button-language-en').click();
      await look('language');
      await tid(page, 'button-start-test').click();
      await tid(page, 'option-1').click();
      await look('question');
      await tid(page, 'button-quit-test').click();
      await look('quit');
      await tid(page, 'button-quit-yes').click();
      await tid(page, 'button-start-test').click();
      await answerTest(page, [4, 4, 3, 1]);
      await look('result');
      await tid(page, 'button-result-pick').click();
      await look('picker');
      await tid(page, 'button-level-B1').click();
      await tid(page, 'button-roadmap').click();
      await look('roadmap');
      await tid(page, 'button-delete-data').click();
      await look('delete');
      assert(bad.length === 0, bad.join(' / '));
      await context.close();
    });
  }

  await check('no page errors', async () => { assert(errors.length === 0, errors.join(' / ')); });
  await browser.close();
  report();
})();
