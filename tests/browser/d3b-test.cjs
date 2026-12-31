// Stage D3b browser tests: English B1–B2 grammar (20 more topics) in the same list, topic page and practice;
// readable text and no sideways scrolling on every new topic page; progress saved like D3a.
// Usage: node tests/browser/d3b-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const GRAMMAR = 'dil-koprusu:grammar:v1';
const profile = (level) => JSON.stringify({ version: 1, current: 'en', languages: { en: { level, source: 'self' } } });
const rightIndex = (t, i) => (t + i * 3 + 1) % 4; // t = topic number over all English topics (B1 starts at 20)
const B1 = ['present-perfect', 'past-continuous', 'used-to', 'past-perfect', 'conditionals-0-1', 'second-conditional', 'obligation', 'gerund-infinitive', 'relative-clauses', 'passive'];
const B2 = ['present-perfect-continuous', 'future-forms', 'third-conditional', 'wish', 'reported-speech', 'passive-all', 'deduction', 'relative-non-defining', 'linking', 'be-used-to'];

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

  await check('B1 learner: list opens on B1; tabs A1–C1 with 10 topics each in the approved order', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B1') } });
    assert((await tid(page, 'grammar-tile-note').innerText()).includes('A1–C1 · 50 konu'), 'tile'); // since D3c
    await tid(page, 'section-grammar').click();
    await settled(page);
    assert((await tid(page, 'grammar-tab-B1').getAttribute('aria-selected')) === 'true', 'B1 selected');
    assert((await page.locator('[role="tab"]').evaluateAll((els) => els.map((e) => e.textContent))).join('|') === 'A1 10 konu|A2 10 konu|B1 10 konu|B2 10 konu|C1 10 konu', 'tabs'); // C1 since D3c
    const tops = await page.locator('[role="tab"]').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
    assert(new Set(tops).size === 1, 'tabs on one row');
    const ids = await page.locator('[data-testid^="topic-en-"]').evaluateAll((els) => els.map((e) => e.dataset.testid));
    assert(ids.join() === B1.map((n) => `topic-en-b1-${n}`).join(), ids.join());
    await tid(page, 'grammar-tab-B2').click();
    const ids2 = await page.locator('[data-testid^="topic-en-"]').evaluateAll((els) => els.map((e) => e.dataset.testid));
    assert(ids2.join() === B2.map((n) => `topic-en-b2-${n}`).join(), ids2.join());
    assert(await saved(page) === null, 'a visit saves nothing');
    await context.close();
  });

  await check('B2 sample topic "Tahmin": counter, table, Dikkat!, a wrong answer shows red, green and the explanation', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B2') } });
    await tid(page, 'section-grammar').click();
    await settled(page);
    assert((await tid(page, 'grammar-tab-B2').getAttribute('aria-selected')) === 'true', 'B2 selected');
    await tid(page, 'topic-en-b2-deduction').click();
    assert((await tid(page, 'topic-counter').innerText()) === 'B2 · Konu 7 / 10', 'counter');
    assert((await tid(page, 'topic-table').locator('tbody tr').count()) === 3, 'table');
    assert((await tid(page, 'topic-warning').innerText()).includes('mustn’t'), 'warning');
    await tid(page, 'button-start-practice').click();
    const right = rightIndex(36, 0), wrong = (right + 1) % 4;
    await tid(page, `practice-option-${wrong}`).click();
    assert((await tid(page, `practice-option-${right}`).innerText()).includes('must have'), 'right answer');
    assert((await tid(page, `practice-option-${wrong}`).getAttribute('data-state')) === 'wrong', 'wrong');
    assert((await tid(page, 'practice-explanation').innerText()).includes('Tam not'), 'explanation');
    await context.close();
  });

  await check('finishing a B1 practice saves it next to the A1 result; the B1 list shows ✓ and the tile counts 2', async () => {
    const old = { 'en-a1-be': { correct: 5, total: 5, date: '2026-12-11' } };
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B1'), [GRAMMAR]: JSON.stringify({ version: 1, topics: old }) } });
    await tid(page, 'section-grammar').click();
    await settled(page);
    await tid(page, 'topic-en-b1-past-perfect').click();
    await tid(page, 'button-start-practice').click();
    for (let i = 0; i < 5; i += 1) {
      await tid(page, `practice-option-${i < 3 ? rightIndex(23, i) : (rightIndex(23, i) + 1) % 4}`).click();
      await tid(page, 'button-practice-next').click();
    }
    assert((await tid(page, 'grammar-result-hero').innerText()).includes('5’te 3 doğru'), 'result');
    assert((await tid(page, 'button-next-topic').innerText()).includes('Zero ve First Conditional'), 'next topic');
    const s = JSON.parse(await saved(page));
    assert(JSON.stringify(s) === JSON.stringify({ version: 1, topics: { ...old, 'en-b1-past-perfect': { correct: 3, total: 5, date: '2026-12-12' } } }), JSON.stringify(s));
    await tid(page, 'button-result-topics').click();
    assert((await tid(page, 'topic-result-en-b1-past-perfect').innerText()) === '5’te 3 doğru', 'list');
    await tid(page, 'button-grammar-back').click();
    assert((await tid(page, 'grammar-tile-note').innerText()).includes('2 bitti'), 'tile count');
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA), no sideways page scroll and whole tables on ${label}: all 20 B1–B2 topic pages`, async () => {
      const { context, page } = await open(browser, { viewport, seed: { [PROFILE]: profile('B2') } });
      await tid(page, 'section-grammar').click();
      await settled(page);
      const bad = [];
      for (const [level, names] of [['B1', B1], ['B2', B2]]) {
        for (const name of names) {
          await tid(page, `grammar-tab-${level}`).click();
          await tid(page, `topic-en-${level.toLowerCase()}-${name}`).click();
          await page.mouse.move(1, 1);
          await page.waitForTimeout(150);
          for (const b of await page.evaluate(contrast)) bad.push(`${name}: ${b}`);
          const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          if (wide > 0) bad.push(`${name}: page ${wide}px too wide`);
          const cut = await tid(page, 'topic-table').evaluate((t) => t.parentElement.scrollWidth - t.parentElement.clientWidth);
          if (cut > 2) bad.push(`${name}: table needs ${cut}px sideways scrolling`);
          await tid(page, 'button-topic-back').click();
        }
      }
      assert(!bad.length, bad.join(' / '));
      await context.close();
    });
  }

  await check('no page errors', async () => { assert(!errors.length, errors.join(' | ')); });
  await browser.close();
  report();
})();
