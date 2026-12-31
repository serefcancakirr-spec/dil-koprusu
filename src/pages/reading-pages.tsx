// Stage D4a: reading. Story list (level tabs), a chapter with tappable glossed words ("Desteme ekle") and two
// comprehension questions, and the "chapter finished" screen. Saved only when "Bölümü bitir" is tapped.
import { WordAudioButton } from '../audio/word-audio-button';
import { Fragment, useState } from 'react';
import { Button, Card, Hero } from '../components/ui';
import type { MentiPose } from '../components/menti';
import { LEVELS, type Language, type Level } from '../languages';
import type { Exercise } from '../grammar/grammar-types';
import { GLOSS_MARK, glossNote, headword, type Chapter, type Gloss, type Story } from '../reading/reading-types';
import { readingLevels, storiesOf } from '../reading/stories';
import { finishedCount, nextChapterIndex, type ReadingProgress } from '../reading/reading-progress';
import { BackLink } from './grammar-pages';
import { WeekCard } from './week-card';
import type { Week } from '../words/week';

const LETTERS = ['A', 'B', 'C', 'D'];

/** Test-id friendly form of a gloss key: "next door" → "next-door". */
export const keyId = (key: string) => key.toLowerCase().replace(/[^a-z0-9]+/g, '-');

function laterNote(levels: Level[]): string {
  const later = LEVELS.slice(LEVELS.indexOf(levels[levels.length - 1]) + 1);
  if (!later.length) return '';
  const names = later.length > 1 ? `${later.slice(0, -1).join(', ')} ve ${later[later.length - 1]}` : later[0];
  return `${names} hikâyeleri de yakında gelecek.`;
}

