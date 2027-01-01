# Dil Köprüsü – working rules for Claude Code

A free language-learning web app ("Kartlardan gerçek dile köprü."), built by a teacher (an English teacher) and students
in an AI Club. A separate project from AI Exam Survival (github.com/serefcancakirr-spec/ai-exam-survival); nothing is shared
at run time. The teacher works only on an Android tablet and is a beginner: explain things in simple language, step by step.
Reply in the language the teacher writes in (usually Turkish).

## How we work (always)
- Work in numbered stages (D0, D1, …). Before a stage: explain the plan and wait for approval.
- Before editing: make a backup (a git branch or tag such as `backup/before-stage-d1`).
- After a stage: typecheck, build, run all tests (new and previous), give a preview link and tablet testing steps.
- Never start the next stage without the teacher's approval. Show samples before any design or content decision.
- No live AI, paid APIs, API keys, accounts/authentication, database, ads or analytics unless the teacher approves.
- Never invent statistics, scores or "fluency" percentages. Only real numbers from the learner's own use.
- Learner audio (speaking practice) never leaves the device and is not saved unless the teacher approves.

## Decisions (teacher, Dec 2026)
- Name: "Dil Köprüsü". Languages: English and German first; more languages may come later.
- For everyone aged 12 and over (middle school, high school, adults). Start at A1 and go up to the advanced levels
  (`LEVELS` = A1–C1; C2 only if the teacher asks). Explanations and interface in Turkish.
- Built in parallel with the AI Exam Survival site.
- Do NOT add: hearts/energy limits, streak pressure, leagues, XP, chat with strangers, ads, paywalls.
  Exception (teacher's wish at the D4 plan, Dec 2026): a gentle weekly view "Bu hafta N gün çalıştın" (7 dots Monday–Sunday,
  nothing resets, missed days never red, Menti congratulates on Sunday). No counting streak, no loss, no reminders.
- German content must be checked by a German teacher (the teacher will find one) before it is published.
- Recordings: made once offline with free open-source voice models (no live service). Kokoro has no German voice:
  for German try another free offline model (e.g. Piper) and let the teacher choose by listening to samples.
- Original texts and questions only; never copy from textbooks, exams or other apps.

## Planned stages (each needs its own approval)
- D0 setup → D1 sample screens and design (teacher chooses; mascot question) → D2 skeleton: language choice,
  placement test, road map → D3 grammar (short Turkish explanations + practice) → D4 reading bridge (graded stories in
  chapters, tap a word to add it to a deck) + word decks with a daily review cap → D5 listening (clear and natural speed)
  → D6 speaking without AI (shadowing: listen, record, compare; "30 saniye konuş").

## The app
- Single package at the repository root: React 19 + TypeScript + Vite 7 + Tailwind v4, pnpm (`minimumReleaseAge` in
  `pnpm-workspace.yaml`, keep it).
- Run: `pnpm install`, `pnpm run dev` (port 4280), `BASE_PATH=/ pnpm run build`, `pnpm run serve`. Typecheck: `pnpm run typecheck`.
- All tests: `bash tests/run-tests.sh` (typecheck; logic tests `tests/model/*.test.ts` run by Node's own TypeScript support,
  so imports end in `.ts`; browser tests `tests/browser/*-test.cjs` with Playwright against a GitHub Pages copy at
  `/dil-koprusu/` and at `/`). Expected today: logic 251/251; d0-test 9/9, d1-test 8/8, d2-test 11/11, d3a-test 12/12, d3b-test 6/6, d3c-test 6/6, d4a-test 13/13, d4b-test 7/7, d4c-test 7/7, d5a-test 9/9, d5b-test 7/7, d5c-test 7/7, d6a-test 7/7, d6b-test 4/4, d6c-test 4/4, d7a-test 9/9, d7b-test 6/6, d7c-test 7/7, d8-test 6/6, e1-test 5/5, e2-test 7/7, e3a-test 8/8, e3b-test 8/8, e4-test 6/6, e5-test 8/8, e6a-test 6/6, e7a-test 7/7, e8a-test 6/6, e8b-test 5/5, e6b-test 6/6, f1a-test 8/8, f1b-test 7/7, f2-test 8/8, f3a-test 6/6, f3b-test 3/3, g2-test 2/2, h1-test 7/7, h2-test 5/5, h3-test 6/6, h4-test 8/8, i1-test 4/4, each twice. Shared browser helpers (contrast check,
  `answerTest`) in `tests/browser/helpers.cjs`; D2 tests fix the clock to 12 Dec 2026, Europe/Istanbul.
- `src/languages.ts`: `LANGUAGES` (en, de), `LEVELS`, `SECTIONS` (six parts; "yakında" tiles until their stage, the road map
  is a real button since D2), `CAN_DO` (Turkish "what you can do" per level), `PLACEMENT_PUBLISHED` ({en: true, de: false}).
- `src/App.tsx`: views choose → language → test → result / pick → roadmap (state only, no URL routes). The header chip
  ("İngilizce · B1 ⇄") goes back to the language choice. Footer: "Verilerin yalnızca bu cihazda" + "Bu cihazdaki verilerimi sil"
  (asks first). Pages in `src/pages/`, shared buttons/cards/hero in `src/components/ui.tsx`.
- Pure modules that Node tests import directly use `.ts` in their imports (`src/languages.ts`, `src/profile/profile-model.ts`,
  `src/placement/*`, `src/grammar/*` except `use-grammar.ts`, `src/storage-keys.ts`).

## Grammar (Stage D3a: English A1–A2, D3b: B1–B2, D3c: C1 — English complete, 50 topics)
- `src/grammar/en-a1.ts`, `en-a2.ts`: 10 + 10 topics written for the app (ids `en-a1-be` … `en-a2-present-perfect-intro`, saved,
  never rename). Each: title, hint, "Ne zaman?" (Turkish), structure table, 4 examples [English, Turkish], "Dikkat!" box, 5 questions
  (a gap "____" or "Hangi cümle doğru?"; options[0] correct in the source, Turkish explanation; `**bold**` allowed).
  "to be" and "Past Simple" were the approved samples: keep their text.
  D3b: `en-b1.ts`, `en-b2.ts`, 10 + 10 topics in the same shape (ids `en-b1-present-perfect` … `en-b2-be-used-to`); approved samples
  "Present Perfect: for, since, just, already, yet" (B1) and "Tahmin: must, might, can’t (have)" (B2, 7th topic): keep their text.
  D3c: `en-c1.ts`, 10 topics (ids `en-c1-inversion` … `en-c1-ellipsis-substitution`); approved samples "Devrik yapı (inversion)" (1st)
  and "Participle clauses" (4th): keep their text. `grammar.ts`: `GRAMMAR` (answers placed at
  (topic index + 3i + 1) mod 4, so A–D are used equally), `topicsOf`, `topicById`, `defaultGrammarLevel` (the learner's level or the
  highest level below it). German grammar (`GRAMMAR.de`) stays empty until a German teacher can check it.
- `src/pages/grammar-pages.tsx`: list with level tabs (one row: level, "N konu" under it; ✓ and "5’te N doğru" on finished topics; a note names the levels still to come; none for English since D3c),
  topic page, practice (tap = locked; green right answer, red "senin cevabın", explanation, "Sonraki soru"), result with Menti
  (4–5 cheer, 2–3 encourage, 0–1 comfort) and "Sonraki konu" / "Konuyu yeniden çalış" / "Konu listesine dön".
  The English "Dil bilgisi" tile is a real button ("açık", "A1–C1 · 50 konu · N bitti"); other tiles stay "yakında".
- Review list for the teacher: `docs/dil-bilgisi-konulari.md` (rebuild with `node scripts/grammar-list.ts`).

- Stage E1 (teacher chose B = two short practices): 5 more questions per topic (250) in `src/grammar/en-<level>-more.ts`
  (`EN_A1_MORE` … by topic id, joined as `MORE` in `grammar.ts`); same shape, options[0] correct, Turkish explanations, at least one
  "Hangi cümle doğru?" per topic. The first five per topic are unchanged (old files untouched). `Topic.more` = "Alıştırma 2", arranged
  by counting on (i = 5…9) so the first five keep their places; `practiceOf(topic, part)`. Approved samples: the new questions of
  `en-a1-be`, `en-b1-present-perfect`, `en-c1-inversion` (keep their text). Topic page: `button-start-practice` "Alıştırma 1 (5 soru)"
  and `button-start-practice-2` "Alıştırma 2 (5 yeni soru)"; address `#/alistirma/<id>/2` (`part: 2`); counter "Alıştırma 2 · Soru 1 / 5";
  result `button-other-practice`. Saved data unchanged: either practice writes the topic's last result (total 5). `e1-grammar-more`
  checks counts, look-alikes (shared words ≥ 0.7) and that explanations never name a letter.
