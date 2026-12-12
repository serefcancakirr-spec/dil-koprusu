// Makes the app icons in public/icons from a simple bridge drawing (temporary icon for Stage D0;
// the real icon is chosen in Stage D1). Usage: node scripts/make-icons.cjs   (needs Playwright with Chromium)
const { chromium } = require('playwright');
const path = require('path');

const OUT = path.join(__dirname, '..', 'public', 'icons');
const BRIDGE = '<path d="M8 42h48M14 42c4-14 32-14 36 0M20 42v-6M32 42v-9M44 42v-6" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>';
// Maskable icons are cut to a circle by Android, so the drawing is smaller there.
const svg = (scale) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" fill="#24467f"/><g transform="translate(32 34) scale(${scale}) translate(-32 -34)">${BRIDGE}</g></svg>`;
const ICONS = [
  ['icon-192.png', 192, 1], ['icon-512.png', 512, 1], ['apple-touch-icon.png', 180, 1],
  ['icon-maskable-192.png', 192, 0.72], ['icon-maskable-512.png', 512, 0.72],
];

(async () => {
  const browser = await chromium.launch();
  for (const [name, size, scale] of ICONS) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<html><body style="margin:0">${svg(scale)}</body></html>`);
    await page.screenshot({ path: path.join(OUT, name), omitBackground: false });
    await page.close();
  }
  await browser.close();
  console.log('icons written to', OUT);
})();
