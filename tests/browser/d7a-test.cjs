// Stage D7a browser tests: the app behaves like an app. Every screen has an address, the phone's back button goes to the
// screen before (and leaves the app from the language page), "Geri" buttons do the same without growing the history, a
// refresh opens the same screen, a shared link opens its screen, a wrong link shows "Bu sayfa bulunamadı", back during the
// placement test asks first, an unexpected error shows Menti's error screen and touches no saved data, German is hidden
// with a note (a saved German choice is kept), the road map shows the level's real counts. Readable text everywhere.
// Usage: node tests/browser/d7a-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const profile = (level) => JSON.stringify({ version: 1, current: 'en', languages: { en: { level, source: 'self' } } });

async function open(browser, { path = '/', seed = {}, init, ready = 'app-name' } = {}) {
  const context = await browser.newContext({ viewport: { width: 800, height: 1280 }, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce' });
  await context.clock.install({ time: new Date('2026-12-12T10:00:00+03:00') });
  await context.addInitScript((pairs) => {
    if (location.protocol !== 'http:') return; // not on about:blank after leaving the app
    if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); for (const [k, v] of pairs) localStorage.setItem(k, v); }
  }, Object.entries(seed));
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(`${SITE}${path}`);
  await page.waitForSelector(`[data-testid="${ready}"]`);
  return { context, page };
}
const saved = (page, key) => page.evaluate((k) => localStorage.getItem(k), key);
const hash = (page) => page.evaluate(() => location.hash);
const allData = (page) => page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));

