// Stage D5b browser tests: English B1–B2 listening (12 more tracks, recordings at two speeds). B1/B2 learners land on
// their level, natural speed first, the two approved samples (play, slow, questions, transcript, a word to the deck,
// finish saves), every track, readable text and no sideways scrolling.
// Usage: node tests/browser/d5b-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const WORDS = 'dil-koprusu:words:v1';
const LISTENING = 'dil-koprusu:listening:v1';
const profile = (level) => JSON.stringify({ version: 1, current: 'en', languages: { en: { level, source: 'self' } } });
// The right answer of question i of track number g (0-based over all English tracks; B1 starts at 12, B2 at 18) is at (g + 3i + 1) % 4.
const rightIndex = (g, i) => (g + i * 3 + 1) % 4;
const IDS = ['b1', 'b2'].flatMap((l) => [1, 2, 3, 4, 5, 6].map((n) => `en-${l}-listen-${n}`));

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
const audioSrc = (page) => page.evaluate(() => document.querySelector('[data-testid="audio"]').currentSrc.split('/').pop());
async function answerAll(page, g, wrongFirst = false) {
  // Stage E8: every question on the page (6 at A1–B1, 3 at B2–C1 until E8b).
  for (let i = 0; await tid(page, `question-${i}-option-0`).count(); i += 1) await tid(page, `question-${i}-option-${wrongFirst && i === 0 ? (rightIndex(g, i) + 2) % 4 : rightIndex(g, i)}`).click();
}
const listIds = (page) => page.locator('[data-testid^="track-en-"]').evaluateAll((els) => els.map((e) => e.dataset.testid.slice(6)));