export function ReadingList({ language, level, onLevel, progress, unreadable, onOpen, onBack }: {
  language: Language;
  level: Level;
  onLevel: (level: Level) => void;
  progress: ReadingProgress;
  unreadable: boolean;
  onOpen: (chapterId: string) => void;
  onBack: () => void;
}) {
  const levels = readingLevels(language.id);
  const stories = storiesOf(language.id, level);
  return (
    <section data-testid="reading-list">
      <BackLink onClick={onBack} testId="button-reading-back">{language.name} sayfası</BackLink>
      <h1 className="mt-1 text-2xl font-bold">Okuma</h1>
      <p className="mt-1 text-[15px] text-[var(--muted)]">Bölüm bölüm kısa hikâyeler. Altı çizili bir kelimeye dokunursan Türkçesini görürsün, istersen destene de eklersin.</p>
      {unreadable && (
        <Card className="mt-3 border-[#b3261e]" testId="reading-unreadable-note">
          <p className="text-[15px] leading-relaxed">Bu cihazda açamadığımız eski bir okuma kaydı var. Ona dokunmadık ama bu ziyarette bitirdiğin bölümler kaydedilmeyecek.</p>
        </Card>
      )}
      <div className="mt-4 flex gap-2" role="tablist" aria-label="Seviye">
        {levels.map((l) => (
          <button
            key={l}
            type="button"
            role="tab"
            aria-selected={l === level}
            onClick={() => onLevel(l)}
            className={`min-h-12 flex-1 basis-0 rounded-[12px] px-2 py-1 text-center sm:max-w-36 ${l === level ? 'bg-[var(--main)] text-white' : 'border-[1.5px] border-[var(--line)] bg-[var(--card)] text-[var(--main)] hover:border-[var(--main)]'}`}
            data-testid={`reading-tab-${l}`}
          >
            <span className="block text-base font-bold leading-tight">{l}</span>
            {' '}
            <span className="block text-xs leading-tight">{storiesOf(language.id, l).length} hikâye</span>
          </button>
        ))}
      </div>
      <ul className="mt-3 grid gap-3" data-testid="reading-stories">
        {stories.map((story) => {
          const ids = story.chapters.map((c) => c.id);
          const done = finishedCount(progress, ids);
          const next = nextChapterIndex(progress, ids);
          const status = next >= ids.length ? 'Bitti ✓' : done ? `Bölüm ${next + 1}’den devam et` : 'Başla';
          return (
            <li key={story.id} className={`rounded-[14px] border-[1.5px] bg-[var(--card)] p-3 ${next >= ids.length ? 'border-[#9ccfb0]' : 'border-[var(--line)]'}`} data-testid={`story-${story.id}`} data-done={done}>
              <button
                type="button"
                onClick={() => onOpen(ids[next >= ids.length ? 0 : next])}
                className="flex w-full items-start gap-3 rounded-[10px] text-left"
                data-testid={`button-story-${story.id}`}
              >
                <span className="text-3xl" aria-hidden="true">📖</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-bold" lang={language.id}>{story.title}</span>
                  <span className="block text-[15px] text-[var(--muted)]">{story.summary}</span>
                  <span className={`mt-1 block text-sm font-semibold ${next >= ids.length ? 'text-[#1d6b42]' : 'text-[var(--main)]'}`} data-testid={`story-status-${story.id}`}>
                    {story.chapters.length} bölüm · {status}
                  </span>
                </span>
              </button>
              <div className="mt-2 flex flex-wrap gap-2 pl-11" aria-label="Bölümler">
                {story.chapters.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onOpen(c.id)}
                    className={`min-h-10 rounded-full px-3 text-sm font-semibold ${progress.chapters[c.id] ? 'bg-[#e7f4ec] text-[#1d6b42]' : 'bg-[var(--soft)] text-[var(--main)]'}`}
                    aria-label={`Bölüm ${c.number}: ${c.title}${progress.chapters[c.id] ? ', bitti' : ''}`}
                    data-testid={`chapter-${c.id}`}
                    data-done={progress.chapters[c.id] ? 'yes' : 'no'}
                  >
                    {progress.chapters[c.id] ? '✓ ' : ''}Bölüm {c.number}
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
      {laterNote(levels) && <p className="mt-4 text-center text-sm text-[var(--muted)]" data-testid="reading-later-note">{laterNote(levels)}</p>}
    </section>
  );
}

/** Multiple-choice questions with instant feedback (story chapters and listening tracks). */
export function QuestionList({ questions, answers, language, onChoose }: {
  questions: Exercise[];
  answers: (number | null)[];
  language: Language;
  onChoose: (question: number, option: number) => void;
}) {
  return (
    <>
      {questions.map((q, qi) => {
        const chosen = answers[qi];
        const answered = chosen !== null;
        return (
          <div key={qi} className="mt-3" data-testid={`question-${qi}`}>
            <Card>
              <p className="text-sm text-[var(--muted)]">Soru {qi + 1} / {questions.length}</p>
              <p id={`question-prompt-${qi}`} className="mt-1 text-[18px] font-semibold leading-snug" lang={language.id} data-testid={`question-prompt-${qi}`}>{q.prompt}</p>
            </Card>
            <div className="mt-2 grid gap-2" role="radiogroup" aria-labelledby={`question-prompt-${qi}`}>
              {q.options.map((option, i) => {
                const right = answered && i === q.answer;
                const wrong = answered && i === chosen && i !== q.answer;
                const style = right ? 'border-[#1d6b42] bg-[#e7f4ec]' : wrong ? 'border-[#b3261e] bg-[#fbeaea]' : 'border-[var(--line)] bg-[var(--card)]';
                const badge = right ? 'bg-[#1d6b42] text-white' : wrong ? 'bg-[#b3261e] text-white' : 'bg-[var(--soft)] text-[var(--main)]';
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={chosen === i}
                    aria-disabled={answered}
                    onClick={() => onChoose(qi, i)}
                    className={`flex min-h-12 items-center gap-3 rounded-[12px] border-[1.5px] p-3 text-left text-base ${style} ${answered ? 'cursor-default' : 'hover:border-[var(--main)]'}`}
                    data-testid={`question-${qi}-option-${i}`}
                    data-state={right ? 'right' : wrong ? 'wrong' : 'plain'}
                  >
                    <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold ${badge}`}>{LETTERS[i]}</span>
                    <span lang={language.id} className="flex-1">{option}</span>
                    {right && <span className="shrink-0 text-[13px] font-bold text-[#1d6b42]">doğru cevap</span>}
                    {wrong && <span className="shrink-0 text-[13px] font-bold text-[#b3261e]">senin cevabın</span>}
                  </button>
                );
              })}
            </div>
            {answered && (
              <Card className="mt-2" testId={`question-${qi}-feedback`}>
                <p className={`font-bold ${chosen === q.answer ? 'text-[#1d6b42]' : 'text-[#b3261e]'}`} aria-live="polite">{chosen === q.answer ? 'Doğru!' : 'Bu sefer olmadı.'}</p>
                <p className="mt-1 text-[16px] leading-relaxed" data-testid={`question-${qi}-explanation`}>{q.explanation}</p>
              </Card>
            )}
          </div>
        );
      })}
    </>
  );
}

function Paragraph({ text, language, selected, onWord }: { text: string; language: Language; selected: string | null; onWord: (key: string) => void }) {
  const parts = text.split(GLOSS_MARK);
  return (
    <p className="text-[18px] leading-[1.75]" lang={language.id}>
      {parts.map((part, i) =>
        i % 2 ? (
          <button
            key={i}
            type="button"
            onClick={() => onWord(part)}
            aria-label={`${part}: anlamını göster`}
            aria-expanded={selected === part}
            className={`rounded-[4px] font-semibold text-[var(--main)] underline decoration-[var(--cta-dark)] decoration-dotted decoration-2 underline-offset-[5px] ${selected === part ? 'bg-[#fdf4dc]' : 'hover:bg-[var(--soft)]'}`}
            data-testid={`gloss-${keyId(part)}`}
          >
            {part}
          </button>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </p>
  );
}

/** The bottom panel of a tapped word: meaning, note and "Desteme ekle" (stories and listening transcripts). */
export function WordPanel({ language, wordKey, gloss, inDeck, onAdd, onClose }: {
  language: Language;
  wordKey: string;
  gloss: Gloss;
  inDeck: boolean;
  onAdd: () => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 px-3 pb-3" data-testid="word-panel">
      <div className="mx-auto max-w-3xl rounded-[16px] border border-[var(--line)] bg-[var(--card)] p-4 shadow-[0_-6px_30px_rgba(27,36,56,.18)]" role="dialog" aria-label={`${headword(wordKey, gloss)} kelimesi`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-2xl font-bold text-[var(--main)]" lang={language.id} data-testid="word-panel-word">{headword(wordKey, gloss)}</p>
              <WordAudioButton language={language.id} word={headword(wordKey, gloss)} testId="button-word-audio" />
            </div>
            <p className="text-sm font-semibold text-[var(--muted)]">{gloss.pos}</p>
          </div>
          <button type="button" onClick={onClose} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--soft)] text-lg font-bold text-[var(--main)]" aria-label="Kapat" data-testid="button-close-word">✕</button>
        </div>
        <p className="mt-1 text-lg" data-testid="word-panel-meaning">{gloss.tr}</p>
        {glossNote(wordKey, gloss) && <p className="text-[15px] text-[var(--muted)]" data-testid="word-panel-note">{glossNote(wordKey, gloss)}</p>}
        {inDeck ? (
          <p className="mt-3 flex min-h-12 items-center justify-center rounded-[10px] bg-[#e7f4ec] font-bold text-[#1d6b42]" data-testid="word-in-deck">Destende ✓</p>
        ) : (
          <Button kind="main" className="mt-3 w-full" testId="button-add-word" onClick={onAdd}>Desteme ekle</Button>
        )}
      </div>
    </div>
  );
}

export function ChapterView({ language, story, chapter, inDeck, onAdd, onFinish, onBack }: {
  language: Language;
  story: Story;
  chapter: Chapter;
  /** Is this headword already in the deck? */
  inDeck: (key: string) => boolean;
  onAdd: (key: string) => void;
  onFinish: (correct: number) => void;
  onBack: () => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>(chapter.questions.map(() => null));
  const gloss = selected ? chapter.glosses[selected] : undefined;
  const allAnswered = answers.every((a) => a !== null);
  const correct = answers.filter((a, i) => a === chapter.questions[i].answer).length;
  const choose = (q: number, i: number) => {
    if (answers[q] !== null) return;
    setAnswers(answers.map((a, k) => (k === q ? i : a)));
  };
  return (
    <section data-testid="chapter-view" className={gloss ? 'pb-56' : ''}>
      <BackLink onClick={onBack} testId="button-chapter-back">Hikâyeler</BackLink>
      <p className="text-sm font-semibold text-[var(--muted)]" data-testid="chapter-counter">
      {story.level} · <span lang={language.id}>{story.title}</span> · Bölüm {chapter.number} / {story.chapters.length}
      </p>
      <h1 className="mt-1 text-2xl font-bold" lang={language.id} data-testid="chapter-title">{chapter.title}</h1>
      <p className="mt-1 text-[15px] text-[var(--muted)]">Altı noktalı çizili bir kelimeye dokun, Türkçesi aşağıda çıkar.</p>
      <Card className="mt-3 grid gap-4 sm:p-5" testId="chapter-text">
        {chapter.paragraphs.map((p, i) => (
          <Paragraph key={i} text={p} language={language} selected={selected} onWord={setSelected} />
        ))}
      </Card>

      <h2 className="mt-6 text-lg font-bold">Sorular</h2>
      <p className="text-[15px] text-[var(--muted)]">Hikâyede ne oldu? Doğru cevaba dokun.</p>
      <QuestionList questions={chapter.questions} answers={answers} language={language} onChoose={choose} />
      {allAnswered ? (
        <Button kind="cta" className="mt-5 w-full" testId="button-finish-chapter" onClick={() => onFinish(correct)}>Bölümü bitir</Button>
      ) : (
        <p className="mt-4 text-center text-sm text-[var(--muted)]" data-testid="finish-hint">İki soruyu da cevaplayınca “Bölümü bitir” düğmesi açılır.</p>
      )}

      {gloss && selected && <WordPanel language={language} wordKey={selected} gloss={gloss} inDeck={inDeck(selected)} onAdd={() => onAdd(selected)} onClose={() => setSelected(null)} />}
    </section>
  );
}

export function ChapterDone({ language, story, chapter, correct, week, deckCount, onNext, onStories, onDeck }: {
  language: Language;
  story: Story;
  chapter: Chapter;
  correct: number;
  week: Week;
  deckCount: number;
  onNext: () => void;
  onStories: () => void;
  onDeck: () => void;
}) {
  const total = chapter.questions.length;
  const next = story.chapters[chapter.number];
  const pose: MentiPose = correct === total ? 'cheer' : correct > 0 ? 'encourage' : 'comfort';
  const text = correct === total
    ? `${total} sorunun hepsi doğru. Çok iyi okumuşsun!`
    : correct > 0
      ? `${total} sorudan ${correct} doğru. Yanlış olanın açıklamasına bir bak.`
      : 'Bu sefer zor geldi, olur böyle. Bölümü bir daha oku.';
  return (
    <section data-testid="chapter-done">
      <BackLink onClick={onStories} testId="button-done-top-back">Hikâyeler</BackLink>
      <Hero pose={pose} title={next ? `Bölüm ${chapter.number} bitti!` : 'Hikâyeyi bitirdin!'} text={text} testId="chapter-done-hero" />
      <p className="mt-3 text-center text-sm text-[var(--muted)]"><span lang={language.id}>{story.title}</span> · Bölüm {chapter.number}: kaydedildi.</p>
      <div className="mt-4"><WeekCard week={week} /></div>
      {next && (
        <Button kind="cta" className="mt-4 w-full" testId="button-next-chapter" onClick={onNext}>
          <span>Sonraki bölüm: <span lang={language.id}>{next.title}</span></span>
        </Button>
      )}
      <Button className="mt-3 w-full" testId="button-done-stories" onClick={onStories}>Hikâyelere dön</Button>
      <Button className="mt-3 w-full" testId="button-done-deck" onClick={onDeck}>Kelime destem ({deckCount} kelime)</Button>
    </section>
  );
}
