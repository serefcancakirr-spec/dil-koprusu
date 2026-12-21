// Stage D3a browser tests: English A1–A2 grammar (20 topics), practice with explanations, progress saved under
// dil-koprusu:grammar:v1 only when a practice is finished, unreadable data left alone, delete my data, readable text.
// Usage: node tests/browser/d3a-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const GRAMMAR = 'dil-koprusu:grammar:v1';
const profile = (level) => JSON.stringify({ version: 1, current: 'en', languages: level ? { en: { level, source: 'self' } } : {} });
// The app puts the right answer of question i of topic number t (0-based over all 20) at (t + 3i + 1) % 4.
const rightIndex = (t, i) => (t + i * 3 + 1) % 4;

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
const saved = (page, key = GRAMMAR) => page.evaluate((k) => localStorage.getItem(k), key);
const settle = (page) => page.mouse.move(1, 1).then(() => page.waitForTimeout(400));

/** Answers the open practice: `rightCount` correct answers first, then wrong ones. Returns at the result screen. */
async function practice(page, topicNumber, rightCount) {
  for (let i = 0; i < 5; i += 1) {
    const right = rightIndex(topicNumber, i);
    await tid(page, `practice-option-${i < rightCount ? right : (right + 1) % 4}`).click();
    await tid(page, 'button-practice-next').click();
  }
  await page.waitForSelector('[data-testid="grammar-result"]');
}

