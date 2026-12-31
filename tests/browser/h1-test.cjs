// Stage H1 browser tests: the first screen loads only a small file (no content), each part of the app loads when it
// opens (thinking Menti + "Yükleniyor…" when it is slow, a note + "Bir daha dene" when it fails), every part opens
// offline after the first visit, and axe finds no serious accessibility problem on 20 screens (phone and tablet; H4 adds writing).
// Usage: node tests/browser/h1-test.cjs <siteUrl>
const { chromium } = require('playwright');
const zlib = require('zlib');
const axe = require('axe-core');
const { errors, check, assert, tid, report } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = JSON.stringify({ version: 1, current: 'en', languages: { en: { level: 'A2', source: 'test' } } });
const WORDS = JSON.stringify({ version: 1, cards: { 'en-a2-lost-phone-1:coach': { added: '2026-12-01', due: '2026-12-01', step: 0 } }, reviews: { date: '2026-12-01', count: 0 }, days: [] });
// Screens and something each one shows once its part is loaded.
const SCREENS = [
  ['#/', 'level-actions'],
  ['#/yol-haritasi', 'roadmap'],
  ['#/dil-bilgisi/A2', 'grammar-list'],
  ['#/konu/en-a2-past-simple', 'grammar-topic'],
  ['#/alistirma/en-a2-past-simple', 'grammar-practice'],
  ['#/okuma/A2', 'reading-list'],
  ['#/bolum/en-a2-lost-phone-1', 'chapter-view'],
  ['#/dinleme/A2', 'listening-list'],
  ['#/dinle/en-a2-listen-1', 'player'],
  ['#/konusma/A2', 'speaking-list'],
  ['#/gorev/en-a1-speak-1', 'task-timer'],
  ['#/golge/en-a1-listen-1', 'shadow-sentence-card'],
  ['#/yazma/A2', 'writing-list'], // H4
  ['#/yaz/en-a2-write-1', 'writing-box'],
  ['#/oyunlar', 'games-page'],
  ['#/eslestir/A2', 'match-game'],
  ['#/cumle-kur/A2', 'sentence-game'],
  ['#/dinle-yaz/A2', 'button-dictation-play'],
  ['#/sohbet/en-a1-chat-1', 'chat-game'],
  ['#/kelimeler', 'deck-count'],
  ['#/hakkinda', 'about-page'],
  ['#/seviye-testi', 'placement-test'], // last: leaving the test asks first
];

