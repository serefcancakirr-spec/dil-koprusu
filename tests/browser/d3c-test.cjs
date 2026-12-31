// Stage D3c browser tests: English C1 grammar (10 more topics, English grammar complete A1–C1): C1 tab, a sample topic,
// saving a C1 practice, readable text and whole tables on every C1 topic page.
// Usage: node tests/browser/d3c-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const GRAMMAR = 'dil-koprusu:grammar:v1';
const profile = (level) => JSON.stringify({ version: 1, current: 'en', languages: { en: { level, source: 'self' } } });
const rightIndex = (t, i) => (t + i * 3 + 1) % 4; // t = topic number over all English topics (C1 starts at 40)
const C1 = ['inversion', 'cleft', 'reporting-passive', 'participle-clauses', 'unreal', 'modal-perfects', 'advanced-conditionals', 'future-in-past', 'advanced-relatives', 'ellipsis-substitution'];

async function open(browser, { viewport = { width: 800, height: 1280 }, seed = {} } = {}) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce' });
  await context.clock.install({ time: new Date('2026-12-12T10:00:00+03:00') });
  await context.addInitScript((pairs) => {
    if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); for (const [k, v] of pairs) localStorage.setItem(k, v); }
  }, Object.entries(seed));
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(`${SITE}/`);
  await page.waitForSelector('[data-testid="app-name"]');
  return { context, page };
}
const saved = (page) => page.evaluate((k) => localStorage.getItem(k), GRAMMAR);

(async () => {
  const browser = await chromium.launch();

  await check('C1 learner: tile "A1–C1 · 50 konu", list opens on C1 with 10 topics in order, no "later" note, five tabs in one row on a phone', async () => {
    const { context, page } = await open(browser, { viewport: { width: 360, height: 740 }, seed: { [PROFILE]: profile('C1') } });
    assert((await tid(page, 'coming-soon').innerText()).includes('Bugün ne çalışmak istersin?'), 'section text');
    assert((await tid(page, 'grammar-tile-note').innerText()).includes('A1–C1 · 50 konu'), 'tile');
    await tid(page, 'section-grammar').click();
    await settled(page);
    assert((await tid(page, 'grammar-tab-C1').getAttribute('aria-selected')) === 'true', 'C1 selected');
    const ids = await page.locator('[data-testid^="topic-en-"]').evaluateAll((els) => els.map((e) => e.dataset.testid));
    assert(ids.join() === C1.map((n) => `topic-en-c1-${n}`).join(), ids.join());
    assert(!(await tid(page, 'grammar-later-note').count()), 'no later note');
    const tabs = await page.locator('[role="tab"]').evaluateAll((els) => els.map((e) => e.getBoundingClientRect()));
    assert(tabs.length === 5 && new Set(tabs.map((r) => Math.round(r.top))).size === 1, 'one row');
    assert(Math.max(...tabs.map((r) => r.right)) <= 360, 'tabs fit the screen');
    assert(await saved(page) === null, 'a visit saves nothing');
    await context.close();
  });

  await check('sample topic "Devrik yapı": counter, 5-row table, a wrong answer shows red, green and the explanation', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('C1') } });
    await tid(page, 'section-grammar').click();
    await settled(page);
    await tid(page, 'topic-en-c1-inversion').click();
    assert((await tid(page, 'topic-counter').innerText()) === 'C1 · Konu 1 / 10', 'counter');
    assert((await tid(page, 'topic-table').locator('tbody tr').count()) === 5, 'table');
    await tid(page, 'button-start-practice').click();
    const right = rightIndex(40, 0), wrong = (right + 1) % 4;
    await tid(page, `practice-option-${wrong}`).click();
    assert((await tid(page, `practice-option-${right}`).innerText()).includes('have I seen'), 'right answer');
    assert((await tid(page, `practice-option-${wrong}`).getAttribute('data-state')) === 'wrong', 'wrong');
    assert((await tid(page, 'practice-explanation').innerText()).includes('yardımcı fiil özneden önce'), 'explanation');
    await context.close();
  });

  await check('the last C1 topic: 5 right → "5’te 5 doğru", saved, no "Sonraki konu"', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('C1') } });
    await tid(page, 'section-grammar').click();
    await settled(page);
    await tid(page, 'topic-en-c1-ellipsis-substitution').click();
    await tid(page, 'button-start-practice').click();
    for (let i = 0; i < 5; i += 1) {
      await tid(page, `practice-option-${rightIndex(49, i)}`).click();
      await tid(page, 'button-practice-next').click();
    }
    assert((await tid(page, 'grammar-result-hero').innerText()).includes('5’te 5 doğru'), 'result');
    assert(!(await tid(page, 'button-next-topic').count()), 'no next topic');
    assert(JSON.stringify(JSON.parse(await saved(page))) === JSON.stringify({ version: 1, topics: { 'en-c1-ellipsis-substitution': { correct: 5, total: 5, date: '2026-12-12' } } }), await saved(page));
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA), no sideways page scroll and whole tables on ${label}: all 10 C1 topic pages`, async () => {
      const { context, page } = await open(browser, { viewport, seed: { [PROFILE]: profile('C1') } });
      await tid(page, 'section-grammar').click();
      await settled(page);
      const bad = [];
      for (const name of C1) {
        await tid(page, `topic-en-c1-${name}`).click();
        await page.mouse.move(1, 1);
        await page.waitForTimeout(150);
        for (const b of await page.evaluate(contrast)) bad.push(`${name}: ${b}`);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (wide > 0) bad.push(`${name}: page ${wide}px too wide`);
        const cut = await tid(page, 'topic-table').evaluate((t) => t.parentElement.scrollWidth - t.parentElement.clientWidth);
        if (cut > 2) bad.push(`${name}: table needs ${cut}px sideways scrolling`);
        await tid(page, 'button-topic-back').click();
      }
      assert(!bad.length, bad.join(' / '));
      await context.close();
    });
  }

  await check('no page errors', async () => { assert(!errors.length, errors.join(' | ')); });
  await browser.close();
  report();
})();
