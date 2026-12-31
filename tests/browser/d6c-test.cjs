// Stage D6c browser tests: C1 "30 saniye konuş". A C1 learner lands on C1 with 6 tasks and no "later" note, the tile shows
// 30 tasks; the approved C1 sample (natural speed, model text, finishing saves, next task); every C1 task opens; readable text.
// Usage: node tests/browser/d6c-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const SPEAKING = 'dil-koprusu:speaking:v1';
const profile = (level) => JSON.stringify({ version: 1, current: 'en', languages: { en: { level, source: 'self' } } });
const TITLES = ['Yapay zekâ ve öğrenme', 'Başarı nedir?', 'Zor bir karar', 'Bir sözü yorumla', 'Uzaktan mı yüz yüze mi?', 'Yirmi yıl sonra çalışma hayatı'];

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

  await check('C1 learner: tile "30 görev", page opens on C1 with 6 tasks, every level tab says "6 görev", no "later" note anywhere; a visit saves nothing', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('C1') } });
    assert((await tid(page, 'speaking-tile-note').innerText()) === 'Gölge konuşma · 30 görev', 'tile');
    await tid(page, 'section-speaking').click();
    await settled(page);
    assert((await tid(page, 'speaking-tab-C1').getAttribute('aria-selected')) === 'true', 'C1');
    assert((await taskIds(page)).join() === [1, 2, 3, 4, 5, 6].map((n) => `en-c1-speak-${n}`).join(), 'C1 tasks');
    for (const level of ['A1', 'A2', 'B1', 'B2', 'C1']) {
      assert((await tid(page, `speaking-tab-${level}`).innerText()).includes('6 görev'), level);
      await tid(page, `speaking-tab-${level}`).click();
      assert(!(await tid(page, 'speaking-later-note').count()), `${level} later note`);
    }
    assert(await saved(page, SPEAKING) === null, 'nothing saved');
    await context.close();
  });

  await check('approved C1 sample "Yapay zekâ ve öğrenme": model after a try, natural speed, its text, finishing saves, next "Başarı nedir?"', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('C1') } });
    await tid(page, 'section-speaking').click();
    await settled(page);
    await tid(page, 'task-en-c1-speak-1').click();
    assert((await tid(page, 'task-counter').innerText()) === 'C1 · 30 saniye konuş · 1 / 6', 'counter');
    assert(await tid(page, 'model-locked').isVisible(), 'locked');
    await tid(page, 'button-record').click();
    await page.waitForSelector('[data-testid="button-record"][data-state="recording"]');
    await page.clock.fastForward(31000);
    await page.waitForSelector('[data-testid="button-model-listen"]', { timeout: 8000 });
    assert((await tid(page, 'button-speed-natural').getAttribute('aria-pressed')) === 'true', 'natural');
    assert(await page.evaluate(() => document.querySelector('[data-testid="model-audio"]').currentSrc.endsWith('/audio/en/en-c1-speak-1-natural.mp3')), 'file');
    await tid(page, 'button-model-listen').click();
    await page.waitForFunction(() => document.querySelector('[data-testid="model-audio"]').currentTime > 0.3, null, { timeout: 8000 });
    await tid(page, 'button-model-text').click();
    assert((await tid(page, 'model-text').innerText()).startsWith('It’s often said that artificial intelligence will make students lazy'), 'text');
    await tid(page, 'button-finish-task').click();
    assert((await tid(page, 'button-speaking-next').innerText()) === 'Sonraki görev: Başarı nedir?', 'next');
    assert(JSON.parse(await saved(page, SPEAKING)).tasks['en-c1-speak-1'] === '2026-12-12', 'saved');
    await context.close();
  });

  await check('every C1 task opens with its title and phrases, both recordings reachable; the last task has no "next"', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('C1') } });
    await tid(page, 'section-speaking').click();
    await settled(page);
    for (let n = 1; n <= 6; n += 1) {
      await tid(page, `task-en-c1-speak-${n}`).click();
      assert((await tid(page, 'task-title').innerText()) === TITLES[n - 1], `${n}`);
      assert((await page.locator('[data-testid="task-phrases"] li').count()) >= 4, 'phrases');
      for (const speed of ['slow', 'natural']) {
        const status = await page.evaluate((u) => fetch(u, { method: 'HEAD' }).then((r) => r.status), new URL(`audio/en/en-c1-speak-${n}-${speed}.mp3`, page.url()).href);
        assert(status === 200, `${n} ${speed}: ${status}`);
      }
      if (n < 6) await tid(page, 'button-task-back').click();
    }
    await tid(page, 'button-record').click();
    await page.waitForSelector('[data-testid="button-record"][data-state="recording"]');
    await page.waitForTimeout(400);
    await tid(page, 'button-record').click();
    await tid(page, 'button-finish-task').click();
    assert(!(await tid(page, 'button-speaking-next').count()), 'no next after the last task');
    await context.close();
  });

  await check('readable text (WCAG AA) and no sideways scrolling: C1 list and a C1 task with the model text open, phone and tablet', async () => {
    for (const viewport of [{ width: 360, height: 740 }, { width: 800, height: 1280 }]) {
      const { context, page } = await open(browser, { viewport, seed: { [PROFILE]: profile('C1') } });
      await tid(page, 'section-speaking').click();
      await settled(page);
      await page.mouse.move(1, 1);
      let bad = await page.evaluate(contrast);
      assert(!bad.length, `list: ${bad.join('; ')}`);
      await tid(page, 'task-en-c1-speak-6').click();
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
