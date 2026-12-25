// Stage E4 browser tests: the English placement test has 30 questions (6 per level, 4 of 6 passes a level, fewer than 3
// stops the test). Intro says about 15 minutes, a new reading question, result rows "x / 6", an older result (out of 4)
// still opens, readable text and no sideways scrolling on a phone.
// Usage: node tests/browser/e4-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, answerTest } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const KEY = 'dil-koprusu:profile:v1';

async function open(browser, { viewport = { width: 800, height: 1280 }, seed } = {}) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce' });
  await context.clock.install({ time: new Date('2026-12-29T10:00:00+03:00') });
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
const settle = (page) => page.evaluate(() => document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))));

(async () => {
  const browser = await chromium.launch();

  await check('intro says about 15 minutes; question 5 of A1 is new; question 6 shows its reading text; counter "Soru 6 / 30 · A1"', async () => {
    const { context, page } = await open(browser);
    await tid(page, 'button-language-en').click();
    assert((await page.locator('main').innerText()).includes('Yaklaşık 15 dakikalık bir test, süre yok.'), 'intro');
    await tid(page, 'button-start-test').click();
    for (let i = 0; i < 4; i += 1) await tid(page, 'button-dont-know').click();
    assert((await tid(page, 'question-prompt').innerText()).trim() === 'My grandmother is my mother’s ____.', 'A1 question 5');
    await tid(page, 'button-dont-know').click();
    assert((await tid(page, 'question-counter').innerText()).includes('Soru 6 / 30 · A1'), 'counter');
    assert((await tid(page, 'question-text').innerText()).includes('I go to school by bus.'), 'reading text');
    assert(await saved(page) !== null && JSON.parse(await saved(page)).languages.en === undefined, 'nothing saved during the test');
    await context.close();
  });

  await check('3 of 6 in A2 goes on, 2 of 6 in B1 stops: A1 ✓, A2 "3 / 6", suggests A1, saved counts [6, 3, 2, null, null]', async () => {
    const { context, page } = await open(browser);
    await tid(page, 'button-language-en').click();
    await tid(page, 'button-start-test').click();
    await answerTest(page, [6, 3, 2]);
    await page.waitForSelector('[data-testid="placement-result"]');
    assert((await tid(page, 'result-hero').innerText()).includes('Önerilen seviyen: A1'), 'level');
    assert((await tid(page, 'result-row-A1').innerText()).includes('6 / 6 ✓'), 'A1');
    assert((await tid(page, 'result-row-A2').innerText()).trim().endsWith('3 / 6'), 'A2');
    assert((await tid(page, 'result-row-B2').innerText()).includes('sorulmadı'), 'B2');
    assert((await tid(page, 'result-rule').innerText()).includes('B1’de 2 doğru olduğu için test burada bitti'), 'rule');
    const p = JSON.parse(await saved(page));
    assert(JSON.stringify(p.languages.en) === JSON.stringify({ level: 'A1', source: 'test', testedAt: '2026-12-29', counts: [6, 3, 2, null, null] }), JSON.stringify(p));
    await context.close();
  });

  await check('a result saved before E4 (out of 4) still opens: road map at B1, date kept, nothing rewritten', async () => {
    const old = JSON.stringify({ version: 1, current: 'en', languages: { en: { level: 'B1', source: 'test', testedAt: '2026-12-12', counts: [4, 4, 3, 1, null] } } });
    const { context, page } = await open(browser, { seed: old });
    await tid(page, 'button-roadmap').click();
    assert((await tid(page, 'roadmap-step-B1').getAttribute('data-state')) === 'now', 'B1 now');
    assert((await tid(page, 'roadmap-basis').innerText()).includes('12 Aralık 2026'), 'date');
    assert(await saved(page) === old, 'unchanged');
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) and no sideways scrolling on ${label}: the longest new reading question and the result`, async () => {
      const { context, page } = await open(browser, { viewport });
      const bad = [];
      const look = async (where) => {
        await settle(page);
        for (const b of await page.evaluate(contrast)) bad.push(`${where}: ${b}`);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (wide > 0) bad.push(`${where}: page ${wide}px too wide`);
      };
      await tid(page, 'button-language-en').click();
      await tid(page, 'button-start-test').click();
      await answerTest(page, [6, 6, 6, 5]);
      for (let i = 0; i < 5; i += 1) await tid(page, 'button-dont-know').click();
      assert((await tid(page, 'question-prompt').innerText()).trim() === 'What do the sceptics suggest?', 'C1 question 6');
      await tid(page, 'option-0').click();
      await look('C1 reading question');
      await tid(page, 'button-next').click();
      await page.waitForSelector('[data-testid="placement-result"]');
      assert((await tid(page, 'result-hero').innerText()).includes('Önerilen seviyen: B2'), 'B2');
      await look('result');
      assert(!bad.length, bad.join(' / '));
      await context.close();
    });
  }

  await check('no page errors', async () => { assert(!errors.length, errors.join(' | ')); });
  await browser.close();
  report();
})();
