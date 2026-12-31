// Stage E6b + E7b browser tests: B2–C1 grammar topics show 8 examples and the "Türkçe | English" switch, opening in
// Turkish with the new plain "Ne zaman?" text (E7b); the approved samples; English tables have no Turkish terms. Readable text and no sideways scrolling on tablet and phone, also in English.
// Usage: node tests/browser/e6b-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const profile = JSON.stringify({ version: 1, current: 'en', languages: { en: { level: 'C1', source: 'self' } } });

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
const text = async (page, id) => (await tid(page, id).innerText()).replace(/\s+/g, ' ').trim();

(async () => {
  const browser = await chromium.launch();

  await check('Present Perfect Continuous (B2): Turkish first with the new plain text; 8 examples; English explanation', async () => {
    const { context, page } = await open(browser, '#/konu/en-b2-present-perfect-continuous');
    await tid(page, 'explain-switch').waitFor();
    assert(await tid(page, 'button-explain-tr').getAttribute('aria-pressed') === 'true', 'Turkish pressed');
    assert((await text(page, 'topic-when')).startsWith('Ne zaman? Bir iş geçmişte başladı ve hâlâ sürüyorsa'), await text(page, 'topic-when'));
    assert(await tid(page, 'topic-examples').locator(':scope > div').count() === 8, '8 examples');
    assert((await text(page, 'topic-examples')).includes('Üç saattir gitar çalıyor'), 'new example');
    await tid(page, 'button-explain-en').click();
    assert((await text(page, 'topic-when')).startsWith('When? Use the present perfect continuous'), 'English when');
    assert((await text(page, 'topic-warning')).includes('I’ve known her'), 'English warning');
    const head = await tid(page, 'topic-table').locator('thead th, thead td').allInnerTexts(); // H1: an empty head cell is a td
    assert(head.join('|') === '|Positive|Negative|Question', head.join('|'));
    await context.close();
  });

  await check('Inversion (C1): approved English table rows; the Turkish table stays Turkish', async () => {
    const { context, page } = await open(browser, '#/konu/en-c1-inversion');
    await tid(page, 'explain-switch').waitFor();
    assert((await text(page, 'topic-when')).includes('Günlük konuşmada pek duymazsın'), 'plain Turkish');
    assert((await text(page, 'topic-table')).includes('yardımcı fiil + özne'), 'Turkish table');
    await tid(page, 'button-explain-en').click();
    const t = await text(page, 'topic-table');
    assert(t.includes('auxiliary + subject') && t.includes('had + subject + past participle') && !t.includes('özne'), t);
    assert((await text(page, 'topic-examples')).includes('Hatamı ancak sınavdan sonra fark ettim.'), 'Turkish meaning stays');
    await context.close();
  });

  await check('every B2 and C1 topic: 8 examples, the switch, and no Turkish term in the English table', async () => {
    const { context, page } = await open(browser, '#/dil-bilgisi');
    const bad = [];
    for (const level of ['B2', 'C1']) {
      await page.goto(`${SITE}/#/dil-bilgisi`);
      await tid(page, `grammar-tab-${level}`).click();
      const ids = await tid(page, 'grammar-topics').locator('[data-testid^="topic-en-"]').evaluateAll((els) => els.map((e) => e.dataset.testid.slice(6)));
      if (ids.length !== 10) { bad.push(`${level}: ${ids.length} topics`); continue; }
      for (const id of ids) {
        await page.goto(`${SITE}/#/konu/${id}`);
        await tid(page, 'grammar-topic').waitFor();
        const ex = await tid(page, 'topic-examples').locator(':scope > div').count();
        if (ex !== 8 || !(await tid(page, 'explain-switch').count())) { bad.push(`${id}: ${ex}`); continue; }
        await tid(page, 'button-explain-en').click();
        if (/3\. hâl|yalın|özne|Olumsuz/.test(await text(page, 'topic-table'))) bad.push(`${id}: Turkish in table`);
        await tid(page, 'button-explain-tr').click();
      }
    }
    assert(!bad.length, bad.join(' / '));
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) and no sideways scrolling on ${label}, Turkish and English`, async () => {
      const bad = [];
      for (const address of ['#/konu/en-b2-passive-all', '#/konu/en-c1-ellipsis-substitution', '#/konu/en-c1-unreal']) {
        const { context, page } = await open(browser, address, viewport);
        await page.evaluate(() => document.fonts.ready);
        for (const lang of ['tr', 'en']) {
          await tid(page, `button-explain-${lang}`).click();
          for (const b of await page.evaluate(contrast)) bad.push(`${address} ${lang}: ${b}`);
          const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          if (wide > 0) bad.push(`${address} ${lang}: ${wide}px too wide`);
        }
        await context.close();
      }
      assert(!bad.length, bad.join(' / '));
    });
  }

  await check('no page errors', async () => { assert(!errors.length, errors.join(' | ')); });
  await browser.close();
  report();
})();
