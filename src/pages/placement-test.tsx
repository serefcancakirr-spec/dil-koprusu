// The placement test (English 30 questions since Stage E4, 6 per level; stops early when a level is too hard) and its result screen.
// Answers live in memory until the test ends; then the result is saved (level, date, correct answers per level).
import { useEffect, useState } from 'react';
import { Button, Card, Hero } from '../components/ui';
import { LEVELS, type Language, type Level } from '../languages';
import { PLACEMENT } from '../placement/placement';
import { finalCounts, isFinished, rulesOf, suggestedLevel, type Answer } from '../placement/placement-model';

interface Props {
  language: Language;
  onDone: (level: Level, counts: (number | null)[]) => void;
  onQuit: () => void;
  /** Grows by one each time the phone's back button is pressed during the test (D7a). */
  quitRequest?: number;
}

const LETTERS = ['A', 'B', 'C', 'D'];

export function PlacementTest({ language, onDone, onQuit, quitRequest = 0 }: Props) {
  const questions = PLACEMENT[language.id];
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [confirmQuit, setConfirmQuit] = useState(false);
  // D7a: the phone's back button asks the same question as "Testten çık".
  useEffect(() => {
    if (quitRequest) setConfirmQuit(true);
  }, [quitRequest]);

  const index = answers.length;
  const question = questions[index];

  const answer = (value: Answer) => {
    const next = [...answers, value];
    setSelected(null);
    window.scrollTo(0, 0);
    if (isFinished(questions, next)) {
      const counts = finalCounts(questions, next);
      onDone(suggestedLevel(counts, rulesOf(questions).pass), counts);
    }
    setAnswers(next);
  };

  if (!question) return null;
  return (
    <section data-testid="placement-test" aria-labelledby="question-prompt">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[var(--muted)]" data-testid="question-counter">
          Soru {index + 1} / {questions.length} · {question.level}
        </p>
        <button type="button" className="min-h-11 px-2 text-sm font-semibold text-[var(--main)] underline" onClick={() => setConfirmQuit(true)} data-testid="button-quit-test">
          Testi bırak
        </button>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--line)]" aria-hidden="true">
        <div className="h-full bg-[var(--main)]" style={{ width: `${(index / questions.length) * 100}%` }} />
      </div>

      {confirmQuit && (
        <Card className="mt-4 border-[var(--main)]" testId="quit-confirm">
          <p className="font-semibold">Testten çıkılsın mı? Verdiğin cevaplar kaydedilmez.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Button kind="main" testId="button-quit-yes" onClick={onQuit}>Evet, çık</Button>
            <Button testId="button-quit-no" onClick={() => setConfirmQuit(false)}>Teste devam et</Button>
          </div>
        </Card>
      )}

      <Card className="mt-4">
        <p className="text-sm text-[var(--muted)]">{question.instruction}</p>
        {question.text && (
          <p className="mt-3 rounded-[10px] bg-[var(--soft)] p-3 text-[16px] leading-relaxed text-[var(--ink)]" lang={language.id} data-testid="question-text">{question.text}</p>
        )}
        <p id="question-prompt" className="mt-3 text-[19px] font-semibold leading-snug" lang={language.id} data-testid="question-prompt">{question.prompt}</p>
      </Card>

      <div className="mt-3 grid gap-2.5" role="radiogroup" aria-labelledby="question-prompt">
        {question.options.map((option, i) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={selected === i}
            onClick={() => setSelected(i)}
            className={`flex min-h-13 items-center gap-3 rounded-[12px] border-[1.5px] p-3 text-left text-base transition-colors ${selected === i ? 'border-[var(--main)] bg-[var(--soft)]' : 'border-[var(--line)] bg-[var(--card)] hover:border-[var(--main)]'}`}
            data-testid={`option-${i}`}
          >
            <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold ${selected === i ? 'bg-[var(--main)] text-white' : 'bg-[var(--soft)] text-[var(--main)]'}`}>{LETTERS[i]}</span>
            <span lang={language.id}>{option}</span>
          </button>
        ))}
      </div>

      <Button kind="cta" className="mt-4 w-full" testId="button-next" disabled={selected === null} onClick={() => answer(selected)}>
        {index + 1 === questions.length ? 'Testi bitir' : 'Sonraki soru'}
      </Button>
      <p className="mt-3 text-center text-sm text-[var(--muted)]">Süre yok. Bilmiyorsan “Bilmiyorum” de, tahmin etme.</p>
      <Button className="mt-2 w-full" testId="button-dont-know" onClick={() => answer(null)}>Bilmiyorum</Button>
    </section>
  );
}

export function PlacementResult({ language, level, counts, onStart, onPick }: { language: Language; level: Level; counts: (number | null)[]; onStart: () => void; onPick: () => void }) {
  const { perLevel, pass: PASS, stopBelow } = rulesOf(PLACEMENT[language.id]);
  const stoppedAt = counts.findIndex((c, i) => c !== null && c < stopBelow && counts[i + 1] === null && i < LEVELS.length - 1);
  return (
    <section data-testid="placement-result">
      <Hero pose={counts[0] !== null && counts[0] >= PASS ? 'cheer' : 'encourage'} title={`Önerilen seviyen: ${level}`} text="Testi bitirdin. İşte her seviyedeki doğru sayın." testId="result-hero" />
      <Card className="mt-4">
        <table className="w-full text-[15px]" data-testid="result-table">
          <tbody>
            {LEVELS.map((l, i) => {
              const c = counts[i];
              return (
                <tr key={l} className="border-b border-[var(--line)] last:border-0" data-testid={`result-row-${l}`}>
                  <td className="py-2">{l}</td>
                  <td className={`py-2 text-right font-semibold ${c !== null && c >= PASS ? 'text-[#1d6b42]' : ''}`}>
                    {c === null ? <span className="font-normal italic text-[var(--muted)]">sorulmadı</span> : `${c} / ${perLevel}${c >= PASS ? ' ✓' : ''}`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]" data-testid="result-rule">
          Bir seviyeyi geçmek için {perLevel} sorudan en az {PASS}’ü doğru olmalı.
          {stoppedAt >= 0 && ` ${LEVELS[stoppedAt]}’de ${counts[stoppedAt]} doğru olduğu için test burada bitti.`}
        </p>
      </Card>
      <Button kind="cta" className="mt-4 w-full" testId="button-result-start" onClick={onStart}>{level}’den başla</Button>
      <Button className="mt-3 w-full" testId="button-result-pick" onClick={onPick}>Başka bir seviye seçeyim</Button>
      <p className="mt-3 text-center text-sm text-[var(--muted)]">Sonucun kaydedildi. Testi istediğin zaman yeniden çözebilirsin.</p>
    </section>
  );
}
