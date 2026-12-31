// Stage D4c browser tests: English C1 reading (4 stories; English reading complete A1–C1). Five tabs, a C1 learner
// lands on C1, a sample chapter, a C1 word in the deck, every chapter's words open, readable text, no sideways scrolling.
// Usage: node tests/browser/d4c-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const READING = 'dil-koprusu:reading:v1';
const WORDS = 'dil-koprusu:words:v1';
const profile = (level) => JSON.stringify({ version: 1, current: 'en', languages: { en: { level, source: 'self' } } });
// The right answer of question i of chapter number g (0-based over all English chapters; C1 starts at 24) is at (g + 3i + 1) % 4.
const rightIndex = (g, i) => (g + i * 3 + 1) % 4;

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
const saved = (page, key) => page.evaluate((k) => localStorage.getItem(k), key);
const settle = (page) => page.mouse.move(1, 1).then(() => page.waitForTimeout(400));

(async () => {
  const browser = await chromium.launch();

  await check('C1 learner: tile "A1–C1 · 20 hikâye", list opens on C1 with 4 stories, five tabs in one row on a phone, no "later" note', async () => {
    const { context, page } = await open(browser, { viewport: { width: 360, height: 740 }, seed: { [PROFILE]: profile('C1') } });
    assert((await tid(page, 'reading-tile-note').innerText()) === 'A1–C1 · 20 hikâye', 'tile');
    await tid(page, 'section-reading').click();
    await settled(page);
    assert((await tid(page, 'reading-tab-C1').getAttribute('aria-selected')) === 'true', 'C1 selected');
    const ids = await page.locator('[data-testid^="story-en-"]').evaluateAll((els) => els.map((e) => e.dataset.testid));
    assert(ids.join() === 'story-en-c1-interpreter,story-en-c1-algorithm,story-en-c1-restoration,story-en-c1-off-the-grid', ids.join());
    const tabs = await page.locator('[role="tab"]').evaluateAll((els) => els.map((e) => e.getBoundingClientRect()));
    assert(tabs.length === 5 && new Set(tabs.map((r) => Math.round(r.top))).size === 1, 'one row');
    assert(Math.max(...tabs.map((r) => r.right)) <= 360, 'tabs fit the screen');
    assert(!(await tid(page, 'reading-later-note').count()), 'no later note');
    assert(await saved(page, READING) === null && await saved(page, WORDS) === null, 'a visit saves nothing');
    await context.close();
  });

  await check('C1 sample "A Last-Minute Call": approved text, word panel, a wrong answer shows red and the explanation; finish saves', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('C1') } });
    await tid(page, 'section-reading').click();
    await settled(page);
    await tid(page, 'button-story-en-c1-interpreter').click();
    assert((await tid(page, 'chapter-counter').innerText()) === 'C1 · The Interpreter · Bölüm 1 / 3', 'counter');
    assert((await tid(page, 'chapter-text').innerText()).startsWith('The call came at half past six on a Sunday morning.'), 'text');
    await tid(page, 'gloss-lose-the-thread').click();
    assert((await tid(page, 'word-panel-meaning').innerText()) === 'konunun ipini kaçırmak', 'meaning');
    await tid(page, 'button-add-word').click();
    await tid(page, 'button-close-word').click();
    const r0 = rightIndex(24, 0), r1 = rightIndex(24, 1);
    await tid(page, `question-0-option-${(r0 + 2) % 4}`).click();
    assert((await tid(page, `question-0-option-${(r0 + 2) % 4}`).getAttribute('data-state')) === 'wrong', 'red');
    assert((await tid(page, `question-0-option-${r0}`).innerText()).includes('The interpreter who had been booked was ill.'), 'right answer');
    await tid(page, `question-1-option-${r1}`).click();
    assert((await tid(page, 'question-1-explanation').innerText()).includes('konunun ipini kaçırmamak'), 'explanation');
    await tid(page, 'button-finish-chapter').click();
    assert((await tid(page, 'chapter-done-hero').innerText()).includes('2 sorudan 1 doğru'), 'real score');
    assert(JSON.parse(await saved(page, READING)).chapters['en-c1-interpreter-1'] === '2026-12-12', 'saved');
    assert(JSON.parse(await saved(page, WORDS)).cards['en-c1-interpreter-1:lose the thread'], 'card saved');
    await tid(page, 'button-next-chapter').click();
    assert((await tid(page, 'chapter-title').innerText()) === 'Lost in Translation', 'next chapter');
    await context.close();
  });

  await check('C1 word in the deck: review shows the C1 sentence and source', async () => {
    const cards = { 'en-c1-off-the-grid-3:catching up on': { added: '2026-12-11', due: '2026-12-12', step: 0 } };
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('C1'), [WORDS]: JSON.stringify({ version: 1, cards, reviews: { date: '2026-12-11', count: 0 }, days: [] }) } });
    await tid(page, 'section-words').click();
    await settled(page);
    await tid(page, 'button-start-review').click();
    assert((await tid(page, 'review-word').innerText()) === 'catch up on', 'word');
    assert((await tid(page, 'review-sentence').innerText()).includes('at the time she used to spend catching up on messages.'), 'sentence');
    assert((await tid(page, 'review-source').innerText()) === 'Off the Grid · Bölüm 3', 'source');
    await tid(page, 'button-show-meaning').click();
    assert((await tid(page, 'review-meaning').innerText()).includes('yetiştirmek'), 'meaning');
    await context.close();
  });

  await check('every C1 chapter: each marked word opens its meaning; no sideways scrolling on a phone', async () => {
    const { context, page } = await open(browser, { viewport: { width: 360, height: 740 }, seed: { [PROFILE]: profile('C1') } });
    await tid(page, 'section-reading').click();
    await settled(page);
    const bad = [];
    const chapters = await page.locator('[data-testid^="chapter-en-"]').evaluateAll((els) => els.map((e) => e.dataset.testid));
    for (const ch of chapters) {
      await tid(page, ch).click();
      const words = await page.locator('[data-testid^="gloss-"]').evaluateAll((els) => els.map((e) => e.dataset.testid));
      if (words.length < 12) bad.push(`${ch}: ${words.length} words`);
      for (const w of words) {
        await tid(page, w).click();
        if (!(await tid(page, 'word-panel-meaning').innerText()).trim()) bad.push(`${ch} ${w}: no meaning`);
      }
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (wide > 0) bad.push(`${ch}: ${wide}px too wide`);
      await tid(page, 'button-chapter-back').click();
    }
    assert(chapters.length === 12, `${chapters.length} chapters`);
    assert(!bad.length, bad.join(' / '));
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) and no sideways scrolling on ${label}: C1 list, a C1 chapter, word, answers, done`, async () => {
      const { context, page } = await open(browser, { viewport, seed: { [PROFILE]: profile('C1') } });
      const bad = [];
      const look = async (where) => {
        await settle(page);
        for (const b of await page.evaluate(contrast)) bad.push(`${where}: ${b}`);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (wide > 0) bad.push(`${where}: page ${wide}px too wide`);
      };
      await tid(page, 'section-reading').click();
      await settled(page);
      await look('C1 list');
      await tid(page, 'chapter-en-c1-off-the-grid-3').click();
      await look('C1 chapter');
      await tid(page, 'gloss-take-on-a-different-shape').click();
      await look('word panel (long phrase)');
      await tid(page, 'button-close-word').click();
      const g = 35; // en-c1-off-the-grid-3, the last English chapter
      await tid(page, `question-0-option-${(rightIndex(g, 0) + 1) % 4}`).click();
      await tid(page, `question-1-option-${rightIndex(g, 1)}`).click();
      await look('answered questions');
      await tid(page, 'button-finish-chapter').click();
      await look('chapter done');
      assert(!bad.length, bad.join(' / '));
      await context.close();
    });
  }

  await check('no page errors', async () => { assert(!errors.length, errors.join(' | ')); });
  await browser.close();
  report();
})();
