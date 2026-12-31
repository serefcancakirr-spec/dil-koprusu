// Stage F2 browser tests: "Dinle ve yaz" on the Oyunlar page (learner's level first); "Dinle" plays only that sentence of
// the recording (slow first, "Doğal" switches the recording); typing with no autocorrect; right (case does not matter),
// close and wrong answers with kind messages; hints (first letters, Turkish, the answer); "Desteme ekle" only on a tap;
// 5 sentences then the list; nothing else saved; readable text (WCAG AA) and no sideways scrolling on tablet and phone.
// Usage: node tests/browser/f2-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const WORDS = 'dil-koprusu:words:v1';
const profile = JSON.stringify({ version: 1, current: 'en', languages: { en: { level: 'A2', source: 'self' } } });

async function open(browser, address, viewport = { width: 360, height: 740 }, options = {}) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce', ...(options.noHelper ? { serviceWorkers: 'block' } : {}) });
  await context.addInitScript((p) => {
    if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('dil-koprusu:profile:v1', p); }
  }, profile);
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  if (options.failFirstAudio) {
    let failed = false;
    await page.route('**/audio/**', (route) => {
      if (failed) return route.continue();
      failed = true;
      return route.abort('connectionreset');
    });
  }
  await page.goto(`${SITE}/${address}`);
  await page.waitForSelector('[data-testid="app-name"]');
  if (options.helperReady) {
    // As on every visit after the first: the offline helper already looks after the page (and its recordings).
    await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 20000 });
    await page.reload();
    await page.waitForSelector('[data-testid="app-name"]');
  }
  return { context, page };
}
const stored = (page) => page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])));
/** Tries once (wrong), then "Cevabı göster": returns the missing word. */
async function answerOf(page) {
  await tid(page, 'dictation-input').fill('qqqqqqqq');
  await tid(page, 'button-dictation-check').click();
  await tid(page, 'button-dictation-show').click();
  return (await tid(page, 'dictation-answer').innerText()).trim();
}

