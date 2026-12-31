// Stage E6a browser tests: A1–B1 grammar topics show 8 examples and a "Türkçe | English" switch (teacher's choice:
// always opens in Turkish, "English" stays chosen for the visit, a refresh opens Turkish again, nothing is saved).
// B2–C1 topics got theirs in E6b. Readable text and no sideways scrolling on tablet and phone, also in English.
// Usage: node tests/browser/e6a-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const profile = JSON.stringify({ version: 1, current: 'en', languages: { en: { level: 'A1', source: 'self' } } });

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
const text = async (page, id) => (await tid(page, id).innerText()).replace(/\s+/g, ' ').trim();

(async () => {
  const browser = await chromium.launch();

  await check('"to be": 8 examples, Turkish first; "English" shows the approved English explanation, the examples keep their Turkish', async () => {
    const { context, page } = await open(browser, '#/konu/en-a1-be');
    await tid(page, 'explain-switch').waitFor();
    assert(await tid(page, 'button-explain-tr').getAttribute('aria-pressed') === 'true', 'Turkish pressed');
    assert((await text(page, 'topic-when')).startsWith('Ne zaman? Birinin kim olduğunu'), 'Turkish when (E7c wording)');
    assert(await tid(page, 'topic-examples').locator(':scope > div').count() === 8, '8 examples');
    const ex = await text(page, 'topic-examples');
    assert(ex.includes('Where are my keys?') && ex.includes('Anahtarlarım nerede?'), 'new example');
    await tid(page, 'button-explain-en').click();
    assert(await tid(page, 'button-explain-en').getAttribute('aria-pressed') === 'true', 'English pressed');
    assert((await text(page, 'topic-when')).startsWith('When? Use “be” to say'), 'English when');
    assert((await text(page, 'topic-warning')).startsWith('Watch out! Use “be” for age'), 'English warning');
    const head = await tid(page, 'topic-table').locator('thead th, thead td').allInnerTexts(); // H1: an empty head cell is a td
    assert(head.join('|') === '|Positive|Negative|Question', head.join('|'));
    assert((await text(page, 'topic-examples')).includes('Anahtarlarım nerede?'), 'Turkish meaning stays');
    assert(await page.getByRole('heading', { name: 'Examples' }).count() === 1, 'Examples heading');
    assert(await tid(page, 'topic-when').locator('p').getAttribute('lang') === 'en', 'lang en');
    await context.close();
  });

  await check('"English" stays chosen for the next topic and the practice round; a refresh opens Turkish; nothing is saved', async () => {
    const { context, page } = await open(browser, '#/konu/en-b1-present-perfect');
    const before = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort()));
    await tid(page, 'button-explain-en').click();
    const rows = await tid(page, 'topic-table').locator('tbody tr').first().locator('td').allInnerTexts();
    assert(rows.join('|') === 'for|a length of time|for two years, for a long time', rows.join('|'));
    await tid(page, 'button-start-practice').click();
    await tid(page, 'button-quit-practice').click();
    await tid(page, 'grammar-topic').waitFor();
    assert((await text(page, 'topic-when')).startsWith('When?'), 'still English after the practice');
    await tid(page, 'button-topic-back').click();
    await tid(page, 'topic-en-b1-used-to').click();
    await tid(page, 'grammar-topic').waitFor();
    assert((await text(page, 'topic-when')).startsWith('When? Use “used to”'), 'still English on another topic');
    await page.reload();
    await tid(page, 'grammar-topic').waitFor();
    assert((await text(page, 'topic-when')).startsWith('Ne zaman?'), 'Turkish after a refresh');
    const after = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort()));
    assert(before === after, `storage keys changed: ${after}`);
    await context.close();
  });

  await check('all 30 A1–B1 topics have 8 examples and the switch; B2 and C1 topics have 4 and no switch', async () => {
    const { context, page } = await open(browser, '#/konu/en-a1-be');
    const bad = [];
    for (const [level, n, sw] of [['A1', 8, 1], ['A2', 8, 1], ['B1', 8, 1], ['B2', 8, 1], ['C1', 8, 1]]) {
      await page.goto(`${SITE}/#/dil-bilgisi`);
      await tid(page, `grammar-tab-${level}`).click();
      const ids = await tid(page, 'grammar-topics').locator('[data-testid^="topic-en-"]').evaluateAll((els) => els.map((e) => e.dataset.testid.slice(6)));
      if (ids.length !== 10) { bad.push(`${level}: ${ids.length} topics`); continue; }
      for (const id of ids) {
        await page.goto(`${SITE}/#/konu/${id}`);
        await tid(page, 'grammar-topic').waitFor();
        const ex = await tid(page, 'topic-examples').locator(':scope > div').count();
        const sws = await tid(page, 'explain-switch').count();
        if (ex !== n || sws !== sw) bad.push(`${id}: ${ex} examples, switch ${sws}`);
      }
    }
    assert(!bad.length, bad.join(' / '));
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) and no sideways scrolling on ${label}, Turkish and English`, async () => {
      const bad = [];
      for (const address of ['#/konu/en-a1-be', '#/konu/en-a2-comparatives', '#/konu/en-b1-obligation']) {
        const { context, page } = await open(browser, address, viewport);
        await page.evaluate(() => document.fonts.ready);
        for (const lang of ['tr', 'en']) {
          await tid(page, `button-explain-${lang}`).click();
          for (const b of await page.evaluate(contrast)) bad.push(`${address} ${lang}: ${b}`);
          const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          if (wide > 0) bad.push(`${address} ${lang}: ${wide}px too wide`);
        }
        await context.close();
      }
      assert(!bad.length, bad.join(' / '));
    });
  }

  await check('no page errors', async () => { assert(!errors.length, errors.join(' | ')); });
  await browser.close();
  report();
})();
