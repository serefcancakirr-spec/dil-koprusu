// Stage D5a browser tests: English A1–A2 listening (12 tracks, recordings at two speeds; D5b adds B1–B2). Home tile, level tabs, the
// approved sample (play, speed, questions, transcript, one-sentence play, a word to the deck, finish saves), a listening
// word in the review, every track, unreadable saved data, readable text and no sideways scrolling.
// Usage: node tests/browser/d5a-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const WORDS = 'dil-koprusu:words:v1';
const LISTENING = 'dil-koprusu:listening:v1';
const profile = (level) => JSON.stringify({ version: 1, current: 'en', languages: { en: { level, source: 'self' } } });
// The right answer of question i of track number g (0-based over all English tracks; A2 starts at 6) is at (g + 3i + 1) % 4.
const rightIndex = (g, i) => (g + i * 3 + 1) % 4;
const IDS = [1, 2, 3, 4, 5, 6].map((n) => `en-a1-listen-${n}`).concat([1, 2, 3, 4, 5, 6].map((n) => `en-a2-listen-${n}`));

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
const audioState = (page) => page.evaluate(() => {
  const a = document.querySelector('[data-testid="audio"]');
  return { time: a.currentTime, paused: a.paused, src: a.currentSrc.split('/').pop(), duration: a.duration };
});
async function answerAll(page, g, wrongFirst = false) {
  // Stage E8: every question on the page (6 at A1–B1, 3 at B2–C1 until E8b).
  for (let i = 0; await tid(page, `question-${i}-option-0`).count(); i += 1) await tid(page, `question-${i}-option-${wrongFirst && i === 0 ? (rightIndex(g, i) + 2) % 4 : rightIndex(g, i)}`).click();
}