(async () => {
  const browser = await chromium.launch();

  await check('English page: "Dil bilgisi" is open (A1–A2 · 20 konu); German grammar still "yakında"', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile() } });
    const tile = tid(page, 'section-grammar');
    assert((await tile.evaluate((el) => el.tagName)) === 'BUTTON', 'tile is a button');
    const text = await tile.innerText();
    assert(text.includes('açık') && text.includes('A1–C1 · 50 konu'), text); // since D3c
    assert((await tid(page, 'coming-soon').innerText()).includes('İngilizce dil bilgisi açıldı (A1–C1)'), 'section text');
    for (const id of ['speaking']) assert((await tid(page, `section-${id}`).innerText()).includes('yakında'), id); // reading and words open since D4a, listening since D5a
    await tid(page, 'language-chip').click();
    await tid(page, 'button-language-de').click();
    assert((await tid(page, 'section-grammar').innerText()).includes('yakında'), 'German');
    assert((await tid(page, 'section-grammar').evaluate((el) => el.tagName)) !== 'BUTTON', 'German tile not a button');
    await context.close();
  });

  await check('topic list: tabs A1 · 10 konu / A2 · 10 konu; first tab follows the level (none → A1, A2 → A2); a visit saves nothing', async () => {
    let { context, page } = await open(browser, { seed: { [PROFILE]: profile() } });
    await tid(page, 'section-grammar').click();
    assert((await tid(page, 'grammar-tab-A1').getAttribute('aria-selected')) === 'true', 'A1 selected');
    assert((await tid(page, 'grammar-tab-A2').getAttribute('aria-label')) === 'A2, 10 konu', 'A2 tab');
    assert((await page.locator('[data-testid^="topic-en-a1-"]').count()) === 10, '10 A1 topics');
    await tid(page, 'grammar-tab-A2').click();
    assert((await page.locator('[data-testid^="topic-en-a2-"]').count()) === 10, '10 A2 topics');
    assert(!(await tid(page, 'grammar-later-note').count()), 'no "later" note once A1–C1 are all there'); // since D3c
    assert(await saved(page) === null, 'nothing saved by a visit');
    await context.close();
    ({ context, page } = await open(browser, { seed: { [PROFILE]: profile('A2') } }));
    await tid(page, 'section-grammar').click();
    assert((await tid(page, 'grammar-tab-A2').getAttribute('aria-selected')) === 'true', 'A2 for A2');
    await tid(page, 'button-grammar-back').click();
    assert(await tid(page, 'level-actions').isVisible(), 'back to the language page');
    await context.close();
  });

  await check('topic page "to be": when, table, 4 examples, Dikkat!, start button', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1') } });
    await tid(page, 'section-grammar').click();
    await tid(page, 'topic-en-a1-be').click();
    assert((await tid(page, 'topic-counter').innerText()) === 'A1 · Konu 1 / 10', await tid(page, 'topic-counter').innerText());
    assert((await tid(page, 'topic-title').innerText()) === 'to be (am / is / are)', 'title');
    assert((await tid(page, 'topic-when').innerText()).includes('-(y)im, -sin, -dir'), 'when');
    assert((await tid(page, 'topic-table').locator('tbody tr').count()) === 3, 'table rows');
    assert((await tid(page, 'topic-examples').innerText()).includes('Kardeşin 15 yaşında mı?'), 'examples');
    assert((await tid(page, 'topic-warning').innerText()).includes('I have 14 years'), 'warning');
    assert((await tid(page, 'button-start-practice').innerText()).includes('5 soru'), 'start');
    await context.close();
  });

  await check('practice: a wrong answer turns red, the right one green, the Turkish explanation shows; options lock', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1') } });
    await tid(page, 'section-grammar').click();
    await tid(page, 'topic-en-a1-be').click();
    await tid(page, 'button-start-practice').click();
    assert((await tid(page, 'practice-counter').innerText()).includes('Soru 1 / 5'), 'counter');
    assert((await tid(page, 'practice-prompt').innerText()) === 'My parents ____ teachers.', 'prompt');
    assert(!(await tid(page, 'button-practice-next').count()), 'no next before answering');
    const right = rightIndex(0, 0), wrong = (right + 1) % 4;
    await tid(page, `practice-option-${wrong}`).click();
    assert((await tid(page, `practice-option-${wrong}`).getAttribute('data-state')) === 'wrong', 'wrong state');
    assert((await tid(page, `practice-option-${wrong}`).innerText()).includes('senin cevabın'), 'your answer');
    assert((await tid(page, `practice-option-${right}`).getAttribute('data-state')) === 'right', 'right state');
    assert((await tid(page, `practice-option-${right}`).innerText()).includes('are'), 'right is "are"');
    assert((await tid(page, 'practice-verdict').innerText()) === 'Bu sefer olmadı.', 'verdict');
    assert((await tid(page, 'practice-explanation').innerText()).includes('çoğuldur'), 'explanation');
    await tid(page, `practice-option-${(right + 2) % 4}`).click({ force: true });
    assert((await tid(page, `practice-option-${(right + 2) % 4}`).getAttribute('data-state')) === 'plain', 'locked');
    await tid(page, 'button-practice-next').click();
    await tid(page, `practice-option-${rightIndex(0, 1)}`).click();
    assert((await tid(page, 'practice-verdict').innerText()) === 'Doğru!', 'right verdict');
    await tid(page, 'button-quit-practice').click();
    assert(await tid(page, 'grammar-topic').isVisible(), 'back to the topic');
    assert(await saved(page) === null, 'a practice left in the middle saves nothing');
    await context.close();
  });

  await check('finishing saves {correct, total, date}; list shows ✓ and "5’te 4 doğru" after a refresh; next topic', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1') } });
    await tid(page, 'section-grammar').click();
    await tid(page, 'topic-en-a1-be').click();
    await tid(page, 'button-start-practice').click();
    await practice(page, 0, 4);
    assert((await tid(page, 'grammar-result-hero').innerText()).includes('5’te 4 doğru'), 'result');
    assert((await tid(page, 'grammar-result-hero').locator('[data-testid="menti"]').getAttribute('data-pose')) === 'cheer', 'cheer');
    assert(JSON.stringify(JSON.parse(await saved(page))) === JSON.stringify({ version: 1, topics: { 'en-a1-be': { correct: 4, total: 5, date: '2026-12-12' } } }), await saved(page));
    assert(await saved(page, PROFILE) === profile('A1'), 'profile untouched');
    await tid(page, 'button-next-topic').click();
    assert((await tid(page, 'topic-title').innerText()) === 'have got / has got', 'next topic');
    await page.reload();
    await tid(page, 'section-grammar').click();
    assert((await tid(page, 'topic-en-a1-be').getAttribute('data-done')) === 'yes', 'done');
    assert((await tid(page, 'topic-result-en-a1-be').innerText()) === '5’te 4 doğru', 'list result');
    assert((await tid(page, 'topic-en-a1-have-got').getAttribute('data-done')) === 'no', 'second not done');
    await tid(page, 'button-grammar-back').click();
    assert((await tid(page, 'grammar-tile-note').innerText()).includes('1 bitti'), 'tile count');
    await context.close();
  });

  await check('retry replaces the result; 0–1 correct → comfort, 2–3 → encourage', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A2') } });
    await tid(page, 'section-grammar').click();
    await tid(page, 'topic-en-a2-will').click();
    await tid(page, 'button-start-practice').click();
    await practice(page, 13, 1);
    assert((await tid(page, 'grammar-result-hero').locator('[data-testid="menti"]').getAttribute('data-pose')) === 'comfort', 'comfort');
    await tid(page, 'button-retry-topic').click();
    await tid(page, 'button-start-practice').click();
    await practice(page, 13, 3);
    assert((await tid(page, 'grammar-result-hero').locator('[data-testid="menti"]').getAttribute('data-pose')) === 'encourage', 'encourage');
    assert(JSON.parse(await saved(page)).topics['en-a2-will'].correct === 3, 'replaced');
    await tid(page, 'button-result-topics').click();
    assert((await tid(page, 'grammar-tab-A2').getAttribute('aria-selected')) === 'true', 'back on A2');
    await context.close();
  });

  await check('the last topic of a level has no "Sonraki konu"', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1') } });
    await tid(page, 'section-grammar').click();
    await tid(page, 'topic-en-a1-imperatives').click();
    await tid(page, 'button-start-practice').click();
    await practice(page, 9, 5);
    assert((await tid(page, 'grammar-result-hero').innerText()).includes('5’te 5 doğru'), 'all right');
    assert(!(await tid(page, 'button-next-topic').count()), 'no next topic');
    await context.close();
  });

  await check('unreadable saved grammar data: note shown, never overwritten, results still shown for the visit', async () => {
    const bad = '{"version":1,"topics":"oops"}';
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1'), [GRAMMAR]: bad } });
    await tid(page, 'section-grammar').click();
    assert(await tid(page, 'grammar-unreadable-note').isVisible(), 'note');
    await tid(page, 'topic-en-a1-be').click();
    await tid(page, 'button-start-practice').click();
    await practice(page, 0, 2);
    assert(await saved(page) === bad, 'left alone');
    await tid(page, 'button-result-topics').click();
    assert((await tid(page, 'topic-result-en-a1-be').innerText()) === '5’te 2 doğru', 'in memory');
    await context.close();
  });

  await check('"Bu cihazdaki verilerimi sil" also removes grammar progress', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1'), [GRAMMAR]: JSON.stringify({ version: 1, topics: { 'en-a1-be': { correct: 5, total: 5, date: '2026-12-11' } } }), other: 'keep' } });
    await tid(page, 'button-delete-data').click();
    assert((await tid(page, 'delete-confirm').innerText()).includes('alıştırma sonuçların'), 'confirm text');
    await tid(page, 'button-delete-yes').click();
    assert(await saved(page) === null && await saved(page, PROFILE) === null, 'removed');
    assert(await saved(page, 'other') === 'keep', 'other key kept');
    await tid(page, 'button-language-en').click();
    await tid(page, 'button-start-a1').click();
    await tid(page, 'section-grammar').click();
    assert((await tid(page, 'topic-en-a1-be').getAttribute('data-done')) === 'no', 'list cleared');
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) and no sideways scrolling on ${label}: list, topic, practice, result`, async () => {
      const { context, page } = await open(browser, { viewport, seed: { [PROFILE]: profile('A1'), [GRAMMAR]: JSON.stringify({ version: 1, topics: { 'en-a1-be': { correct: 4, total: 5, date: '2026-12-11' } } }) } });
      const bad = [];
      const look = async (where) => {
        await settle(page);
        for (const b of await page.evaluate(contrast)) bad.push(`${where}: ${b}`);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (wide > 0) bad.push(`${where}: page ${wide}px too wide`);
      };
      await look('language page');
      await tid(page, 'section-grammar').click();
      await look('list');
      await tid(page, 'topic-en-a1-plurals').click();
      await look('topic (5-row table)');
      await tid(page, 'button-start-practice').click();
      await tid(page, `practice-option-${(rightIndex(6, 0) + 1) % 4}`).click();
      await look('practice, wrong answer');
      for (let i = 0; i < 5; i += 1) {
        if (i) await tid(page, `practice-option-${rightIndex(6, i)}`).click();
        await tid(page, 'button-practice-next').click();
      }
      await look('result');
      assert(!bad.length, bad.join(' / '));
      await context.close();
    });
  }

  await check('no page errors', async () => { assert(!errors.length, errors.join(' | ')); });
  await browser.close();
  report();
})();
