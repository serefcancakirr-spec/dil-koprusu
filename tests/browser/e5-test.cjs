// Stage E5 browser tests: the "← …" back button at the top left of every inner page (teacher's choice A), where the eye
// looks for "back" when the app has no browser bar. Same place and size on every page, says where it goes, goes there,
// the placement test still asks first; the language home has none; readable text, no sideways scrolling.
// Usage: node tests/browser/e5-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const profile = JSON.stringify({ version: 1, current: 'en', languages: { en: { level: 'A1', source: 'self' } } });

async function open(browser, address, viewport = { width: 360, height: 740 }) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce' });
  await context.clock.install({ time: new Date('2026-12-30T10:00:00+03:00') });
  await context.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem(k, v); } }, [PROFILE, profile]);
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(`${SITE}/${address}`);
  await page.waitForSelector('[data-testid="app-name"]');
  return { context, page };
}

/** The back button: first thing in the page, at the left edge, at least 44 px tall, an arrow and the place it goes to. */
async function assertTop(page, id, label) {
  const button = tid(page, id);
  await button.waitFor();
  const box = await button.boundingBox();
  const main = await page.locator('main').boundingBox();
  assert(box.x - main.x <= 20, `${id} at the left (${box.x - main.x}px)`);
  assert(box.y - main.y <= 30, `${id} at the top (${box.y - main.y}px)`);
  assert(box.height >= 44, `${id} tall enough (${box.height}px)`);
  const text = (await button.innerText()).replace(/\s+/g, ' ').trim();
  assert(text === `← ${label}`, `${id}: "${text}"`);
  const firstInMain = await page.evaluate(() => {
    const all = [...document.querySelectorAll('main button, main a, main h1, main p')].filter((e) => e.getBoundingClientRect().height > 0);
    return all[0]?.dataset.testid;
  });
  assert(firstInMain === id, `first thing in the page is ${firstInMain}`);
}

const PAGES = [
  ['#/dil-bilgisi', 'button-grammar-back', 'İngilizce sayfası', 'level-actions'],
  ['#/konu/en-a1-be', 'button-topic-back', 'Konular', 'grammar-list'],
  ['#/alistirma/en-a1-be', 'button-quit-practice', 'Konuya dön', 'grammar-topic'],
  ['#/okuma', 'button-reading-back', 'İngilizce sayfası', 'level-actions'],
  ['#/bolum/en-a1-new-neighbour-1', 'button-chapter-back', 'Hikâyeler', 'reading-list'],
  ['#/dinleme', 'button-listening-back', 'İngilizce sayfası', 'level-actions'],
  ['#/dinle/en-a1-listen-1', 'button-track-back', 'Dinlemeler', 'listening-list'],
  ['#/konusma', 'button-speaking-back', 'İngilizce sayfası', 'level-actions'],
  ['#/golge/en-a1-listen-1', 'button-shadow-back', 'Konuşma', 'speaking-list'],
  ['#/kelimeler', 'button-words-back', 'İngilizce sayfası', 'level-actions'],
  ['#/yol-haritasi', 'button-roadmap-top-back', 'İngilizce sayfası', 'level-actions'],
  ['#/seviye-sec', 'button-picker-top-back', 'İngilizce sayfası', 'level-actions'],
  ['#/hakkinda', 'button-about-top-back', 'İngilizce sayfası', 'level-actions'],
  ['#/kurulum', 'button-install-top-back', 'İngilizce sayfası', 'level-actions'],
  ['#/yok-boyle-bir-sayfa', 'button-not-found-top-back', 'İngilizce sayfası', 'level-actions'],
];

(async () => {
  const browser = await chromium.launch();

  await check(`every inner page (${PAGES.length}) starts with "← …" at the top left, and it goes one step up`, async () => {
    const bad = [];
    for (const [address, id, label, after] of PAGES) {
      const { context, page } = await open(browser, address);
      try {
        await assertTop(page, id, label);
        await tid(page, id).click();
        await tid(page, after).waitFor({ timeout: 4000 });
      } catch (e) { bad.push(`${address}: ${e.message}`); }
      await context.close();
    }
    assert(!bad.length, bad.join(' / '));
  });

  await check('the first chapter page of a story: "← Hikâyeler" first, the chapter counter under it', async () => {
    const { context, page } = await open(browser, '#/bolum/en-a1-new-neighbour-1');
    const back = await tid(page, 'button-chapter-back').boundingBox();
    const counter = await tid(page, 'chapter-counter').boundingBox();
    assert(counter.y > back.y + back.height - 1, 'counter under the button');
    await context.close();
  });

  await check('done screens: grammar result "← Konular", listening done "← Dinlemeler"', async () => {
    let { context, page } = await open(browser, '#/alistirma/en-a1-be');
    for (let i = 0; i < 5; i += 1) { await tid(page, 'practice-option-0').click(); await tid(page, 'button-practice-next').click(); }
    await assertTop(page, 'button-result-top-back', 'Konular');
    await tid(page, 'button-result-top-back').click();
    await tid(page, 'grammar-list').waitFor();
    await context.close();
    ({ context, page } = await open(browser, '#/dinle/en-a1-listen-1'));
    await tid(page, 'player').waitFor(); // H1: the listening part loads when it opens
    for (let i = 0; await tid(page, `question-${i}-option-0`).count(); i += 1) await tid(page, `question-${i}-option-0`).click();
    await tid(page, 'button-finish-track').click();
    await assertTop(page, 'button-done-top-back', 'Dinlemeler');
    await tid(page, 'button-done-top-back').click();
    await tid(page, 'listening-list').waitFor();
    await context.close();
  });

  await check('placement test: "← Testi bırak" at the top left still asks first; the result has "← İngilizce sayfası"', async () => {
    const { context, page } = await open(browser, '#/seviye-testi');
    await assertTop(page, 'button-quit-test', 'Testi bırak');
    await tid(page, 'button-quit-test').click();
    await tid(page, 'quit-confirm').waitFor();
    assert(await tid(page, 'placement-test').count() === 1, 'still in the test');
    for (let i = 0; i < 6; i += 1) await tid(page, 'button-dont-know').click();
    await assertTop(page, 'button-result-home', 'İngilizce sayfası');
    await tid(page, 'button-result-home').click();
    await tid(page, 'level-actions').waitFor();
    await context.close();
  });

  await check('the language home and the language choice have no back button', async () => {
    let { context, page } = await open(browser, '');
    await tid(page, 'level-actions').waitFor();
    assert(!(await page.locator('main [data-testid*="back"]').count()), 'home');
    await context.close();
    ({ context, page } = await open(browser, '#/diller'));
    assert(!(await page.locator('main [data-testid*="back"]').count()), 'choose');
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) and no sideways scrolling on ${label}: chapter, track, picker, about`, async () => {
      const bad = [];
      for (const address of ['#/bolum/en-a1-new-neighbour-1', '#/dinle/en-a1-listen-1', '#/seviye-sec', '#/hakkinda']) {
        const { context, page } = await open(browser, address, viewport);
        await page.evaluate(() => document.fonts.ready);
        for (const b of await page.evaluate(contrast)) bad.push(`${address}: ${b}`);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (wide > 0) bad.push(`${address}: ${wide}px too wide`);
        await context.close();
      }
      assert(!bad.length, bad.join(' / '));
    });
  }

  await check('no page errors', async () => { assert(!errors.length, errors.join(' | ')); });
  await browser.close();
  report();
})();
