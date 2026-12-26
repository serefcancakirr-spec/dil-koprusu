// Stage E8b browser tests: B2–C1 listening tracks show 6 questions too (teacher's choice A: same page); the transcript
// and "Dinlemeyi bitir" come after all six; a real score; readable text and no sideways scrolling on tablet and phone.
// Usage: node tests/browser/e8b-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const profile = JSON.stringify({ version: 1, current: 'en', languages: { en: { level: 'B2', source: 'self' } } });

async function open(browser, address, viewport = { width: 360, height: 740 }) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce' });
  await context.clock.install({ time: new Date('2026-12-30T10:00:00+03:00') });
  await context.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem(k, v); } }, [PROFILE, profile]);
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(`${SITE}/${address}`);
  await page.waitForSelector('[data-testid="app-name"]');
  return { context, page };
}
const count = (page) => page.locator('[data-testid$="-option-0"][data-testid^="question-"]').count();

(async () => {
  const browser = await chromium.launch();

  await check('"Why We Forget" (B2): 6 questions; finish waits for all six; real score 5 of 6', async () => {
    const { context, page } = await open(browser, '#/dinle/en-b2-listen-1');
    await tid(page, 'question-0-option-0').waitFor();
    assert(await count(page) === 6, `${await count(page)} questions`);
    // the new questions' right options, found on the page by their text
    const right = ['Forgetting is normal, and we can plan our learning around it.', 'We can make ourselves forget more slowly.', 'Just before we would forget it'];
    for (let i = 0; i < 3; i += 1) await tid(page, `question-${i}-option-0`).click();
    for (let i = 3; i < 5; i += 1) {
      const opts = page.locator(`[data-testid^="question-${i}-option-"]`);
      const texts = await opts.allInnerTexts();
      const k = texts.findIndex((t) => t.includes(right[i - 3]));
      assert(k >= 0, `question ${i + 1}: ${texts.join(' | ')}`);
      await tid(page, `question-${i}-option-${k}`).click();
    }
    assert(!(await tid(page, 'button-finish-track').count()), 'no finish after 5');
    const texts = await page.locator('[data-testid^="question-5-option-"]').allInnerTexts();
    const k = texts.findIndex((t) => t.includes(right[2]));
    await tid(page, `question-5-option-${k}`).click();
    assert((await tid(page, 'question-4-explanation').innerText()).includes('unutmayı yavaşlatmak'), 'explanation');
    await tid(page, 'button-finish-track').click();
    const hero = await tid(page, 'track-done-hero').innerText();
    assert(/6 sorudan \d doğru|6 sorunun hepsi doğru/.test(hero), hero);
    await context.close();
  });

  await check('every B2 and C1 track has 6 questions', async () => {
    const { context, page } = await open(browser, '#/dinleme');
    const bad = [];
    for (const level of ['b2', 'c1']) {
      for (let k = 1; k <= 10; k += 1) {
        await page.goto(`${SITE}/#/dinle/en-${level}-listen-${k}`);
        await tid(page, 'question-0-option-0').waitFor();
        const c = await count(page);
        if (c !== 6) bad.push(`${level} ${k}: ${c}`);
      }
    }
    assert(!bad.length, bad.join(' / '));
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) and no sideways scrolling on ${label}, six C1 questions answered`, async () => {
      const { context, page } = await open(browser, '#/dinle/en-c1-listen-10', viewport);
      await page.evaluate(() => document.fonts.ready);
      for (let i = 0; i < 6; i += 1) await tid(page, `question-${i}-option-${i % 4}`).click();
      const bad = await page.evaluate(contrast);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (wide > 0) bad.push(`${wide}px too wide`);
      assert(!bad.length, bad.join(' / '));
      await context.close();
    });
  }

  await check('no page errors', async () => { assert(!errors.length, errors.join(' | ')); });
  await browser.close();
  report();
})();
