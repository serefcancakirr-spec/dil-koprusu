// Stage F1b browser tests: "Cümle kur" on the Oyunlar page (learner's level first); tapping words builds the sentence,
// a placed word goes back on a tap; "Kontrol et" marks right places green and wrong ones orange with a kind hint;
// "Tekrar dene" keeps the right start; "İlk kelimeyi göster" and "Cevabı göster"; 5 sentences then the list;
// nothing saved; readable text (WCAG AA) and no sideways scrolling on tablet and phone.
// Usage: node tests/browser/f1b-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const profile = JSON.stringify({ version: 1, current: 'en', languages: { en: { level: 'B1', source: 'self' } } });

async function open(browser, address, viewport = { width: 360, height: 740 }) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce' });
  await context.clock.install({ time: new Date('2026-12-30T10:00:00+03:00') });
  await context.addInitScript((p) => {
    if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('dil-koprusu:profile:v1', p); }
  }, profile);
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(`${SITE}/${address}`);
  await page.waitForSelector('[data-testid="app-name"]');
  return { context, page };
}
const stored = (page) => page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])));

/** The words still to place. */
async function chipsLeft(page) {
  return page.locator('[data-testid^="sentence-chip-"]').evaluateAll((els) => els.map((e) => ({ id: e.dataset.testid, word: e.dataset.word })));
}
/** Builds the sentence right place by place: tries each word, checks, and keeps it when its place turns green. */
async function solve(page) {
  const total = (await chipsLeft(page)).length + await page.locator('[data-testid^="sentence-placed-"]').count();
  for (let i = await page.locator('[data-testid^="sentence-placed-"]').count(); i < total; i += 1) {
    const left = await chipsLeft(page);
    let ok = false;
    for (const c of left) {
      await tid(page, c.id).click();
      const rest = await chipsLeft(page);
      for (const r of rest) await tid(page, r.id).click();
      await tid(page, 'button-sentence-check').click();
      const st = await tid(page, `sentence-placed-${i}`).getAttribute('data-state');
      const done = await tid(page, 'button-sentence-next').count();
      if (done) return;
      await tid(page, 'button-sentence-retry').click();
      if (st === 'ok') { ok = true; break; }
      // take the wrong word back if it stayed
      while (await page.locator('[data-testid^="sentence-placed-"]').count() > i) await tid(page, `sentence-placed-${i}`).click();
    }
    assert(ok, `no word fits place ${i}`);
  }
}

