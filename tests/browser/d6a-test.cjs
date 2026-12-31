// Stage D6a browser tests: speaking without AI. The tile and the speaking page (level tabs, shadowing over the listening
// tracks, 6 tasks per level at A1–A2, a "later" note from B1), shadowing a track with a (fake) microphone, the approved
// "Kendini tanıt" task (30 seconds stop by themselves, model answer only after trying), no microphone (refused or not
// supported: Turkish note, silent timer), the key dil-koprusu:speaking:v1 (only ids and dates, never sound), readable text.
// Usage: node tests/browser/d6a-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const SPEAKING = 'dil-koprusu:speaking:v1';
const profile = (level) => JSON.stringify({ version: 1, current: 'en', languages: { en: { level, source: 'self' } } });
const APPROVED = 'Hi! My name is Deniz. I’m fourteen years old. I live in a small flat in Izmir with my mum, my dad and my little brother. I like football and music. I play football with my friends every Saturday, because it’s fun. And I love pizza! That’s me.';
const NO_MIC = () => {
  navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('denied', 'NotAllowedError'));
};
const NO_RECORDER = () => {
  delete window.MediaRecorder;
};

async function open(browser, { viewport = { width: 800, height: 1280 }, seed = {}, init } = {}) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce', permissions: ['microphone'] });
  await context.clock.install({ time: new Date('2026-12-12T10:00:00+03:00') });
  await context.addInitScript((pairs) => {
    if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); for (const [k, v] of pairs) localStorage.setItem(k, v); }
  }, Object.entries(seed));
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(`${SITE}/`);
  await page.waitForSelector('[data-testid="app-name"]');
  return { context, page };
}
const saved = (page, key) => page.evaluate((k) => localStorage.getItem(k), key);
const allSaved = (page) => page.evaluate(() => Object.keys(localStorage).map((k) => localStorage.getItem(k)).join('\n'));
const ids = (page, prefix) => page.locator(`[data-testid^="${prefix}"]:not([data-testid$="-status"])`).evaluateAll((els) => els.map((e) => e.dataset.testid.replace(/^(shadow|task)-/, '')));
const noSideways = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const settle = (page) => page.mouse.move(1, 1).then(() => page.waitForTimeout(300));

