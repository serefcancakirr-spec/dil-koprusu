// Stage F1a browser tests: the "Oyunlar" tile and page; "Kelime eşleştirme" in two columns (a wrong pick shakes and nothing
// is lost, a right one stays green, the end shows the words and "Desteme ekle") and as memory cards; "Destem" opens with
// 6 deck words; playing saves nothing; readable text (WCAG AA) and no sideways scrolling on tablet and phone.
// Usage: node tests/browser/f1a-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const WORDS = 'dil-koprusu:words:v1';
const profile = JSON.stringify({ version: 1, current: 'en', languages: { en: { level: 'A2', source: 'self' } } });
const DECK_IDS = ['menu', 'chicken', 'rice', 'sauce', 'vegetable', 'drink'].map((k) => `en-a1-listen-1:${k}`);
const deck = JSON.stringify({ version: 1, cards: Object.fromEntries(DECK_IDS.map((id) => [id, { added: '2026-12-28', due: '2026-12-31', step: 1 }])), reviews: { date: '2026-12-28', count: 0 }, days: [] });

async function open(browser, address, seed = {}, viewport = { width: 360, height: 740 }) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce' });
  await context.clock.install({ time: new Date('2026-12-30T10:00:00+03:00') });
  await context.addInitScript((pairs) => {
    if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); for (const [k, v] of pairs) localStorage.setItem(k, v); }
  }, Object.entries({ [PROFILE]: profile, ...seed }));
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(`${SITE}/${address}`);
  await page.waitForSelector('[data-testid="app-name"]');
  return { context, page };
}
const stored = (page) => page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])));

/** Finds the meaning column place of the word in the left column place i. */
async function partner(page, i) {
  const id = await tid(page, `match-en-${i}`).getAttribute('data-word');
  for (let j = 0; j < 6; j += 1) if ((await tid(page, `match-tr-${j}`).getAttribute('data-word')) === id) return j;
  throw new Error('no partner');
}

