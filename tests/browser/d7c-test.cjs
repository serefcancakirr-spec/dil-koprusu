// Stage D7c browser tests: keeping the data. About page: real summary, backup file download (raw saved text), restore
// with summary and warning replaces this device's data, bad files refused, the browser's real "kept" answer. Listening
// and Speaking lists: "<level> seslerini internetsiz dinle" (real counts and size), download → "bu cihazda", plays offline,
// a cut connection keeps what came and offers "Yeniden dene". Nothing new in localStorage. Readable text.
// Usage: node tests/browser/d7c-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const profile = (level) => JSON.stringify({ version: 1, current: 'en', languages: { en: { level, source: 'self' } } });

async function open(browser, { path = '/', seed = {}, init, ready = 'app-name', viewport = { width: 800, height: 1280 }, serviceWorkers = 'allow' } = {}) {
  const context = await browser.newContext({ viewport, serviceWorkers, acceptDownloads: true, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce' });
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

const GRAMMAR = 'dil-koprusu:grammar:v1';
const SPEAKING = 'dil-koprusu:speaking:v1';
const grammar = JSON.stringify({ version: 1, topics: { 'en-a1-be': { correct: 4, total: 5, date: '2026-12-10' } } });
const speaking = JSON.stringify({ version: 1, shadow: {}, tasks: { 'en-b1-speak-1': '2026-12-11' }, days: ['2026-12-11'] });
const appData = (page) => page.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => k.startsWith('dil-koprusu:')).sort()));
const audioCached = (page, level) => page.evaluate(async (l) => (await (await caches.open('dil-koprusu-audio-v1')).keys()).filter((r) => r.url.includes(`/audio/en/en-${l}-`)).length, level);