(async () => {
  const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });

  await check('tile "Konuşma" is open; page opens on the learner’s level: privacy line, 5 level tabs, 10 shadowing tracks (E3), 6 tasks; no level says tasks come later; a visit saves nothing', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A2') } });
    const tile = tid(page, 'section-speaking');
    assert((await tile.evaluate((el) => el.tagName)) === 'BUTTON', 'button');
    assert((await tid(page, 'speaking-tile-note').innerText()) === 'Gölge konuşma · 30 görev', await tid(page, 'speaking-tile-note').innerText()); // 30 since D6c
    assert(!(await tid(page, 'coming-soon').innerText()).includes('yakında'), 'nothing "yakında" for English');
    await tile.click();
    assert((await tid(page, 'speaking-privacy').innerText()).includes('hiçbir yere gönderilmez'), 'privacy');
    for (const level of ['A1', 'A2', 'B1', 'B2', 'C1']) assert(await tid(page, `speaking-tab-${level}`).count(), level);
    assert((await tid(page, 'speaking-tab-A2').getAttribute('aria-selected')) === 'true', 'A2 selected');
    assert((await ids(page, 'shadow-en-')).join() === [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `en-a2-listen-${n}`).join(), 'shadow list (E3a: 10 tracks)');
    assert((await ids(page, 'task-en-')).join() === [1, 2, 3, 4, 5, 6].map((n) => `en-a2-speak-${n}`).join(), 'task list');
    await tid(page, 'speaking-tab-C1').click(); // B1–B2 tasks since D6b, C1 since D6c: no "later" note any more
    assert((await ids(page, 'shadow-en-')).length === 10, 'C1 shadowing (10 tracks since E3b)');
    assert(!(await tid(page, 'speaking-later-note').count()), 'no later note');
    assert(await saved(page, SPEAKING) === null, 'a visit saves nothing');
    await context.close();
  });

  await check('shadowing "Lunch at the Canteen": sentence by sentence, Dinle plays only that sentence, record → my voice / example then me / record again; finishing saves the track and the day', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1') } });
    await tid(page, 'section-speaking').click();
    await settled(page);
    await tid(page, 'shadow-en-a1-listen-1').click();
    const total = Number((await tid(page, 'shadow-position').innerText()).split('/ ')[1]);
    assert((await tid(page, 'shadow-position').innerText()) === `Cümle 1 / ${total}` && total > 10, 'position');
    assert((await tid(page, 'button-speed-slow').getAttribute('aria-pressed')) === 'true', 'A1 slow first');
    const first = await tid(page, 'shadow-sentence').innerText();
    assert(!first.includes('[['), 'plain sentence');
    await tid(page, 'button-shadow-listen').click();
    await page.waitForFunction(() => document.querySelector('[data-testid="model-audio"]').currentTime > 0.3, null, { timeout: 8000 });
    await page.waitForFunction(() => document.querySelector('[data-testid="model-audio"]').paused, null, { timeout: 15000 });
    const stopped = await page.evaluate(() => document.querySelector('[data-testid="model-audio"]').currentTime);
    assert(stopped < 8, `stopped after the sentence (${stopped})`);
    assert(!(await tid(page, 'shadow-compare').count()), 'no compare before recording');
    await tid(page, 'button-record').click();
    await page.waitForSelector('[data-testid="button-record"][data-state="recording"]');
    assert((await tid(page, 'button-record').innerText()).includes('Kaydı durdur'), 'stop label');
    await page.waitForTimeout(700);
    await tid(page, 'button-record').click();
    await page.waitForSelector('[data-testid="shadow-compare"]');
    assert((await tid(page, 'my-audio').getAttribute('src')).startsWith('blob:'), 'in-memory recording');
    await tid(page, 'button-play-mine').click();
    await tid(page, 'button-play-both').click();
    await tid(page, 'button-record-again').click();
    assert(!(await tid(page, 'shadow-compare').count()), 'cleared');
    await tid(page, 'button-shadow-next').click();
    assert((await tid(page, 'shadow-position').innerText()) === `Cümle 2 / ${total}`, 'next');
    assert((await tid(page, 'shadow-sentence').innerText()) !== first, 'new sentence');
    await tid(page, 'button-shadow-prev').click();
    assert((await tid(page, 'shadow-sentence').innerText()) === first, 'back');
    for (let i = 1; i < total; i += 1) await tid(page, 'button-shadow-next').click();
    assert(!(await tid(page, 'button-shadow-next').count()), 'last sentence');
    assert(await saved(page, SPEAKING) === null, 'nothing saved before finishing');
    await tid(page, 'button-finish-shadow').click();
    assert((await tid(page, 'speaking-done-hero').innerText()).includes('Gölge konuşmayı bitirdin!'), 'done');
    assert((await tid(page, 'speaking-done-saved').innerText()).includes('Ses kaydın saklanmadı.'), 'no sound saved');
    assert((await tid(page, 'week-title').innerText()) === 'Bu hafta 1 gün çalıştın', 'week');
    const value = JSON.parse(await saved(page, SPEAKING));
    assert(JSON.stringify(value) === JSON.stringify({ version: 1, shadow: { 'en-a1-listen-1': '2026-12-12' }, tasks: {}, days: ['2026-12-12'] }), JSON.stringify(value));
    assert(!/blob:|data:audio|webm/.test(await allSaved(page)), 'no sound in storage');
    await tid(page, 'button-speaking-list').click();
    assert((await tid(page, 'shadow-en-a1-listen-1-status').innerText()) === 'Bitti ✓ · tekrar et', 'tick');
    await context.close();
  });

  await check('approved task "Kendini tanıt": model answer locked until trying, 30 seconds stop the recording by themselves, then my voice, model (Yavaş/Doğal, text), self-check not saved, finishing saves', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1') } });
    await tid(page, 'section-speaking').click();
    await settled(page);
    await tid(page, 'task-en-a1-speak-1').click();
    assert((await tid(page, 'task-counter').innerText()) === 'A1 · 30 saniye konuş · 1 / 6', 'counter');
    assert((await tid(page, 'task-title').innerText()) === 'Kendini tanıt', 'title');
    assert((await tid(page, 'task-phrases').innerText()).includes('I like … because …'), 'phrases');
    assert(await tid(page, 'model-locked').isVisible(), 'locked');
    assert(await tid(page, 'button-finish-task').isDisabled(), 'finish disabled');
    assert((await tid(page, 'task-clock').innerText()) === '0:00', 'clock');
    await tid(page, 'button-record').click();
    await page.waitForSelector('[data-testid="button-record"][data-state="recording"]');
    await page.clock.fastForward(12000);
    await page.waitForFunction(() => document.querySelector('[data-testid="task-clock"]').textContent === '0:12', null, { timeout: 5000 });
    await page.clock.fastForward(19000);
    await page.waitForSelector('[data-testid="button-play-mine"]', { timeout: 8000 });
    assert((await tid(page, 'task-clock').innerText()) === '0:30', 'full time');
    assert((await tid(page, 'task-timer-note').innerText()) === 'Süre doldu. Kaydın hazır.', await tid(page, 'task-timer-note').innerText());
    assert((await tid(page, 'my-audio').getAttribute('src')).startsWith('blob:'), 'in memory');
    await tid(page, 'self-check-0').check();
    assert(await saved(page, SPEAKING) === null, 'ticks are not saved');
    assert(!(await tid(page, 'model-locked').count()), 'unlocked');
    assert(await page.evaluate(() => document.querySelector('[data-testid="model-audio"]').currentSrc.endsWith('/audio/en/en-a1-speak-1-slow.mp3')), 'slow model');
    await tid(page, 'button-model-listen').click();
    await page.waitForFunction(() => document.querySelector('[data-testid="model-audio"]').currentTime > 0.3, null, { timeout: 8000 });
    await tid(page, 'button-speed-natural').click();
    await page.waitForFunction(() => document.querySelector('[data-testid="model-audio"]').currentSrc.endsWith('en-a1-speak-1-natural.mp3'));
    await tid(page, 'button-model-text').click();
    assert((await tid(page, 'model-text').innerText()) === APPROVED, 'approved text');
    await tid(page, 'button-try-again').click();
    assert((await tid(page, 'task-clock').innerText()) === '0:00' && !(await tid(page, 'my-audio').count()), 'try again clears');
    await tid(page, 'button-record').click();
    await page.waitForSelector('[data-testid="button-record"][data-state="recording"]');
    await page.waitForTimeout(600);
    await tid(page, 'button-record').click();
    await page.waitForSelector('[data-testid="button-play-mine"]');
    assert((await tid(page, 'task-timer-note').innerText()) === 'Kaydın hazır.', 'stopped early');
    await tid(page, 'button-finish-task').click();
    assert((await tid(page, 'speaking-done-hero').innerText()).includes('Görevi bitirdin!'), 'done');
    assert((await tid(page, 'button-speaking-next').innerText()) === 'Sonraki görev: Evin ve odan', 'next task');
    const value = JSON.parse(await saved(page, SPEAKING));
    assert(value.tasks['en-a1-speak-1'] === '2026-12-12' && Object.keys(value.shadow).length === 0, JSON.stringify(value));
    await tid(page, 'button-speaking-next').click();
    assert((await tid(page, 'task-title').innerText()) === 'Evin ve odan', 'task 2');
    await tid(page, 'button-task-back').click();
    assert((await tid(page, 'task-en-a1-speak-1-status').innerText()) === 'Bitti ✓ · tekrar konuş', 'tick');
    await tid(page, 'button-speaking-back').click();
    assert((await tid(page, 'speaking-tile-note').innerText()) === 'Gölge konuşma · 30 görev · 1 bitti', 'tile count');
    await context.close();
  });

  await check('microphone refused: Turkish note on both pages, record button off, the silent 30-second timer still opens the model answer and finishing', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A2') }, init: NO_MIC });
    await tid(page, 'section-speaking').click();
    await settled(page);
    await tid(page, 'task-en-a2-speak-5').click();
    await tid(page, 'button-record').click();
    await page.waitForSelector('[data-testid="mic-note"][data-reason="denied"]');
    assert((await tid(page, 'mic-note').innerText()).includes('Mikrofona ulaşamadım'), 'note');
    await tid(page, 'button-silent-start').click();
    await page.clock.fastForward(31000);
    await page.waitForSelector('[data-testid="button-model-listen"]', { timeout: 5000 });
    assert((await tid(page, 'task-timer-note').innerText()) === 'Süre doldu. Aferin, sesli söyledin!', 'silent done');
    assert(!(await tid(page, 'button-play-mine').count()), 'nothing recorded');
    await tid(page, 'button-finish-task').click();
    assert(JSON.parse(await saved(page, SPEAKING)).tasks['en-a2-speak-5'] === '2026-12-12', 'saved');
    await tid(page, 'button-speaking-list').click();
    await tid(page, 'shadow-en-a2-listen-1').click();
    await tid(page, 'button-record').click();
    await page.waitForSelector('[data-testid="mic-note"][data-reason="denied"]');
    assert(await tid(page, 'button-record').isDisabled(), 'record off');
    await context.close();
  });

  await check('no recording in the browser: "unsupported" note at once, the silent timer and "Bitirdim" work', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1') }, init: NO_RECORDER });
    await tid(page, 'section-speaking').click();
    await settled(page);
    await tid(page, 'task-en-a1-speak-3').click();
    assert((await tid(page, 'mic-note').getAttribute('data-reason')) === 'unsupported', 'unsupported');
    await tid(page, 'button-silent-start').click();
    await page.clock.fastForward(5000);
    await tid(page, 'button-silent-stop').click();
    assert(await tid(page, 'button-model-listen').isVisible(), 'model open');
    assert(!(await tid(page, 'button-finish-task').isDisabled()), 'finish open');
    await context.close();
  });

  await check('an unreadable speaking value is shown as a note and never overwritten; "verilerimi sil" removes the key', async () => {
    const bad = '{"version":1,"shadow":{},"tasks":{},"days":[],"audio":"x"}';
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1'), [SPEAKING]: bad } });
    await tid(page, 'section-speaking').click();
    await settled(page);
    assert(await tid(page, 'speaking-unreadable-note').isVisible(), 'note');
    await tid(page, 'task-en-a1-speak-2').click();
    await tid(page, 'button-record').click();
    await page.waitForSelector('[data-testid="button-record"][data-state="recording"]');
    await page.waitForTimeout(500);
    await tid(page, 'button-record').click();
    await tid(page, 'button-finish-task').click();
    assert(await saved(page, SPEAKING) === bad, 'untouched');
    await tid(page, 'button-delete-data').click();
    assert((await tid(page, 'delete-confirm').innerText()).includes('bitirdiğin çalışmalar'), 'confirm text');
    await tid(page, 'button-delete-yes').click();
    assert(await saved(page, SPEAKING) === null, 'removed');
    await context.close();
  });

  await check('readable text (WCAG AA) and no sideways scrolling on a phone and a tablet: speaking page, shadowing, a task with the model open', async () => {
    for (const viewport of [{ width: 360, height: 740 }, { width: 800, height: 1280 }]) {
      const { context, page } = await open(browser, { viewport, seed: { [PROFILE]: profile('A1') } });
      await tid(page, 'section-speaking').click();
      await settled(page);
      await settle(page);
      let bad = await page.evaluate(contrast);
      assert(!bad.length && await noSideways(page), `list ${viewport.width}: ${bad.join('; ')}`);
      await tid(page, 'shadow-en-a1-listen-2').click();
      await tid(page, 'button-record').click();
      await page.waitForSelector('[data-testid="button-record"][data-state="recording"]');
      await settle(page);
      bad = await page.evaluate(contrast);
      assert(!bad.length && await noSideways(page), `recording ${viewport.width}: ${bad.join('; ')}`);
      await tid(page, 'button-record').click();
      await page.waitForSelector('[data-testid="shadow-compare"]');
      await settle(page);
      bad = await page.evaluate(contrast);
      assert(!bad.length && await noSideways(page), `shadow ${viewport.width}: ${bad.join('; ')}`);
      await tid(page, 'button-shadow-back').click();
      await tid(page, 'task-en-a1-speak-4').click();
      await tid(page, 'button-record').click();
      await page.waitForSelector('[data-testid="button-record"][data-state="recording"]');
      await page.waitForTimeout(400);
      await tid(page, 'button-record').click();
      await page.waitForSelector('[data-testid="button-model-text"]');
      await tid(page, 'button-model-text').click();
      await settle(page);
      bad = await page.evaluate(contrast);
      assert(!bad.length && await noSideways(page), `task ${viewport.width}: ${bad.join('; ')}`);
      await context.close();
    }
  });

  await browser.close();
  if (errors.length) console.log(errors.join('\n'));
  report();
})();
