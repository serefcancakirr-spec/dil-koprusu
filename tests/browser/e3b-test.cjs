// Stage E3b browser tests: four more listening tracks for B2 and C1 (8 tracks, 16 recordings). Ten tracks at every level, the
// two approved samples, every new track's recordings and words, the level audio box, readable text, no sideways scrolling.
// Usage: node tests/browser/e3b-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const LISTENING = 'dil-koprusu:listening:v1';
const WORDS = 'dil-koprusu:words:v1';
const profile = (level) => JSON.stringify({ version: 1, current: 'en', languages: { en: { level, source: 'self' } } });
// The right answer of question i of track number g (0-based over all English tracks; the E3b tracks are 42–49).
const rightIndex = (g, i) => (g + i * 3 + 1) % 4;
const NEW = ['b2', 'c1'].flatMap((l) => [7, 8, 9, 10].map((n) => `en-${l}-listen-${n}`));

async function open(browser, { viewport = { width: 800, height: 1280 }, seed = {} } = {}) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce' });
  await context.clock.install({ time: new Date('2026-12-28T10:00:00+03:00') });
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

  await check('tile "A1–C1 · 50 dinleme"; every level lists 10 tracks, the new B2 and C1 ones after the old; a visit saves nothing', async () => {
    const { context, page } = await open(browser, { viewport: { width: 360, height: 740 }, seed: { [PROFILE]: profile('C1') } });
    assert((await tid(page, 'listening-tile-note').innerText()) === 'A1–C1 · 50 dinleme', 'tile');
    await tid(page, 'section-listening').click();
    await settled(page);
    for (const level of ['A1', 'A2', 'B1', 'B2', 'C1']) {
      await tid(page, `listening-tab-${level}`).click();
      const ids = await listIds(page);
      assert(ids.length === 10, `${level}: ${ids.length}`);
      if (level === 'B2' || level === 'C1') assert(ids.slice(6).join() === NEW.filter((id) => id.startsWith(`en-${level.toLowerCase()}-`)).join(), ids.join());
    }
    assert(await saved(page, LISTENING) === null && await saved(page, WORDS) === null, 'a visit saves nothing');
    await context.close();
  });

  await check('sample "Should Homework Be Banned?": three speakers, natural first, Yavaş switches, wrong answer red, transcript, word, saved', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B2') } });
    await tid(page, 'section-listening').click();
    await settled(page);
    await tid(page, 'track-en-b2-listen-7').click();
    assert((await tid(page, 'track-counter').innerText()) === 'B2 · Dinleme 7 / 10', 'counter');
    assert((await tid(page, 'track-situation').innerText()).includes('Konuşanlar: Ms Carter, Arda, Lily.'), 'speakers');
    assert((await tid(page, 'button-speed-natural').getAttribute('aria-pressed')) === 'true', 'natural first');
    await page.waitForFunction(() => document.querySelector('[data-testid="audio"]').duration > 80);
    assert(await audioSrc(page) === 'en-b2-listen-7-natural.mp3', 'natural recording');
    await tid(page, 'button-speed-slow').click();
    await page.waitForFunction(() => document.querySelector('[data-testid="audio"]').currentSrc.endsWith('en-b2-listen-7-slow.mp3'));
    const g = 42;
    await answerAll(page, g, true);
    assert((await tid(page, `question-0-option-${(rightIndex(g, 0) + 2) % 4}`).getAttribute('data-state')) === 'wrong', 'red');
    assert((await tid(page, `question-2-option-${rightIndex(g, 2)}`).innerText()).includes('Better planned, shorter homework'), 'right answer');
    await tid(page, 'button-show-transcript').click();
    assert((await page.locator('[data-testid^="sentence-"]').count()) === 26, 'sentences');
    await tid(page, 'gloss-takes-it-into-account').click();
    assert((await tid(page, 'word-panel-meaning').innerText()) === 'hesaba katmak', 'meaning');
    await tid(page, 'button-add-word').click();
    await tid(page, 'button-close-word').click();
    await tid(page, 'button-finish-track').click();
    assert((await tid(page, 'track-done-hero').innerText()).includes('6 sorudan 5 doğru'), 'real score');
    assert(JSON.parse(await saved(page, LISTENING)).tracks['en-b2-listen-7'] === '2026-12-28', 'saved');
    assert(JSON.parse(await saved(page, WORDS)).cards['en-b2-listen-7:takes it into account'], 'card saved');
    await tid(page, 'button-next-track').click();
    assert((await tid(page, 'track-title').innerText()) === 'The Science of Sleep', 'next track');
    await context.close();
  });

  await check('sample "Why Cities Plant Trees": one speaker, 15 sentences; a sentence plays from the transcript; last C1 track ends the list', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('C1') } });
    await tid(page, 'section-listening').click();
    await settled(page);
    await tid(page, 'track-en-c1-listen-8').click();
    assert((await tid(page, 'track-situation').innerText()).includes('Konuşan: Dr Kaplan.'), 'speaker');
    await answerAll(page, 47);
    await tid(page, 'button-show-transcript').click();
    assert((await page.locator('[data-testid^="sentence-"]').count()) === 15, 'sentences');
    await page.waitForFunction(() => document.querySelector('[data-testid="audio"]').duration > 0);
    await tid(page, 'button-sentence-5').click();
    await page.waitForFunction(() => !document.querySelector('[data-testid="audio"]').paused, null, { timeout: 8000 });
    assert((await tid(page, 'sentence-5').getAttribute('data-current')) === 'yes', 'highlighted');
    await tid(page, 'gloss-urban-heat-island').click();
    assert((await tid(page, 'word-panel-meaning').innerText()) === 'kentsel ısı adası', 'meaning');
    await context.close();
  });

  await check('every new track (8): both recordings load, 7+ words open their meaning after the answers; no sideways scrolling on a phone', async () => {
    const { context, page } = await open(browser, { viewport: { width: 360, height: 740 }, seed: { [PROFILE]: profile('B2') } });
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
      await answerAll(page, 42 + i);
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

  await check('level audio box on C1: "10 dinleme, 6 konuşma görevi ve 243 kelimenin sesleri · 275 dosya" (H3: words too)', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('C1') } });
    await tid(page, 'section-listening').click();
    await settled(page);
    assert((await tid(page, 'listening-audio-text').innerText()).startsWith('10 dinleme, 6 konuşma görevi ve 243 kelimenin sesleri · 275 dosya · '), await tid(page, 'listening-audio-text').innerText());
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) and no sideways scrolling on ${label}: C1 list, a new track, transcript, word, done`, async () => {
      const { context, page } = await open(browser, { viewport, seed: { [PROFILE]: profile('C1') } });
      const bad = [];
      const look = async (where) => {
        await settle(page);
        for (const b of await page.evaluate(contrast)) bad.push(`${where}: ${b}`);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (wide > 0) bad.push(`${where}: page ${wide}px too wide`);
      };
      await tid(page, 'section-listening').click();
      await settled(page);
      await look('C1 list');
      await tid(page, 'track-en-c1-listen-9').click();
      await look('C1 track');
      await answerAll(page, 48, true);
      await look('answered questions');
      await tid(page, 'button-show-transcript').click();
      await tid(page, 'gloss-stand-you-in-good-stead').click();
      await look('transcript and long word');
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