async function open(browser, { viewport = { width: 800, height: 1280 }, serviceWorkers = 'block' } = {}) {
  const context = await browser.newContext({ viewport, serviceWorkers, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce' });
  await context.addInitScript(([p, w]) => {
    if (!localStorage.getItem('dil-koprusu:profile:v1')) { localStorage.setItem('dil-koprusu:profile:v1', p); localStorage.setItem('dil-koprusu:words:v1', w); }
  }, [PROFILE, WORDS]);
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  return { context, page };
}

async function shows(page, hash, testId) {
  await page.goto(`${SITE}/${hash}`);
  await tid(page, testId).first().waitFor({ timeout: 15000 });
  assert(await tid(page, 'not-found').count() === 0, `${hash} not found`);
}

(async () => {
  const browser = await chromium.launch();

  await check('the first screen loads one small file and no content', async () => {
    const { context, page } = await open(browser);
    const scripts = [];
    page.on('request', (r) => { if (r.resourceType() === 'script') scripts.push(r.url()); });
    await shows(page, '#/', 'level-actions');
    await page.waitForTimeout(500);
    assert(scripts.length === 1 && /\/assets\/index-[\w-]+\.js$/.test(scripts[0]), `scripts ${scripts.join(', ')}`);
    const body = await (await page.request.get(scripts[0])).body();
    const gz = zlib.gzipSync(body).length;
    assert(gz < 120 * 1024, `first file ${Math.round(gz / 1024)} KB compressed (was 342 KB before H1)`);
    const text = body.toString();
    for (const sample of ['Last Friday, Deniz', 'Hi! I’m Lily. I’m new here.', 'Ne zaman?']) assert(!text.includes(sample), `content in the first file: ${sample}`);
    await context.close();
  });

  await check('every part opens from its address (and the home counts did not change)', async () => {
    const { context, page } = await open(browser);
    await shows(page, '#/', 'level-actions');
    const home = await page.locator('main').innerText();
    for (const t of ['50 konu', '20 hikâye', '50 dinleme']) assert(home.includes(t), `home says ${t}`);
    await page.goto(`${SITE}/#/konu/bilinmeyen`);
    await tid(page, 'not-found').waitFor();
    for (const [hash, id] of SCREENS) await shows(page, hash, id);
    await context.close();
  });

  await check('a slow part: thinking Menti and "Yükleniyor…", then the screen', async () => {
    const { context, page } = await open(browser);
    await shows(page, '#/', 'level-actions');
    await page.route(/\/assets\/(grammar|games|stories|listening|speaking|reading|words|timings)-[\w-]+\.js$/, async (route) => {
      await new Promise((r) => setTimeout(r, 1500));
      await route.continue();
    });
    await page.evaluate(() => { window.location.hash = '#/dil-bilgisi/A2'; });
    await tid(page, 'section-loading').getByText('Yükleniyor…').waitFor({ timeout: 5000 });
    assert(await tid(page, 'section-loading').locator('[data-pose="think"]').count() === 1, 'thinking Menti');
    assert(await tid(page, 'section-loading').getAttribute('role') === 'status', 'role status');
    await tid(page, 'grammar-list').waitFor({ timeout: 10000 });
    assert(await tid(page, 'section-loading').count() === 0, 'loading gone');
    await context.close();
  });

  await check('a part that cannot load: a note and "Bir daha dene" (nothing else breaks)', async () => {
    const { context, page } = await open(browser);
    await shows(page, '#/', 'level-actions');
    await page.route(/\/assets\/(games|stories|listening|words|timings)-[\w-]+\.js$/, (route) => route.abort());
    await page.evaluate(() => { window.location.hash = '#/oyunlar'; });
    await tid(page, 'section-failed').waitFor({ timeout: 10000 });
    assert((await tid(page, 'section-failed').innerText()).includes('Bu bölüm açılamadı'), 'note');
    assert(await tid(page, 'button-section-retry').count() === 1, 'retry button');
    assert(await tid(page, 'footer').count() === 1 && await tid(page, 'app-name').count() === 1, 'header and footer stay');
    await page.unroute(/\/assets\/(games|stories|listening|words|timings)-[\w-]+\.js$/);
    await tid(page, 'button-section-retry').click();
    await tid(page, 'games-page').waitFor({ timeout: 10000 });
    await context.close();
  });

  await check('after the first visit every part opens without internet', async () => {
    const { context, page } = await open(browser, { serviceWorkers: 'allow' });
    await shows(page, '#/', 'level-actions');
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await context.setOffline(true);
    for (const [hash, id] of SCREENS) await shows(page, hash, id);
    await context.close();
  });

  await check('axe: no serious or critical problem on 20 screens, phone and tablet', async () => {
    const problems = [];
    for (const viewport of [{ width: 390, height: 844 }, { width: 800, height: 1280 }]) {
      const { context, page } = await open(browser, { viewport });
      for (const [hash, id] of SCREENS.slice(0, 20)) {
        await shows(page, hash, id);
        await page.addScriptTag({ content: axe.source });
        const found = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] }))
          .violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id} ${v.nodes[0].target}`));
        for (const f of found) problems.push(`${viewport.width} ${hash}: ${f}`);
      }
      await context.close();
    }
    assert(problems.length === 0, problems.join(' / '));
  });

  await check('no page errors', async () => {
    assert(errors.length === 0, errors.join(' / '));
  });

  await browser.close();
  report('h1-test');
})();
