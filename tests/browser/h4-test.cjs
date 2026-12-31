// Stage H4 browser tests: the "Yazma" tile and list (level tabs, 6 tasks), the approved A1 sample (helper phrases, the
// learner's text, "Kontrol et" that only counts, the model text after a real try, "Metni kopyala", "Görevi bitir"), only the
// finish date is saved (dil-koprusu:writing:v1, never the text), a refresh forgets the text, an unreadable saved value is kept,
// "verilerimi sil" removes the key, the road map and About show writing, readable text, no sideways scrolling, no page errors.
// Usage: node tests/browser/h4-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const WRITING = 'dil-koprusu:writing:v1';
const profile = (level) => JSON.stringify({ version: 1, current: 'en', languages: { en: { level, source: 'self' } } });
const A1_TRY = 'hi Ece! On Saturday I am going to the cinema with my cousin. On Sunday morning, I visit my grandmother and we cook together. Do you want to come';

async function open(browser, { viewport = { width: 390, height: 844 }, seed = {}, hash = '' } = {}) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce', serviceWorkers: 'block' });
  await context.clock.install({ time: new Date('2026-12-31T10:00:00+03:00') });
  await context.addInitScript((pairs) => {
    if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); for (const [k, v] of pairs) localStorage.setItem(k, v); }
  }, Object.entries(seed));
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(`${SITE}/${hash}`);
  await page.waitForSelector('[data-testid="app-name"]');
  await settled(page);
  return { context, page };
}
const saved = (page, key) => page.evaluate((k) => localStorage.getItem(k), key);
const noSideways = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

