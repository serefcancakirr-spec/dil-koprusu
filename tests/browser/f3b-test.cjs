// Stage F3b browser tests: "Sıra sende" B2–C1 (4 chats each, answers up to 25 seconds); the approved C1 sample plays only
// its question; the last C1 chat ends with "Başka bir oyun seç"; the Konuşma link at C1; readable text on tablet and phone.
// Usage: node tests/browser/f3b-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const profile = JSON.stringify({ version: 1, current: 'en', languages: { en: { level: 'C1', source: 'self' } } });
const NO_MIC = () => {
  navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('denied', 'NotAllowedError'));
};

async function open(browser, address, viewport = { width: 360, height: 740 }, options = {}) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce', permissions: ['microphone'] });
  await context.addInitScript((p) => {
    if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('dil-koprusu:profile:v1', p); }
  }, profile);
  if (options.noMic) await context.addInitScript(NO_MIC);
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(`${SITE}/${address}`);
  await page.waitForSelector('[data-testid="app-name"]');
  if (options.helperReady) {
    await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 20000 });
    await page.reload();
    await page.waitForSelector('[data-testid="app-name"]');
  }
  return { context, page };
}

(async () => {
  const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });

  await check('Oyunlar: C1 chosen for a C1 learner, 4 chats at B2 and C1; the C1 sample says 25 seconds and plays only its question', async () => {
    const { context, page } = await open(browser, '#/oyunlar', undefined, { helperReady: true });
    assert(await tid(page, 'button-chat-level-C1').getAttribute('aria-pressed') === 'true', 'learner level');
    assert((await tid(page, 'chat-list').innerText()).includes('Münazara: yapay zekâ ve ödev'), 'C1 list');
    assert(await page.locator('[data-testid="chat-list"] li').count() === 4, 'four C1');
    await tid(page, 'button-chat-level-B2').click();
    assert(await page.locator('[data-testid="chat-list"] li').count() === 4, 'four B2');
    assert((await tid(page, 'chat-list').innerText()).includes('Okul gazetesi röportajı'), 'B2 list');
    await tid(page, 'button-chat-level-C1').click();
    await tid(page, 'button-chat-en-c1-chat-1').click();
    await tid(page, 'chat-game').waitFor();
    assert((await page.getByText('En çok 25 saniye').count()) === 1, '25 s');
    await tid(page, 'button-chat-listen').click();
    await page.waitForFunction(() => { const a = document.querySelector('[data-testid="chat-audio"]'); return a && !a.paused; }, null, { timeout: 15000 });
    await page.waitForFunction(() => document.querySelector('[data-testid="chat-audio"]').paused, null, { timeout: 20000 });
    const t = await page.evaluate(() => document.querySelector('[data-testid="chat-audio"]').currentTime);
    assert(t > 2 && t < 10, `stopped after the question: ${t}`);
    await tid(page, 'button-chat-record').click();
    await tid(page, 'button-chat-stop').waitFor();
    assert((await tid(page, 'button-chat-stop').innerText()).includes('/ 0:25'), 'stop shows 25');
    await tid(page, 'button-chat-stop').click();
    await tid(page, 'button-chat-my-answer').waitFor();
    await context.close();
  });

  await check('the last C1 chat ends with the whole chat and "Başka bir oyun seç"; Konuşma C1 shows 4 chats', async () => {
    const { context, page } = await open(browser, '#/sohbet/en-c1-chat-4', undefined, { noMic: true });
    for (let i = 0; i < 5; i += 1) {
      await tid(page, 'button-chat-said').click();
      await tid(page, 'button-chat-sample').click();
      await tid(page, 'button-chat-next').click();
    }
    await tid(page, 'chat-done').waitFor();
    assert((await tid(page, 'chat-transcript').innerText()).includes('I’m torn between psychology and medicine.'), 'transcript');
    assert(await tid(page, 'button-chat-next-chat').count() === 0, 'no next chat');
    await tid(page, 'button-chat-games-cta').click();
    await tid(page, 'game-chat').waitFor();
    await page.goto(`${SITE}/#/konusma/C1`);
    await tid(page, 'speaking-chat-link').waitFor();
    assert((await tid(page, 'speaking-chat-link').innerText()).includes('C1 için 4 sohbet var'), 'count');
    await context.close();
  });

  await check('readable text and no sideways scrolling on tablet and phone (B2 question and sample)', async () => {
    for (const viewport of [{ width: 800, height: 1280 }, { width: 360, height: 740 }]) {
      const { context, page } = await open(browser, '#/sohbet/en-b2-chat-3', viewport, { noMic: true });
      const look = async (name) => {
        const bad = await page.evaluate(contrast);
        assert(!bad.length, `${name} ${viewport.width}: ${JSON.stringify(bad.slice(0, 3))}`);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${name} ${viewport.width}: sideways`);
      };
      await tid(page, 'button-chat-show-text').click();
      await look('question');
      await tid(page, 'button-chat-said').click();
      await tid(page, 'button-chat-sample').click();
      await look('sample');
      await context.close();
    }
  });

  await browser.close();
  report('f3b-test');
})();