(async () => {
  const browser = await chromium.launch();

  await check('A2 learner: tile "A1–C1 · 50 dinleme", list opens on A2 with 6 tracks, no "later" note; a visit saves nothing', async () => {
    const { context, page } = await open(browser, { viewport: { width: 360, height: 740 }, seed: { [PROFILE]: profile('A2') } });
    assert((await tid(page, 'listening-tile-note').innerText()) === 'A1–C1 · 50 dinleme', 'tile');
    assert((await tid(page, 'coming-soon').innerText()).includes('Bugün ne çalışmak istersin?'), 'section text');
    await tid(page, 'section-listening').click();
    await settled(page);
    assert((await tid(page, 'listening-tab-A2').getAttribute('aria-selected')) === 'true', 'A2 selected');
    const ids = await page.locator('[data-testid^="track-en-"]').evaluateAll((els) => els.map((e) => e.dataset.testid));
    assert(ids.length === 10 && ids.slice(0, 6).join() === IDS.slice(6).map((id) => `track-${id}`).join(), ids.join()); // E3a adds 7–10
    assert(!(await tid(page, 'listening-later-note').count()), 'no later note: every level is open');
    assert(await saved(page, LISTENING) === null && await saved(page, WORDS) === null, 'a visit saves nothing');
    await context.close();
  });

  await check('sample "Lunch at the Canteen": plays (slow first), Doğal switches the recording, transcript only after the answers', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1') } });
    await tid(page, 'section-listening').click();
    await settled(page);
    await tid(page, 'track-en-a1-listen-1').click();
    assert((await tid(page, 'track-counter').innerText()) === 'A1 · Dinleme 1 / 10', 'counter');
    assert((await tid(page, 'track-situation').innerText()).includes('Konuşanlar: Mrs Green, Deniz.'), 'speakers');
    assert((await tid(page, 'button-speed-slow').getAttribute('aria-pressed')) === 'true', 'slow first');
    await page.waitForFunction(() => document.querySelector('[data-testid="audio"]').duration > 40);
    assert((await tid(page, 'audio-time').innerText()).replace(/\s+/g, ' ') === '0:00 0:47', await tid(page, 'audio-time').innerText());
    await tid(page, 'button-play').click();
    await page.waitForFunction(() => document.querySelector('[data-testid="audio"]').currentTime > 1, null, { timeout: 8000 });
    assert((await tid(page, 'button-play').getAttribute('aria-label')) === 'Durdur', 'pause label');
    await tid(page, 'button-speed-natural').click();
    await page.waitForFunction(() => document.querySelector('[data-testid="audio"]').currentSrc.endsWith('en-a1-listen-1-natural.mp3'));
    await page.waitForFunction(() => !document.querySelector('[data-testid="audio"]').paused, null, { timeout: 8000 });
    await tid(page, 'button-play').click();
    assert((await audioState(page)).paused, 'paused');
    const before = (await audioState(page)).time;
    await tid(page, 'button-back5').click();
    assert((await audioState(page)).time <= Math.max(0, before - 4.9), 'back 5 seconds');
    assert(!(await tid(page, 'button-show-transcript').count()) && await tid(page, 'finish-hint').isVisible(), 'no transcript before the answers');
    await context.close();
  });

  await check('sample: wrong answer red with the explanation; transcript, one sentence plays and stops; a word to the deck; finish saves', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1') } });
    await tid(page, 'section-listening').click();
    await settled(page);
    await tid(page, 'track-en-a1-listen-1').click();
    const g = 0;
    await answerAll(page, g, true);
    assert((await tid(page, `question-0-option-${(rightIndex(g, 0) + 2) % 4}`).getAttribute('data-state')) === 'wrong', 'red');
    assert((await tid(page, `question-0-option-${rightIndex(g, 0)}`).innerText()).includes('He doesn’t like tomatoes.'), 'right answer');
    assert((await tid(page, 'question-2-explanation').innerText()).includes('So that’s five pounds'), 'explanation');
    await tid(page, 'button-show-transcript').click();
    assert((await page.locator('[data-testid^="sentence-"]').count()) === 19, 'sentences');
    assert((await tid(page, 'transcript').innerText()).includes('Mrs Green'), 'speaker names');
    await page.waitForFunction(() => document.querySelector('[data-testid="audio"]').duration > 0);
    await tid(page, 'button-sentence-5').click();
    await page.waitForFunction(() => !document.querySelector('[data-testid="audio"]').paused, null, { timeout: 8000 });
    assert((await tid(page, 'sentence-5').getAttribute('data-current')) === 'yes', 'highlighted');
    await page.waitForFunction(() => document.querySelector('[data-testid="audio"]').paused, null, { timeout: 10000 });
    const t = (await audioState(page)).time;
    assert(t > 16.85 && t < 17.3, `stopped at the end of sentence 6, 14.07–16.89 s in the slow recording (${t})`);
    await tid(page, 'gloss-how-much').click();
    assert((await tid(page, 'word-panel-meaning').innerText()) === '… ne kadar? (fiyat)', 'meaning');
    await tid(page, 'button-add-word').click();
    assert(await tid(page, 'word-in-deck').isVisible(), 'in deck');
    await tid(page, 'button-close-word').click();
    await tid(page, 'button-finish-track').click();
    assert((await tid(page, 'track-done-hero').innerText()).includes('6 sorudan 5 doğru'), 'real score');
    assert((await tid(page, 'week-title').innerText()) === 'Bu hafta 1 gün çalıştın', 'week');
    assert(JSON.parse(await saved(page, LISTENING)).tracks['en-a1-listen-1'] === '2026-12-12', 'saved');
    assert(JSON.parse(await saved(page, WORDS)).cards['en-a1-listen-1:How much'], 'card saved');
    await tid(page, 'button-next-track').click();
    assert((await tid(page, 'track-title').innerText()) === 'A Message from Mum', 'next track');
    await tid(page, 'button-track-back').click();
    assert((await tid(page, 'track-en-a1-listen-1').getAttribute('data-done')) === 'yes', 'done in the list');
    await tid(page, 'button-listening-back').click();
    assert((await tid(page, 'listening-tile-note').innerText()) === 'A1–C1 · 50 dinleme · 1 bitti', 'tile count');
    await context.close();
  });

  await check('a listening word in the review shows its sentence and "Dinleme" as the source', async () => {
    const cards = { 'en-a2-listen-6:Shall we': { added: '2026-12-11', due: '2026-12-12', step: 0 } };
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A2'), [WORDS]: JSON.stringify({ version: 1, cards, reviews: { date: '2026-12-11', count: 0 }, days: [] }) } });
    await tid(page, 'section-words').click();
    await settled(page);
    await tid(page, 'button-start-review').click();
    assert((await tid(page, 'review-word').innerText()) === 'shall we', 'word');
    assert((await tid(page, 'review-sentence').innerText()).includes('meet in front of the library at two?'), 'sentence');
    assert((await tid(page, 'review-source').innerText()) === 'Weekend Plans · Dinleme', 'source');
    await context.close();
  });

  await check('every track: both recordings load, its words open their meaning after the answers; no sideways scrolling on a phone', async () => {
    const { context, page } = await open(browser, { viewport: { width: 360, height: 740 }, seed: { [PROFILE]: profile('A1') } });
    await tid(page, 'section-listening').click();
    await settled(page);
    const bad = [];
    for (const [g, id] of IDS.entries()) {
      if (g === 6) await tid(page, 'listening-tab-A2').click();
      await tid(page, `track-${id}`).click();
      for (const speed of ['slow', 'natural']) {
        const status = await page.evaluate((u) => fetch(u).then((r) => `${r.status} ${r.headers.get('content-type')}`), `${SITE}/audio/en/${id}-${speed}.mp3`);
        if (!status.startsWith('200 audio/mpeg')) bad.push(`${id}-${speed}: ${status}`);
      }
      await answerAll(page, g);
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

  await check('unreadable listening data: a note, finishing works for the visit, the saved value is left alone', async () => {
    const bad = '{"version":9}';
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1'), [LISTENING]: bad } });
    await tid(page, 'section-listening').click();
    await settled(page);
    assert(await tid(page, 'listening-unreadable-note').isVisible(), 'note');
    await tid(page, 'track-en-a1-listen-2').click();
    await answerAll(page, 1);
    await tid(page, 'button-finish-track').click();
    assert(await saved(page, LISTENING) === bad, 'left alone');
    await tid(page, 'button-done-tracks').click();
    assert((await tid(page, 'track-en-a1-listen-2').getAttribute('data-done')) === 'yes', 'kept in memory');
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) and no sideways scrolling on ${label}: list, track, answers, transcript, word, done`, async () => {
      const { context, page } = await open(browser, { viewport, seed: { [PROFILE]: profile('A2') } });
      const bad = [];
      const look = async (where) => {
        await settle(page);
        for (const b of await page.evaluate(contrast)) bad.push(`${where}: ${b}`);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (wide > 0) bad.push(`${where}: page ${wide}px too wide`);
      };
      await look('home');
      await tid(page, 'section-listening').click();
      await settled(page);
      await look('A2 list');
      await tid(page, 'track-en-a2-listen-2').click();
      await look('track');
      const g = 7;
      await tid(page, `question-0-option-${(rightIndex(g, 0) + 1) % 4}`).click();
      await tid(page, `question-1-option-${rightIndex(g, 1)}`).click();
      for (let i = 2; await tid(page, `question-${i}-option-0`).count(); i += 1) await tid(page, `question-${i}-option-${rightIndex(g, i)}`).click(); // Stage E8: 6 questions
      await look('answered questions');
      await tid(page, 'button-show-transcript').click();
      await tid(page, 'button-sentence-2').click();
      await tid(page, 'gloss-fully-booked').click();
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