(async () => {
  const browser = await chromium.launch();

  await check('home tile "Yazma · 30 görev · A1–C1" opens the list on the learner’s level; tabs; a visit saves nothing', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B1') } });
    assert((await tid(page, 'section-writing').innerText()).includes('30 görev · A1–C1'), await tid(page, 'section-writing').innerText());
    await tid(page, 'section-writing').click();
    await settled(page);
    assert((await tid(page, 'writing-tab-B1').getAttribute('aria-selected')) === 'true', 'B1 selected');
    assert((await tid(page, 'writing-tab-A1').textContent()) === 'A1 6 görev', await tid(page, 'writing-tab-A1').textContent());
    const ids = await page.locator('[data-testid^="write-en-"][data-done]').evaluateAll((els) => els.map((e) => e.dataset.testid));
    assert(ids.join() === [1, 2, 3, 4, 5, 6].map((n) => `write-en-b1-write-${n}`).join(), ids.join());
    assert((await tid(page, 'writing-how').innerText()).includes('70–100 kelimelik'), 'range');
    assert((await tid(page, 'writing-privacy').innerText()).includes('kaydedilmez, hiçbir yere gönderilmez'), 'privacy');
    assert(page.url().endsWith('#/yazma'), page.url());
    assert(await saved(page, WRITING) === null, 'nothing saved');
    assert(await noSideways(page), 'no sideways scrolling');
    await context.close();
  });

  await check('A1 sample: a short try keeps the model closed; "Kontrol et" counts words, phrases, capitals and end marks', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1') }, hash: '#/yaz/en-a1-write-1' });
    assert((await tid(page, 'writing-counter').innerText()) === 'A1 · Yazma · 1 / 6', 'counter');
    assert((await tid(page, 'writing-title').innerText()) === 'Hafta sonu planım', 'title');
    assert((await tid(page, 'writing-task').innerText()).includes('(25–40 kelime)'), 'range');
    assert((await tid(page, 'button-writing-check').isDisabled()) && (await tid(page, 'button-finish-writing').isDisabled()), 'nothing to check yet');
    await tid(page, 'writing-text').fill('Hi Ece! See you!');
    assert((await tid(page, 'writing-count').innerText()) === '4 kelime · hedef 25–40', await tid(page, 'writing-count').innerText());
    await tid(page, 'button-writing-check').click();
    assert((await tid(page, 'writing-check-length').getAttribute('data-state')) === 'short', 'short');
    assert(await tid(page, 'writing-model-locked').count() === 1 && await tid(page, 'button-finish-writing').isDisabled(), 'still closed (13 words needed)');
    await tid(page, 'writing-text').fill(A1_TRY);
    await tid(page, 'button-writing-check').click();
    assert((await tid(page, 'writing-check-length').innerText()) === '29 kelime yazdın (25–40 arası) ✓', await tid(page, 'writing-check-length').innerText());
    assert((await tid(page, 'writing-check-phrases').innerText()) === 'Yardımcı ifadelerden 2 tanesini kullandın: On Sunday morning, … · Do you want to come?', await tid(page, 'writing-check-phrases').innerText());
    const sentences = await tid(page, 'writing-check-sentences').innerText();
    assert(sentences.includes('Küçük harfle başlayan cümle: hi') && sentences.includes('(son kelimesi): come'), sentences);
    await tid(page, 'button-writing-model').click();
    assert((await tid(page, 'writing-model-text').innerText()).startsWith('Hi Ece! On Saturday, I’m going to visit my grandmother.'), 'model');
    assert((await tid(page, 'writing-model-count').innerText()).startsWith('Örnek metin 37 kelime.'), 'model count');
    await tid(page, 'writing-self-check-0').check();
    const bad = await page.evaluate(contrast);
    assert(!bad.length, bad.join(' | '));
    assert(await noSideways(page), 'no sideways scrolling');
    assert(await saved(page, WRITING) === null, 'checking saves nothing');
    await context.close();
  });

  await check('"Metni kopyala" copies the text; "Görevi bitir" saves only the date; the finished screen; next task', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1') }, hash: '#/yaz/en-a1-write-1' });
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(SITE).origin });
    await tid(page, 'writing-text').fill(A1_TRY);
    await tid(page, 'button-writing-copy').click();
    assert((await tid(page, 'writing-copied').innerText()).startsWith('Kopyalandı.'), 'copied');
    assert(await page.evaluate(() => navigator.clipboard.readText()) === A1_TRY, 'clipboard');
    await tid(page, 'button-writing-check').click();
    await tid(page, 'button-finish-writing').click();
    assert((await tid(page, 'writing-done-saved').innerText()) === 'Yazma · Hafta sonu planım bitti olarak işaretlendi. Yazdığın metin saklanmadı.', 'saved line');
    const value = await saved(page, WRITING);
    assert(value === JSON.stringify({ version: 1, tasks: { 'en-a1-write-1': '2026-12-31' }, days: ['2026-12-31'] }), value);
    assert(!(await page.evaluate(() => JSON.stringify(localStorage))).includes('cinema'), 'the text is nowhere in storage');
    await tid(page, 'button-writing-next').click();
    assert((await tid(page, 'writing-title').innerText()) === 'Kendini tanıt', 'next task');
    await page.goBack();
    await tid(page, 'writing-list').waitFor();
    assert((await tid(page, 'write-en-a1-write-1-status').innerText()) === 'Bitti ✓ · tekrar yaz', 'done on the list');
    await tid(page, 'button-writing-back').click();
    assert((await tid(page, 'section-writing').innerText()).includes('1 bitti'), 'home count');
    await context.close();
  });

  await check('a refresh forgets the text and saves nothing; a finished screen address goes back to the list', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A2') }, hash: '#/yaz/en-a2-write-2' });
    await tid(page, 'writing-text').fill('Hi Zeynep, I am late.');
    await page.reload();
    await tid(page, 'writing-text').waitFor();
    assert(await tid(page, 'writing-text').inputValue() === '', 'empty after refresh');
    assert(await saved(page, WRITING) === null, 'nothing saved');
    await page.goto(`${SITE}/#/yazma-bitti/en-a2-write-2`);
    await tid(page, 'writing-list').waitFor();
    assert((await tid(page, 'writing-tab-A2').getAttribute('aria-selected')) === 'true', 'A2 list');
    await page.goto(`${SITE}/#/yaz/en-a2-write-7`);
    await tid(page, 'not-found').waitFor();
    await context.close();
  });

  await check('unreadable saved writing data: a note, finishing does not overwrite it; "verilerimi sil" removes the key', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1'), [WRITING]: '{"version":1,"tasks":"x"}' }, hash: '#/yazma' });
    await tid(page, 'writing-unreadable-note').waitFor();
    await tid(page, 'write-en-a1-write-3').click();
    await tid(page, 'writing-text').fill('In my room, there is a bed next to the window and a desk near the door. There are two posters on the wall and a lamp.');
    await tid(page, 'button-writing-check').click();
    await tid(page, 'button-finish-writing').click();
    await tid(page, 'writing-done').waitFor();
    assert(await saved(page, WRITING) === '{"version":1,"tasks":"x"}', 'kept');
    await tid(page, 'button-delete-data').click();
    await tid(page, 'button-delete-yes').click();
    await page.waitForFunction(() => localStorage.length === 0);
    await context.close();
  });

  await check('road map and About: writing is listed with real counts', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B2') }, hash: '#/yol-haritasi' });
    await tid(page, 'roadmap').waitFor();
    assert((await tid(page, 'roadmap').innerText()).includes('6 yazma görevi'), 'road map');
    await page.goto(`${SITE}/#/hakkinda`);
    await tid(page, 'about-counts').waitFor();
    assert((await tid(page, 'about-counts').innerText()).includes('30 yazma görevi'), 'about');
    await context.close();
  });

  await check('C1 on a tablet: readable list and task, no sideways scrolling', async () => {
    const { context, page } = await open(browser, { viewport: { width: 800, height: 1280 }, seed: { [PROFILE]: profile('C1') }, hash: '#/yazma' });
    assert((await tid(page, 'writing-tab-C1').getAttribute('aria-selected')) === 'true', 'C1');
    let bad = await page.evaluate(contrast);
    assert(!bad.length, bad.join(' | '));
    await tid(page, 'write-en-c1-write-1').click();
    await tid(page, 'writing-text').fill('There is no doubt that AI tools have changed homework. Critics argue that they make students lazy, while others say they help.');
    await tid(page, 'button-writing-check').click();
    bad = await page.evaluate(contrast);
    assert(!bad.length, bad.join(' | '));
    assert(await noSideways(page), 'no sideways scrolling');
    await context.close();
  });

  await check('no page errors', async () => {
    assert(errors.length === 0, errors.join(' / '));
  });

  await browser.close();
  report('h4-test');
})();
