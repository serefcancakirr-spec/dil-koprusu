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
- German content must be checked by a German teacher (the teacher will find one) before it is published.
- Recordings: made once offline with free open-source voice models (no live service). Kokoro has no German voice:
  for German try another free offline model (e.g. Piper) and let the teacher choose by listening to samples.
- Original texts and questions only; never copy from textbooks, exams or other apps.

## Planned stages (each needs its own approval)
- D0 setup (this stage) → D1 sample screens and design (teacher chooses; mascot question) → D2 skeleton: language choice,
  placement test, road map → D3 grammar (short Turkish explanations + practice) → D4 reading bridge (graded stories in
  chapters, tap a word to add it to a deck) + word decks with a daily review cap → D5 listening (clear and natural speed)
  → D6 speaking without AI (shadowing: listen, record, compare; "30 saniye konuş").

## The app
- Single package at the repository root: React 19 + TypeScript + Vite 7 + Tailwind v4, pnpm (`minimumReleaseAge` in
  `pnpm-workspace.yaml`, keep it).
- Run: `pnpm install`, `pnpm run dev` (port 4280), `BASE_PATH=/ pnpm run build`, `pnpm run serve`. Typecheck: `pnpm run typecheck`.
- All tests: `bash tests/run-tests.sh` (typecheck; logic tests `tests/model/*.test.ts` run by Node's own TypeScript support,
  so imports end in `.ts`; browser tests `tests/browser/*-test.cjs` with Playwright against a GitHub Pages copy at
  `/dil-koprusu/` and at `/`). Expected today: logic 7/7, d0-test 9/9 twice.
- `src/languages.ts`: `LANGUAGES` (en, de), `LEVELS`. `src/App.tsx`: the D0 page (language choice → "yakında").
- Install as an app (PWA, same design as AI Exam Survival Stage 23): `pwa/service-worker.js` + `pwa/vite-plugin.ts` write
  `sw.js` with a version hash; caches start with `dil-koprusu-`; update notice "Yeni sürüm hazır" + "Yenile".
  `public/manifest.webmanifest`, icons in `public/icons` (temporary bridge icon, rebuild with `node scripts/make-icons.cjs`).
- Website: `.github/workflows/deploy-pages.yml` deploys `dist` on every push to `main`; BASE_PATH from
  `actions/configure-pages`. `404.html` is a copy of `index.html`. Use `%BASE_URL%` in `index.html`; never hard-code `/` for files.
- D0 look is plain and temporary (system font, blue `#2f5aa8`); the real design comes in D1.

## Saved data (localStorage)
- None yet. Every future key starts with `dil-koprusu:` and ends with a version (`:v1`), needs the teacher's approval,
  is listed here, and is never renamed or reshaped. Each tool checks its saved data and never overwrites data it cannot read.

## Where we are
- D0 (setup: repository, empty page with language choice, PWA, tests, Pages workflow): built and tested,
  backup tag `backup/before-stage-d0` (local only). Not merged yet.
