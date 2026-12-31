// Shared helpers for browser tests (from Stage D2 on).
const results = [];
const errors = [];
async function check(name, fn) {
  try { await fn(); results.push({ name, ok: true }); } catch (e) {
    results.push({ name, ok: false, detail: String(e.message || e).split('\n').slice(0, 4).join(' | ') });
  }
}
const assert = (c, m) => { if (!c) throw new Error(m); };
const tid = (page, id) => page.locator(`[data-testid="${id}"]`);
function report() {
  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.name}${r.ok ? '' : `\n     ${r.detail}`}`);
  console.log(`${results.filter((r) => r.ok).length}/${results.length} passed`);
  process.exit(results.every((r) => r.ok) ? 0 : 1);
}
// Every visible element with its own text against its nearest opaque background: 4.5:1, large text 3:1 (WCAG AA).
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
    let op = 1; for (let e = el; e; e = e.parentElement) op *= Number(getComputedStyle(e).opacity);
    const a = lum(rgb(st.color).slice(0, 3)), b = lum(bgOf(el));
    let ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (op < 1) ratio = 1 + (ratio - 1) * op; // rough: faded text counts as weaker
    const size = parseFloat(st.fontSize);
    const large = size >= 24 || (size >= 18.66 && Number(st.fontWeight) >= 700);
    if (ratio < (large ? 3 : 4.5)) bad.push(`"${el.textContent.trim().slice(0, 30)}" ${ratio.toFixed(2)}`);
  }
  return bad;
};
/** Answers the visible question: correct ones by reading the right answer from the bundle-independent text. */
/** perLevel[i] = how many questions of level i to answer correctly (the others: "Bilmiyorum"). */
async function answerTest(page, perLevel) {
  // The test page does not reveal answers, so the right option is found by its text from this list.
  const RIGHT = {
    'My brother ____ a doctor.': 'is', 'Put on your ____. It’s cold outside.': 'coat', '____ you like pizza?': 'Do', 'Who is older?': 'Tom',
    'We ____ to the cinema last Saturday.': 'went', 'I can’t come to the party because I have to ____ my little sister.': 'look after',
    'This bag is ____ than that one.': 'heavier', 'When can you visit the library on a Saturday afternoon?': 'At 1 p.m.',
    'The museum was so crowded that we could hardly ____ the paintings.': 'see', 'I ____ in this city since 2020.': 'have lived',
    'The bridge ____ in 1973.': 'was built', 'What does the writer want to do?': 'Arrive late at the barbecue',
    'If I ____ about the traffic, I would have left earlier.': 'had known',
    'The company had to ____ the launch of its new phone because of technical problems.': 'postpone',
    'Not only ____ late, but he also forgot his notes.': 'did he arrive', 'What problem does the sentence describe?': 'Work and private life are harder to keep apart.',
    'Had the warning been taken seriously, the damage ____.': 'could have been avoided',
    'Her argument was so ____ that even her opponents had to admit she had a point.': 'compelling',
    'Which statement best reflects the author’s position?': 'The trend is clear even though the data have gaps.',
    // Stage E4: questions 5–6 of each level.
    'My grandmother is my mother’s ____.': 'mother', 'How does Lena go to school?': 'By bus',
    'The train was ____, so we waited on the platform for forty minutes.': 'delayed', 'Who can swim without an adult?': 'A ten-year-old child',
    'I’d like to ____ this jacket. It’s too small, and I still have the receipt.': 'return', 'What is changing?': 'The shop will close earlier on weekdays.',
    'After months of negotiations, the two sides finally ____ an agreement.': 'reached', 'Why were residents surprised?': 'The sports centre would be built where the park is.',
    'If she ____ the job in London, she would be living there now.': 'had taken', 'What do the sceptics suggest?': 'The benefits may not justify the cost.',
  };
  for (let level = 0; level < perLevel.length; level += 1) {
    for (let k = 0; k < 6; k += 1) { // 6 per level since Stage E4
      const prompt = (await tid(page, 'question-prompt').innerText()).trim();
      const right = RIGHT[prompt] ?? (prompt.startsWith('Despite the committee') ? 'overstated' : undefined);
      assert(right, `unknown prompt ${prompt}`);
      if (k < perLevel[level]) {
        await page.locator('[data-testid^="option-"]', { hasText: new RegExp(`^[A-D]${right.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }).click();
        await tid(page, 'button-next').click();
      } else {
        await tid(page, 'button-dont-know').click();
      }
    }
  }
}

/** Stage H1: waits until a part of the app that is loading ("Yükleniyor…") has opened. */
async function settled(page) {
  await page.locator('[data-testid="section-loading"]').waitFor({ state: 'detached', timeout: 15000 });
}

module.exports = { results, errors, check, assert, tid, report, contrast, answerTest, settled };
