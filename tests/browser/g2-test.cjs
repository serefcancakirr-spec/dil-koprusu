// Stage G2 browser tests: the built site serves .well-known/assetlinks.json as JSON for the Google Play app
// tr.com.dilkoprusu.app, the offline helper's list does not include it, and the app pages still open.
// Usage: node tests/browser/g2-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, report } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

  await check('assetlinks.json is served as JSON and names the app', async () => {
    const res = await page.request.get(`${SITE}/.well-known/assetlinks.json`);
    assert(res.status() === 200, `status ${res.status()}`);
    assert((res.headers()['content-type'] || '').startsWith('application/json'), res.headers()['content-type']);
    const links = await res.json();
    assert(links[0].target.package_name === 'tr.com.dilkoprusu.app', 'package');
    assert(links[0].target.sha256_cert_fingerprints.length >= 1, 'fingerprint');
  });

  await check('the offline helper does not keep it, and the home page still opens', async () => {
    const sw = await (await page.request.get(`${SITE}/sw.js`)).text();
    assert(!sw.includes('well-known'), 'not in the offline list');
    await page.goto(`${SITE}/`);
    await page.waitForSelector('[data-testid="app-name"]');
  });

  await browser.close();
  report('g2-test');
})();