## Reading and word deck (Stage D4a: English A1–A2; D4b: B1–B2; D4c: C1 – English reading complete)
- Stories: `src/reading/en-a1-stories.ts`, `en-a2-stories.ts` (original texts written for the app; 2 stories per level × 3 chapters;
  A1 about 80–105 words per chapter, A2 about 110–140). "The New Neighbour", chapter 1 "A Truck Next Door" is the teacher's approved
  sample: keep it word for word. Ids `en-a1-new-neighbour`, `en-a1-grandpa-village`, `en-a2-lost-phone`, `en-a2-cooking-contest`;
  chapter ids `<story id>-<n>` are saved, never rename.
- D4b: `en-b1-stories.ts` (`en-b1-last-bus`, `en-b1-summer-job`; 110–170 words per chapter) and `en-b2-stories.ts`
  (`en-b2-viral-video`, `en-b2-debate`; 155–210 words), 10–12 glossed words per chapter. Approved samples, keep word for word:
  "The Last Bus" chapter 1 "The Missed Bus" and "The Viral Video" chapter 1 "Forty Thousand Views". No new storage key.
- D4c: `en-c1-stories.ts`, 4 stories (teacher asked for 4 at C1): `en-c1-interpreter`, `en-c1-algorithm`, `en-c1-restoration`,
  `en-c1-off-the-grid`; 195–240 words and 12–13 glossed words per chapter. Approved samples, keep word for word: "The Interpreter"
  chapter 1 "A Last-Minute Call" and "The Algorithm" chapter 1 "The Internship". No new storage key. English: 12 stories, 36 chapters.
- Stage E2 (plan, story list and 2 samples approved): two more stories per level A1–B2 in `src/reading/en-<level>-stories-more.ts`
  (`en-a1-market`, `en-a1-school-garden`, `en-a2-snow-day`, `en-a2-new-player`, `en-b1-volunteer`, `en-b1-exchange-student`,
  `en-b2-the-app`, `en-b2-lighthouse`; 9–12 glossed words per chapter). They come AFTER the C1 stories in `STORIES.en` (chapters 36–59),
  so the answer places of the older chapters stay the same; each level now lists 4 stories (old first). No headword glossed in an
  earlier story of the same level is glossed again (`e2-reading-more` checks it). Approved samples, keep word for word: "A Day at the
  Market" chapter 1 "An Early Start" and "The Volunteer" chapter 1 "Too Many Dogs". No new storage key. English: 20 stories, 60 chapters.
- Text marks glossed words as `[[key]]`; `glosses[key]` = `{word? (card headword), tr, pos, note?}` (8–12 per chapter, each marked
  once). Two questions per chapter, options[0] correct, then moved to `(g + 3i + 1) % 4` (g = chapter number over all English
  chapters), Turkish explanations. Types and helpers (`sentences`, `sentenceOf`, `glossNote`) in `reading-types.ts`; `stories.ts`
  has `STORIES` ({en, de: []}), `readingLevels`, `defaultReadingLevel`, `chapterById`, `cardInfo`.
