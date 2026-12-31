// Stage D6b browser tests: B1–B2 "30 saniye konuş". A B2 learner lands on B2 with 6 tasks, B1 has 6, C1 still says
// "later"; the approved B2 sample (natural speed first, model text, finishing saves), every B1–B2 task opens, readable text.
// Usage: node tests/browser/d6b-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const SPEAKING = 'dil-koprusu:speaking:v1';
const profile = (level) => JSON.stringify({ version: 1, current: 'en', languages: { en: { level, source: 'self' } } });
const APPROVED_B2 = 'Some people think homework should be banned, but I don’t completely agree.';
const TITLES = {
  B1: ['Unutamadığın bir gün', 'Bir film ya da kitap öner', 'Arkadaşına tavsiye ver', 'Hayalimdeki meslek', 'Şehrime gelen bir turist', 'Okulda telefon yasağı'],
  B2: ['Ödevler kaldırılmalı mı?', 'Eskiden ve bugün iletişim', 'Bir hatadan öğrendiğim', 'Şehrimdeki bir sorun', 'Bir günlüğüne belediye başkanı', 'Sosyal medya ve gençler'],
};

async function open(browser, { viewport = { width: 800, height: 1280 }, seed = {} } = {}) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce', permissions: ['microphone'] });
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
const taskIds = (page) => page.locator('[data-testid^="task-en-"]:not([data-testid$="-status"])').evaluateAll((els) => els.map((e) => e.dataset.testid.slice(5)));

(async () => {
  const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });

  await check('B2 learner: tile "30 görev", page opens on B2 with 6 tasks, B1 has 6, C1 has tasks too (D6c); a visit saves nothing', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B2') } });
    assert((await tid(page, 'speaking-tile-note').innerText()) === 'Gölge konuşma · 30 görev', 'tile');
    await tid(page, 'section-speaking').click();
    await settled(page);
    assert((await tid(page, 'speaking-tab-B2').getAttribute('aria-selected')) === 'true', 'B2');
    assert((await tid(page, 'speaking-tab-B2').innerText()).includes('6 görev'), 'tab count');
    assert((await taskIds(page)).join() === [1, 2, 3, 4, 5, 6].map((n) => `en-b2-speak-${n}`).join(), 'B2 tasks');
    assert(!(await tid(page, 'speaking-later-note').count()), 'no later note on B2');
    await tid(page, 'speaking-tab-B1').click();
    assert((await taskIds(page)).join() === [1, 2, 3, 4, 5, 6].map((n) => `en-b1-speak-${n}`).join(), 'B1 tasks');
    await tid(page, 'speaking-tab-C1').click();
    assert(!(await tid(page, 'speaking-later-note').count()), 'C1 tasks since D6c');
    assert(await saved(page, SPEAKING) === null, 'nothing saved');
    await context.close();
  });

  await check('approved B2 sample "Ödevler kaldırılmalı mı?": natural speed first, model after a try, its text, finishing saves', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B2') } });
    await tid(page, 'section-speaking').click();
    await settled(page);
    await tid(page, 'task-en-b2-speak-1').click();
    assert((await tid(page, 'task-counter').innerText()) === 'B2 · 30 saniye konuş · 1 / 6', 'counter');
    assert(await tid(page, 'model-locked').isVisible(), 'locked');
    await tid(page, 'button-record').click();
    await page.waitForSelector('[data-testid="button-record"][data-state="recording"]');
    await page.clock.fastForward(31000);
    await page.waitForSelector('[data-testid="button-model-listen"]', { timeout: 8000 });
    assert((await tid(page, 'task-timer-note').innerText()) === 'Süre doldu. Kaydın hazır.', 'auto stop');
    assert((await tid(page, 'button-speed-natural').getAttribute('aria-pressed')) === 'true', 'natural first from B1');
    assert(await page.evaluate(() => document.querySelector('[data-testid="model-audio"]').currentSrc.endsWith('/audio/en/en-b2-speak-1-natural.mp3')), 'natural file');
    await tid(page, 'button-model-listen').click();
    await page.waitForFunction(() => document.querySelector('[data-testid="model-audio"]').currentTime > 0.3, null, { timeout: 8000 });
    await tid(page, 'button-model-text').click();
    assert((await tid(page, 'model-text').innerText()).startsWith(APPROVED_B2), 'text');
    await tid(page, 'button-finish-task').click();
    assert((await tid(page, 'button-speaking-next').innerText()) === 'Sonraki görev: Eskiden ve bugün iletişim', 'next');
    assert(JSON.parse(await saved(page, SPEAKING)).tasks['en-b2-speak-1'] === '2026-12-12', 'saved');
    await context.close();
  });

  await check('every B1–B2 task opens with its title, phrases and both recordings reachable', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B1') } });
    await tid(page, 'section-speaking').click();
    await settled(page);
    for (const level of ['B1', 'B2']) {
      for (let n = 1; n <= 6; n += 1) {
        await tid(page, `speaking-tab-${level}`).click();
        await tid(page, `task-en-${level.toLowerCase()}-speak-${n}`).click();
        assert((await tid(page, 'task-title').innerText()) === TITLES[level][n - 1], `${level} ${n}`);
        assert((await page.locator('[data-testid="task-phrases"] li').count()) >= 4, 'phrases');
        for (const speed of ['slow', 'natural']) {
          const status = await page.evaluate((u) => fetch(u, { method: 'HEAD' }).then((r) => r.status), new URL(`audio/en/en-${level.toLowerCase()}-speak-${n}-${speed}.mp3`, page.url()).href);
          assert(status === 200, `${level} ${n} ${speed}: ${status}`);
        }
        await tid(page, 'button-task-back').click();
      }
    }
    await context.close();
  });

  await check('readable text (WCAG AA) and no sideways scrolling: B2 list and a B1 task with the model text open, phone and tablet', async () => {
    for (const viewport of [{ width: 360, height: 740 }, { width: 800, height: 1280 }]) {
      const { context, page } = await open(browser, { viewport, seed: { [PROFILE]: profile('B2') } });
      await tid(page, 'section-speaking').click();
      await settled(page);
      await page.mouse.move(1, 1);
      let bad = await page.evaluate(contrast);
      assert(!bad.length, `list: ${bad.join('; ')}`);
      await tid(page, 'speaking-tab-B1').click();
      await tid(page, 'task-en-b1-speak-6').click();
      await tid(page, 'button-record').click();
      await page.waitForSelector('[data-testid="button-record"][data-state="recording"]');
      await page.waitForTimeout(400);
      await tid(page, 'button-record').click();
      await tid(page, 'button-model-text').click();
      await page.mouse.move(1, 1);
      await page.waitForTimeout(300);
      bad = await page.evaluate(contrast);
      assert(!bad.length, `task: ${bad.join('; ')}`);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'sideways');
      await context.close();
    }
  });

  await browser.close();
  if (errors.length) console.log(errors.join('\n'));
  report();
})();
