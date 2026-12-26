// Stage E7a browser tests: the new plain wording is on the screens (language choice, language home, week card, grammar list,
// not found), and every page touched keeps readable text (WCAG AA) and no sideways scrolling on tablet and phone.
// Usage: node tests/browser/e7a-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const withLevel = JSON.stringify({ version: 1, current: 'en', languages: { en: { level: 'A2', source: 'self' } } });
const noLevel = JSON.stringify({ version: 1, current: 'en', languages: {} });

async function open(browser, address, profile, viewport = { width: 360, height: 740 }) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce' });
  await context.clock.install({ time: new Date('2026-12-30T10:00:00+03:00') });
  if (profile) await context.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem(k, v); } }, [PROFILE, profile]);
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(`${SITE}/${address}`);
  await page.waitForSelector('[data-testid="app-name"]');
  return { context, page };
}
const mainText = async (page) => (await page.locator('main').innerText()).replace(/\s+/g, ' ');

(async () => {
  const browser = await chromium.launch();

  await check('language choice: "Merhaba, ben Menti!" and "Hangi dili çalışmak istersin?"', async () => {
    const { context, page } = await open(browser, '#/diller', null);
    const t = await mainText(page);
    assert(t.includes('Merhaba, ben Menti!') && t.includes('Hangi dili çalışmak istersin?'), t.slice(0, 200));
    assert(t.includes('A1’den C1’e kadar, açıklamalar Türkçe. Ücretsiz, reklam da yok.'), 'subtitle');
    assert(!t.includes('köprü kuralım'), 'old slogan gone');
    await context.close();
  });

  await check('language home without a level: the short test invitation', async () => {
    const { context, page } = await open(browser, '', noLevel);
    await tid(page, 'find-level').waitFor();
    assert((await mainText(page)).includes('15 dakikalık kısa bir test çöz, seviyeni birlikte bulalım. Acele etme, süre yok.'), 'intro');
    await context.close();
  });

  await check('language home with a level: "Bugün ne çalışmak istersin?" and the empty week card in plain words', async () => {
    const { context, page } = await open(browser, '', withLevel);
    await tid(page, 'level-actions').waitFor();
    assert((await tid(page, 'coming-soon').innerText()).includes('Bugün ne çalışmak istersin?'), 'sections');
    const t = await mainText(page);
    assert(t.includes('Bu hafta daha başlamadın.') || t.includes('Bir gün içinde ne çalışırsan çalış'), 'week card');
    await context.close();
  });

  await check('grammar list and not-found page say it plainly', async () => {
    let { context, page } = await open(browser, '#/dil-bilgisi', withLevel);
    assert((await tid(page, 'grammar-list').innerText()).includes('İstediğin konudan başlayabilirsin.'), 'grammar');
    await context.close();
    ({ context, page } = await open(browser, '#/yok-boyle-bir-sayfa', withLevel));
    assert((await mainText(page)).includes('Bu sayfayı bulamadım, bağlantı eski olabilir. Merak etme, kayıtların yerinde.'), 'not found');
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) and no sideways scrolling on ${label}`, async () => {
      const bad = [];
      for (const [address, profile] of [['#/diller', null], ['', noLevel], ['', withLevel], ['#/dil-bilgisi', withLevel], ['#/konusma', withLevel], ['#/kelimeler', withLevel], ['#/hakkinda', withLevel]]) {
        const { context, page } = await open(browser, address, profile, viewport);
        await page.evaluate(() => document.fonts.ready);
        for (const b of await page.evaluate(contrast)) bad.push(`${address || 'home'}: ${b}`);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (wide > 0) bad.push(`${address || 'home'}: ${wide}px too wide`);
        await context.close();
      }
      assert(!bad.length, bad.join(' / '));
    });
  }

  await check('no page errors', async () => { assert(!errors.length, errors.join(' | ')); });
  await browser.close();
  report();
})();
