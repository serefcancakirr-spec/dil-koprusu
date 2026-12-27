// Stage F3a browser tests: "Sıra sende" on the Oyunlar page (4 chats a level at A1–B1, learner's level first) and the
// link on the Konuşma page; the question text is hidden until "Yazılı göster"; "Soruyu dinle" plays only that question
// of the recording; recording an answer with a (fake) microphone, playing it back, the sample answer with Menti's check;
// without a microphone "Sesli söyledim, devam"; the end shows the whole chat; nothing saved; readable text on tablet and phone.
// Usage: node tests/browser/f3a-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const profile = JSON.stringify({ version: 1, current: 'en', languages: { en: { level: 'A2', source: 'self' } } });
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
const stored = (page) => page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])));
const timeOf = (page) => page.evaluate(() => document.querySelector('[data-testid="chat-audio"]').currentTime);

(async () => {
  const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });

  await check('Oyunlar shows "Sıra sende" on the learner’s level with 4 chats; A1 and B1 too; a chat opens #/sohbet/<id>', async () => {
    const { context, page } = await open(browser, '#/oyunlar');
    await tid(page, 'game-chat').waitFor();
    assert(await tid(page, 'button-chat-level-A2').getAttribute('aria-pressed') === 'true', 'learner level');
    for (const l of ['A1', 'A2', 'B1', 'B2', 'C1']) assert(await tid(page, `button-chat-level-${l}`).count() === 1, l);
    assert(await page.locator('[data-testid="chat-list"] li').count() === 4, 'four');
    await tid(page, 'button-chat-level-A1').click();
    assert((await tid(page, 'chat-list').innerText()).includes('Yeni sınıf arkadaşı'), 'A1 list');
    await tid(page, 'button-chat-en-a1-chat-1').click();
    await tid(page, 'chat-game').waitFor();
    assert(page.url().endsWith('#/sohbet/en-a1-chat-1'), page.url());
    assert((await tid(page, 'chat-counter').innerText()) === 'A1 · Yeni sınıf arkadaşı · Soru 1 / 5', 'counter');
    assert(await tid(page, 'chat-question-text').count() === 0, 'hidden first');
    assert((await page.getByText('En çok 15 saniye').count()) === 1, '15 s up to B1');
    await tid(page, 'button-chat-show-text').click();
    assert((await tid(page, 'chat-question-text').innerText()) === 'Hi! I’m Lily. I’m new here. What’s your name?', 'text');
    assert((await tid(page, 'chat-hint').innerText()).includes('Ne diyebilirsin?'), 'hint');
    await tid(page, 'button-chat-back').click();
    await tid(page, 'game-chat').waitFor();
    assert(await tid(page, 'button-chat-level-A1').getAttribute('aria-pressed') === 'true', 'level kept');
    await context.close();
  });

  await check('Konuşma page: "Sohbetlere git" opens Oyunlar on that level', async () => {
    const { context, page } = await open(browser, '#/konusma/B1');
    await tid(page, 'speaking-chat-link').waitFor();
    assert((await tid(page, 'speaking-chat-link').innerText()).includes('B1 için 4 sohbet var'), 'count');
    await tid(page, 'button-speaking-chats').click();
    await tid(page, 'game-chat').waitFor();
    assert(await tid(page, 'button-chat-level-B1').getAttribute('aria-pressed') === 'true', 'B1 chosen');
    await context.close();
  });

  await check('"Soruyu dinle" plays only the question; record an answer, play it, then the sample answer and Menti’s check', async () => {
    const { context, page } = await open(browser, '#/sohbet/en-b1-chat-1', undefined, { helperReady: true });
    await tid(page, 'chat-game').waitFor();
    await tid(page, 'button-chat-listen').click();
    await page.waitForFunction(() => { const a = document.querySelector('[data-testid="chat-audio"]'); return a && !a.paused; }, null, { timeout: 15000 });
    await page.waitForFunction(() => document.querySelector('[data-testid="chat-audio"]').paused, null, { timeout: 15000 });
    const t = await timeOf(page);
    assert(t > 0.5 && t < 6, `stopped after the question: ${t}`);
    assert((await tid(page, 'button-chat-listen').innerText()).includes('Bir daha dinle'), 'again');
    await tid(page, 'button-chat-record').click();
    await tid(page, 'button-chat-stop').waitFor();
    await page.waitForTimeout(1200);
    await tid(page, 'button-chat-stop').click();
    await tid(page, 'button-chat-my-answer').waitFor();
    assert((await tid(page, 'chat-my-audio').getAttribute('src')).startsWith('blob:'), 'in memory only');
    await tid(page, 'button-chat-sample').click();
    assert((await tid(page, 'chat-sample').innerText()).includes('I might go to the cinema'), 'sample');
    assert((await tid(page, 'chat-question-text').count()) === 1, 'question shown with the sample');
    assert((await tid(page, 'game-message').innerText()).includes('might'), 'Menti check');
    await page.waitForFunction(() => document.querySelector('[data-testid="chat-audio"]').paused && document.querySelector('[data-testid="chat-audio"]').currentTime > 3, null, { timeout: 15000 });
    await tid(page, 'button-chat-next').click();
    assert((await tid(page, 'chat-counter').innerText()).endsWith('Soru 2 / 5'), 'next');
    assert(await tid(page, 'chat-mine').count() === 0 && await tid(page, 'chat-question-text').count() === 0, 'fresh turn');
    await tid(page, 'button-chat-natural').click();
    assert((await tid(page, 'chat-audio').getAttribute('src')).endsWith('en-b1-chat-1-natural.mp3'), 'natural');
    await context.close();
  });

  await check('no microphone: a Turkish note and "Sesli söyledim, devam"; five turns, then the whole chat; nothing saved', async () => {
    const { context, page } = await open(browser, '#/sohbet/en-a2-chat-3', undefined, { noMic: true });
    const before = await stored(page);
    await tid(page, 'button-chat-record').click();
    await tid(page, 'chat-no-mic').waitFor();
    assert(await tid(page, 'button-chat-record').count() === 0, 'no record button');
    for (let i = 0; i < 5; i += 1) {
      await tid(page, 'button-chat-said').click();
      assert((await tid(page, 'chat-mine').innerText()).includes('Sesli söyledim.'), 'said');
      await tid(page, 'button-chat-sample').click();
      await tid(page, 'button-chat-next').click();
    }
    await tid(page, 'chat-done').waitFor();
    const transcript = await tid(page, 'chat-transcript').innerText();
    assert(transcript.includes('Excuse me, can you help me?') && transcript.includes('Enjoy the museum!'), 'transcript');
    assert((await tid(page, 'button-chat-next-chat').innerText()).includes('Mağazada'), 'next chat');
    await tid(page, 'button-chat-next-chat').click();
    await tid(page, 'chat-game').waitFor();
    assert(page.url().endsWith('#/sohbet/en-a2-chat-4'), page.url());
    assert(await stored(page) === before, 'nothing saved');
    await context.close();
  });

  await check('unknown chat address shows the not-found page', async () => {
    const { context, page } = await open(browser, '#/sohbet/en-c1-chat-9');
    await tid(page, 'not-found').waitFor();
    await context.close();
  });

  await check('readable text and no sideways scrolling on tablet and phone (list, question, sample, end)', async () => {
    for (const viewport of [{ width: 800, height: 1280 }, { width: 360, height: 740 }]) {
      const { context, page } = await open(browser, '#/oyunlar', viewport, { noMic: true });
      const look = async (name) => {
        const bad = await page.evaluate(contrast);
        assert(!bad.length, `${name} ${viewport.width}: ${JSON.stringify(bad.slice(0, 3))}`);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${name} ${viewport.width}: sideways`);
      };
      await look('list');
      await tid(page, 'button-chat-en-a2-chat-1').click();
      await tid(page, 'button-chat-show-text').click();
      await tid(page, 'button-chat-record').click();
      await tid(page, 'chat-no-mic').waitFor();
      await look('question');
      await tid(page, 'button-chat-said').click();
      await tid(page, 'button-chat-sample').click();
      await look('sample');
      for (let i = 0; i < 4; i += 1) {
        await tid(page, 'button-chat-next').click();
        await tid(page, 'button-chat-said').click();
        await tid(page, 'button-chat-sample').click();
      }
      await tid(page, 'button-chat-next').click();
      await tid(page, 'chat-done').waitFor();
      await look('end');
      await context.close();
    }
  });

  await browser.close();
  report('f3a-test');
})();