(async () => {
  const browser = await chromium.launch();

  await check('back button: list → topic → back → list → back → language page → back leaves the app; addresses are #/…', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A2') } });
    assert(await hash(page) === '#/', await hash(page));
    await tid(page, 'section-listening').click();
    await settled(page);
    assert(await hash(page) === '#/dinleme', await hash(page));
    await tid(page, 'track-en-a2-listen-1').click();
    assert(await hash(page) === '#/dinle/en-a2-listen-1', await hash(page));
    await page.goBack();
    await page.waitForSelector('[data-testid="track-en-a2-listen-1"]');
    await page.goBack();
    await page.waitForSelector('[data-testid="section-listening"]');
    await page.goBack();
    assert(!page.url().startsWith(SITE), `left the app: ${page.url()}`);
    await context.close();
  });

  await check('"Geri" buttons step back in the history: after list → task → Geri → Geri the phone back button leaves the app', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('B1') } });
    await tid(page, 'section-speaking').click();
    await settled(page);
    await tid(page, 'task-en-b1-speak-2').click();
    await tid(page, 'button-task-back').click();
    await tid(page, 'button-speaking-back').click();
    await page.waitForSelector('[data-testid="section-speaking"]');
    await page.goBack();
    assert(!page.url().startsWith(SITE), `left the app: ${page.url()}`);
    await context.close();
  });

  await check('refresh keeps the screen (topic, chapter, track, shadowing, task, word deck, road map); finished screens go back to their list', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1') } });
    for (const [path, id] of [['#/konu/en-a1-be', 'topic-title'], ['#/bolum/en-a1-new-neighbour-1', 'chapter-title'], ['#/dinle/en-a1-listen-2', 'button-track-back'],
      ['#/golge/en-a1-listen-1', 'shadow-sentence'], ['#/gorev/en-a1-speak-3', 'task-clock'], ['#/kelimeler', 'button-words-back'], ['#/yol-haritasi', 'roadmap-level-card'],
      ['#/okuma/B1', 'button-reading-back']]) {
      await page.goto(`${SITE}/${path}`);
      await page.reload();
      await page.waitForSelector(`[data-testid="${id}"]`);
      assert(await hash(page) === path, `${path} → ${await hash(page)}`);
    }
    await page.goto(`${SITE}/#/dinleme-bitti/en-a2-listen-3`);
    await page.reload();
    await page.waitForSelector('[data-testid="track-en-a2-listen-3"]');
    assert(await hash(page) === '#/dinleme/A2', await hash(page));
    assert(await saved(page, 'dil-koprusu:listening:v1') === null, 'nothing saved');
    await context.close();
  });

  await check('a shared link opens its screen; a wrong link shows "Bu sayfa bulunamadı" with a way home; nothing saved', async () => {
    let { context, page } = await open(browser, { path: '/#/gorev/en-c1-speak-1', seed: { [PROFILE]: profile('A1') } });
    await page.waitForSelector('[data-testid="task-clock"]');
    await context.close();
    ({ context, page } = await open(browser, { path: '/#/dinle/yok-boyle-bir-sey', seed: { [PROFILE]: profile('A1') } }));
    assert((await tid(page, 'not-found-hero').innerText()).includes('Bu sayfa bulunamadı'), 'not found');
    assert((await tid(page, 'not-found-hero').locator('[data-testid="menti"]').getAttribute('data-pose')) === 'surprised', 'Menti');
    const bad = await page.evaluate(contrast);
    assert(!bad.length, bad.join(' | '));
    await tid(page, 'button-not-found-home').click();
    await page.waitForSelector('[data-testid="section-grammar"]');
    assert(await saved(page, PROFILE) === profile('A1'), 'profile untouched');
    await context.close();
  });

  await check('back button during the placement test asks first ("Teste devam et" stays, "Evet, çık" leaves, nothing saved)', async () => {
    const { context, page } = await open(browser);
    await tid(page, 'button-language-en').click();
    await tid(page, 'button-start-test').click();
    await page.waitForSelector('[data-testid="button-quit-test"]');
    await page.goBack();
    await page.waitForSelector('[data-testid="quit-confirm"]');
    await tid(page, 'button-quit-no').click();
    assert(await tid(page, 'button-quit-test').isVisible(), 'still in the test');
    await page.goBack();
    await tid(page, 'button-quit-yes').click();
    await page.waitForSelector('[data-testid="find-level"]');
    assert(!JSON.parse(await saved(page, PROFILE)).languages.en, 'no level saved');
    await context.close();
  });

  await check('an unexpected error shows Menti’s error screen; saved data untouched; "Dil sayfasına dön" works', async () => {
    const seed = { [PROFILE]: profile('B2'), 'dil-koprusu:grammar:v1': JSON.stringify({ version: 1, topics: {} }) };
    const before = errors.length;
    const { context, page } = await open(browser, {
      path: '/#/yol-haritasi', seed, ready: 'error-hero',
      init: () => { if (location.protocol === 'http:' && !sessionStorage.getItem('broke')) { sessionStorage.setItem('broke', '1'); history.replaceState = () => { throw new Error('test error'); }; } },
    });
    assert((await tid(page, 'error-hero').innerText()).includes('Bir şey ters gitti'), 'error screen');
    assert((await tid(page, 'error-hero').innerText()).includes('kayıtların yerinde'), 'calm text');
    const bad = await page.evaluate(contrast);
    assert(!bad.length, bad.join(' | '));
    assert(await allData(page) === JSON.stringify(Object.entries({ seeded: undefined, ...seed }).filter(([k]) => k !== 'seeded').sort()), await allData(page));
    await tid(page, 'button-error-home').click();
    await page.waitForSelector('[data-testid="section-grammar"]');
    assert(await hash(page) === '#/', await hash(page));
    errors.length = before; // only the planted error may be dropped
    await context.close();
  });

  await check('German hidden with a note; a saved German choice opens the language choice and stays saved', async () => {
    const de = JSON.stringify({ version: 1, current: 'de', languages: { de: { level: 'A2', source: 'self' }, en: { level: 'B1', source: 'self' } } });
    const { context, page } = await open(browser, { seed: { [PROFILE]: de } });
    assert(!(await tid(page, 'button-language-de').count()), 'no German card');
    assert((await tid(page, 'german-note').innerText()) === 'Almanca da gelecek. Önce bir Almanca öğretmeni içeriği kontrol edecek.', 'note');
    assert(!(await tid(page, 'trial-badge').count()), 'no "deneme sürümü"');
    assert(await saved(page, PROFILE) === de, 'German choice kept');
    const bad = await page.evaluate(contrast);
    assert(!bad.length, bad.join(' | '));
    await tid(page, 'button-language-en').click();
    assert((await tid(page, 'language-chip').innerText()).includes('İngilizce · B1'), 'English level');
    assert(JSON.parse(await saved(page, PROFILE)).languages.de.level === 'A2', 'German level kept');
    await context.close();
  });

  await check('road map: the level’s real counts and buttons to the four parts (no "yakında")', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A2') } });
    await tid(page, 'button-roadmap').click();
    assert((await tid(page, 'roadmap-level-counts').innerText()) === 'Bu seviyede seni bekleyenler: 10 dil bilgisi konusu · 4 hikâye · 10 dinleme · 6 konuşma görevi · 6 yazma görevi', await tid(page, 'roadmap-level-counts').innerText());
    assert(!(await page.locator('main').innerText()).includes('yakında'), 'no yakında');
    const bad = await page.evaluate(contrast);
    assert(!bad.length, bad.join(' | '));
    await tid(page, 'button-roadmap-speaking').click();
    assert((await tid(page, 'speaking-tab-A2').getAttribute('aria-selected')) === 'true', 'A2 speaking');
    await page.goBack();
    await page.waitForSelector('[data-testid="roadmap-level-card"]');
    await context.close();
  });

  await check('no page errors', async () => {
    assert(errors.length === 0, errors.join(' / '));
  });

  await browser.close();
  report();
})();
