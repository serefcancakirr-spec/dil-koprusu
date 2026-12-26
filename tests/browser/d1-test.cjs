// Stage D1 browser tests: look B "Lacivert ve Hardal", Menti, section tiles, readable text (WCAG AA), local font.
// Usage: node tests/browser/d1-test.cjs <siteUrl>
const { chromium } = require('playwright');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const results = [];
const errors = [];
const outside = [];
async function check(name, fn) {
  try { await fn(); results.push({ name, ok: true }); } catch (e) {
    results.push({ name, ok: false, detail: String(e.message || e).split('\n').slice(0, 4).join(' | ') });
  }
}
const assert = (c, m) => { if (!c) throw new Error(m); };
const tid = (page, id) => page.locator(`[data-testid="${id}"]`);

async function open(browser, { viewport = { width: 800, height: 1280 }, reducedMotion = 'reduce' } = {}) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion });
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('request', (r) => { if (!r.url().startsWith(new URL(SITE).origin) && !r.url().startsWith('data:')) outside.push(r.url()); });
  await page.goto(`${SITE}/`);
  await page.waitForSelector('[data-testid="app-name"]');
  await page.evaluate(() => document.fonts.ready);
  return { context, page };
}

// Every element with its own text against its nearest opaque background: 4.5:1, large text 3:1.
const contrast = () => {
  const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number);
  const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length === 3 || c[3] > 0.9) return c.slice(0, 3); } return [255, 255, 255]; };
  const bad = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('svg')) continue;
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().replace(/[^\p{L}\p{N}]/gu, ''));
    if (!own || !el.getClientRects().length) continue;
    const st = getComputedStyle(el);
    const a = lum(rgb(st.color).slice(0, 3)), b = lum(bgOf(el));
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const size = parseFloat(st.fontSize);
    const large = size >= 24 || (size >= 18.66 && Number(st.fontWeight) >= 700);
    if (ratio < (large ? 3 : 4.5)) bad.push(`"${el.textContent.trim().slice(0, 30)}" ${ratio.toFixed(2)}`);
  }
  return bad;
};

(async () => {
  const browser = await chromium.launch();

  await check('Outfit font is used and loaded from the app itself', async () => {
    const { context, page } = await open(browser);
    const family = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
    assert(family.startsWith('Outfit'), family);
    assert(await page.evaluate(() => document.fonts.check('700 20px Outfit', 'Kartlardan köprü İğŞ')), 'font not loaded');
    await context.close();
  });

  await check('navy hero with Menti waving; Menti face in the header', async () => {
    const { context, page } = await open(browser);
    const bg = await tid(page, 'hero').evaluate((el) => getComputedStyle(el).backgroundColor);
    assert(bg === 'rgb(31, 58, 104)', bg);
    assert(await tid(page, 'menti').locator('svg[role="img"]').count() === 1, 'hero Menti');
    assert(await tid(page, 'app-name').locator('svg').count() === 1, 'header face');
    assert((await tid(page, 'hero').innerText()).includes('ben Menti'), 'hero text');
    await context.close();
  });

  // Since Stage D2 the language page shows five "yakında" parts (the road map became a real button) and the mustard
  // call-to-action is "Seviye testine başla" (English) or "Seviyemi kendim seçeyim" (German, test hidden).
  // German is hidden since D7a, so this checks the English page.
  await check('after choosing a language: chip, five open tiles, mustard call-to-action', async () => {
    const { context, page } = await open(browser);
    await tid(page, 'button-language-en').click();
    assert((await tid(page, 'language-chip').innerText()).includes('İngilizce'), 'chip');
    for (const id of ['grammar', 'reading', 'listening', 'speaking', 'words']) {
      assert(!(await tid(page, `section-${id}`).innerText()).includes('yakında'), id);
    }
    const bg = await tid(page, 'button-start-test').evaluate((el) => getComputedStyle(el).backgroundColor);
    assert(bg === 'rgb(242, 182, 50)', bg);
    assert((await tid(page, 'hero').innerText()).includes('Hello!'), 'hero greets in English');
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) on ${label}: home and language page`, async () => {
      const { context, page } = await open(browser, { viewport });
      const bad = await page.evaluate(contrast);
      await tid(page, 'button-language-en').click();
      bad.push(...(await page.evaluate(contrast)));
      await page.evaluate(() => localStorage.clear());
      assert(bad.length === 0, bad.join(' / '));
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert(wide <= 0, `scrolls sideways ${wide}px`);
      await context.close();
    });
  }

  await check('Menti stands still when the device asks for less motion', async () => {
    const { context, page } = await open(browser, { reducedMotion: 'reduce' });
    const anim = await page.locator('.menti-wave').first().evaluate((el) => getComputedStyle(el).animationName);
    assert(anim === 'none', anim);
    await context.close();
  });

  await check('no requests to other websites (no Google Fonts, no trackers)', async () => {
    assert(outside.length === 0, outside.join(' / '));
  });

  await check('no page errors', async () => { assert(errors.length === 0, errors.join(' / ')); });

  await browser.close();
  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.name}${r.ok ? '' : `\n     ${r.detail}`}`);
  console.log(`${results.filter((r) => r.ok).length}/${results.length} passed`);
  process.exit(results.every((r) => r.ok) ? 0 : 1);
})();
