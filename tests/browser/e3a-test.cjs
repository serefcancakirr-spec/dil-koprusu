// Stage E3a browser tests: four more listening tracks for A1, A2 and B1 (12 tracks, 24 recordings). Ten tracks per level, the
// two approved samples, every new track's recordings and words, a new word in the deck, readable text, no sideways scrolling.
// Usage: node tests/browser/e3a-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const LISTENING = 'dil-koprusu:listening:v1';
const WORDS = 'dil-koprusu:words:v1';
const profile = (level) => JSON.stringify({ version: 1, current: 'en', languages: { en: { level, source: 'self' } } });
// The right answer of question i of track number g (0-based over all English tracks; the E3a tracks are 30–41).
const rightIndex = (g, i) => (g + i * 3 + 1) % 4;
const NEW = ['a1', 'a2', 'b1'].flatMap((l) => [7, 8, 9, 10].map((n) => `en-${l}-listen-${n}`));

async function open(browser, { viewport = { width: 800, height: 1280 }, seed = {} } = {}) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce' });
  await context.clock.install({ time: new Date('2026-12-27T10:00:00+03:00') });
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
const audioSrc = (page) => page.evaluate(() => document.querySelector('[data-testid="audio"]').currentSrc.split('/').pop());
async function answerAll(page, g, wrongFirst = false) {
  // Stage E8: every question on the page (6 at A1–B1, 3 at B2–C1 until E8b).
  for (let i = 0; await tid(page, `question-${i}-option-0`).count(); i += 1) await tid(page, `question-${i}-option-${wrongFirst && i === 0 ? (rightIndex(g, i) + 2) % 4 : rightIndex(g, i)}`).click();
}
const listIds = (page) => page.locator('[data-testid^="track-en-"]').evaluateAll((els) => els.map((e) => e.dataset.testid.slice(6)));

