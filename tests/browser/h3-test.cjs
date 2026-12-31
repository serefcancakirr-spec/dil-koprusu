// Stage H3 browser tests: 🔊 next to a word in the story and listening word panels, on the review card and in the deck
// list plays that word's own recording (audio/en/words/<word>.mp3); a file that cannot be loaded shows "Ses açılamadı";
// with the service worker a word played once plays again offline; nothing is saved; no page errors.
// Usage: node tests/browser/h3-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const WORDS = 'dil-koprusu:words:v1';
const profile = (level) => JSON.stringify({ version: 1, current: 'en', languages: { en: { level, source: 'self' } } });
const WORD_FILE = /\/audio\/en\/words\/([a-z0-9-]+)\.mp3$/;

async function open(browser, { seed = {}, serviceWorkers = 'block' } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce', serviceWorkers });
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

/** Taps the button and returns the word file the page then loads (status 200 or 206). */
async function playWord(page, testId) {
  const [response] = await Promise.all([
    page.waitForResponse((r) => WORD_FILE.test(new URL(r.url()).pathname), { timeout: 10000 }),
    tid(page, testId).click(),
  ]);
  assert([200, 206].includes(response.status()), `status ${response.status()}`);
  await page.waitForTimeout(500);
  assert(await tid(page, `${testId}-failed`).count() === 0, 'no failure note');
  return WORD_FILE.exec(new URL(response.url()).pathname)[1];
}

(async () => {
  const browser = await chromium.launch();

  await check('story word panel: 🔊 plays the word itself ("after all", "torn" → tear); nothing is saved', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B1') } });
    await tid(page, 'section-reading').click();
    await settled(page);
    await tid(page, 'button-story-en-b1-last-bus').click();
    await tid(page, 'gloss-after-all').click();
    assert((await tid(page, 'button-word-audio').getAttribute('aria-label')) === 'after all kelimesini dinle', 'label');
    assert(await playWord(page, 'button-word-audio') === 'after-all', 'after all');
    assert(await page.evaluate((k) => localStorage.getItem(k), WORDS) === null, 'nothing saved');
    await page.goto(`${SITE}/#/bolum/en-b2-lighthouse-2`);
    await settled(page);
    await tid(page, 'gloss-torn').click();
    assert(await playWord(page, 'button-word-audio') === 'tear', 'headword of "torn"');
    await context.close();
  });

  await check('listening word panel: 🔊 next to the word after the transcript opens', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1') } });
    await tid(page, 'section-listening').click();
    await settled(page);
    await tid(page, 'track-en-a1-listen-1').click();
    for (let i = 0; await tid(page, `question-${i}-option-0`).count(); i += 1) await tid(page, `question-${i}-option-0`).click();
    await tid(page, 'button-show-transcript').click();
    await tid(page, 'gloss-how-much').click();
    assert(await playWord(page, 'button-word-audio') === 'how-much', 'how much');
    await context.close();
  });

  await check('deck list and review card: 🔊 for every word; the review word plays', async () => {
    const cards = {
      'en-b1-last-bus-1:after all': { added: '2026-12-11', due: '2026-12-12', step: 0 },
      'en-a1-market-1:gets dressed': { added: '2026-12-11', due: '2026-12-14', step: 1 },
    };
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B1'), [WORDS]: JSON.stringify({ version: 1, cards, reviews: { date: '2026-12-11', count: 0 }, days: [] }) } });
    await tid(page, 'section-words').click();
    await settled(page);
    assert(await page.locator('[data-testid^="button-deck-audio-"]').count() === 2, 'two deck buttons');
    assert(await playWord(page, 'button-deck-audio-en-a1-market-1:gets dressed') === 'get-dressed', 'deck word');
    await tid(page, 'button-start-review').click();
    assert(await playWord(page, 'button-review-audio') === 'after-all', 'review word');
    await context.close();
  });

  await check('a word file that cannot be loaded: "Ses açılamadı", the page keeps working', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B1') } });
    await context.route(WORD_FILE, (route) => route.abort());
    await tid(page, 'section-reading').click();
    await settled(page);
    await tid(page, 'button-story-en-b1-last-bus').click();
    await tid(page, 'gloss-after-all').click();
    await tid(page, 'button-word-audio').click();
    await tid(page, 'button-word-audio-failed').waitFor();
    assert((await tid(page, 'button-word-audio-failed').innerText()) === 'Ses açılamadı', 'note');
    await tid(page, 'button-add-word').click();
    assert(await tid(page, 'word-in-deck').count() === 1, 'still works');
    await context.close();
  });

  await check('offline: a word played once plays again from the service worker cache; an unplayed word says "Ses açılamadı"', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B1') }, serviceWorkers: 'allow' });
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null || navigator.serviceWorker.ready.then(() => true), null, { timeout: 15000 });
    await page.reload();
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 15000 });
    await tid(page, 'section-reading').click();
    await settled(page);
    await tid(page, 'button-story-en-b1-last-bus').click();
    await tid(page, 'gloss-after-all').click();
    await playWord(page, 'button-word-audio');
    await page.waitForFunction(async () => !!(await caches.match(new URL('audio/en/words/after-all.mp3', document.baseURI).href)), null, { timeout: 10000 });
    await tid(page, 'button-close-word').click();
    await context.setOffline(true);
    await tid(page, 'gloss-after-all').click();
    await tid(page, 'button-word-audio').click();
    await page.waitForTimeout(1500);
    assert(await tid(page, 'button-word-audio-failed').count() === 0, 'cached word plays offline');
    await tid(page, 'button-close-word').click();
    const other = page.locator('[data-testid^="gloss-"]').nth(3);
    await other.click();
    await tid(page, 'button-word-audio').click();
    await tid(page, 'button-word-audio-failed').waitFor({ timeout: 10000 });
    await context.setOffline(false);
    await context.close();
  });

  await check('no page errors', async () => {
    assert(errors.length === 0, errors.join(' / '));
  });

  await browser.close();
  report('h3-test');
})();
