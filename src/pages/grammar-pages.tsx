// Stage D3a: grammar topic list (level tabs), topic page, 5-question practice with Turkish explanations, and the result.
// Progress is saved only when a practice is finished (dil-koprusu:grammar:v1).
import { Fragment, useState, type ReactNode } from 'react';
import { BackLink, Button, Card, Hero } from '../components/ui';
import type { MentiPose } from '../components/menti';
import { LEVELS, type Language, type Level } from '../languages';
import { WHICH, GAP_INSTRUCTION, WHICH_INSTRUCTION, type Part, type Topic } from '../grammar/grammar-types';
import { grammarLevels, topicsOf } from '../grammar/grammar';
import type { GrammarProgress } from '../grammar/grammar-progress';

const LETTERS = ['A', 'B', 'C', 'D'];

/** Turns `**bold**` into <strong>. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return <>{parts.map((p, i) => (i % 2 ? <strong key={i}>{p}</strong> : <Fragment key={i}>{p}</Fragment>))}</>;
}

export { BackLink };

/** "C1 konuları sonraki aşamada eklenecek." for the levels that have no topics yet. */
function laterNote(levels: Level[]): string {
  const later = LEVELS.slice(LEVELS.indexOf(levels[levels.length - 1]) + 1);
  if (!later.length) return '';
  const names = later.length > 1 ? `${later.slice(0, -1).join(', ')} ve ${later[later.length - 1]}` : later[0];
  return `${names} konuları sonraki ${later.length > 1 ? 'aşamalarda' : 'aşamada'} eklenecek.`;
}