(async () => {
  const browser = await chromium.launch();

  await check('the Oyunlar page shows "Cümle kur" on the learner’s level; Oyna opens #/cumle-kur/B1 with a Turkish sentence', async () => {
    const { context, page } = await open(browser, '#/');
    assert((await tid(page, 'games-tile-note').innerText()) === '4 oyun · süre yok, puan yok', 'tile');
    await tid(page, 'section-games').click();
    await settled(page);
    assert(await tid(page, 'button-sentence-level-B1').getAttribute('aria-pressed') === 'true', 'learner level');
    await tid(page, 'button-sentence-level-A2').click();
    await tid(page, 'button-play-sentence').click();
    await tid(page, 'sentence-game').waitFor();
    assert(page.url().endsWith('#/cumle-kur/A2'), page.url());
    assert((await tid(page, 'sentence-counter').innerText()) === 'A2 · Cümle 1 / 5', 'counter');
    assert((await tid(page, 'sentence-tr').innerText()).length > 3, 'Turkish');
    assert(await tid(page, 'button-sentence-check').isDisabled(), 'check waits for all words');
    await context.close();
  });

  await check('a tap puts a word in, a tap on it takes it back; a wrong order is marked kindly; Tekrar dene keeps the right start', async () => {
    const { context, page } = await open(browser, '#/cumle-kur/A1');
    await tid(page, 'sentence-game').waitFor();
    const chips = await chipsLeft(page);
    await tid(page, chips[0].id).click();
    assert(await tid(page, 'sentence-placed-0').innerText() === chips[0].word, 'placed');
    await tid(page, 'sentence-placed-0').click();
    assert(await page.locator('[data-testid^="sentence-placed-"]').count() === 0, 'taken back');
    // The mixed order is never the right one, so putting the words as mixed is wrong.
    for (const c of chips) await tid(page, c.id).click();
    await tid(page, 'button-sentence-check').click();
    const states = await page.locator('[data-testid^="sentence-placed-"]').evaluateAll((els) => els.map((e) => e.dataset.state));
    assert(states.includes('bad'), states.join());
    const msg = await tid(page, 'game-message').innerText();
    assert(msg.startsWith('Neredeyse oldu!') || msg.startsWith('Olmadı.'), msg);
    const prefix = states.indexOf('bad');
    await tid(page, 'button-sentence-retry').click();
    assert(await page.locator('[data-testid^="sentence-placed-"]').count() === prefix, 'right start kept');
    await context.close();
  });

  await check('"İlk kelimeyi göster" puts the first word (fixed); "Cevabı göster" shows the sentence and goes on', async () => {
    const { context, page } = await open(browser, '#/cumle-kur/C1');
    await tid(page, 'sentence-game').waitFor();
    await tid(page, 'button-sentence-first').click();
    assert(await tid(page, 'sentence-placed-0').getAttribute('data-state') === 'fixed', 'fixed');
    assert(await tid(page, 'sentence-placed-0').isDisabled(), 'cannot take back');
    assert((await tid(page, 'button-sentence-first').innerText()) === 'Bir kelime daha göster', 'one more');
    for (const c of await chipsLeft(page)) await tid(page, c.id).click();
    await tid(page, 'button-sentence-check').click();
    if (!(await tid(page, 'button-sentence-next').count())) {
      await tid(page, 'button-sentence-show').click();
      assert((await tid(page, 'game-message').innerText()).startsWith('Doğru cümle bu'), 'shown');
    }
    await tid(page, 'button-sentence-next').click();
    assert((await tid(page, 'sentence-counter').innerText()) === 'C1 · Cümle 2 / 5', 'next');
    await context.close();
  });

  await check('building 5 sentences right ends the round with the sentences, their Turkish and topic; nothing saved', async () => {
    const { context, page } = await open(browser, '#/cumle-kur/B1');
    await tid(page, 'sentence-game').waitFor();
    const before = await stored(page);
    for (let n = 0; n < 5; n += 1) {
      await solve(page);
      assert((await tid(page, 'game-message').innerText()) === 'Doğru! Cümle tamam.', 'right');
      await tid(page, 'button-sentence-next').click();
    }
    await tid(page, 'sentence-done').waitFor();
    assert((await tid(page, 'sentence-done-hero').innerText()).includes('5 cümlenin hepsini kurdun'), 'done');
    assert(await tid(page, 'sentence-list').locator('li').count() === 5, '5 sentences');
    assert((await tid(page, 'sentence-list').innerText()).includes('Konu:'), 'topic');
    assert(await stored(page) === before, 'nothing saved');
    await tid(page, 'button-sentence-again').click();
    assert((await tid(page, 'sentence-counter').innerText()) === 'B1 · Cümle 1 / 5', 'new round');
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) and no sideways scrolling on ${label}: games page, a checked sentence, the end`, async () => {
      const { context, page } = await open(browser, '#/oyunlar', viewport);
      await page.evaluate(() => document.fonts.ready);
      const bad = [];
      const look = async (name) => {
        for (const b of await page.evaluate(contrast)) bad.push(`${name}: ${b}`);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (wide > 0) bad.push(`${name}: ${wide}px too wide`);
      };
      await look('games');
      await page.goto(`${SITE}/#/cumle-kur/C1`);
      await tid(page, 'sentence-game').waitFor();
      await tid(page, 'button-sentence-first').click();
      for (const c of await chipsLeft(page)) await tid(page, c.id).click();
      await tid(page, 'button-sentence-check').click();
      await look('checked');
      for (let n = 0; n < 5; n += 1) {
        if (!(await tid(page, 'button-sentence-next').count())) {
          if (!(await tid(page, 'button-sentence-show').count())) {
            for (const c of await chipsLeft(page)) await tid(page, c.id).click();
            await tid(page, 'button-sentence-check').click();
          }
          if (await tid(page, 'button-sentence-show').count()) await tid(page, 'button-sentence-show').click();
        }
        if (n === 0) await look('shown');
        await tid(page, 'button-sentence-next').click();
      }
      await tid(page, 'sentence-done').waitFor();
      await look('done');
      assert(!bad.length, bad.join(' / '));
      await context.close();
    });
  }

  await check('no page errors', async () => { assert(!errors.length, errors.join(' | ')); });
  await browser.close();
  report();
})();