(async () => {
  const browser = await chromium.launch();

  await check('About: summary of this device, backup download = raw saved text; downloading writes nothing', async () => {
    const { context, page } = await open(browser, { path: '/#/hakkinda', ready: 'about-backup', seed: { [PROFILE]: profile('A2'), [GRAMMAR]: grammar } });
    assert((await tid(page, 'backup-here').innerText()) === 'Bu cihazda: seviyen (A2) · 1 dil bilgisi sonucu', await tid(page, 'backup-here').innerText());
    const before = await appData(page);
    const [download] = await Promise.all([page.waitForEvent('download'), tid(page, 'button-backup-download').click()]);
    assert(download.suggestedFilename() === 'dil-koprusu-yedek-2026-12-12.json', download.suggestedFilename());
    const file = JSON.parse(require('fs').readFileSync(await download.path(), 'utf8'));
    assert(file.app === 'dil-koprusu' && file.version === 1 && file.createdAt.startsWith('2026-12-12'), JSON.stringify(file).slice(0, 80));
    assert(JSON.stringify(file.data) === JSON.stringify({ [PROFILE]: profile('A2'), [GRAMMAR]: grammar }), JSON.stringify(file.data));
    assert(await appData(page) === before, 'nothing written');
    await context.close();
  });

  await check('restore: summary and warning, "Vazgeç" changes nothing, "Evet" replaces the data, "Devam et" opens the language page', async () => {
    const { context, page } = await open(browser, { path: '/#/hakkinda', ready: 'about-backup', seed: { [PROFILE]: profile('A2'), [GRAMMAR]: grammar } });
    const backup = { app: 'dil-koprusu', version: 1, createdAt: '2026-12-20T10:00:00.000Z', data: { [PROFILE]: profile('B1'), [SPEAKING]: speaking } };
    const choose = () => tid(page, 'input-backup-file').setInputFiles({ name: 'dil-koprusu-yedek-2026-12-20.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) });
    await choose();
    assert((await tid(page, 'backup-confirm').innerText()).includes('dil-koprusu-yedek-2026-12-20.json · 20 Aralık 2026 tarihinde alınmış'), 'date');
    assert((await tid(page, 'backup-confirm-summary').innerText()) === 'İçinde: seviyen (B1) · 1 konuşma görevi', 'summary');
    assert((await tid(page, 'backup-warning').innerText()).includes('Şu anki kayıtların (seviyen (A2) · 1 dil bilgisi sonucu) silinir'), 'warning');
    let bad = await page.evaluate(contrast);
    assert(!bad.length, bad.join(' | '));
    await tid(page, 'button-restore-no').click();
    assert(await saved(page, GRAMMAR) === grammar, 'Vazgeç kept');
    await choose();
    await tid(page, 'button-restore-yes').click();
    await page.waitForSelector('[data-testid="backup-restored"]');
    assert(await appData(page) === JSON.stringify(Object.entries(backup.data).sort()), await appData(page));
    await tid(page, 'button-restore-continue').click();
    await page.waitForSelector('[data-testid="section-grammar"]');
    assert((await tid(page, 'language-chip').innerText()).includes('İngilizce · B1'), 'B1 after restore');
    await context.close();
  });

  await check('bad files are refused with a note and nothing changes; an empty device has nothing to back up', async () => {
    let { context, page } = await open(browser, { path: '/#/hakkinda', ready: 'about-backup', seed: { [PROFILE]: profile('A2') } });
    for (const [content, note] of [['not json at all', 'bir Dil Köprüsü yedeği değil'],
      [JSON.stringify({ app: 'ai-exam-survival', version: 1, createdAt: '2026-12-20T10:00:00.000Z', data: {} }), 'bir Dil Köprüsü yedeği değil'],
      [JSON.stringify({ app: 'dil-koprusu', version: 1, createdAt: '2026-12-20T10:00:00.000Z', data: {} }), 'hiç kayıt yok']]) {
      await tid(page, 'input-backup-file').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(content) });
      // wait for this file's note (the note of the file before can still be on the screen for a moment)
      await page.waitForFunction((n) => document.querySelector('[data-testid="backup-note"]')?.textContent.includes(n), note, { timeout: 5000 }).catch(() => undefined);
      assert((await tid(page, 'backup-note').innerText()).includes(note), note);
    }
    assert(await appData(page) === JSON.stringify([[PROFILE, profile('A2')]]), 'unchanged');
    await context.close();
    ({ context, page } = await open(browser, { path: '/#/hakkinda', ready: 'about-backup' }));
    assert((await tid(page, 'backup-here').innerText()) === 'Bu cihazda henüz yedeklenecek bir kaydın yok.', 'empty');
    assert(!(await tid(page, 'button-backup-download').count()), 'no download');
    assert(await tid(page, 'button-backup-restore').isVisible(), 'restore still offered');
    await context.close();
  });

  await check('the browser’s real "kept" answer is shown', async () => {
    const { context, page } = await open(browser, { path: '/#/hakkinda', ready: 'keep-status', seed: { [PROFILE]: profile('A2') } });
    const kept = await page.evaluate(() => navigator.storage.persisted());
    const text = await tid(page, 'keep-status').innerText();
    assert(kept ? text.startsWith('🔒 Kayıtların güvende.') : text.startsWith('Cihazda yer azalırsa tarayıcı kayıtlarını silebilir.'), `${kept}: ${text}`);
    const bad = await page.evaluate(contrast);
    assert(!bad.length, bad.join(' | '));
    await context.close();
  });

  await check('listening A2: box with real counts, download → "bu cihazda", speaking A2 says so too, B1 not; plays offline; nothing in localStorage', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A2') } });
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await tid(page, 'section-listening').click();
    await settled(page);
    assert((await tid(page, 'listening-audio-text').innerText()) === '10 dinleme, 6 konuşma görevi ve 200 kelimenin sesleri · 232 dosya · 7,4 MB. Wi-Fi’deyken indirmen daha iyi olur.', await tid(page, 'listening-audio-text').innerText());
    let bad = await page.evaluate(contrast);
    assert(!bad.length, bad.join(' | '));
    const before = await appData(page);
    await tid(page, 'listening-audio-button').click();
    await page.waitForSelector('[data-testid="listening-audio-state"][data-state="done"]', { timeout: 60000 });
    assert((await tid(page, 'listening-audio').innerText()).includes('A2 sesleri bu cihazda.'), 'done');
    assert(await audioCached(page, 'a2') === 32, `cached ${await audioCached(page, 'a2')}`); // 10 tracks since E3a
    const words = await page.evaluate(async () => (await (await caches.open('dil-koprusu-audio-v1')).keys()).filter((r) => r.url.includes('/audio/en/words/')).length);
    assert(words === 200, `H3: the 200 A2 words too (${words})`);
    assert(await appData(page) === before, 'nothing in localStorage');
    await tid(page, 'listening-tab-B1').click();
    await page.waitForSelector('[data-testid="listening-audio-state"][data-state="idle"]');
    await tid(page, 'button-listening-back').click();
    await tid(page, 'section-speaking').click();
    await settled(page);
    await page.waitForSelector('[data-testid="speaking-audio-state"][data-state="done"]');
    await context.setOffline(true);
    const ok = await page.evaluate(async () => {
      const r = await fetch('audio/en/en-a2-speak-3-natural.mp3', { headers: { Range: 'bytes=0-99' } });
      return `${r.status} ${(await r.arrayBuffer()).byteLength}`;
    });
    assert(ok === '206 100', `offline ${ok}`);
    await context.close();
  });

  await check('a cut connection keeps the files that came: "Bağlantı kesildi. N / 275", "Yeniden dene" finishes (no service worker)', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('C1') }, serviceWorkers: 'block' });
    let served = 0;
    await context.route('**/audio/en/en-c1-*', (route) => (served++ < 5 ? route.continue() : route.abort()));
    await tid(page, 'section-listening').click();
    await settled(page);
    await tid(page, 'listening-audio-button').click();
    await page.waitForSelector('[data-testid="listening-audio-state"][data-state="failed"]');
    assert((await tid(page, 'listening-audio-text').innerText()) === 'Bağlantı kesildi. 5 / 275 dosya indi.', await tid(page, 'listening-audio-text').innerText());
    assert(await audioCached(page, 'c1') === 5, 'five kept');
    await context.unroute('**/audio/en/en-c1-*');
    await tid(page, 'listening-audio-button').click();
    await page.waitForSelector('[data-testid="listening-audio-state"][data-state="done"]', { timeout: 60000 });
    assert(await audioCached(page, 'c1') === 32, 'all'); // 10 tracks since E3b
    await context.close();
  });

  await check('no page errors', async () => {
    assert(errors.length === 0, errors.join(' / '));
  });

  await browser.close();
  report();
})();