export function GrammarList({ language, level, onLevel, progress, unreadable, onOpen, onBack }: {
  language: Language;
  level: Level;
  onLevel: (level: Level) => void;
  progress: GrammarProgress;
  unreadable: boolean;
  onOpen: (id: string) => void;
  onBack: () => void;
}) {
  const levels = grammarLevels(language.id);
  const topics = topicsOf(language.id, level);
  return (
    <section data-testid="grammar-list">
      <BackLink onClick={onBack} testId="button-grammar-back">{language.name} sayfası</BackLink>
      <h1 className="mt-1 text-2xl font-bold">Dil bilgisi</h1>
      <p className="mt-1 text-[15px] text-[var(--muted)]">Kısa Türkçe anlatım + iki alıştırma (5’er soru). İstediğin konudan başla.</p>
      {unreadable && (
        <Card className="mt-3 border-[#b3261e]" testId="grammar-unreadable-note">
          <p className="text-[15px] leading-relaxed">Bu cihazda okunamayan eski bir dil bilgisi kaydı var. Ona dokunmadık; bu ziyaretteki sonuçların kaydedilmeyecek.</p>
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
            aria-label={`${l}, ${topicsOf(language.id, l).length} konu`}
            className={`min-h-12 flex-1 basis-0 rounded-[12px] px-2 py-1 text-center sm:max-w-36 ${l === level ? 'bg-[var(--main)] text-white' : 'border-[1.5px] border-[var(--line)] bg-[var(--card)] text-[var(--main)] hover:border-[var(--main)]'}`}
            data-testid={`grammar-tab-${l}`}
          >
            <span className="block text-base font-bold leading-tight">{l}</span>
            <span className="block text-xs leading-tight">{topicsOf(language.id, l).length} konu</span>
          </button>
        ))}
      </div>
      <ol className="mt-3 grid gap-2.5" data-testid="grammar-topics">
        {topics.map((topic, i) => {
          const result = progress.topics[topic.id];
          return (
            <li key={topic.id}>
              <button
                type="button"
                onClick={() => onOpen(topic.id)}
                className={`flex min-h-16 w-full items-center gap-3 rounded-[14px] border-[1.5px] bg-[var(--card)] p-3 text-left hover:border-[var(--main)] ${result ? 'border-[#9ccfb0]' : 'border-[var(--line)]'}`}
                data-testid={`topic-${topic.id}`}
                data-done={result ? 'yes' : 'no'}
              >
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${result ? 'bg-[#1d6b42] text-white' : 'bg-[var(--soft)] text-[var(--main)]'}`} aria-hidden="true">
                  {result ? '✓' : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{topic.title}</span>
                  <span className="block text-sm text-[var(--muted)]">{topic.hint}</span>
                </span>
                {result && (
                  <span className="shrink-0 text-sm font-semibold text-[#1d6b42]" data-testid={`topic-result-${topic.id}`}>
                    {result.total}’te {result.correct} doğru
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
      {laterNote(levels) && <p className="mt-4 text-center text-sm text-[var(--muted)]" data-testid="grammar-later-note">{laterNote(levels)}</p>}
    </section>
  );
}

/** Stage E6: the explanation in Turkish (always first) or in English; remembered in memory for the visit only. */
export type ExplainIn = 'tr' | 'en';
const LABELS = {
  tr: { when: 'Ne zaman?', form: 'Yapı', examples: 'Örnekler', warning: 'Dikkat!' },
  en: { when: 'When?', form: 'Form', examples: 'Examples', warning: 'Watch out!' },
} as const;

export function GrammarTopic({ language, topic, number, count, onPractice, onBack, explainIn = 'tr', onExplainIn }: {
  language: Language;
  topic: Topic;
  number: number;
  count: number;
  onPractice: (part: Part) => void;
  onBack: () => void;
  explainIn?: ExplainIn;
  onExplainIn?: (value: ExplainIn) => void;
}) {
  const english = explainIn === 'en' && topic.en ? topic.en : undefined;
  const shown = english ?? { when: topic.when, table: topic.table, warning: topic.warning };
  const label = LABELS[english ? 'en' : 'tr'];
  const textLang = english ? language.id : undefined;
  return (
    <article data-testid="grammar-topic">
      <BackLink onClick={onBack} testId="button-topic-back">Konular</BackLink>
      <p className="mt-1 text-sm font-semibold text-[var(--muted)]" data-testid="topic-counter">{topic.level} · Konu {number} / {count}</p>
      <h1 className="text-2xl font-bold" data-testid="topic-title">{topic.title}</h1>
      {topic.en && onExplainIn && (
        <div className="mt-3 inline-flex rounded-full border-2 border-[var(--line)] bg-[var(--card)] p-1" role="group" aria-label="Anlatım dili" data-testid="explain-switch">
          {(['tr', 'en'] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={explainIn === value}
              className={`min-h-10 rounded-full px-4 text-[15px] font-semibold ${explainIn === value ? 'bg-[var(--main)] text-white' : 'text-[var(--main)] hover:bg-[var(--soft)]'}`}
              onClick={() => onExplainIn(value)}
              data-testid={`button-explain-${value}`}
            >
              {value === 'tr' ? 'Türkçe' : 'English'}
            </button>
          ))}
        </div>
      )}
      <Card className="mt-3" testId="topic-when">
        <p className="text-[16px] leading-relaxed" lang={textLang}><strong>{label.when}</strong> <Rich text={shown.when} /></p>
      </Card>
      <h2 className="mt-5 text-lg font-bold" lang={textLang}>{label.form}</h2>
      <div className="mt-2 overflow-x-auto rounded-[14px] border border-[var(--line)] bg-[var(--card)]">
        <table className="w-full border-collapse text-[15px]" data-testid="topic-table">
          <thead>
            <tr>
              {shown.table.head.map((h, i) => (
                <th key={i} scope="col" className="bg-[var(--soft)] px-3 py-2 text-left font-semibold text-[var(--main)]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.table.rows.map((row, r) => (
              <tr key={r} className="border-t border-[var(--line)]">
                {row.map((cell, c) => (
                  <td key={c} className={`px-3 py-2 align-top ${c === 0 ? 'font-semibold' : ''}`}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 className="mt-5 text-lg font-bold" lang={textLang}>{label.examples}</h2>
      <Card className="mt-2 grid gap-3" testId="topic-examples">
        {topic.examples.map(([en, tr]) => (
          <div key={en} className="border-l-4 border-[var(--cta)] pl-3">
            <p className="text-[17px] font-semibold" lang={language.id}>{en}</p>
            <p className="text-[15px] text-[var(--muted)]">{tr}</p>
          </div>
        ))}
      </Card>
      <div className="mt-4 rounded-[14px] border border-[#e8cf8f] bg-[#fdf4dc] p-4" data-testid="topic-warning">
        <p className="text-[16px] leading-relaxed text-[var(--ink)]" lang={textLang}><strong>{label.warning}</strong> <Rich text={shown.warning} /></p>
      </div>
      <h2 className="mt-5 text-lg font-bold">Alıştırmalar</h2>
      <div className="mt-2 grid gap-3 sm:grid-cols-2" data-testid="topic-practices">
        <Button kind="cta" className="w-full" testId="button-start-practice" onClick={() => onPractice(1)}>
          Alıştırma 1 ({topic.exercises.length} soru)
        </Button>
        {topic.more.length > 0 && (
          <Button kind="cta" className="w-full" testId="button-start-practice-2" onClick={() => onPractice(2)}>
            Alıştırma 2 ({topic.more.length} yeni soru)
          </Button>
        )}
      </div>
      {topic.more.length > 0 && (
        <p className="mt-2 text-center text-sm text-[var(--muted)]" data-testid="topic-practices-note">İkisi de konuyu çalışır; tekrar ederken diğerini dene.</p>
      )}
    </article>
  );
}

export function GrammarPractice({ language, topic, part = 1, onDone, onQuit }: {
  language: Language;
  /** The topic as this practice sees it (`practiceOf`). */
  topic: Topic;
  part?: Part;
  onDone: (correct: number) => void;
  onQuit: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const exercise = topic.exercises[index];
  const answered = chosen !== null;
  const isWhich = exercise.prompt === WHICH;
  const last = index + 1 === topic.exercises.length;

  const choose = (i: number) => {
    if (answered) return;
    setChosen(i);
    if (i === exercise.answer) setCorrect((c) => c + 1);
  };
  const next = () => {
    if (last) {
      onDone(correct);
      return;
    }
    setIndex(index + 1);
    setChosen(null);
    window.scrollTo(0, 0);
  };

  return (
    <section data-testid="grammar-practice" aria-labelledby="practice-prompt">
      <BackLink onClick={onQuit} testId="button-quit-practice">Konuya dön</BackLink>
      <p className="text-sm font-semibold text-[var(--muted)]" data-testid="practice-counter">{topic.title} · Alıştırma {part} · Soru {index + 1} / {topic.exercises.length}</p>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--line)]" aria-hidden="true">
        <div className="h-full bg-[var(--main)]" style={{ width: `${((index + (answered ? 1 : 0)) / topic.exercises.length) * 100}%` }} />
      </div>
      <Card className="mt-4">
        <p className="text-sm text-[var(--muted)]">{isWhich ? WHICH_INSTRUCTION : GAP_INSTRUCTION}</p>
        <p id="practice-prompt" className="mt-2 text-[19px] font-semibold leading-snug" lang={isWhich ? 'tr' : language.id} data-testid="practice-prompt">{exercise.prompt}</p>
      </Card>
      <div className="mt-3 grid gap-2.5" role="radiogroup" aria-labelledby="practice-prompt">
        {exercise.options.map((option, i) => {
          const right = answered && i === exercise.answer;
          const wrong = answered && i === chosen && i !== exercise.answer;
          const style = right ? 'border-[#1d6b42] bg-[#e7f4ec]' : wrong ? 'border-[#b3261e] bg-[#fbeaea]' : 'border-[var(--line)] bg-[var(--card)]';
          const badge = right ? 'bg-[#1d6b42] text-white' : wrong ? 'bg-[#b3261e] text-white' : 'bg-[var(--soft)] text-[var(--main)]';
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={chosen === i}
              aria-disabled={answered}
              onClick={() => choose(i)}
              className={`flex min-h-13 items-center gap-3 rounded-[12px] border-[1.5px] p-3 text-left text-base ${style} ${answered ? 'cursor-default' : 'hover:border-[var(--main)]'}`}
              data-testid={`practice-option-${i}`}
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
        <>
          <Card className="mt-3" testId="practice-feedback">
            <p className={`font-bold ${chosen === exercise.answer ? 'text-[#1d6b42]' : 'text-[#b3261e]'}`} data-testid="practice-verdict" aria-live="polite">
              {chosen === exercise.answer ? 'Doğru!' : 'Bu sefer olmadı.'}
            </p>
            <p className="mt-1 text-[16px] leading-relaxed" data-testid="practice-explanation"><Rich text={exercise.explanation} /></p>
          </Card>
          <Button kind="cta" className="mt-4 w-full" testId="button-practice-next" onClick={next}>
            {last ? 'Sonucu gör' : 'Sonraki soru'}
          </Button>
        </>
      )}
      {!answered && <p className="mt-3 text-center text-sm text-[var(--muted)]">Bir seçeneğe dokun; doğru cevap ve açıklaması hemen görünür.</p>}
    </section>
  );
}

export function GrammarResult({ topic, correct, part = 1, nextTopic, onTopics, onRetry, onNext, onOther }: {
  /** The topic as the finished practice saw it (`practiceOf`). */
  topic: Topic;
  correct: number;
  part?: Part;
  nextTopic: Topic | undefined;
  onTopics: () => void;
  onRetry: () => void;
  onNext: () => void;
  /** Opens the topic's other practice; absent when the topic has only one. */
  onOther?: () => void;
}) {
  const total = topic.exercises.length;
  const pose: MentiPose = correct >= 4 ? 'cheer' : correct >= 2 ? 'encourage' : 'comfort';
  const text = correct === total
    ? 'Hepsi doğru. Bu konu sende!'
    : correct >= 4
      ? 'Çok iyi. Kaçırdığın soruya bir kez daha göz atabilirsin.'
      : correct >= 2
        ? 'Yolun yarısındasın. Konuyu bir kez daha okuyup yeniden dene.'
        : 'Sorun değil, herkes böyle başlar. Konuyu yeniden oku, sonra tekrar dene.';
  return (
    <section data-testid="grammar-result">
      <BackLink onClick={onTopics} testId="button-result-top-back">Konular</BackLink>
      <Hero pose={pose} title={`${total}’te ${correct} doğru`} text={text} testId="grammar-result-hero" />
      <p className="mt-3 text-center text-sm text-[var(--muted)]">{topic.title}: sonucun kaydedildi.</p>
      {nextTopic && (
        <Button kind="cta" className="mt-4 w-full" testId="button-next-topic" onClick={onNext}>Sonraki konu: {nextTopic.title}</Button>
      )}
      {onOther && (
        <Button className="mt-3 w-full" testId="button-other-practice" onClick={onOther}>{part === 1 ? 'Alıştırma 2’yi çöz (yeni sorular)' : 'Alıştırma 1’i çöz'}</Button>
      )}
      <Button className="mt-3 w-full" testId="button-retry-topic" onClick={onRetry}>Konuyu yeniden çalış</Button>
      <Button className="mt-3 w-full" testId="button-result-topics" onClick={onTopics}>Konu listesine dön</Button>
    </section>
  );
}