- Pages `src/pages/reading-pages.tsx`: list with level tabs (learner's level or the highest below), "Bölüm N’den devam et",
  chapter chips; chapter = text, tap a word → bottom panel (meaning, part of speech, note, "Desteme ekle" / "Destende ✓"),
  2 questions (lock after one tap), "Bölümü bitir" appears after both; done screen with Menti, weekly view, next chapter.
- Word deck `src/pages/words-pages.tsx` + `src/words/words-model.ts` (teacher approved rules): card front = headword, its story
  sentence and "Story · Bölüm N"; "Anlamını göster"; "Tekrar göster" (step 0, back later today) / "Biliyorum" (next review after
  1, 3, 7, 14, then every 30 days). At most 20 answers a day (`DAILY_LIMIT`), then Menti: "Bugünlük bu kadar". Real counts only.
- Weekly view `src/pages/week-card.tsx` + `src/words/week.ts`: on the language page, the deck page and the chapter-done screen.
  A day counts with a finished chapter (reading `days`) or at least one deck answer (words `days`).
- Review list for the teacher: `node scripts/story-list.ts` writes `docs/okuma-hikayeleri.md`.

## Listening (Stages D5a: English A1–A2, D5b: B1–B2, D5c: C1)
- Teacher approved (Dec 2026): split like D4; 6 tracks per level, 3 questions each; mixed kinds (Konuşma, Mesaj, Duyuru, Anlatım);
  two recordings per track ("Yavaş" / "Doğal"); the new key `dil-koprusu:listening:v1`. Approved samples, keep word for word:
  A1 track 1 "Lunch at the Canteen", A2 track 1 "The School Trip", B1 track 1 "A Summer Decision", B2 track 1 "Why We Forget",
  C1 tracks 1 "The Four-Day Week" and 2 "The Myth of Multitasking".
- Data: `src/listening/en-a1-listening.ts`, `en-a2-…`, `en-b1-…`, `en-b2-…`, `en-c1-listening.ts` (A1 60–140, A2 100–200, B1 150–230, B2 200–280, C1 250–350 words; `SourceTrack`: id `<lang>-<level>-listen-<n>` (saved, never rename),
  title, kind, Turkish situation, `voices` speaker → Kokoro voice, `lines` with `[[key]]` glosses, 3 questions options[0] correct).
  Types and helpers in `listening-types.ts` (`arrangeTrack` puts answers at (g + 3i + 1) % 4 over all English tracks,
  `lineSentences`/`spokenSentences` split after . ! ? before a capital or `[[`; write "Mr", "Mrs" without a full stop).
  `listening.ts`: `LISTENING` ({en, de: []}), `SPEEDS` per level (A1 0.75/0.92, A2 0.8/0.97, B1 0.85/1, B2 0.9/1, C1 0.9/1.05),
  `defaultSpeed` (Yavaş at A1–A2, Doğal from B1; not saved), `listeningLevels`, `defaultListeningLevel`, `trackById`.
- Recordings: `public/audio/en/<id>-slow.mp3` and `-natural.mp3` (60 files, 20 MB, mono 40 kbit/s) and `src/listening/timings.ts`
  (start and end of every sentence), made once offline with Kokoro and the AI Exam Survival voices: `scripts/listening-audio/README.md`.
  Record again after changing a text. Check names with the phonemizer first ("Can" sounded like the verb, so A1 track 6 uses "Arda";
  "Burak" became "byurak"; "Ms", "Dr" and "p.m." are spelt letter by letter, so write "Mrs", "Professor" and "six in the evening";
  "Elena Ruiz" got a linking r ("Eleener"), so C1 track 6 uses "Elena Martin").
  The service worker saves a recording the first time it is played (audio is not precached).
- Page `src/pages/listening-pages.tsx`: list with level tabs; track page = situation and speakers, tip, sticky player (▶/❚❚,
  seek bar, "↺ 5 sn geri", Yavaş/Doğal keeps the same sentence), questions (`QuestionList`, shared with reading), then
  "Metni göster" (only after all answers): speaker names, ▶ before every sentence plays just that sentence (highlighted),
  glossed words open `WordPanel` (shared) with "Desteme ekle". Deck cards `<track id>:<key>`; `cardInfo` gives `source`
  ("<title> · Dinleme") and `sentence`. "Dinlemeyi bitir" saves; done screen with the real score, weekly view, next track.
- `docs/dinleme-metinleri.md` (made by `node scripts/listening-list.ts`): every track for the teacher's check.
- Stage E3 (teacher chose 10 tracks per level, split E3a A1–B1 / E3b B2–C1; list and 2 recorded samples approved): E3a adds tracks 7–10
  for A1, A2, B1 in `src/listening/en-<level>-listening-more.ts` (12 tracks, 36 questions, 24 recordings), after the C1 tracks in
  `LISTENING.en` (tracks 30–41), so older answer places stay; each level lists old first. No headword glossed in an older track of
  the level is glossed again (`e3a-listening-more` checks it). Approved samples, keep word for word: A1 track 7 "A Birthday Present"
  and B1 track 7 "Volunteers Wanted". They join shadowing and the level audio box by themselves (A1–B1: 32 files). No new storage key.
  E3b adds tracks 7–10 for B2 and C1 in `en-b2-listening-more.ts` / `en-c1-listening-more.ts` (8 tracks, 16 recordings; tracks 42–49):
  every level now has 10 tracks (50 in all, 32 files per level). Approved samples, keep word for word: B2 track 7 "Should Homework Be
  Banned?" (speaker Arda: Kokoro read "Efe" as "ef") and C1 track 8 "Why Cities Plant Trees". Write "Doctor" in spoken text, not "Dr".

## Speaking (Stage D6a: shadowing + tasks A1–A2; D6b: tasks B1–B2; D6c: tasks C1)
- No live AI, no speech recognition (the browser's sends sound to a server), no scores. The learner's recordings
  (`src/speaking/use-recorder.ts`, MediaRecorder) are in-memory blob URLs only: never uploaded, never saved, gone when the page closes;
  the microphone is released when a recording stops. Refused / missing microphone or no MediaRecorder: Turkish note (`mic-note`) and a
  silent 30-second timer ("Süreyi başlat (kayıtsız)") so the task still works. the D6a model test checks the recorder never stores sound.
- Page `src/pages/speaking-pages.tsx` (tile "Konuşma", opens on the learner's level): privacy line, level tabs A1–C1, "1. Gölge konuşma"
  = every listening track of the level, sentence by sentence with the existing recordings and `TIMINGS` (Dinle plays one sentence,
  Yavaş/Doğal, record max 10 s, "Benim sesim", "Önce örnek, sonra ben", "Tekrar kaydet", "Gölge konuşmayı bitir" on the last sentence);
  "2. 30 saniye konuş" = the level's tasks (or a "later" note): Turkish task, helper phrases, timer that stops the recording at 30 s,
  "Kendimi dinle", "Yeniden dene", "Kendine sor" (3 ticks, not saved), model answer only after a try (Yavaş/Doğal, "Metni göster"),
  "Görevi bitir". Done screen with the weekly view and the next task/track.
- Tasks: `src/speaking/en-a1-speaking.ts`, `en-a2-…`, `en-b1-…`, `en-b2-…`, `en-c1-speaking.ts` (6 per level, 30; id `<lang>-<level>-speak-<n>`, saved, never rename;
  `speaking.ts`: `SPEAKING` {en, de: []}, `tasksOf`, `speakingLevels` = listening levels). Approved samples, keep word for word: A1 task 1
  "Kendini tanıt", B1 task 1 "Unutamadığın bir gün", B2 task 1 "Ödevler kaldırılmalı mı?",
  C1 tasks 1 "Yapay zekâ ve öğrenme" and 2 "Başarı nedir?". Model answers A1–A2 40–70, B1–B2 60–85, C1 70–90 words, under 30 s at the natural speed, one Kokoro voice each:
  `public/audio/en/<id>-slow.mp3` / `-natural.mp3` (SPEEDS of the level), recorded with `node scripts/speaking-audio/export.ts` and
  `scripts/listening-audio/generate.py` (its timings file goes to the scratchpad, not used).

## Behaving like an app (Stage D7a, after the readiness review of Dec 2026; German: teacher's choice B)
- Every screen has an address after `#` (`src/routing/routes.ts`, pure, tested: `hashOf`, `viewOf`, `replacesPrevious`), e.g.
  `#/dinle/en-b1-listen-2`, `#/dil-bilgisi/A2`, `#/gorev/en-a1-speak-1`. The phone's back button goes to the screen before; on the
  language page (`#/`) it leaves the app. On-screen "Geri" buttons step back in the history (`App.tsx` keeps the visit's addresses in
  memory; a list counts as the same screen with or without a level). A refresh or a shared link opens the same screen; half-done practice
  starts again, results and "bitti" screens go back to their list (nothing is saved twice). Back during the placement test opens the
  test's own "Testten çık" card (`quitRequest`). Unknown addresses or ids: `NotFound` (`not-found.tsx`, Menti surprised).
  Addresses are never saved (no new storage key).
- `ErrorScreen` (`components/error-screen.tsx`, in `main.tsx`): an unexpected error shows Menti and "Bir şey ters gitti. Kayıtların
  yerinde"; it never touches saved data.
- German is hidden (`LANGUAGE_PUBLISHED` in `languages.ts`, `de: false`) with the note `german-note` on the language choice until a German
  teacher has checked its content; a saved German choice is kept (the language choice opens). The "deneme sürümü" badge is gone; the road
  map card shows the level's real counts and buttons to the four parts; index.html and the manifest describe only English A1–C1.

## Speed and accessibility (Stage H1, after the audit of 31 Dec 2026; teacher chose 1A = load by parts, 2B = Menti while loading)
- The first screen loads one small file (about 93 KB compressed, was 342 KB): the content and the content screens load only
  when a screen needs them. `src/sections/<grammar|reading|listening|speaking|games|words|placement>.ts` re-export a part's pages and
  content helpers; `useSections(names)` (`src/sections/use-sections.ts`) loads them with `import()`; `sectionsFor(view.name)` in
  `App.tsx` says which parts a screen needs, and `renderSection` draws those screens once they are there. While a part loads
  (after 250 ms): thinking Menti + "Yükleniyor…" (`section-loading`, role status); if it cannot load: "Bu bölüm açılamadı…" +
  "Bir daha dene" (`section-failed`, reloads). The offline helper still keeps every file, so every part opens offline.
  Browser tests must wait for a part's screen after opening it (e.g. `tid(page, 'grammar-list').waitFor()`).
- Home, road map, About and the addresses (`routes.ts`) use `src/content/content-index.ts` (ids and levels only, GENERATED by
  `node scripts/content-index.ts`; run it after changing content, `h1-speed` fails while it is out of date) through
  `src/content/content-model.ts` (`idsOf`, `levelsOf`, `levelOf`, `exists`, `topicHasMore`, `isCard`, `deckIdsOf`).
  Never import a content file (grammar.ts, stories.ts, listening.ts, speaking.ts, chats.ts, placement.ts, timings) from a file
  the first screen loads: `h1-speed` follows the imports from `main.tsx` and fails.
- Accessibility (axe, WCAG 2.5.3): the language chip's name starts with its visible text ("İngilizce · A2, dili değiştir"); level
  tabs have no separate aria-label (visible "A2 10 konu" is the name); an empty grammar table head cell is a `td`.
  `tests/browser/h1-test.cjs` runs axe-core (dev dependency 4.10.3) on 18 screens, phone and tablet: no serious or critical problem.
- Measured with Lighthouse 12 (phone, slow 4G, compressed like GitHub Pages, local copy): performance 87–90 → 99–100,
  first paint 3.1 s → 1.5 s. No change in look, texts, addresses or saved data; no new storage key.

## Google search (Stage I1; teacher chose 1A = short intro text, 2A = HTML tag verification)
- `index.html`: title "Dil Köprüsü – Ücretsiz İngilizce Öğren (A1–C1, Türkçe anlatım)", longer description, canonical
  https://dil-koprusu.com.tr/, share tags (og:*, twitter card) with `public/og-image.png` (1200×630, Menti + name; rebuild with
  `node scripts/make-og-image.cjs` after a build), search data (schema.org WebApplication, free, Turkish; never invented ratings),
  and a short Turkish intro inside `#root` (shown until the app starts; React replaces it). `public/robots.txt` + `public/sitemap.xml`
  (home address only: the app uses # addresses, so Google sees one page). These three files are not precached.
- Google Search Console: the teacher adds the site (URL prefix) and sends the `google-site-verification` meta tag; it goes in
  `index.html` (not a secret). Then the teacher submits `sitemap.xml` and asks for indexing. No analytics code is added.
- The same-named site dilkoprusu.com (checked 1 Jan 2027) did not answer (no public DNS record); search found nothing about it.

## Writing (Stage H4; teacher chose 1A = its own "Yazma" part, 2A = only finish dates saved, 3A = 6 tasks per level; samples approved)
- No live AI, no scores. `src/writing/writing-types.ts` (pure, tested): `WORD_RANGE` A1 25–40, A2 40–60, B1 70–100, B2 100–130, C1 120–160;
  `wordCount` (words with a letter), `phrasesUsed` (fixed parts of a helper phrase in order, 1–12 words where "…" is; case, punctuation
  and ’/' ignored), `checkSentences` (small first letter, no . ! ? at the end; greeting/closing lines ending with a comma (≤ 6 words) and
  short signature lines (≤ 4 words) are left out), `checkWriting`. Tasks: `src/writing/en-a1-writing.ts` … `en-c1-writing.ts` (6 per level,
  30; id `<lang>-<level>-write-<n>`, saved, never rename; `writing.ts`: `WRITING` {en, de: []}, `writingOf`, `defaultWritingLevel`).
  Approved samples, keep word for word: A1 task 1 "Hafta sonu planım", B2 task 1 "Okul kantini hakkında öneri". Every model text is in its
  range, uses all its helper phrases and passes its own sentence check (`h4-writing` test). Written for the app; the teacher may correct them.
- `src/pages/writing-pages.tsx` (section `writing`, H1 loading): tile "Yazma" (✍️, after Konuşma; "30 görev · A1–C1 · N bitti"), list
  `#/yazma[/<level>]` (tabs, privacy line), task `#/yaz/<id>`: helper phrases, textarea (`writing-text`, spellcheck off, live word count),
  "Kontrol et" (counts only: length, helper phrases used, sentences; note that it cannot find grammar mistakes), "Metni kopyala"
  (clipboard; the learner may send it to the teacher themselves), "Kendine sor" (3 task-specific ticks, not saved), the model text only
  after a check with at least half the level's lower limit (`tryWords`), "Görevi bitir" then; done screen `#/yazma-bitti/<id>` (shown once).
  The text is kept in the page only (gone on refresh or leaving). Road map row "Yazma", About counts "30 yazma görevi", backup summary.

## Word audio (Stage H3; teacher chose 1A = British female voice bf_emma, 2A = words only, no sentences)
- `public/audio/en/words/<slug>.mp3`: one recording per English headword a learner can tap (stories and listening texts, 999 words,
  about 5 MB, 40 kbit mono), made once offline with Kokoro (voice bf_emma, speed 0.9, en-gb): `scripts/word-audio/` (README in
  generate.py). `wordSlug` / `wordAudioPath` in `src/audio/word-audio.ts`. Homographs: "tear" (verb, yırtmak) and "close" (verb,
  kapanmak) are read from phonemes (`PHONEME_FIXES`), the other six (refuse, contract, lead, subject, live, record) were right as they are.
  "ache" sounded like "like" in every British try; the teacher chose the American female voice af_heart for it (`VOICE_FIXES`).
  After a content change: `node scripts/word-audio/words.ts > words.json`, generate.py (keeps existing files), `node scripts/audio-sizes.ts`.
- `WordAudioButton` (🔊, `aria-label` "<word> kelimesini dinle") in the word panel of stories and listening texts (`button-word-audio`),
  on the review card (`button-review-audio`) and in the deck list (`button-deck-audio-<card id>`); shown only when the file exists
  (`AUDIO_SIZES`), "Ses açılamadı" when it cannot load. The service worker keeps a played word (audio cache); the level box
  "<level> seslerini internetsiz dinle" downloads the level's words too ("10 dinleme, 6 konuşma görevi ve N kelimenin sesleri").
  Nothing is saved; no new storage key.

## About and Privacy (Stage D7b; contact address chosen by the teacher)
- `src/pages/about-page.tsx` at `#/hakkinda` (opens with or without a chosen language; Google Play needs a reachable privacy page), texts and
  real counts in `about-model.ts` (`CONTACT_EMAIL` = dilkoprusu.ai@gmail.com, `ABOUT_UPDATED`, `contentSummary()`, `PRIVACY_POINTS`).
  Footer link "Hakkında · Gizlilik" (`link-footer-about`) next to "Bu cihazdaki verilerimi sil" on every page. Says "AI Kulübü" only.
- The privacy text must stay true: no account, no server, no ads, no cookies, no visitor counter, data only in this browser, speaking
  recordings only in memory, files and played recordings in the browser cache, GitHub Pages can see the IP address, fonts and sounds are
  the site's own files. `d7b-about` fails if the code contacts another site, uses cookies, analytics, IndexedDB, a new storage key or the
  microphone outside `use-recorder.ts`: then update the text and `ABOUT_UPDATED`.
- `docs/konusma-gorevleri.md` (30 tasks) is generated by `node scripts/speaking-audio/make-docs.ts` from the task data; `d7b-about` fails
  while it is out of date.

## Keeping the data (Stage D7c; plan and samples approved)
- Persistent storage: `src/backup/keep.ts` `askToKeep()` (navigator.storage.persist, no question shown; asked from `App.tsx` once something
  is saved) and `keepStatus()`; the About page shows the browser's real answer (`keep-status`: "🔒 Kayıtların korunuyor." or "Tarayıcı, yer
  azalınca kayıtlarını silebilir. Yedek almanı öneririz.").
- Back up and restore: `src/backup/backup-model.ts` (pure, tested) and `backup-ui.tsx` (`BackupPanel`, About page above "Gizlilik: kısaca",
  `about-backup`). File `dil-koprusu-yedek-YYYY-MM-DD.json` = `{app: "dil-koprusu", version: 1, createdAt, data: {key: raw saved text}}` for every
  key in `APP_STORAGE_KEYS` that exists (raw text, so shapes never change), made on the device as a Blob download. Restore: choose a file →
  summary (`summaryOf`, real numbers) + warning → "Evet, geri yükle" replaces this device's Dil Köprüsü keys (other sites untouched); if the
  browser refuses, the data before is put back. Broken, foreign, empty or over 5 MB files are refused and nothing changes. "Devam et" reloads.
- Level audio: `src/audio/level-audio-box.tsx` (`LevelAudioBox`, on the Listening and Speaking lists under the level tabs, `listening-audio` /
  `speaking-audio`): "<level> seslerini internetsiz dinle · 10 dinleme ve 6 konuşma görevinin sesleri · 32 dosya · 6,5 MB" (every level since E3b; counts follow the data). Downloads the level's
  own files into the service worker's audio cache `dil-koprusu-audio-v1` (files already played count); states idle / loading (N / 24) / done /
  failed ("Bağlantı kesildi; N / 24 dosya indi." + "Yeniden dene"). Files and sizes: `level-audio-model.ts` and the GENERATED
  `src/audio/audio-sizes.ts` (`node scripts/audio-sizes.ts` after any new recording; `d7c-keep` fails while it is out of date).
- No new storage key. `about.privacy` point 5 names downloaded recordings and the backup file.

## Install guide "Uygulamayı nasıl kurarım?" (Stage D8; teacher chose the guide instead of Google Play for now)
- `src/install/install-model.ts` (pure, tested: `guessDevice`, `stepsFor`, `STORAGE_NOTE`, `siteAddress`, `shortAddress`) and
  `install-guide.tsx` (`InstallGuide` at `#/kurulum`, opens with or without a language; `InstallGuideLink`). Tabs Android (Chrome),
  iPhone / iPad (Safari), Bilgisayar (Chrome / Edge); the device's tab opens first (iPadOS = Mac with touch), not saved. True storage note:
  Android and computers share the browser's data with the installed app; iPhone / iPad home-screen apps do not (move with the D7c backup).
  No real browser screenshots: keys drawn as `{key:⋮}`. Links: under the language choice and the language page next to the install button
  (`link-install-guide`), About "Telefona kurmak" (`link-about-install`); all hidden inside the installed app (`usePwa().standalone`).
- Printed sheet (`button-install-print`): `install-print` portaled into `<body>`, hidden on screen; `window.print()` with `install-printing` on
  `<html>` (`@media print` in `index.css`: only the sheet, black on white). QR code of the site's own address made on the device with
  `qrcode` 1.5.4 (MIT, loaded only for printing). No school or student names. No new storage key.
- Domain: see "Website" (dil-koprusu.com.tr since 24 Dec 2026); the QR code follows the address by itself.

## Placement test (Stage D2; English 30 questions since Stage E4)
- Stage E4 (teacher approved the 10 new questions and chose "6'da 4"): English has 30 questions, 6 per level (questions 5–6 of
  each level are new, ids `en-<level>-5/6`; every level 2 grammar, 2 vocabulary, 2 reading). Rules follow the questions per level
  (`rulesFor`/`rulesOf`): 6 → pass 4+, stop below 3; 4 (German, still hidden, 20 questions) → pass 3+, stop below 2. Saved counts
  may be 0–6 (`MAX_PER_LEVEL`, same shape; older results out of 4 stay readable). Intro says "Yaklaşık 15 dakikalık".
- `src/placement/placement-en.ts` and `placement-de.ts`: D2 wrote 20 original questions each, 4 per level A1–C1 (grammar, vocabulary,
  reading), prompts in the language, instructions and explanations in Turkish, `options[0]` correct (moved to A–D by `arrange`,
  5 answers on each letter). Explanations never name an option by its letter. Five English ones were the approved samples;
  the teacher (English teacher) approved them. German stays HIDDEN (`PLACEMENT_PUBLISHED.de = false`) until a German teacher
  checks it; until then German learners pick their level or start at A1.
- Rules in `placement-model.ts`: easy → hard; a level is passed with 3+ of 4; after a level with fewer than 2 correct the test
  stops; suggested level = highest level passed without a gap (A1 if none). "Bilmiyorum" = not correct. No timer, no scores or
  percentages: the result shows the real correct count per level ("sorulmadı" for levels not reached).
- Answers stay in memory; leaving the test asks first and saves nothing. The finished test saves level, date and counts.
- `docs/seviye-testi-sorulari.md` (made by `node scripts/question-list.ts`) lists every question for the teachers to check.
- Install as an app (PWA, same design as AI Exam Survival Stage 23): `pwa/service-worker.js` + `pwa/vite-plugin.ts` write
  `sw.js` with a version hash; caches start with `dil-koprusu-`; update notice "Yeni sürüm hazır" + "Yenile".
  `public/manifest.webmanifest`, icons in `public/icons` (temporary bridge icon, rebuild with `node scripts/make-icons.cjs`).
- Website: `.github/workflows/deploy-pages.yml` deploys `dist` on every push to `main`; BASE_PATH from
  `actions/configure-pages`. `404.html` is a copy of `index.html`. Use `%BASE_URL%` in `index.html`; never hard-code `/` for files.
- Address (24 Dec 2026): https://dil-koprusu.com.tr/ (bought by the teacher at METUnic, bireysel, 1 year to 24 Dec 2027; dilkoprusu.com.tr was
  taken; no SSL or e-mail extras). DNS at METUnic: 4 GitHub A records (185.199.108–111.153) + `www` CNAME serefcancakirr-spec.github.io.
  Custom domain saved in Settings → Pages, workflow re-run (built with BASE_PATH=/). The old github.io address redirects there. Saved data is
  per address: no student had used the site before the move (teacher confirmed). After changing the custom domain, run the workflow again.

## Look: "Lacivert ve Hardal" (Stage D1, teacher's choice B of three samples A Sıcak Mercan / B / C Ada Yeşili)
- Colours as tokens in `src/index.css`: page #f4f6fa, white cards, borders #dde3ee, text #1b2438, muted #55607a, navy #1f3a68
  (header name, hero block, main buttons, `theme-color`), soft navy #e6ecf7 (chips, badges), mustard #f2b632 with dark text for
  the one call-to-action. Corners: buttons 10px, cards 14px, hero 18px. Font Outfit 400/600/700, served from the app
  (`@fontsource/outfit`, no Google Fonts request, works offline). No hearts/streaks/leagues/XP, no decorative clutter.
- `tests/browser/d1-test.cjs` checks contrast (WCAG AA) on tablet and phone, the font, the colours, Menti, and that the app
  makes no request to any other website. New colours must keep it green.
- Menti (teacher's choice: the same mascot as AI Exam Survival): `src/components/menti.tsx` copied from AI Exam Survival
  (only the i18n label replaced by a Turkish one); `menti-*` animations in `index.css`, off with reduced motion. Face in the
  header, waving in the home hero, pointing after a language is chosen. Decoration only: never reads or writes data.
- App icon (teacher's choice after two rounds): two speech bubbles, white "A" (English) and mustard "ß" (German, the
  teacher's idea), above a suspension bridge (mustard towers, white deck and cables; teacher's wish), on navy. `node scripts/make-icons.cjs` writes `public/icons/*.png` (maskable
  versions smaller) and `public/favicon.svg`. A new language later may need a new icon idea.

## Saved data (localStorage) – never rename, never change the shape
- `dil-koprusu:profile:v1` (Stage D2, teacher approved): `{version: 1, current: 'en'|'de', languages: {en?|de?: {level: 'A1'…'C1',
  source: 'test'|'self'|'start', testedAt?: 'YYYY-MM-DD', counts?: [5 × number 0–4 or null]}}}`. Written only when the learner
  chooses a language, finishes the test or picks a level (never by a visit). Code: `src/profile/profile-model.ts` (`parseProfile`
  checks the exact shape; anything else is "unreadable": a note is shown, the value is never overwritten, choices are kept in
  memory for the visit) and `use-profile.ts`.
- `dil-koprusu:grammar:v1` (Stage D3a, teacher approved): `{version: 1, topics: {<topic id>: {correct, total, date: 'YYYY-MM-DD'}}}`,
  the last finished practice of each topic. Written only when the 5th question of a practice is finished (leaving in the middle
  saves nothing). Code: `src/grammar/grammar-progress.ts` (same unreadable rule: note on the list, never overwritten) and `use-grammar.ts`.
- `dil-koprusu:reading:v1` (Stage D4a, teacher approved): `{version: 1, chapters: {<chapter id>: 'YYYY-MM-DD'}, days: ['YYYY-MM-DD'…]}`
  (finished chapters with the last finish date; `days` = dates with a finished chapter, newest 14). Written only when "Bölümü bitir"
  is tapped (both questions answered). Code: `src/reading/reading-progress.ts`, `use-reading.ts` (same unreadable rule).
- `dil-koprusu:listening:v1` (Stage D5a, teacher approved): `{version: 1, tracks: {<track id>: 'YYYY-MM-DD'}, days: [...]}` (finished
  tracks, days with a finished track, newest 14; counted in the weekly view). Written only when "Dinlemeyi bitir" is tapped.
  Code: `src/listening/listening-progress.ts`, `use-listening.ts` (same unreadable rule).
- `dil-koprusu:speaking:v1` (Stage D6a, teacher approved, option A): `{version: 1, shadow: {<track id>: 'YYYY-MM-DD'}, tasks: {<task id>:
  'YYYY-MM-DD'}, days: [...]}` (finished shadowing tracks and "30 saniye konuş" tasks, days counted in the weekly view). NEVER audio.
  Written only on "Gölge konuşmayı bitir" / "Görevi bitir". Code: `src/speaking/speaking-progress.ts`, `use-speaking.ts` (same unreadable rule).
- `dil-koprusu:writing:v1` (Stage H4, teacher approved, option 2A): `{version: 1, tasks: {<writing task id>: 'YYYY-MM-DD'}, days: [...]}`
  (finished writing tasks, days counted in the weekly view). NEVER the learner's text. Written only on "Görevi bitir". Last in
  `APP_STORAGE_KEYS` (delete and backup include it). Code: `src/writing/writing-progress.ts`, `use-writing.ts` (same unreadable rule).
- `dil-koprusu:words:v1` (Stage D4a, teacher approved): `{version: 1, cards: {<chapter id>:<gloss key>: {added, due, step}},
  reviews: {date, count}, days: [...]}`. Written only on "Desteme ekle", "Tekrar göster" and "Biliyorum". Code:
  `src/words/words-model.ts`, `use-words.ts` (same unreadable rule).
- `src/storage-keys.ts`: `APP_STORAGE_KEYS` lists every key; "Bu cihazdaki verilerimi sil" removes exactly these and nothing else.
- Every future key starts with `dil-koprusu:` and ends with a version (`:v1`), needs the teacher's approval and is listed here.

## Where we are
- D0 (setup: repository, empty page with language choice, PWA, tests, Pages workflow): merged (PR #1), deployed at
  https://serefcancakirr-spec.github.io/dil-koprusu/, approved by the teacher.
- D1 (look B + Menti + six "yakında" tiles; samples shown, teacher chose B; icon = speech bubbles A + ß above a suspension
  bridge after two rounds): merged (PR #2), deployed, approved by the teacher.
- D2 (remembered language and level, placement test, level picker, road map, delete my data; plan approved with the new key,
  German test hidden, 20 questions, "Bilmiyorum" button; samples approved): built and tested on branch `d2-seviye`,
  backup tag `backup/before-stage-d2` (local only); merged (PR #3), deployed, approved by the teacher.
- D3 split: D3a English A1–A2, D3b B1–B2, D3c C1 (German grammar after a German teacher's check). D3a (20 topics, progress saved
  under the new key; plan and the two sample topics approved): built and tested on branch `d3a-dil-bilgisi`, backup tag
  `backup/before-stage-d3a` (local only); merged (PR #4), deployed, approved by the teacher.
- D3b (B1–B2, 20 topics, no new key; topic list and two samples approved): built and tested on branch `d3b-dil-bilgisi`,
  backup tag `backup/before-stage-d3b` (local only); merged (PR #5), deployed, approved by the teacher.
- D3c (C1, 10 topics, no new key; topic list and two samples approved): built and tested on branch `d3c-dil-bilgisi`,
  backup tag `backup/before-stage-d3c` (local only); merged (PR #6), deployed, approved by the teacher. English grammar is complete
  (A1–C1, 50 topics).
- D4 split by the teacher: D4a English A1–A2 stories + word deck, D4b B1–B2, D4c C1. Plan approved with the two new keys
  (`reading:v1`, `words:v1`), the deck rules (1, 3, 7, 14, 30 days, 20 a day) and the sample stories; the teacher asked for a
  streak and chose the gentle weekly view. D4a (4 stories, 12 chapters, 24 questions, 123 words to tap): built and tested on branch
  `d4a-okuma`, backup tag `backup/before-stage-d4a` (local only); merged (PR #7), deployed. Tested on the tablet and approved by the teacher.
- D4b (B1–B2, 4 stories, 12 chapters, 24 questions, 136 words to tap, no new key; story list and the two samples approved):
  built and tested on branch `d4b-okuma`, backup tag `backup/before-stage-d4b` (local only); merged (PR #8), deployed. Tested on the tablet and approved by the teacher.
- D4c (C1, 4 stories, 12 chapters, 24 questions, 145 words to tap, no new key; plan and the two samples approved, teacher chose 4 stories):
  built and tested on branch `d4c-okuma`, backup tag `backup/before-stage-d4c` (local only); merged (PR #9), deployed. Tested on the tablet and approved by the teacher.
- D5 (listening): plan and two recorded samples approved with the new key `listening:v1`, split D5a A1–A2, D5b B1–B2, D5c C1.
  D5a (12 tracks, 36 questions, 24 recordings, 101 words to tap): built and tested on branch `d5a-dinleme`, backup tag
  `backup/before-stage-d5a` (local only); merged (PR #10), deployed. Tested on the tablet and approved by the teacher.
  D5b (B1–B2, 12 tracks, 36 questions, 24 recordings, 119 words to tap, no new key; samples and track list approved):
  built and tested on branch `d5b-dinleme`, backup tag `backup/before-stage-d5b` (local only); merged (PR #11), deployed. Tested on the tablet and approved by the teacher.
  D5c (C1, 6 tracks, 18 questions, 12 recordings, 67 words to tap, no new key; the two samples and the track list approved):
  built and tested on branch `d5c-dinleme`, backup tag `backup/before-stage-d5c` (local only); merged (PR #12), deployed. Tested on the tablet and approved by the teacher.
  Every listening level is open.
- D6 (speaking without AI): plan and samples approved (A1 "Kendini tanıt", B1 "Unutamadığın bir gün"), teacher chose option A = the new
  key `speaking:v1`; split D6a shadowing (all levels) + tasks A1–A2, D6b tasks B1–B2, D6c tasks C1.
  D6a (12 tasks, 24 model recordings, shadowing over the 30 listening tracks): built and tested on branch `d6a-konusma`,
  backup tag `backup/before-stage-d6a` (local only); merged (PR #13), deployed. Tested on the tablet and approved by the teacher.
  D6b (B1–B2, 12 tasks, 24 model recordings, no new key; the B2 sample and the task list approved): built and tested on branch
  `d6b-konusma`, backup tag `backup/before-stage-d6b` (local only); merged (PR #14), deployed. Tested on the tablet and approved by the teacher.
  D6c (C1, 6 tasks, 12 model recordings, no new key; the two samples and the task list approved): built and tested on branch
  `d6c-konusma`, backup tag `backup/before-stage-d6c` (local only); merged (PR #15), deployed. Tested on the tablet and approved by the teacher.
  Every speaking level has tasks (30).
- Readiness review (Dec 2026, teacher asked how to make it an app): plan D7a app behaviour → D7b About and Privacy + speaking docs →
  D7c keeping data (persistent storage, backup/restore, download a level's recordings) → D7d Google Play (only if the teacher decides;
  needs a domain and a developer account). D7a (plan and samples approved, German B): built and tested on branch `d7a-uygulama`,
  backup tag `backup/before-stage-d7a` (local only); merged (PR #16), deployed. Tested on the tablet and approved by the teacher.
  D7b (About and Privacy + speaking docs; plan and samples approved, contact dilkoprusu.ai@gmail.com): built and tested on branch
  `d7b-hakkinda`, backup tag `backup/before-stage-d7b` (local only); merged (PR #17), deployed. Tested on the tablet and approved by the teacher.
  D7c (persistent storage, back up / restore, level audio download; plan and samples approved): built and tested on branch `d7c-kayitlar`,
  backup tag `backup/before-stage-d7c` (local only); merged (PR #18), deployed. Tested on the tablet and approved by the teacher.
- D8 install guide (teacher chose it over Google Play for now; plan and samples approved): built and tested on branch `d8-kurulum`,
  backup tag `backup/before-stage-d8` (local only); merged (PR #19), deployed. Tested on the tablet and approved by the teacher.
- E1 grammar Alıştırma 2 (250 questions; plan and samples approved, teacher chose two short practices): built and tested on branch
  `e1-dilbilgisi`, backup tag `backup/before-stage-e1` (local only); merged (PR #20), deployed. Tested on the tablet and approved by the teacher.
  Site opened to students (Dec 2026).
- E2 reading (8 more stories A1–B2, 24 chapters, 48 questions, 235 new words; plan, story list and samples approved): built and tested
  on branch `e2-okuma`, backup tag `backup/before-stage-e2` (local only); merged (PR #21), deployed. Tested on the tablet (updated with "Yenile") and approved by the teacher.
- E3 listening (teacher: 10 tracks per level; split E3a A1–B1, E3b B2–C1; list and 2 recorded samples approved). E3a (12 tracks,
  24 recordings, about 5 MB): built and tested on branch `e3a-dinleme`, backup tag `backup/before-stage-e3a` (local only);
  merged (PR #22), deployed. Tested on the tablet and approved by the teacher.
  E3b (8 tracks B2–C1, 16 recordings; 2 recorded samples approved): built and tested, backup tag `backup/before-stage-e3b`
  (local only); merged (PR #23), deployed. Tested on the tablet and approved by the teacher.
- E4 (English placement test 30 questions; 10 new questions approved, teacher chose 4 of 6 to pass a level): built and tested on branch
  `e4-seviye-testi`, backup tag `backup/before-stage-e4` (local only); merged (PR #24), deployed. Tested on the tablet and approved by the teacher.
- E5 back button (teacher: "gözler geri kısmını arıyor"; samples A and B shown, teacher chose A): `BackLink` in `src/components/ui.tsx`
  is now a big "← <where it goes>" button (min 44 px, arrow + label) and the FIRST thing at the top left of every inner page; the
  small right-hand links moved there (same test ids and handlers). Added to pages that had none: roadmap, level picker, about,
  install, not found, placement result (`button-result-home`), grammar result, chapter/track/speaking done, review finished
  (`button-*-top-back`); the placement test's "Testi bırak" is the same button and still asks first. Language home and language
  choice have none. Phone back button unchanged. Built and tested on branch `e5-geri-dugmesi`, backup tag `backup/before-stage-e5` (local only);
  merged (PR #25), deployed. Tested on the tablet and approved by the teacher.
- E6 grammar explanations (teacher's idea: more examples + Turkish and English; plan and samples "to be" + B1 Present Perfect approved;
  teacher chose 8 examples, always opens in Turkish, two parts: E6a A1–B1, E6b B2–C1). E6a: `src/grammar/en-explain-a1-b1.ts`
  (`TopicExtra` per topic id: 4 new examples, added AFTER the 4 older ones, and `en` = when / table head / rows (only when the Turkish
  table has Turkish words) / warning in English); `EXTRA` and `withExtra` in `grammar.ts` join them; the source topic files and the
  exercises are unchanged. Topic page: "Türkçe | English" switch (`explain-switch`, `button-explain-tr|en`, only on topics with `en`);
  English changes "Ne zaman? / Yapı / Örnekler / Dikkat!" to "When? / Form / Examples / Watch out!" and the texts; example meanings stay
  Turkish. The choice is App state only (stays for the visit, a refresh opens Turkish): no new storage key. `docs/dil-bilgisi-konulari.md`
  lists the new examples "(yeni)" and the English explanation. Built and tested on branch `e6a-konu-anlatimi`, backup tag
  `backup/before-stage-e6a` (local only); merged (PR #26), deployed. Tested on the tablet and approved by the teacher. Then E6b (B2–C1), and Google Play preparation (plan and samples
  shown: store texts, feature graphic, 4 screenshots; decisions pending).
- E7 plain, human wording (a learner said the texts sound "AI-like"; samples shown, teacher chose A = "sınıftaki öğretmen": sen dili,
  short and warm, like a teacher in class; no slogans, no long lists, little praise). Only Turkish display texts change; learning content in
  English, design and saved data stay. Proposed split: E7a screen texts + Menti, E7b grammar explanations (with E6b).
  E7a (approved): 77 Turkish screen texts rewritten in that style (language choice "Merhaba, ben Menti!", home "Bugün ne çalışmak istersin?",
  week card (title "Bu hafta" with 0 days), result and done messages, unreadable-data notes "açamadığımız", not found, error, delete, backup, install, about privacy
  sentences with the same promises). Button labels, test ids, design and saved data unchanged. `tests/model/e7a-plain-wording.test.ts`
  keeps the approved sentences and keeps old patterns out ("köprü kuralım", "Harika", "öneririz", "okunamayan eski", "göz atabilirsin" …).
  Built and tested on branch `e7a-sade-dil`, backup tag `backup/before-stage-e7a` (local only); merged (PR #27), deployed. Tested on the tablet and approved by the teacher. Next: listening questions (teacher: "dinleme
  soruları da az", plan and samples first), then E6b + E7b.
- E8 listening questions (teacher: "dinleme soruları da az"; plan and samples approved; teacher chose A = 3 → 6 questions per track,
  A = all on the same page, two parts: E8a A1–B1, E8b B2–C1). E8a: `src/listening/en-questions-more-a1-b1.ts` (3 new questions per
  A1–B1 track: main idea, a phrase in context, an inference or "which is true?"; options[0] correct, Turkish explanations); joined in
  `listening.ts` (`MORE_QUESTIONS`, appended before `arrangeTrack`, so the older three keep their answer places). Track files and
  recordings unchanged; listening progress saves only dates, so no data change. "Bütün soruları cevaplayınca…" hint. Old tests check
  the first three. `docs/dinleme-metinleri.md` marks new ones "(yeni)". Built and tested on branch `e8a-dinleme-sorulari`, backup tag
  `backup/before-stage-e8a` (local only); merged (PR #28), deployed. Tested on the tablet and approved by the teacher.
  E8b: `src/listening/en-questions-more-b2-c1.ts` (3 new per B2–C1 track: main idea or detail, a phrase in context, the speaker's
  purpose or attitude), joined the same way; now every English track has 6 questions (150 new). Built and tested on branch
  `e8b-dinleme-sorulari`, backup tag `backup/before-stage-e8b` (local only); merged (PR #29), deployed. Tested on the tablet and approved by the teacher.
- E6b + E7b (teacher: "Uygun, E6b'ye başla, E7b B2–C1 ile birlikte onaylandı"; samples B2 Present Perfect Continuous and C1 inversion
  approved): `src/grammar/en-explain-b2-c1.ts` (4 new examples + English explanation per B2–C1 topic; English tables have no Turkish terms),
  joined in `grammar.ts` `EXTRA`; now all 50 English topics have 8 examples and the "Türkçe | English" switch. E7b: the Turkish "Ne zaman?"
  (`when`) of the 20 B2–C1 topics rewritten in the "sınıftaki öğretmen" style in `en-b2.ts` / `en-c1.ts` (tables, warnings, exercises
  unchanged; A1–B1 texts not touched). Built and tested on branch `e6b-konu-anlatimi`, backup tag `backup/before-stage-e6b` (local only); merged (PR #30), deployed. Tested on the tablet and approved by the teacher ("E7b onaylandı").
- E7c (teacher: "Uygun, E7c'ye başla"; samples to be, Past Simple, B1 Present Perfect approved): the Turkish "Ne zaman?" (`when`) of the
  30 A1–B1 topics rewritten in the same plain style in `en-a1.ts` / `en-a2.ts` / `en-b1.ts` (keywords, bold words, tables, warnings,
  examples and exercises unchanged), so all 50 topics now use it. `e7c-grammar-wording` checks the samples, banned textbook phrases on
  all 50 and the kept keywords. Built and tested on branch `e7c-sade-anlatim`, backup tag `backup/before-stage-e7c` (local only); merged (PR #31), deployed. Tested on the tablet and approved by the teacher.
- F1 games (a learner: "sınav gibi boğucu, oyun ekleyelim"; samples approved; teacher chose both ways to play, nothing saved,
  two parts: F1a Kelime eşleştirme, F1b Cümle kur). F1a: section "Oyunlar" (🎲, `SECTIONS` id `games`, stage F1) → `#/oyunlar`
  (`GamesPage` in `src/pages/games-pages.tsx`): way to play (İki sütun = open columns, Hafıza kartları = 12 closed cards) and words
  (a level A1–C1, default the learner's level, or "Destem" once the deck has 6 different words); choice kept for the visit only.
  Round `#/eslestir/<A1…C1|deste>` or `#/hafiza/<…>` (a new round on every visit or refresh). `src/games/match-model.ts` (pure, tested):
  words = the glossed words of the level's stories and listening tracks (190–243 a level, ids are deck card ids, `shortMeaning`
  drops notes in brackets), 6 words with 6 different meanings, seeded shuffle. A wrong pick only shakes (`game-shake`, none with
  reduced motion) and Menti says "Olmadı, bir daha dene."; no score, time, XP or hearts. The end lists the words with
  "Desteme ekle" / "Hepsini desteme ekle" (the deck's own key, only on a tap). No new storage key. Built and tested on branch
  `f1a-kelime-eslestirme`, backup tag `backup/before-stage-f1a` (local only); merged (PR #32), deployed.
  Tested on the tablet and approved by the teacher. 
  F1b "Cümle kur" (card on the Oyunlar page, level A1–C1, default the learner's level) → `#/cumle-kur/<level>` (`SentenceGame`):
  `src/games/sentence-model.ts` (pure, tested): sentences = the grammar topics' examples of the level without "—" dialogues,
  3 to 8–12 words (63–73 a level), a round = 5 sentences from 5 different topics; words mixed, never in their own order; the end
  mark stays fixed. Tap a word to place it, tap a placed word to take it back; "Kontrol et" marks right places green, wrong ones
  orange (Menti: "Neredeyse oldu! N kelime yerinde…"); "Tekrar dene" keeps the right start; "İlk kelimeyi göster" (fixed words),
  "Cevabı göster"; the end lists the sentences with Turkish and topic. Only the example's word order counts (said on the page).
  No score, nothing saved, no new storage key. Built and tested on branch `f1b-cumle-kur`, backup tag `backup/before-stage-f1b` (local only); merged (PR #33), deployed.
  Tested on the tablet and approved by the teacher. Stage F1 (games) is done.
- F2 "Dinle ve yaz" (third game; samples approved; teacher chose 1B = the gap is a glossed word when the sentence has one, else
  its longest meaningful word, and 2A = one missing word). Card on the Oyunlar page (level A1–C1, default the learner's level;
  tile note "3 oyun · süre yok, puan yok") → `#/dinle-yaz/<level>` (`DictationGame` in `src/pages/dictation-game.tsx`).
  `src/games/dictation-model.ts` (pure, tested): sentences of the level's listening recordings, 3 to 12–20 words (`MAX_WORDS`),
  108–137 a level; a round = 5 sentences from 5 recordings. Only that sentence plays (its [start, end] in `TIMINGS`; no new
  recordings), as often as wanted, Yavaş (first) or Doğal. Input without autocorrect/capitals/spellcheck. `checkWord`: case and
  ’/' do not matter; 1 letter off (2 for 6+ letters, a swap of two neighbours = 1) = "Çok yakın". Hints: İlk harfi göster (never
  the whole word), Türkçesini göster (glossed words), Cevabı göster (after a try). Right/shown: speaker, meaning, "Desteme ekle"
  (deck key, only on a tap). The end lists the sentences. No score, nothing saved, no new storage key.
  First visit: when the offline helper takes over in the middle of loading, the browser can drop the recording; the page then
  says "Ses açılamadı…" and "Bir daha dinle" loads it again (`el.load()`). `tests/browser/pages-server.cjs` now answers byte
  ranges like GitHub Pages. Built and tested on branch `f2-dinle-yaz`, backup tag `backup/before-stage-f2` (local only); merged (PR #34), deployed. Tested on the tablet and approved by the teacher.
- F3a "Sıra sende" (fourth game, a speaking chat; samples approved; teacher chose 1A = on the Oyunlar page + a link box on the
  Konuşma page (`speaking-chat-link`), 2A = 4 chats a level, 3A = question text hidden until "Yazılı göster", 4A = F3a A1–B1 now,
  F3b B2–C1 later). `src/speaking/en-chats-a1-b1.ts` (12 original chats × 5 turns: question, Turkish hint, 2–3 helper phrases,
  sample answer, Menti's Turkish check question), `chats.ts` (pure: `chatsOf`, `chatLines`, `chatSentences`, `lineRange`).
  One Kokoro recording per chat and speed (question 1, sample 1, question 2, …; asker and answer voices differ), timings in
  `src/speaking/chat-timings.ts` (`scripts/chat-audio/export.ts`, README). `src/pages/chat-game.tsx` + `src/audio/use-range-player.ts`:
  "Soruyu dinle" plays only that question; "Cevabımı kaydet" (max 15 s, `useRecorder`, in memory only, never uploaded or
  saved, no speech recognition = no check of the learner's voice, no score); "Mikrofonsuz: sesli söyledim, devam"; then the
  sample answer and Menti's check; end = the whole chat, "Baştan dinle", next chat. Route `#/sohbet/<chat id>`; the level is
  kept in memory (`GameChoice.chatLevel`). No new storage key. Approved samples (A1 "Yeni sınıf arkadaşı", B1 "Hafta sonu planı")
  word for word (`f3a-chats` test). Built and tested on branch `f3a-sira-sende`, backup tag `backup/before-stage-f3a` (local only); merged (PR #35), deployed. Tested on the tablet and approved by the teacher.
- F3b "Sıra sende" B2–C1 (samples approved; teacher chose 2A = answers up to 25 seconds at B2–C1 (`answerSeconds`; 15 up to B1),
  3A = topics). `src/speaking/en-chats-b2-c1.ts`: 8 original chats (B2: Okul gazetesi röportajı, Takım projesinde anlaşmazlık,
  Bir filmi eleştir, Yarı zamanlı iş görüşmesi; C1: Yaz okulu mülakatı, Münazara: yapay zekâ ve ödev, Gönüllü proje sunumu,
  Gelecek planları); approved samples (B2 and C1 chat 1) word for word. 20 chats in all, 40 recordings. Built and tested on
  branch `f3b-sira-sende`, backup tag `backup/before-stage-f3b` (local only); merged (PR #36), deployed. Tested on the tablet and approved by the teacher.
- G2 Google Play package (teacher: Play Console personal account (already made for another app; same account is fine), target
  age 13+, package name `tr.com.dilkoprusu.app` (permanent), Claude builds the package). `android/`: Trusted Web Activity project
  made with Bubblewrap (`@bubblewrap/core` 1.28; `twa-manifest.json`; jcenter → mavenCentral), opens https://dil-koprusu.com.tr/,
  targetSdk 36, minSdk 24, no Android permissions (the microphone is asked by Chrome as on the site), fallback Custom Tabs.
  The site's content reaches the app by itself; a new package is needed only for app changes (raise `appVersionCode`).
  Build: Android SDK (build-tools 35.0.0, platform 36; from dl.google.com, allowed in the environment), `local.properties`
  with `sdk.dir`, `./gradlew bundleRelease`, then `jarsigner -sigalg SHA256withRSA -digestalg SHA-256 <aab> upload`.
  Upload key (PKCS12, alias `upload`, 10,000 days) and its password are kept by the teacher (Google Drive), NEVER in the
  repository (`android/.gitignore`); Play App Signing re-signs the app. `public/.well-known/assetlinks.json` lists the
  upload key's SHA-256 (B1:12:…:5B:3F); add the Play App Signing SHA-256 from Play Console after the first upload (then the
  address bar disappears). The offline helper skips `.well-known` (`pwa/vite-plugin.ts`). The web manifest still says
  "reklamsız": change it (and About) if ads are ever added (teacher mentioned ads later: separate stage, plan first).
  Built and tested on branch `g2-android`, backup tag `backup/before-stage-g2` (local only); merged (PR #37), deployed. The teacher keeps the upload key and password (Google Drive); the session copies were deleted.
- G3 Google Play store listing (samples approved; teacher chose the name "Dil Köprüsü: İngilizce Öğren" and 6 phone screenshots):
  `store/tr-TR/` = name, short and full description (no "reklamsız": ads may come later), icon 512, feature graphic 1024×500
  (icon, title, Menti), 6 screenshots 1080×1920 (real screens at level A2 in a titled frame: home, grammar, reading with a word,
  listening, games, Sıra sende), `store/README.md`. `tests/model/g3-store.test.ts` checks Play's limits, sizes and that every
  number in the description matches the content (update the text when content grows). Not part of the site.
  Built and tested on branch `g3-magaza`, backup tag `backup/before-stage-g3` (local only); merged (PR #38).
- H1 speed and accessibility (audit of 31 Dec 2026: overall 8.5/10; plan approved, teacher chose 1A, 2B): see "Speed and
  accessibility". Built and tested on branch `h1-hiz`, backup tag `backup/before-stage-h1` (local only). Next ideas from the audit
  (each needs a plan): H2 feedback link, H3 word audio for deck cards, H4 writing tasks.
- H2 "Görüşünü yaz" (plan approved; teacher chose 1A = in every footer next to "Hakkında · Gizlilik" and on the About page under
  "Bir hata mı buldun?", 2A = the text "Görüşünü yaz"): `FEEDBACK_URL` in `about-model.ts` = the teacher's anonymous Google Form
  (forms.gle; the form asks no name and collects no e-mail); `FeedbackLink` (`src/components/feedback-link.tsx`) is a plain link
  in a new tab (`link-footer-feedback`, `link-about-feedback`), "(internet gerekiyor)" when offline, hidden while the URL is empty.
  Privacy point 6 (`FEEDBACK_PRIVACY`) says what the form is; `d7b-about` allows only that form address. The app sends and saves
  nothing. Form: https://forms.gle/NbYAGtCPv4WLYqvz6 (sent by the teacher on 31 Dec 2026). Built and tested on branch `h2-gorus`,
  backup tag `backup/before-stage-h2` (local only); merged (PR #40), deployed. Tested on the tablet and approved by the teacher.
- H3 word audio (plan approved; teacher chose 1A = female voice Emma, 2A = words only): see "Word audio" above. Built and tested on
  branch `h3-kelime-sesi`, backup tag `backup/before-stage-h3` (local only); merged (PR #41), deployed. The teacher heard "ache" wrong; fixed with voice 7 (PR #42). Tested on the tablet and approved by the teacher.
- H4 writing tasks (plan 1A 2A 3A and samples approved): see "Writing" above. Built and tested on branch `h4-yazma`, backup tag
  `backup/before-stage-h4` (local only); merged (PR #43), deployed. Tested on the tablet and approved by the teacher.
- I1 Google search (plan 1A 2A approved): see "Google search" above. Built and tested on branch `i1-google`, backup tag
  `backup/before-stage-i1` (local only); merged (PR #44), deployed. Search Console verification tag added (teacher sent it on 1 Jan 2027); the teacher verified the site in Search Console.
  An installed app updates when the learner taps "Yenile" in the "Yeni sürüm hazır" notice (close and reopen first); never uninstall.
- Custom domain dil-koprusu.com.tr (teacher bought it, DNS check passed, workflow re-run with BASE_PATH=/ on 24 Dec 2026); site, www, old-address redirect and install guide checked on the tablet and approved by the teacher.
