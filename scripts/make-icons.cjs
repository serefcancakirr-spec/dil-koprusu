// Makes the app icons (public/icons/*.png and public/favicon.svg) from the D1 icon: two speech bubbles
// ("A" for English, "ß" for German) above a suspension bridge, in look B colours (teacher's choice, Stage D1).
// Usage: node scripts/make-icons.cjs   (needs Playwright with Chromium and pnpm install for the Outfit font)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'public', 'icons');
const FONT = path.join(ROOT, 'node_modules', '@fontsource', 'outfit', 'files', 'outfit-latin-700-normal.woff2');
const N = '#1f3a68', Y = '#f2b632', W = '#ffffff';

/** The drawing on a 64×64 grid. `font` is the font-family used for the two letters. */
function drawing(font) {
  return `<g transform="translate(0 -4)">
  <path d="M8 14h16a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5h-8l-5 5v-5h-3a5 5 0 0 1-5-5v-8a5 5 0 0 1 5-5z" fill="${W}"/>
  <path d="M40 14h16a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5h-3v5l-5-5h-8a5 5 0 0 1-5-5v-8a5 5 0 0 1 5-5z" fill="${Y}"/>
  <text x="16.5" y="28" font-family="${font}" font-weight="700" font-size="12.5" text-anchor="middle" fill="${N}">A</text>
  <text x="48" y="28.2" font-family="${font}" font-weight="700" font-size="12.5" text-anchor="middle" fill="${N}">ß</text>
  </g>
  <path d="M5 46Q13 45 20 38Q32 50 44 38Q51 45 59 46" stroke="${W}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <path d="M26 52v-8.5M32 52v-6M38 52v-8.5M12 52v-5.5M52 52v-5.5" stroke="${W}" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M20 57V37M44 57V37" stroke="${Y}" stroke-width="3.2" stroke-linecap="round"/>
  <path d="M5 52h54" stroke="${W}" stroke-width="3" stroke-linecap="round"/>`;
}
// Maskable icons are cut to a circle by Android, so the drawing is smaller there.
const svg = (scale, font) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" fill="${N}"/><g transform="translate(32 32) scale(${scale}) translate(-32 -32)">${drawing(font)}</g></svg>`;
const ICONS = [
  ['icon-192.png', 192, 1], ['icon-512.png', 512, 1], ['apple-touch-icon.png', 180, 1],
  ['icon-maskable-192.png', 192, 0.74], ['icon-maskable-512.png', 512, 0.74],
];

(async () => {
  const font = `data:font/woff2;base64,${fs.readFileSync(FONT).toString('base64')}`;
  const browser = await chromium.launch();
  for (const [name, size, scale] of ICONS) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<html><head><style>@font-face{font-family:Outfit;font-weight:700;src:url(${font}) format('woff2')}</style></head><body style="margin:0">${svg(scale, 'Outfit')}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(OUT, name) });
    await page.close();
  }
  await browser.close();
  // Browser-tab icon: rounded, letters in a common font (a tab icon cannot load Outfit).
  fs.writeFileSync(path.join(ROOT, 'public', 'favicon.svg'),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${N}"/>${drawing("'Outfit', Arial, sans-serif").replace(/\n\s*/g, '')}</svg>\n`);
  console.log('icons written to', OUT);
})();