(async () => {
  const browser = await chromium.launch();

  await check('home shows the "Oyunlar" tile; the page opens on the learner’s level, two columns first; Destem waits for 6 words', async () => {
    const { context, page } = await open(browser, '#/');
    assert((await tid(page, 'games-tile-note').innerText()) === '4 oyun · süre yok, puan yok', await tid(page, 'games-tile-note').innerText());
    await tid(page, 'section-games').click();
    await settled(page);
    await tid(page, 'games-page').waitFor();
    assert(page.url().endsWith('#/oyunlar'), page.url());
    assert(await tid(page, 'button-mode-columns').getAttribute('aria-pressed') === 'true', 'columns first');
    assert(await tid(page, 'button-source-A2').getAttribute('aria-pressed') === 'true', 'learner level');
    assert(await tid(page, 'button-source-deck').isDisabled(), 'deck closed');
    assert((await tid(page, 'game-source-note').innerText()).includes('en az 6 farklı kelime'), 'deck note');
    assert(await tid(page, 'game-sentence').isVisible(), 'Cümle kur card (F1b)');
    await context.close();
  });

  await check('two columns: a wrong pick shakes and is told kindly, right picks stay green, the end lists the words; nothing saved', async () => {
    const { context, page } = await open(browser, '#/oyunlar');
    const before = await stored(page);
    await tid(page, 'button-play-match').click();
    await tid(page, 'match-columns').waitFor();
    assert(page.url().endsWith('#/eslestir/A2'), page.url());
    assert((await tid(page, 'match-source').innerText()).startsWith('A2 · İki sütun'), 'source line');
    const j0 = await partner(page, 0);
    await tid(page, 'match-en-0').click();
    assert(await tid(page, 'match-en-0').getAttribute('aria-pressed') === 'true', 'picked');
    assert((await tid(page, 'game-message').innerText()).includes('Şimdi Türkçesine dokun'), 'hint');
    await tid(page, `match-tr-${(j0 + 1) % 6}`).click();
    assert((await tid(page, `match-tr-${(j0 + 1) % 6}`).getAttribute('class')).includes('game-shake'), 'shake');
    assert((await tid(page, 'game-message').innerText()) === 'Olmadı, bir daha dene.', 'kind message');
    assert((await tid(page, 'game-progress').innerText()) === '0 / 6 eşleşme', 'nothing lost');
    for (let i = 0; i < 6; i += 1) {
      const j = await partner(page, i);
      await tid(page, `match-tr-${j}`).click(); // the meaning first works too
      await tid(page, `match-en-${i}`).click();
      if (i < 5) {
        assert((await tid(page, 'game-progress').innerText()) === `${i + 1} / 6 eşleşme`, `progress ${i + 1}`);
        assert(await tid(page, `match-en-${i}`).isDisabled(), 'stays found');
        assert((await tid(page, 'game-message').innerText()).startsWith('Doğru!'), 'right');
      }
    }
    await tid(page, 'match-done').waitFor();
    assert((await tid(page, 'match-done-hero').innerText()).includes('6 kelimenin hepsini eşleştirdin'), 'done');
    assert(await tid(page, 'match-words').locator('li').count() === 6, '6 words');
    assert(await stored(page) === before, 'playing saved nothing');
    await context.close();
  });

  await check('"Desteme ekle" saves the word in the deck; "Yeni tur" starts another round; a refresh starts a new round too', async () => {
    const { context, page } = await open(browser, '#/eslestir/A1');
    await tid(page, 'match-columns').waitFor();
    const first = await tid(page, 'match-en-0').getAttribute('data-word');
    for (let i = 0; i < 6; i += 1) { const j = await partner(page, i); await tid(page, `match-en-${i}`).click(); await tid(page, `match-tr-${j}`).click(); }
    await tid(page, 'match-done').waitFor();
    await tid(page, `button-match-add-${first}`).click();
    await tid(page, `match-in-deck-${first}`).waitFor();
    const saved = JSON.parse(await page.evaluate((k) => localStorage.getItem(k), WORDS));
    assert(Object.keys(saved.cards).join() === first, JSON.stringify(saved.cards));
    await tid(page, 'button-match-add-all').click();
    assert(Object.keys(JSON.parse(await page.evaluate((k) => localStorage.getItem(k), WORDS)).cards).length === 6, 'all six');
    await tid(page, 'button-match-again').click();
    await tid(page, 'match-columns').waitFor();
    assert((await tid(page, 'game-progress').innerText()) === '0 / 6 eşleşme', 'new round');
    await page.reload();
    await tid(page, 'match-columns').waitFor();
    assert((await tid(page, 'game-progress').innerText()) === '0 / 6 eşleşme', 'refresh: a new round');
    await context.close();
  });

  await check('memory cards: 12 closed cards; a wrong pair turns back over; a right pair stays open; the round ends', async () => {
    const { context, page } = await open(browser, '#/oyunlar');
    await tid(page, 'button-mode-memory').click();
    await tid(page, 'button-source-B2').click();
    await tid(page, 'button-play-match').click();
    await tid(page, 'match-memory').waitFor();
    assert(page.url().endsWith('#/hafiza/B2'), page.url());
    const cards = [];
    for (let i = 0; i < 12; i += 1) cards.push({ i, word: await tid(page, `memory-card-${i}`).getAttribute('data-word'), side: await tid(page, `memory-card-${i}`).getAttribute('data-side') });
    assert((await tid(page, 'memory-card-0').innerText()).trim() === '?', 'closed');
    const a = cards[0];
    const wrong = cards.find((c) => c.word !== a.word && c.side !== a.side);
    await tid(page, `memory-card-${a.i}`).click();
    await tid(page, `memory-card-${wrong.i}`).click();
    assert((await tid(page, 'game-message').innerText()) === 'Olmadı, bir daha dene.', 'wrong');
    await page.clock.runFor(1500);
    await page.waitForFunction(() => document.querySelector('[data-testid="memory-card-0"]').textContent.trim() === '?');
    for (const c of cards.filter((x) => x.side === 'en')) {
      const m = cards.find((x) => x.word === c.word && x.side === 'tr');
      await tid(page, `memory-card-${c.i}`).click();
      await tid(page, `memory-card-${m.i}`).click();
      if (!(await tid(page, 'match-done').count())) assert(await tid(page, `memory-card-${c.i}`).isDisabled(), 'stays open');
    }
    await tid(page, 'match-done').waitFor();
    await context.close();
  });

  await check('"Destem" opens with 6 deck words and plays them', async () => {
    const { context, page } = await open(browser, '#/oyunlar', { [WORDS]: deck });
    assert(!(await tid(page, 'button-source-deck').isDisabled()), 'deck open');
    await tid(page, 'button-source-deck').click();
    assert((await tid(page, 'game-source-note').innerText()).includes('6 kelimeyle'), 'deck note');
    await tid(page, 'button-play-match').click();
    await tid(page, 'match-columns').waitFor();
    assert(page.url().endsWith('#/eslestir/deste'), page.url());
    const ids = [];
    for (let i = 0; i < 6; i += 1) ids.push(await tid(page, `match-en-${i}`).getAttribute('data-word'));
    assert(ids.sort().join() === [...DECK_IDS].sort().join(), ids.join());
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) and no sideways scrolling on ${label}: games page, columns with picks, memory, the end`, async () => {
      const { context, page } = await open(browser, '#/oyunlar', {}, viewport);
      await page.evaluate(() => document.fonts.ready);
      const bad = [];
      const look = async (name) => {
        for (const b of await page.evaluate(contrast)) bad.push(`${name}: ${b}`);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (wide > 0) bad.push(`${name}: ${wide}px too wide`);
      };
      await look('games');
      await tid(page, 'button-source-C1').click();
      await tid(page, 'button-play-match').click();
      await tid(page, 'match-columns').waitFor();
      const j = await partner(page, 0);
      await tid(page, 'match-en-0').click(); await tid(page, `match-tr-${j}`).click();
      await tid(page, 'match-en-1').click();
      await look('columns');
      for (let i = 1; i < 6; i += 1) { const k = await partner(page, i); if (i > 1) await tid(page, `match-en-${i}`).click(); await tid(page, `match-tr-${k}`).click(); }
      await tid(page, 'match-done').waitFor();
      await look('done');
      await page.goto(`${SITE}/#/hafiza/C1`);
      await tid(page, 'match-memory').waitFor();
      await tid(page, 'memory-card-0').click(); await tid(page, 'memory-card-1').click();
      await look('memory');
      assert(!bad.length, bad.join(' / '));
      await context.close();
    });
  }

  await check('no page errors', async () => { assert(!errors.length, errors.join(' | ')); });
  await browser.close();
  report();
})();
