// Stage D4a browser tests: English A1–A2 reading (4 stories, tappable words, 2 questions per chapter), the word deck
// (dil-koprusu:words:v1, at most 20 reviews a day), reading progress (dil-koprusu:reading:v1), the weekly view,
// unreadable data left alone, delete my data, readable text and no sideways scrolling.
// Usage: node tests/browser/d4a-test.cjs <siteUrl>
const { chromium } = require('playwright');
const { errors, check, assert, tid, report, contrast, settled } = require('./helpers.cjs');

const SITE = (process.argv[2] || 'http://127.0.0.1:4290/dil-koprusu').replace(/\/$/, '');
const PROFILE = 'dil-koprusu:profile:v1';
const READING = 'dil-koprusu:reading:v1';
const WORDS = 'dil-koprusu:words:v1';
const profile = (level, current = 'en') => JSON.stringify({ version: 1, current, languages: level ? { [current]: { level, source: 'self' } } : {} });
// The right answer of question i of chapter number g (0-based over all English chapters) is at (g + 3i + 1) % 4.
const rightIndex = (g, i) => (g + i * 3 + 1) % 4;
const deckOf = (cards, reviews = { date: '2000-01-01', count: 0 }, days = []) => JSON.stringify({ version: 1, cards, reviews, days });

async function open(browser, { viewport = { width: 800, height: 1280 }, seed = {}, time = '2026-12-12T10:00:00+03:00' } = {}) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce' });
  await context.clock.install({ time: new Date(time) });
  await context.addInitScript((pairs) => {
    if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); for (const [k, v] of pairs) localStorage.setItem(k, v); }
  }, Object.entries(seed));
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(`${SITE}/`);
  await page.waitForSelector('[data-testid="app-name"]');
  return { context, page };
}
const saved = (page, key) => page.evaluate((k) => localStorage.getItem(k), key);
const settle = (page) => page.mouse.move(1, 1).then(() => page.waitForTimeout(400));

