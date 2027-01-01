// Stage I1: makes public/og-image.png (1200×630), the picture shown when the site's link is shared (WhatsApp,
// Instagram, search results): Menti from the built site, the app name and one line, in look B colours.
// Usage: build the site first (tests/out/pages-domain, see tests/run-tests.sh), then node scripts/make-og-image.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.join(__dirname, '..');
const SITE = path.join(ROOT, 'tests', 'out', 'pages-domain');
const FONT = path.join(ROOT, 'node_modules', '@fontsource', 'outfit', 'files', 'outfit-latin-700-normal.woff2');
const FONT_EXT = path.join(ROOT, 'node_modules', '@fontsource', 'outfit', 'files', 'outfit-latin-ext-700-normal.woff2');

(async () => {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
  const server = http.createServer((req, res) => {
    let file = path.join(SITE, decodeURIComponent(req.url.split('?')[0]));
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(SITE, 'index.html');
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  }).listen(0);
  const url = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 800, height: 1280 }, serviceWorkers: 'block' });
  await page.goto(url);
  const menti = await page.locator('[data-testid] svg').first().evaluate((svg) => {
    const copy = svg.cloneNode(true);
    copy.setAttribute('width', '100%'); copy.setAttribute('height', '100%');
    return copy.outerHTML;
  });
  const css = await page.evaluate(() => [...document.styleSheets].map((s) => { try { return [...s.cssRules].map((r) => r.cssText).join('\n'); } catch { return ''; } }).join('\n'));
  const f = (p) => `data:font/woff2;base64,${fs.readFileSync(p).toString('base64')}`;
  const og = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await og.setContent(`<html><head><style>${css}
    @font-face{font-family:OG;font-weight:700;src:url(${f(FONT)}) format('woff2')}
    @font-face{font-family:OG;font-weight:700;src:url(${f(FONT_EXT)}) format('woff2');unicode-range:U+0100-024F}
    *{animation:none!important}
    body{margin:0;width:1200px;height:630px;background:#1f3a68;font-family:OG,sans-serif;color:#fff;display:flex;align-items:center;gap:48px;padding:0 80px;box-sizing:border-box}
    .m{width:360px;height:360px;flex:none;background:#fff;border-radius:48px;padding:24px;box-sizing:border-box}
    h1{font-size:88px;margin:0 0 16px;line-height:1}
    p{font-size:44px;margin:0 0 28px;line-height:1.2}
    .y{display:inline-block;background:#f2b632;color:#1f3a68;font-size:32px;padding:12px 24px;border-radius:16px}
  </style></head><body><div class="m">${menti}</div><div><h1>Dil Köprüsü</h1><p>Ücretsiz İngilizce,<br>A1’den C1’e</p><span class="y">Türkçe anlatım · reklamsız</span></div></body></html>`);
  await og.evaluate(() => document.fonts.ready);
  await og.screenshot({ path: path.join(ROOT, 'public', 'og-image.png') });
  await browser.close();
  server.close();
  console.log('public/og-image.png');
})();