(async () => {
  const browser = await chromium.launch();

  await check('the Oyunlar page shows "Dinle ve yaz" on the learner’s level; Oyna opens #/dinle-yaz/A2', async () => {
    const { context, page } = await open(browser, '#/');
    assert((await tid(page, 'games-tile-note').innerText()) === '4 oyun · süre yok, puan yok', 'tile');
    await tid(page, 'section-games').click();
    await settled(page);
    assert(await tid(page, 'button-dictation-level-A2').getAttribute('aria-pressed') === 'true', 'learner level');
    await tid(page, 'button-play-dictation').click();
    await tid(page, 'dictation-game').waitFor();
    assert(page.url().endsWith('#/dinle-yaz/A2'), page.url());
    assert((await tid(page, 'dictation-counter').innerText()) === 'A2 · Cümle 1 / 5', 'counter');
    const input = tid(page, 'dictation-input');
    for (const [a, v] of [['autocorrect', 'off'], ['autocapitalize', 'off'], ['spellcheck', 'false'], ['autocomplete', 'off']]) {
      assert(await input.getAttribute(a) === v, `${a}=${v}`);
    }
    await context.close();
  });

  await check('"Dinle" plays only that sentence (slow first) and stops at its end; "Doğal" switches the recording', async () => {
    const { context, page } = await open(browser, '#/dinle-yaz/A1', undefined, { helperReady: true });
    await tid(page, 'dictation-game').waitFor();
    await tid(page, 'button-dictation-play').click();
    await page.waitForFunction(() => !document.querySelector('[data-testid="dictation-audio"]').paused, null, { timeout: 8000 });
    const [now, start] = await page.evaluate(() => { const a = document.querySelector('[data-testid="dictation-audio"]'); return [a.currentTime, Number(a.dataset.start)]; });
    assert(now >= start - 0.05 && now < start + 1.5, `starts at its sentence (${start} s): ${now}`);
    const src = await page.evaluate(() => document.querySelector('[data-testid="dictation-audio"]').currentSrc);
    assert(/en-a1-listen-\d+-slow\.mp3$/.test(src), src);
    await page.waitForFunction(() => document.querySelector('[data-testid="dictation-audio"]').paused, null, { timeout: 20000 });
    const [t, end, d] = await page.evaluate(() => { const a = document.querySelector('[data-testid="dictation-audio"]'); return [a.currentTime, Number(a.dataset.end), a.duration]; });
    // The last sentence of a recording ends with the file.
    assert(t >= Math.min(end, d) - 0.15 && t < end + 0.4, `stopped at the end of its sentence (${end} s of ${d}): ${t}`);
    assert((await tid(page, 'button-dictation-play').innerText()).includes('Bir daha dinle'), 'again');
    await tid(page, 'button-dictation-natural').click();
    await tid(page, 'button-dictation-play').click();
    await page.waitForFunction(() => document.querySelector('[data-testid="dictation-audio"]').currentSrc.endsWith('-natural.mp3'));
    await page.waitForFunction(() => !document.querySelector('[data-testid="dictation-audio"]').paused, null, { timeout: 8000 });
    await context.close();
  });

  await check('when a recording cannot be loaded the page says so, and "Bir daha dinle" loads it again and plays the sentence', async () => {
    const { context, page } = await open(browser, '#/dinle-yaz/A2', undefined, { noHelper: true, failFirstAudio: true });
    await tid(page, 'dictation-game').waitFor();
    await tid(page, 'button-dictation-play').click();
    await tid(page, 'dictation-audio-failed').waitFor({ timeout: 8000 });
    await tid(page, 'button-dictation-play').click();
    await page.waitForFunction(() => { const a = document.querySelector('[data-testid="dictation-audio"]'); return !a.error && !a.paused; }, null, { timeout: 8000 });
    assert(!(await tid(page, 'dictation-audio-failed').count()), 'note gone');
    const [now, start] = await page.evaluate(() => { const a = document.querySelector('[data-testid="dictation-audio"]'); return [a.currentTime, Number(a.dataset.start)]; });
    assert(now >= start - 0.05 && now < start + 1.5, `its sentence (${start} s): ${now}`);
    await context.close();
  });

  await check('wrong and close answers get kind messages; hints show letters; the right word in capitals counts; nothing saved', async () => {
    const { context, page } = await open(browser, '#/dinle-yaz/B1');
    await tid(page, 'dictation-game').waitFor();
    const before = await stored(page);
    await tid(page, 'button-dictation-check').click();
    assert((await tid(page, 'game-message').innerText()) === 'Önce duyduğun kelimeyi yaz.', 'empty');
    assert(!(await tid(page, 'button-dictation-show').count()), 'no answer before trying');
    // Find the word: show it on sentence 1, then use sentence 2 for the real checks.
    const first = await answerOf(page);
    assert((await tid(page, 'game-message').innerText()).includes(first), 'shown message');
    assert((await tid(page, 'dictation-speaker').innerText()).startsWith('Konuşan:'), 'speaker');
    await tid(page, 'button-dictation-next').click();
    assert((await tid(page, 'dictation-counter').innerText()) === 'B1 · Cümle 2 / 5', 'next');
    // Sentence 2: learn the answer from the hints (one letter at a time, never the whole word).
    let hint = '';
    for (let i = 0; i < 30 && !(await tid(page, 'button-dictation-letter').isDisabled()); i += 1) await tid(page, 'button-dictation-letter').click();
    hint = (await tid(page, 'dictation-input').getAttribute('placeholder')).replace('…', '');
    assert(hint.length >= 2, hint);
    await tid(page, 'dictation-input').fill('zzzzzzzzzz');
    await tid(page, 'button-dictation-check').click();
    assert((await tid(page, 'game-message').innerText()).startsWith('Olmadı.'), 'wrong');
    // The word is the hint plus one letter: try each letter until right (close answers say "Çok yakın").
    let found = false;
    let sawClose = false;
    for (const c of 'abcdefghijklmnopqrstuvwxyz') {
      await tid(page, 'dictation-input').fill(`${hint}${c}`.toUpperCase());
      await tid(page, 'button-dictation-check').click();
      const msg = await tid(page, 'game-message').innerText();
      if (msg.startsWith('Çok yakın')) sawClose = true;
      if (msg === 'Doğru! Kulağın iyi.') { found = true; break; }
    }
    assert(found, 'capital letters count as right');
    assert(sawClose, 'one letter off is close');
    assert(await stored(page) === before, 'nothing saved');
    await context.close();
  });

  await check('a glossed word shows its Turkish and goes to the deck only on a tap; 5 sentences end with the list', async () => {
    const { context, page } = await open(browser, '#/dinle-yaz/A1');
    await tid(page, 'dictation-game').waitFor();
    let added = false;
    for (let n = 0; n < 5; n += 1) {
      if (!added && await tid(page, 'button-dictation-tr').count()) {
        await tid(page, 'button-dictation-tr').click();
        assert((await tid(page, 'button-dictation-tr').innerText()).startsWith('Türkçesi:'), 'Turkish');
        await answerOf(page);
        await tid(page, 'button-dictation-add').click();
        await tid(page, 'dictation-in-deck').waitFor();
        const saved = JSON.parse(await page.evaluate((k) => localStorage.getItem(k), WORDS));
        assert(Object.keys(saved.cards).length === 1, JSON.stringify(saved.cards));
        added = true;
      } else await answerOf(page);
      await tid(page, 'button-dictation-next').click();
    }
    await tid(page, 'dictation-done').waitFor();
    assert(await tid(page, 'dictation-list').locator('li').count() === 5, '5 sentences');
    if (!added) assert(!(await page.evaluate((k) => localStorage.getItem(k), WORDS)), 'nothing saved');
    await tid(page, 'button-dictation-again').click();
    assert((await tid(page, 'dictation-counter').innerText()) === 'A1 · Cümle 1 / 5', 'new round');
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) and no sideways scrolling on ${label}: games page, typing, wrong, shown, the end`, async () => {
      const { context, page } = await open(browser, '#/oyunlar', viewport);
      await page.evaluate(() => document.fonts.ready);
      const bad = [];
      const look = async (name) => {
        for (const b of await page.evaluate(contrast)) bad.push(`${name}: ${b}`);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (wide > 0) bad.push(`${name}: ${wide}px too wide`);
      };
      await look('games');
      for (const level of ['A1', 'C1']) {
        await page.goto(`${SITE}/#/dinle-yaz/${level}`);
        await tid(page, 'dictation-game').waitFor();
        await tid(page, 'button-dictation-letter').click();
        await tid(page, 'dictation-input').fill('abcdefghijk');
        await look(`${level} typing`);
        await tid(page, 'button-dictation-check').click();
        await look(`${level} wrong`);
        for (let n = 0; n < 5; n += 1) {
          if (!(await tid(page, 'button-dictation-show').count())) {
            await tid(page, 'dictation-input').fill('qqqq');
            await tid(page, 'button-dictation-check').click();
          }
          await tid(page, 'button-dictation-show').click();
          if (n === 0) await look(`${level} shown`);
          await tid(page, 'button-dictation-next').click();
        }
        await tid(page, 'dictation-done').waitFor();
        await look(`${level} done`);
      }
      assert(!bad.length, bad.join(' / '));
      await context.close();
    });
  }

  await check('no page errors', async () => { assert(!errors.length, errors.join(' | ')); });
  await browser.close();
  report();
})();
