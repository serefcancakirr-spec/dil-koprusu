// Stage D4b browser tests: English B1–B2 reading (4 more stories). Tabs, a C1 learner lands on B2, a sample chapter,
// a B2 word goes into the same deck, every chapter's words open, readable text and no sideways scrolling.
// Usage: node tests/browser/d4b-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const READING = 'dil-koprusu:reading:v1';
const WORDS = 'dil-koprusu:words:v1';
const profile = (level) => JSON.stringify({ version: 1, current: 'en', languages: { en: { level, source: 'self' } } });
// The right answer of question i of chapter number g (0-based over all English chapters; B1 starts at 12) is at (g + 3i + 1) % 4.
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

  await check('B2 learner: list opens on B2 with its two stories, tabs in one row on a phone', async () => {
    const { context, page } = await open(browser, { viewport: { width: 360, height: 740 }, seed: { [PROFILE]: profile('B2') } });
    await tid(page, 'section-reading').click();
    await settled(page);
    assert((await tid(page, 'reading-tab-B2').getAttribute('aria-selected')) === 'true', 'B2 selected');
    const ids = await page.locator('[data-testid^="story-en-"]').evaluateAll((els) => els.map((e) => e.dataset.testid));
    assert(ids.join() === 'story-en-b2-viral-video,story-en-b2-debate,story-en-b2-the-app,story-en-b2-lighthouse', ids.join());
    const tabs = await page.locator('[role="tab"]').evaluateAll((els) => els.map((e) => e.getBoundingClientRect()));
    assert(tabs.length >= 4 && new Set(tabs.map((r) => Math.round(r.top))).size === 1, 'one row'); // D4c adds C1
    await tid(page, 'reading-tab-B1').click();
    const b1 = await page.locator('[data-testid^="story-en-"]').evaluateAll((els) => els.map((e) => e.dataset.testid));
    assert(b1.join() === 'story-en-b1-last-bus,story-en-b1-summer-job,story-en-b1-volunteer,story-en-b1-exchange-student', b1.join());
    assert(await saved(page, READING) === null && await saved(page, WORDS) === null, 'a visit saves nothing');
    await context.close();
  });

  await check('B1 sample "The Missed Bus": approved text, word panel, a wrong answer shows red and the explanation; finish saves', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B1') } });
    await tid(page, 'section-reading').click();
    await settled(page);
    await tid(page, 'button-story-en-b1-last-bus').click();
    assert((await tid(page, 'chapter-counter').innerText()) === 'B1 · The Last Bus · Bölüm 1 / 3', 'counter');
    assert((await tid(page, 'chapter-text').innerText()).startsWith('Kerem had never missed the last bus before.'), 'text');
    await tid(page, 'gloss-after-all').click();
    assert((await tid(page, 'word-panel-meaning').innerText()) === 'sonuçta, ne de olsa', 'meaning');
    await tid(page, 'button-add-word').click();
    await tid(page, 'button-close-word').click();
    const r0 = rightIndex(12, 0), r1 = rightIndex(12, 1);
    await tid(page, `question-0-option-${(r0 + 2) % 4}`).click();
    assert((await tid(page, `question-0-option-${(r0 + 2) % 4}`).getAttribute('data-state')) === 'wrong', 'red');
    assert((await tid(page, `question-0-option-${r0}`).innerText()).includes('He stayed at the library too long.'), 'right answer');
    await tid(page, `question-1-option-${r1}`).click();
    assert((await tid(page, 'question-1-explanation').innerText()).includes('şarjı yüzde üçtü'), 'explanation');
    await tid(page, 'button-finish-chapter').click();
    assert((await tid(page, 'chapter-done-hero').innerText()).includes('2 sorudan 1 doğru'), 'real score');
    assert(JSON.parse(await saved(page, READING)).chapters['en-b1-last-bus-1'] === '2026-12-12', 'saved');
    assert(JSON.parse(await saved(page, WORDS)).cards['en-b1-last-bus-1:after all'], 'card saved');
    await tid(page, 'button-next-chapter').click();
    assert((await tid(page, 'chapter-title').innerText()) === 'Footsteps in the Dark', 'next chapter');
    await context.close();
  });

  await check('B2 word in the deck: review shows the B2 sentence and source', async () => {
    const cards = { 'en-b2-viral-video-1:by eye': { added: '2026-12-11', due: '2026-12-12', step: 0 } };
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B2'), [WORDS]: JSON.stringify({ version: 1, cards, reviews: { date: '2026-12-11', count: 0 }, days: [] }) } });
    await tid(page, 'section-words').click();
    await settled(page);
    await tid(page, 'button-start-review').click();
    assert((await tid(page, 'review-word').innerText()) === 'by eye', 'word');
    assert((await tid(page, 'review-sentence').innerText()).includes('how she measured everything by eye.'), 'sentence');
    assert((await tid(page, 'review-source').innerText()) === 'The Viral Video · Bölüm 1', 'source');
    await tid(page, 'button-show-meaning').click();
    assert((await tid(page, 'review-meaning').innerText()).includes('göz kararı'), 'meaning');
    await context.close();
  });

  await check('every B1–B2 chapter: each marked word opens its meaning; no sideways scrolling on a phone', async () => {
    const { context, page } = await open(browser, { viewport: { width: 360, height: 740 }, seed: { [PROFILE]: profile('B1') } });
    await tid(page, 'section-reading').click();
    await settled(page);
    const bad = [];
    let count = 0;
    for (const level of ['B1', 'B2']) {
      await tid(page, `reading-tab-${level}`).click();
      // Stage E2 stories have their own test (e2-test); this one checks the four D4b stories.
      const chapters = (await page.locator('[data-testid^="chapter-en-"]').evaluateAll((els) => els.map((e) => e.dataset.testid)))
        .filter((ch) => /^chapter-en-b[12]-(last-bus|summer-job|viral-video|debate)-/.test(ch));
      for (const ch of chapters) {
        count += 1;
        await tid(page, ch).click();
        const words = await page.locator('[data-testid^="gloss-"]').evaluateAll((els) => els.map((e) => e.dataset.testid));
        if (words.length < 10) bad.push(`${ch}: ${words.length} words`);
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
    assert(count === 12, `${count} chapters`);
    assert(!bad.length, bad.join(' / '));
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) and no sideways scrolling on ${label}: B1 and B2 lists, a B2 chapter, word, answers, done`, async () => {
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
      await tid(page, 'reading-tab-B1').click();
      await look('B1 list');
      await tid(page, 'reading-tab-B2').click();
      await tid(page, 'chapter-en-b2-debate-1').click();
      await look('B2 chapter');
      await tid(page, 'gloss-looking-forward-to').click();
      await look('word panel (long phrase)');
      await tid(page, 'button-close-word').click();
      const g = 21; // en-b2-debate-1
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