(async () => {
  const browser = await chromium.launch();

  await check('English page: "Okuma" and "Kelime destem" open, weekly view with 0 days; a visit saves nothing', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A2') } });
    for (const id of ['reading', 'words']) {
      assert((await tid(page, `section-${id}`).evaluate((el) => el.tagName)) === 'BUTTON', `${id} is a button`);
      assert((await tid(page, `section-${id}`).innerText()).includes('açık'), id);
    }
    assert((await tid(page, 'reading-tile-note').innerText()) === 'A1–C1 · 20 hikâye', 'reading tile');
    assert((await tid(page, 'words-tile-note').innerText()) === 'Hikâye ve dinlemelerden kelime ekle', 'words tile');
    assert((await tid(page, 'coming-soon').innerText()).includes('Bugün ne çalışmak istersin?'), 'section text');
    assert((await tid(page, 'week-title').innerText()) === 'Bu hafta', 'week');
    assert((await page.locator('[data-testid^="week-day-"][data-studied="yes"]').count()) === 0, 'no days');
    assert(!(await page.locator('[data-studied="no"] .bg-\\[\\#b3261e\\]').count()), 'missed days are never red');
    assert(await saved(page, READING) === null && await saved(page, WORDS) === null, 'nothing saved');
    await context.close();
  });

  await check('story list: A2 learner opens on A2, four stories per level since E2, "later" note, continue at the next chapter', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A2'), [READING]: JSON.stringify({ version: 1, chapters: { 'en-a2-lost-phone-1': '2026-12-10' }, days: ['2026-12-10'] }) } });
    assert((await tid(page, 'reading-tile-note').innerText()) === 'A1–C1 · 20 hikâye · 1 bölüm bitti', 'tile count');
    await tid(page, 'section-reading').click();
    await settled(page);
    assert((await tid(page, 'reading-tab-A2').getAttribute('aria-selected')) === 'true', 'A2 selected');
    const ids = await page.locator('[data-testid^="story-en-"]').evaluateAll((els) => els.map((e) => e.dataset.testid));
    assert(ids.join() === 'story-en-a2-lost-phone,story-en-a2-cooking-contest,story-en-a2-snow-day,story-en-a2-new-player', ids.join());
    assert((await tid(page, 'story-status-en-a2-lost-phone').innerText()).includes('Bölüm 2’den devam et'), 'continue');
    assert((await tid(page, 'chapter-en-a2-lost-phone-1').getAttribute('data-done')) === 'yes', 'chapter 1 done');
    assert(!(await tid(page, 'reading-later-note').count()), 'no later note'); // since D4c all levels have stories
    await tid(page, 'button-story-en-a2-lost-phone').click();
    assert((await tid(page, 'chapter-title').innerText()) === 'Looking for Clues', 'opens chapter 2');
    assert((await tid(page, 'chapter-counter').innerText()) === 'A2 · The Lost Phone · Bölüm 2 / 3', 'counter');
    await tid(page, 'button-chapter-back').click();
    await tid(page, 'reading-tab-A1').click();
    assert((await tid(page, 'story-status-en-a1-new-neighbour').innerText()).includes('Başla'), 'A1 not started');
    await context.close();
  });

  await check('chapter: tap a word → Turkish meaning; "Desteme ekle" saves the card; finish only after both questions; saved and continued', async () => {
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1') } });
    await tid(page, 'section-reading').click();
    await settled(page);
    await tid(page, 'button-story-en-a1-new-neighbour').click();
    assert((await tid(page, 'chapter-title').innerText()) === 'A Truck Next Door', 'approved sample');
    assert((await tid(page, 'chapter-text').innerText()).includes('We are your new neighbours,” the girl says.'), 'text');
    await tid(page, 'gloss-neighbours').click();
    assert((await tid(page, 'word-panel-word').innerText()) === 'neighbour', 'headword');
    assert((await tid(page, 'word-panel-meaning').innerText()) === 'komşu', 'meaning');
    assert((await tid(page, 'word-panel-note').innerText()) === 'çoğulu: neighbours', 'note');
    assert(await saved(page, WORDS) === null, 'looking up a word saves nothing');
    await tid(page, 'button-add-word').click();
    assert(await tid(page, 'word-in-deck').isVisible(), 'Destende ✓');
    const deck = JSON.parse(await saved(page, WORDS));
    assert(JSON.stringify(deck.cards) === JSON.stringify({ 'en-a1-new-neighbour-1:neighbours': { added: '2026-12-12', due: '2026-12-12', step: 0 } }), JSON.stringify(deck));
    await tid(page, 'gloss-next-door').click();
    assert((await tid(page, 'word-panel-meaning').innerText()).includes('yan taraftaki'), 'next door');
    await tid(page, 'button-close-word').click();
    assert(!(await tid(page, 'word-panel').count()), 'panel closed');

    assert(!(await tid(page, 'button-finish-chapter').count()) && await tid(page, 'finish-hint').isVisible(), 'no finish yet');
    const r0 = rightIndex(0, 0), r1 = rightIndex(0, 1);
    await tid(page, `question-0-option-${(r0 + 1) % 4}`).click();
    assert((await tid(page, `question-0-option-${(r0 + 1) % 4}`).getAttribute('data-state')) === 'wrong', 'red');
    assert((await tid(page, `question-0-option-${r0}`).innerText()).includes('A big truck'), 'right answer');
    await tid(page, `question-0-option-${r0}`).click({ force: true });
    assert((await tid(page, `question-0-option-${r0}`).getAttribute('data-state')) === 'right', 'locked after one tap');
    assert(!(await tid(page, 'button-finish-chapter').count()), 'still one question');
    await tid(page, `question-1-option-${r1}`).click();
    assert((await tid(page, 'question-1-explanation').innerText()).includes('köpeğini tanıtıyor'), 'explanation');
    assert(await saved(page, READING) === null, 'nothing saved before finishing');
    await tid(page, 'button-finish-chapter').click();
    assert((await tid(page, 'chapter-done-hero').innerText()).includes('Bölüm 1 bitti!'), 'done');
    assert((await tid(page, 'chapter-done-hero').innerText()).includes('2 sorudan 1 doğru'), 'real score');
    assert(JSON.stringify(JSON.parse(await saved(page, READING))) === JSON.stringify({ version: 1, chapters: { 'en-a1-new-neighbour-1': '2026-12-12' }, days: ['2026-12-12'] }), 'saved');
    assert((await tid(page, 'week-title').innerText()) === 'Bu hafta 1 gün çalıştın', 'week');
    assert((await tid(page, 'week-day-5').getAttribute('data-studied')) === 'yes', 'Saturday marked');
    await tid(page, 'button-next-chapter').click();
    assert((await tid(page, 'chapter-title').innerText()) === 'Where Is Toffee?', 'next chapter');
    await page.reload();
    // Since D7a a refresh keeps the screen (the next chapter); the chapter's back button leads to the list.
    assert((await tid(page, 'chapter-title').innerText()) === 'Where Is Toffee?', 'same chapter after refresh');
    await tid(page, 'button-chapter-back').click();
    await tid(page, 'button-reading-back').click();
    assert((await tid(page, 'reading-tile-note').innerText()).includes('1 bölüm bitti'), 'kept after refresh');
    assert((await tid(page, 'words-tile-note').innerText()) === '1 kelime · bugün 1 tekrar sırada', 'deck tile');
    await context.close();
  });

  await check('deck: real counts, review shows the word, its story sentence and source; "Tekrar göster" comes back, "Biliyorum" → tomorrow', async () => {
    const cards = {
      'en-a1-new-neighbour-1:truck': { added: '2026-12-10', due: '2026-12-11', step: 1 },
      'en-a2-cooking-contest-2:salty': { added: '2026-12-11', due: '2026-12-12', step: 0 },
      'en-a1-grandpa-village-1:beard': { added: '2026-12-11', due: '2026-12-15', step: 2 },
    };
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A2'), [WORDS]: deckOf(cards, { date: '2026-12-11', count: 7 }, ['2026-12-11']) } });
    assert((await tid(page, 'words-tile-note').innerText()) === '3 kelime · bugün 2 tekrar sırada', 'tile');
    assert((await tid(page, 'week-title').innerText()) === 'Bu hafta 1 gün çalıştın', 'deck day counts');
    await tid(page, 'section-words').click();
    await settled(page);
    assert((await tid(page, 'deck-count').innerText()).startsWith('3'), 'deck count');
    assert((await tid(page, 'reviews-today').innerText()).startsWith('0 / 20'), 'yesterday’s reviews do not count today');
    assert((await tid(page, 'due-count').innerText()).startsWith('2'), 'due');
    assert((await tid(page, 'deck-word-en-a1-grandpa-village-1:beard').innerText()).includes('15 Aralık'), 'next date');
    await tid(page, 'button-start-review').click();
    assert((await tid(page, 'review-word').innerText()) === 'truck', 'oldest due first');
    assert((await tid(page, 'review-sentence').innerText()) === 'There is a big truck in front of the house next door.', await tid(page, 'review-sentence').innerText());
    assert((await tid(page, 'review-source').innerText()) === 'The New Neighbour · Bölüm 1', 'source');
    assert(!(await tid(page, 'review-meaning').count()), 'meaning hidden');
    await tid(page, 'button-show-meaning').click();
    assert((await tid(page, 'review-meaning').innerText()).includes('kamyon'), 'meaning');
    await tid(page, 'button-again').click();
    assert((await tid(page, 'review-word').innerText()) === 'salty', 'next card');
    await tid(page, 'button-show-meaning').click();
    await tid(page, 'button-know').click();
    assert((await tid(page, 'review-word').innerText()) === 'truck', '"Tekrar göster" card comes back');
    assert((await tid(page, 'review-counter').innerText()).startsWith('Bugün: 2 / 20'), 'counter');
    await tid(page, 'button-show-meaning').click();
    await tid(page, 'button-know').click();
    assert((await tid(page, 'review-menti-bubble').innerText()).includes('Bugünkü tekrarlar bitti'), 'finished');
    const d = JSON.parse(await saved(page, WORDS));
    assert(d.cards['en-a1-new-neighbour-1:truck'].due === '2026-12-13' && d.cards['en-a1-new-neighbour-1:truck'].step === 1, JSON.stringify(d.cards['en-a1-new-neighbour-1:truck']));
    assert(d.cards['en-a2-cooking-contest-2:salty'].due === '2026-12-13' && d.cards['en-a2-cooking-contest-2:salty'].step === 1, 'salty');
    assert(JSON.stringify(d.reviews) === '{"date":"2026-12-12","count":3}' && d.days.join() === '2026-12-11,2026-12-12', JSON.stringify(d));
    await tid(page, 'button-review-done').click();
    assert((await tid(page, 'deck-done').innerText()).includes('Sıradaki tekrar: yarın'), 'nothing due');
    await context.close();
  });

  await check('20 reviews a day: Menti says "Bugünlük bu kadar"; an empty deck points to the stories', async () => {
    const cards = { 'en-a1-new-neighbour-1:truck': { added: '2026-12-10', due: '2026-12-12', step: 0 } };
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1'), [WORDS]: deckOf(cards, { date: '2026-12-12', count: 20 }, ['2026-12-12']) } });
    await tid(page, 'section-words').click();
    await settled(page);
    assert((await tid(page, 'reviews-today').innerText()).startsWith('20 / 20'), 'count');
    assert((await tid(page, 'deck-limit').innerText()).includes('bugünlük yeter'), 'limit');
    assert(!(await tid(page, 'button-start-review').count()), 'no review button');
    await context.close();
    const second = await open(browser, { seed: { [PROFILE]: profile('A1') } });
    await tid(second.page, 'section-words').click();
    await settled(second.page);
    assert(await tid(second.page, 'deck-empty').isVisible(), 'empty deck');
    await tid(second.page, 'button-go-reading').click();
    await settled(second.page);
    assert(await tid(second.page, 'reading-list').isVisible(), 'to the stories');
    await second.context.close();
  });

  await check('a word already in the deck shows "Destende ✓" in its story', async () => {
    const cards = { 'en-a1-new-neighbour-1:truck': { added: '2026-12-10', due: '2026-12-12', step: 0 } };
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1'), [WORDS]: deckOf(cards) } });
    await tid(page, 'section-reading').click();
    await settled(page);
    await tid(page, 'button-story-en-a1-new-neighbour').click();
    await tid(page, 'gloss-truck').click();
    assert(await tid(page, 'word-in-deck').isVisible(), 'in deck');
    await context.close();
  });

  await check('Sunday: Menti congratulates on the week (only with at least one day); nothing resets on Monday', async () => {
    const days = JSON.stringify({ version: 1, chapters: { 'en-a1-new-neighbour-1': '2026-12-09' }, days: ['2026-12-09', '2026-12-11'] });
    const sunday = await open(browser, { seed: { [PROFILE]: profile('A1'), [READING]: days }, time: '2026-12-13T18:00:00+03:00' });
    assert((await tid(sunday.page, 'week-menti-bubble').innerText()).includes('Bu hafta 2 gün çalıştın'), 'congratulates');
    await sunday.context.close();
    const empty = await open(browser, { seed: { [PROFILE]: profile('A1') }, time: '2026-12-13T18:00:00+03:00' });
    assert(!(await tid(empty.page, 'week-menti').count()) && (await tid(empty.page, 'week-hint').isVisible()), 'no praise and no blame');
    await empty.context.close();
    const monday = await open(browser, { seed: { [PROFILE]: profile('A1'), [READING]: days }, time: '2026-12-14T09:00:00+03:00' });
    assert((await tid(monday.page, 'week-title').innerText()) === 'Bu hafta', 'new week');
    assert((await tid(monday.page, 'reading-tile-note').innerText()).includes('1 bölüm bitti'), 'progress kept');
    assert(await saved(monday.page, READING) === days, 'saved data untouched');
    await monday.context.close();
  });

  await check('unreadable reading and deck data: notes shown, left alone, this visit works in memory', async () => {
    const bad = '{"version":1,"chapters":"oops"}';
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1'), [READING]: bad, [WORDS]: bad } });
    await tid(page, 'section-reading').click();
    await settled(page);
    assert(await tid(page, 'reading-unreadable-note').isVisible(), 'reading note');
    await tid(page, 'button-story-en-a1-new-neighbour').click();
    await tid(page, 'gloss-truck').click();
    await tid(page, 'button-add-word').click();
    assert(await tid(page, 'word-in-deck').isVisible(), 'in memory');
    await tid(page, 'button-close-word').click();
    await tid(page, `question-0-option-${rightIndex(0, 0)}`).click();
    await tid(page, `question-1-option-${rightIndex(0, 1)}`).click();
    await tid(page, 'button-finish-chapter').click();
    assert(await saved(page, READING) === bad && await saved(page, WORDS) === bad, 'left alone');
    await tid(page, 'button-done-deck').click();
    assert(await tid(page, 'words-unreadable-note').isVisible(), 'words note');
    assert((await tid(page, 'deck-count').innerText()).startsWith('1'), 'in memory deck');
    await context.close();
  });

  await check('"Bu cihazdaki verilerimi sil" also removes reading progress and the word deck', async () => {
    const cards = { 'en-a1-new-neighbour-1:truck': { added: '2026-12-10', due: '2026-12-12', step: 0 } };
    const { context, page } = await open(browser, { seed: { [PROFILE]: profile('A1'), [READING]: JSON.stringify({ version: 1, chapters: { 'en-a1-new-neighbour-1': '2026-12-11' }, days: ['2026-12-11'] }), [WORDS]: deckOf(cards), other: 'keep' } });
    await tid(page, 'button-delete-data').click();
    assert((await tid(page, 'delete-confirm').innerText()).includes('Seviyen, sonuçların, bitirdiğin çalışmalar ve kelime desten gider'), 'confirm text');
    await tid(page, 'button-delete-yes').click();
    assert(await saved(page, READING) === null && await saved(page, WORDS) === null, 'removed');
    assert(await saved(page, 'other') === 'keep', 'other key kept');
    await tid(page, 'button-language-en').click();
    await tid(page, 'button-start-a1').click();
    assert((await tid(page, 'reading-tile-note').innerText()) === 'A1–C1 · 20 hikâye', 'reading cleared');
    assert((await tid(page, 'words-tile-note').innerText()) === 'Hikâye ve dinlemelerden kelime ekle', 'deck cleared');
    assert((await tid(page, 'week-title').innerText()) === 'Bu hafta', 'week cleared');
    await context.close();
  });

  await check('every chapter: each marked word opens its meaning; no sideways scrolling on a phone', async () => {
    const { context, page } = await open(browser, { viewport: { width: 360, height: 740 }, seed: { [PROFILE]: profile('A1') } });
    await tid(page, 'section-reading').click();
    await settled(page);
    const bad = [];
    for (const level of ['A1', 'A2']) {
      await tid(page, `reading-tab-${level}`).click();
      const chapters = await page.locator('[data-testid^="chapter-en-"]').evaluateAll((els) => els.map((e) => e.dataset.testid));
      for (const ch of chapters) {
        await tid(page, ch).click();
        const words = await page.locator('[data-testid^="gloss-"]').evaluateAll((els) => els.map((e) => e.dataset.testid));
        if (words.length < 8) bad.push(`${ch}: ${words.length} words`);
        for (const w of words) {
          await tid(page, w).click();
          if (!(await tid(page, 'word-panel-meaning').innerText()).trim()) bad.push(`${ch} ${w}: no meaning`);
        }
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (wide > 0) bad.push(`${ch}: ${wide}px too wide`);
        await tid(page, 'button-chapter-back').click();
        await tid(page, `reading-tab-${level}`).click();
      }
    }
    assert(!bad.length, bad.join(' / '));
    await context.close();
  });

  for (const [label, viewport] of [['tablet', { width: 800, height: 1280 }], ['phone', { width: 360, height: 740 }]]) {
    await check(`readable text (WCAG AA) and no sideways scrolling on ${label}: home, list, chapter, word, questions, done, deck, review`, async () => {
      const { context, page } = await open(browser, { viewport, seed: { [PROFILE]: profile('A1'), [READING]: JSON.stringify({ version: 1, chapters: { 'en-a1-new-neighbour-1': '2026-12-08' }, days: ['2026-12-08'] }) } });
      const bad = [];
      const look = async (where) => {
        await settle(page);
        for (const b of await page.evaluate(contrast)) bad.push(`${where}: ${b}`);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (wide > 0) bad.push(`${where}: page ${wide}px too wide`);
      };
      await look('language page with weekly view');
      await tid(page, 'section-reading').click();
      await settled(page);
      await look('story list');
      await tid(page, 'chapter-en-a1-new-neighbour-2').click();
      await look('chapter');
      await tid(page, 'gloss-runs-after').click();
      await look('word panel');
      await tid(page, 'button-add-word').click();
      await look('word in deck');
      await tid(page, 'button-close-word').click();
      await tid(page, `question-0-option-${(rightIndex(1, 0) + 1) % 4}`).click();
      await tid(page, `question-1-option-${rightIndex(1, 1)}`).click();
      await look('answered questions');
      await tid(page, 'button-finish-chapter').click();
      await look('chapter done');
      await tid(page, 'button-done-deck').click();
      await look('deck');
      await tid(page, 'button-start-review').click();
      await tid(page, 'button-show-meaning').click();
      await look('review with meaning');
      await tid(page, 'button-know').click();
      await look('review finished');
      await tid(page, 'button-review-done').click();
      await look('deck, nothing due');
      assert(!bad.length, bad.join(' / '));
      await context.close();
    });
  }

  await check('no page errors', async () => { assert(!errors.length, errors.join(' | ')); });
  await browser.close();
  report();
})();