(async () => {
  const browser = await chromium.launch();

  await check('tile "A1–C1 · 50 dinleme"; A1, A2 and B1 list 10 tracks (new ones after the old), B2 and C1 10 since E3b; a visit saves nothing', async () => {
    const { context, page } = await open(browser, { viewport: { width: 360, height: 740 }, seed: { [PROFILE]: profile('A1') } });
    assert((await tid(page, 'listening-tile-note').innerText()) === 'A1–C1 · 50 dinleme', 'tile');
    await tid(page, 'section-listening').click();
    await settled(page);
    for (const [level, n] of [['A1', 10], ['A2', 10], ['B1', 10], ['B2', 10], ['C1', 10]]) {
      await tid(page, `listening-tab-${level}`).click();
      const ids = await listIds(page);
      assert(ids.length === n, `${level}: ${ids.length}`);
      if (['A1', 'A2', 'B1'].includes(level)) assert(ids.slice(6).join() === NEW.filter((id) => id.startsWith(`en-${level.toLowerCase()}-`)).join(), ids.join());
    }
    assert(await saved(page, LISTENING) === null && await saved(page, WORDS) === null, 'a visit saves nothing');
    await context.close();
  });

  await check('sample "A Birthday Present": slow first at A1, both recordings, a wrong answer red, transcript, word to the deck, saved', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1') } });
    await tid(page, 'section-listening').click();
    await settled(page);
    await tid(page, 'track-en-a1-listen-7').click();
    assert((await tid(page, 'track-counter').innerText()) === 'A1 · Dinleme 7 / 10', 'counter');
    assert((await tid(page, 'track-situation').innerText()).includes('Konuşanlar: Shop assistant, Ece.'), 'speakers');
    assert((await tid(page, 'button-speed-slow').getAttribute('aria-pressed')) === 'true', 'slow first');
    await page.waitForFunction(() => document.querySelector('[data-testid="audio"]').duration > 50);
    assert(await audioSrc(page) === 'en-a1-listen-7-slow.mp3', 'slow recording');
    await tid(page, 'button-speed-natural').click();
    await page.waitForFunction(() => document.querySelector('[data-testid="audio"]').currentSrc.endsWith('en-a1-listen-7-natural.mp3'));
    const g = 30;
    await answerAll(page, g, true);
    assert((await tid(page, `question-0-option-${(rightIndex(g, 0) + 2) % 4}`).getAttribute('data-state')) === 'wrong', 'red');
    assert((await tid(page, `question-1-option-${rightIndex(g, 1)}`).innerText()).includes('A clever cat'), 'right answer');
    await tid(page, 'button-show-transcript').click();
    assert((await page.locator('[data-testid^="sentence-"]').count()) === 25, 'sentences');
    await tid(page, 'gloss-wrap').click();
    assert((await tid(page, 'word-panel-meaning').innerText()) === 'paketlemek, sarmak', 'meaning');
    await tid(page, 'button-add-word').click();
    await tid(page, 'button-close-word').click();
    await tid(page, 'button-finish-track').click();
    assert((await tid(page, 'track-done-hero').innerText()).includes('6 sorudan 5 doğru'), 'real score');
    assert(JSON.parse(await saved(page, LISTENING)).tracks['en-a1-listen-7'] === '2026-12-27', 'saved');
    assert(JSON.parse(await saved(page, WORDS)).cards['en-a1-listen-7:wrap'], 'card saved');
    await tid(page, 'button-next-track').click();
    assert((await tid(page, 'track-title').innerText()) === 'My Morning', 'next track');
    await context.close();
  });

  await check('sample "Volunteers Wanted": natural first at B1, one speaker; a sentence plays from the transcript', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B1') } });
    await tid(page, 'section-listening').click();
    await settled(page);
    await tid(page, 'track-en-b1-listen-7').click();
    assert((await tid(page, 'track-situation').innerText()).includes('Konuşan: Mr Hughes.'), 'speaker');
    assert((await tid(page, 'button-speed-natural').getAttribute('aria-pressed')) === 'true', 'natural first');
    await answerAll(page, 38);
    await tid(page, 'button-show-transcript').click();
    assert((await page.locator('[data-testid^="sentence-"]').count()) === 12, 'sentences');
    await page.waitForFunction(() => document.querySelector('[data-testid="audio"]').duration > 0);
    await tid(page, 'button-sentence-3').click();
    await page.waitForFunction(() => !document.querySelector('[data-testid="audio"]').paused, null, { timeout: 8000 });
    assert((await tid(page, 'sentence-3').getAttribute('data-current')) === 'yes', 'highlighted');
    await tid(page, 'gloss-taking-part-in').click();
    assert((await tid(page, 'word-panel-meaning').innerText()) === '… e katılmak', 'meaning');
    await context.close();
  });

  await check('every new track (12): both recordings load, 7+ words open their meaning after the answers; no sideways scrolling on a phone', async () => {
    const { context, page } = await open(browser, { viewport: { width: 360, height: 740 }, seed: { [PROFILE]: profile('A1') } });
    await tid(page, 'section-listening').click();
    await settled(page);
    const bad = [];
    for (const [i, id] of NEW.entries()) {
      await tid(page, `listening-tab-${id.slice(3, 5).toUpperCase()}`).click();
      await tid(page, `track-${id}`).click();
      for (const speed of ['slow', 'natural']) {
        const status = await page.evaluate((u) => fetch(u).then((r) => `${r.status} ${r.headers.get('content-type')}`), `${SITE}/audio/en/${id}-${speed}.mp3`);
        if (!status.startsWith('200 audio/mpeg')) bad.push(`${id}-${speed}: ${status}`);
      }
      await answerAll(page, 30 + i);
      await tid(page, 'button-show-transcript').click();
      const words = await page.locator('[data-testid^="gloss-"]').evaluateAll((els) => els.map((e) => e.dataset.testid));
      if (words.length < 7) bad.push(`${id}: ${words.length} words`);
      for (const w of words) {
        await tid(page, w).click();
        if (!(await tid(page, 'word-panel-meaning').innerText()).trim()) bad.push(`${id} ${w}: no meaning`);
      }
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (wide > 0) bad.push(`${id}: ${wide}px too wide`);
      await tid(page, 'button-track-back').click();
    }
    assert(!bad.length, bad.join(' / '));
    assert(await saved(page, LISTENING) === null, 'answering alone saves nothing');
    await context.close();
  });

  await check('a new A2 word in the deck: review shows its sentence and "Platform Change · Dinleme"', async () => {
    const cards = { 'en-a2-listen-10:platform': { added: '2026-12-26', due: '2026-12-27', step: 0 } };
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A2'), [WORDS]: JSON.stringify({ version: 1, cards, reviews: { date: '2026-12-26', count: 0 }, days: [] }) } });
    await tid(page, 'section-words').click();
    await settled(page);
    await tid(page, 'button-start-review').click();
    assert((await tid(page, 'review-word').innerText()) === 'platform', 'word');
    assert((await tid(page, 'review-sentence').innerText()).includes('This train will now leave from platform six'), 'sentence');
    assert((await tid(page, 'review-source').innerText()) === 'Platform Change · Dinleme', 'source');
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) and no sideways scrolling on ${label}: A2 list, a new track, transcript, word, done`, async () => {
      const { context, page } = await open(browser, { viewport, seed: { [PROFILE]: profile('A2') } });
      const bad = [];
      const look = async (where) => {
        await settle(page);
        for (const b of await page.evaluate(contrast)) bad.push(`${where}: ${b}`);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (wide > 0) bad.push(`${where}: page ${wide}px too wide`);
      };
      await tid(page, 'section-listening').click();
      await settled(page);
      await look('A2 list');
      await tid(page, 'track-en-a2-listen-8').click();
      await look('A2 track');
      await answerAll(page, 35, true);
      await look('answered questions');
      await tid(page, 'button-show-transcript').click();
      await tid(page, 'gloss-give-us-a-lift').click();
      await look('transcript and word panel');
      await tid(page, 'button-close-word').click();
      await tid(page, 'button-finish-track').click();
      await look('track done');
      assert(!bad.length, bad.join(' / '));
      await context.close();
    });
  }

  await check('no page errors', async () => { assert(!errors.length, errors.join(' | ')); });
  await browser.close();
  report();
})();
