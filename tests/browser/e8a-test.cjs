// Stage E8a browser tests: A1–B1 listening tracks show 6 questions (teacher's choice A: same page); the transcript and
// "Dinlemeyi bitir" come only after all six; the approved sample answers and explanations; B2–C1 still have 3;
// readable text and no sideways scrolling on tablet and phone.
// Usage: node tests/browser/e8a-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const profile = JSON.stringify({ version: 1, current: 'en', languages: { en: { level: 'A1', source: 'self' } } });
const rightIndex = (g, i) => (g + i * 3 + 1) % 4; // g = the track's place over all English tracks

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
const count = (page) => page.locator('[data-testid$="-option-0"][data-testid^="question-"]').count();

(async () => {
  const browser = await chromium.launch();

  await check('"Lunch at the Canteen": 6 questions; the finish button and transcript wait for all six', async () => {
    const { context, page } = await open(browser, '#/dinle/en-a1-listen-1');
    await tid(page, 'question-0-option-0').waitFor();
    assert(await count(page) === 6, `${await count(page)} questions`);
    for (let i = 0; i < 5; i += 1) await tid(page, `question-${i}-option-${rightIndex(0, i)}`).click();
    assert(!(await tid(page, 'button-finish-track').count()), 'no finish after 5');
    assert((await tid(page, 'finish-hint').innerText()).startsWith('Bütün soruları cevaplayınca'), 'hint');
    await tid(page, 'question-5-option-0').waitFor();
    await tid(page, `question-5-option-${rightIndex(0, 5)}`).click();
    await tid(page, 'button-finish-track').waitFor();
    await tid(page, 'button-finish-track').click();
    assert((await tid(page, 'track-done-hero').innerText()).includes('6 sorunun hepsi doğru'), 'all right');
    await context.close();
  });

  await check('the approved samples: right answers and their Turkish explanations', async () => {
    let { context, page } = await open(browser, '#/dinle/en-a1-listen-1');
    const fish = tid(page, `question-3-option-${rightIndex(0, 3)}`);
    assert((await fish.innerText()).includes('Fish'), await fish.innerText());
    await tid(page, `question-4-option-${rightIndex(0, 4)}`).click();
    assert((await tid(page, 'question-4-explanation').innerText()).includes('“Buyurun” demektir'), 'Here you are');
    await context.close();
    ({ context, page } = await open(browser, '#/dinle/en-b1-listen-1'));
    const g = 12; // A1 6 + A2 6 older tracks come first
    const right = tid(page, `question-5-option-${rightIndex(g, 5)}`);
    assert((await right.innerText()).includes('Relieved, because he now has a plan'), await right.innerText());
    await tid(page, `question-4-option-${(rightIndex(g, 4) + 1) % 4}`).click();
    assert((await tid(page, 'question-4-explanation').innerText()).includes('hayal kırıklığına uğratmak'), 'let down');
    await context.close();
  });

  await check('every A1–B1 track has 6 questions, every B2–C1 track 3', async () => {
    const { context, page } = await open(browser, '#/dinleme');
    const bad = [];
    for (const [level, n] of [['A1', 6], ['A2', 6], ['B1', 6], ['B2', 3], ['C1', 3]]) {
      for (let k = 1; k <= 10; k += 1) {
        await page.goto(`${SITE}/#/dinle/en-${level.toLowerCase()}-listen-${k}`);
        await tid(page, 'question-0-option-0').waitFor();
        const c = await count(page);
        if (c !== n) bad.push(`${level} ${k}: ${c}`);
      }
    }
    assert(!bad.length, bad.join(' / '));
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) and no sideways scrolling on ${label}, six questions answered`, async () => {
      const { context, page } = await open(browser, '#/dinle/en-b1-listen-1', viewport);
      await page.evaluate(() => document.fonts.ready);
      for (let i = 0; i < 6; i += 1) await tid(page, `question-${i}-option-${i % 2 ? rightIndex(12, i) : (rightIndex(12, i) + 1) % 4}`).click();
      const bad = await page.evaluate(contrast);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (wide > 0) bad.push(`${wide}px too wide`);
      assert(!bad.length, bad.join(' / '));
      await context.close();
    });
  }

  await check('no page errors', async () => { assert(!errors.length, errors.join(' | ')); });
  await browser.close();
  report();
})();