(async () => {
  const browser = await chromium.launch();

  await check('a B2 learner lands on B2, a B1 learner on B1 (6 tracks each); tile "A1–C1 · 50 dinleme"', async () => {
    for (const [level, tab] of [['B2', 'B2'], ['B1', 'B1']]) {
      const { context, page } = await open(browser, { viewport: { width: 360, height: 740 }, seed: { [PROFILE]: profile(level) } });
      assert((await tid(page, 'listening-tile-note').innerText()) === 'A1–C1 · 50 dinleme', 'tile');
      await tid(page, 'section-listening').click();
      await settled(page);
      assert((await tid(page, `listening-tab-${tab}`).getAttribute('aria-selected')) === 'true', `${level}: ${tab} selected`);
      const ids = await listIds(page);
      assert(ids.slice(0, 6).join() === IDS.filter((id) => id.startsWith(`en-${tab.toLowerCase()}`)).join(), ids.join()); // B1 has 10 since E3a
      assert(await saved(page, LISTENING) === null, 'a visit saves nothing');
      await context.close();
    }
  });

  await check('sample "A Summer Decision": natural speed first, Yavaş switches the recording, wrong answer red, real score, saved', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B1') } });
    await tid(page, 'section-listening').click();
    await settled(page);
    await tid(page, 'track-en-b1-listen-1').click();
    assert((await tid(page, 'track-counter').innerText()) === 'B1 · Dinleme 1 / 10', 'counter');
    assert((await tid(page, 'track-situation').innerText()).includes('Konuşanlar: Mum, Kaan.'), 'speakers');
    assert((await tid(page, 'button-speed-natural').getAttribute('aria-pressed')) === 'true', 'natural first');
    await page.waitForFunction(() => document.querySelector('[data-testid="audio"]').duration > 50);
    assert(await audioSrc(page) === 'en-b1-listen-1-natural.mp3', 'natural recording');
    await tid(page, 'button-play').click();
    await page.waitForFunction(() => document.querySelector('[data-testid="audio"]').currentTime > 1, null, { timeout: 8000 });
    await tid(page, 'button-speed-slow').click();
    await page.waitForFunction(() => document.querySelector('[data-testid="audio"]').currentSrc.endsWith('en-b1-listen-1-slow.mp3'));
    await tid(page, 'button-play').click();
    const g = 12;
    await answerAll(page, g, true);
    assert((await tid(page, `question-0-option-${(rightIndex(g, 0) + 2) % 4}`).getAttribute('data-state')) === 'wrong', 'red');
    assert((await tid(page, `question-2-option-${rightIndex(g, 2)}`).innerText()).includes('Work in his uncle’s shop'), 'right answer');
    await tid(page, 'button-show-transcript').click();
    assert((await page.locator('[data-testid^="sentence-"]').count()) === 24, 'sentences');
    await tid(page, 'gloss-let-him-down').click();
    assert((await tid(page, 'word-panel-meaning').innerText()) === 'birini hayal kırıklığına uğratmak', 'meaning');
    await tid(page, 'button-add-word').click();
    await tid(page, 'button-close-word').click();
    await tid(page, 'button-finish-track').click();
    assert((await tid(page, 'track-done-hero').innerText()).includes('6 sorudan 5 doğru'), 'real score');
    assert(JSON.parse(await saved(page, LISTENING)).tracks['en-b1-listen-1'] === '2026-12-12', 'saved');
    assert(JSON.parse(await saved(page, WORDS)).cards['en-b1-listen-1:let him down'], 'card saved');
    await tid(page, 'button-next-track').click();
    assert((await tid(page, 'track-title').innerText()) === 'Viewing a Flat', 'next track');
    await context.close();
  });

  await check('sample "Why We Forget": one speaker, natural speed, 15 sentences; a sentence plays from the transcript', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B2') } });
    await tid(page, 'section-listening').click();
    await settled(page);
    await tid(page, 'track-en-b2-listen-1').click();
    assert((await tid(page, 'track-situation').innerText()).includes('Konuşan: Laura.'), 'speaker');
    assert((await tid(page, 'button-speed-natural').getAttribute('aria-pressed')) === 'true', 'natural first');
    await answerAll(page, 18);
    await tid(page, 'button-show-transcript').click();
    assert((await page.locator('[data-testid^="sentence-"]').count()) === 15, 'sentences');
    await page.waitForFunction(() => document.querySelector('[data-testid="audio"]').duration > 0);
    await tid(page, 'button-sentence-3').click();
    await page.waitForFunction(() => !document.querySelector('[data-testid="audio"]').paused, null, { timeout: 8000 });
    assert((await tid(page, 'sentence-3').getAttribute('data-current')) === 'yes', 'highlighted');
    await tid(page, 'gloss-forgetting-curve').click();
    assert((await tid(page, 'word-panel-meaning').innerText()) === 'unutma eğrisi', 'meaning');
    await context.close();
  });

  await check('every B1/B2 track: both recordings load, 8+ words open their meaning after the answers; no sideways scrolling on a phone', async () => {
    const { context, page } = await open(browser, { viewport: { width: 360, height: 740 }, seed: { [PROFILE]: profile('B1') } });
    await tid(page, 'section-listening').click();
    await settled(page);
    const bad = [];
    for (const [i, id] of IDS.entries()) {
      if (i === 6) await tid(page, 'listening-tab-B2').click();
      await tid(page, `track-${id}`).click();
      for (const speed of ['slow', 'natural']) {
        const status = await page.evaluate((u) => fetch(u).then((r) => `${r.status} ${r.headers.get('content-type')}`), `${SITE}/audio/en/${id}-${speed}.mp3`);
        if (!status.startsWith('200 audio/mpeg')) bad.push(`${id}-${speed}: ${status}`);
      }
      await answerAll(page, 12 + i);
      await tid(page, 'button-show-transcript').click();
      const words = await page.locator('[data-testid^="gloss-"]').evaluateAll((els) => els.map((e) => e.dataset.testid));
      if (words.length < 8) bad.push(`${id}: ${words.length} words`);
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

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) and no sideways scrolling on ${label}: B2 list, a three-speaker track, transcript, word, done`, async () => {
      const { context, page } = await open(browser, { viewport, seed: { [PROFILE]: profile('B2') } });
      const bad = [];
      const look = async (where) => {
        await settle(page);
        for (const b of await page.evaluate(contrast)) bad.push(`${where}: ${b}`);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (wide > 0) bad.push(`${where}: page ${wide}px too wide`);
      };
      await tid(page, 'section-listening').click();
      await settled(page);
      await look('B2 list');
      await tid(page, 'track-en-b2-listen-6').click();
      await look('track');
      await answerAll(page, 23, true);
      await look('answered questions');
      await tid(page, 'button-show-transcript').click();
      await tid(page, 'gloss-common-ground').click();
      await look('transcript and word');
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
