// Stage E2 browser tests: two more stories for A1, A2, B1 and B2 (8 stories, 24 chapters). Four stories per level, the
// approved sample, every new chapter's words open, a new word in the deck, readable text, no sideways scrolling.
// Usage: node tests/browser/e2-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const READING = 'dil-koprusu:reading:v1';
const WORDS = 'dil-koprusu:words:v1';
const profile = (level) => JSON.stringify({ version: 1, current: 'en', languages: { en: { level, source: 'self' } } });
// The right answer of question i of chapter number g (0-based over all English chapters; the E2 chapters are 36–59).
const rightIndex = (g, i) => (g + i * 3 + 1) % 4;
const NEW = {
  A1: ['en-a1-market', 'en-a1-school-garden'], A2: ['en-a2-snow-day', 'en-a2-new-player'],
  B1: ['en-b1-volunteer', 'en-b1-exchange-student'], B2: ['en-b2-the-app', 'en-b2-lighthouse'],
};

async function open(browser, { viewport = { width: 800, height: 1280 }, seed = {} } = {}) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce' });
  await context.clock.install({ time: new Date('2026-12-26T10:00:00+03:00') });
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

  await check('tile "A1–C1 · 20 hikâye"; every level A1–B2 lists 4 stories, the 2 new ones after the older ones; a visit saves nothing', async () => {
    const { context, page } = await open(browser, { viewport: { width: 360, height: 740 }, seed: { [PROFILE]: profile('A1') } });
    assert((await tid(page, 'reading-tile-note').innerText()) === 'A1–C1 · 20 hikâye', 'tile');
    await tid(page, 'section-reading').click();
    await settled(page);
    assert((await tid(page, 'reading-tab-A1').getAttribute('aria-selected')) === 'true', 'A1 selected');
    for (const level of ['A1', 'A2', 'B1', 'B2']) {
      await tid(page, `reading-tab-${level}`).click();
      assert((await tid(page, `reading-tab-${level}`).innerText()).includes('4 hikâye'), `${level} tab count`);
      const ids = await page.locator('[data-testid^="story-en-"]').evaluateAll((els) => els.map((e) => e.dataset.testid.slice(6)));
      assert(ids.length === 4 && ids.slice(2).join() === NEW[level].join(), `${level}: ${ids.join()}`);
    }
    assert(await saved(page, READING) === null && await saved(page, WORDS) === null, 'a visit saves nothing');
    await context.close();
  });

  await check('sample "An Early Start": approved text, a word to the deck, two right answers; finish saves; next chapter', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1') } });
    await tid(page, 'section-reading').click();
    await settled(page);
    await tid(page, 'button-story-en-a1-market').click();
    assert((await tid(page, 'chapter-counter').innerText()) === 'A1 · A Day at the Market · Bölüm 1 / 3', 'counter');
    assert((await tid(page, 'chapter-text').innerText()).startsWith('It is Sunday morning, and it is only six o’clock.'), 'text');
    await tid(page, 'gloss-gets-dressed').click();
    assert((await tid(page, 'word-panel-meaning').innerText()) === 'giyinmek', 'meaning');
    await tid(page, 'button-add-word').click();
    await tid(page, 'button-close-word').click();
    const g = 36;
    assert((await tid(page, `question-0-option-${rightIndex(g, 0)}`).innerText()).includes('At seven o’clock'), 'right answer place');
    await tid(page, `question-0-option-${rightIndex(g, 0)}`).click();
    await tid(page, `question-1-option-${rightIndex(g, 1)}`).click();
    assert((await tid(page, 'question-1-explanation').innerText()).includes('fiyatları küçük kartlara yazıyor'), 'explanation');
    await tid(page, 'button-finish-chapter').click();
    assert((await tid(page, 'chapter-done-hero').innerText()).includes('2 sorunun hepsi doğru'), 'real score');
    assert(JSON.parse(await saved(page, READING)).chapters['en-a1-market-1'] === '2026-12-26', 'saved');
    assert(JSON.parse(await saved(page, WORDS)).cards['en-a1-market-1:gets dressed'], 'card saved');
    await tid(page, 'button-next-chapter').click();
    assert((await tid(page, 'chapter-title').innerText()) === 'The Wrong Change', 'next chapter');
    await context.close();
  });

  await check('a new B1 word in the deck: review shows its sentence and source', async () => {
    const cards = { 'en-b1-volunteer-1:shelter': { added: '2026-12-25', due: '2026-12-26', step: 0 } };
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B1'), [WORDS]: JSON.stringify({ version: 1, cards, reviews: { date: '2026-12-25', count: 0 }, days: [] }) } });
    await tid(page, 'section-words').click();
    await settled(page);
    await tid(page, 'button-start-review').click();
    assert((await tid(page, 'review-word').innerText()) === 'shelter', 'word');
    assert((await tid(page, 'review-sentence').innerText()).includes('he took two buses to the animal shelter'), 'sentence');
    assert((await tid(page, 'review-source').innerText()) === 'The Volunteer · Bölüm 1', 'source');
    await context.close();
  });

  await check('every new chapter (24): each marked word opens its meaning; no sideways scrolling on a phone', async () => {
    const { context, page } = await open(browser, { viewport: { width: 360, height: 740 }, seed: { [PROFILE]: profile('A1') } });
    await tid(page, 'section-reading').click();
    await settled(page);
    const bad = [];
    let count = 0;
    for (const level of ['A1', 'A2', 'B1', 'B2']) {
      await tid(page, `reading-tab-${level}`).click();
      const chapters = (await page.locator('[data-testid^="chapter-en-"]').evaluateAll((els) => els.map((e) => e.dataset.testid)))
        .filter((ch) => NEW[level].some((id) => ch.startsWith(`chapter-${id}-`)));
      for (const ch of chapters) {
        count += 1;
        await tid(page, ch).click();
        const words = await page.locator('[data-testid^="gloss-"]').evaluateAll((els) => els.map((e) => e.dataset.testid));
        if (words.length < 9) bad.push(`${ch}: ${words.length} words`);
        for (const w of words) {
          await tid(page, w).click();
          if (!(await tid(page, 'word-panel-meaning').innerText()).trim()) bad.push(`${ch} ${w}: no meaning`);
        }
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (wide > 0) bad.push(`${ch}: ${wide}px too wide`);
        await tid(page, 'button-chapter-back').click();
        await tid(page, `reading-tab-${level}`).click();
      }
    }
    assert(count === 24, `${count} chapters`);
    assert(!bad.length, bad.join(' / '));
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) and no sideways scrolling on ${label}: B2 list, a new B2 chapter, word, answers, done`, async () => {
      const { context, page } = await open(browser, { viewport, seed: { [PROFILE]: profile('B2') } });
      const bad = [];
      const look = async (where) => {
        await settle(page);
        for (const b of await page.evaluate(contrast)) bad.push(`${where}: ${b}`);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (wide > 0) bad.push(`${where}: page ${wide}px too wide`);
      };
      await tid(page, 'section-reading').click();
      await settled(page);
      await look('B2 list');
      await tid(page, 'chapter-en-b2-lighthouse-3').click();
      await look('B2 chapter');
      await tid(page, 'gloss-proposed').click();
      await look('word panel');
      await tid(page, 'button-close-word').click();
      const g = 59; // en-b2-lighthouse-3, the last English chapter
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
