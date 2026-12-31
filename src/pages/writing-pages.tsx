// Stage H4: writing without AI (no live AI, no scores). The writing page (level tabs, 6 tasks per level), one task (helper
// phrases, the learner's text, "Kontrol et" that only counts, "Kendine sor", the model text after the learner's own try,
// "Metni kopyala") and the "finished" screen. What the learner writes stays on this page only: never saved, never sent;
// only "Görevi bitir" saves the date (dil-koprusu:writing:v1).
import { useState } from 'react';
import { BackLink, Button, Card, Hero } from '../components/ui';
import type { Language, Level } from '../languages';
import { WORD_RANGE, checkWriting, wordCount, type WritingCheck, type WritingTask } from '../writing/writing-types';
import { writingLevels, writingOf } from '../writing/writing';
import type { WritingProgress } from '../writing/writing-progress';
import { WeekCard } from './week-card';
import type { Week } from '../words/week';

export const WRITING_PRIVACY =
  'Burada puan yok, seni kimse değerlendirmiyor. Yazdığın metin yalnızca bu sayfada durur: kaydedilmez, hiçbir yere gönderilmez, sayfadan çıkınca silinir.';

/** Words needed before "Kontrol et" counts as a try (half of the level's lower limit). */
export const tryWords = (level: Level) => Math.ceil(WORD_RANGE[level][0] / 2);

export function WritingList({ language, level, onLevel, progress, unreadable, onTask, onBack }: {
  language: Language;
  level: Level;
  onLevel: (level: Level) => void;
  progress: WritingProgress;
  unreadable: boolean;
  onTask: (taskId: string) => void;
  onBack: () => void;
}) {
  const levels = writingLevels(language.id);
  const tasks = writingOf(language.id, level);
  const [min, max] = WORD_RANGE[level];
  return (
    <section data-testid="writing-list">
      <BackLink onClick={onBack} testId="button-writing-back">{language.name} sayfası</BackLink>
      <h1 className="mt-1 text-2xl font-bold">Yazma</h1>
      <p className="mt-1 text-[15px] text-[var(--muted)]" data-testid="writing-privacy">{WRITING_PRIVACY}</p>
      {unreadable && (
        <Card className="mt-3 border-[#b3261e]" testId="writing-unreadable-note">
          <p className="text-[15px] leading-relaxed">Bu cihazda açamadığımız eski bir yazma kaydı var. Ona dokunmadık ama bu ziyarette bitirdiklerin kaydedilmeyecek.</p>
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
            data-testid={`writing-tab-${l}`}
          >
            <span className="block text-base font-bold leading-tight">{l}</span>
            {' '}
            <span className="block text-xs leading-tight">{writingOf(language.id, l).length} görev</span>
          </button>
        ))}
      </div>
      <p className="mt-4 text-[15px] text-[var(--muted)]" data-testid="writing-how">
        Bir görev seç, {min}–{max} kelimelik bir metin yaz. “Kontrol et” kelimelerini ve yardımcı ifadeleri sayar; sonra örnek metinle karşılaştır.
      </p>
      <ul className="mt-3 grid gap-3" data-testid="writing-tasks">
        {tasks.map((task, i) => {
          const done = Boolean(progress.tasks[task.id]);
          return (
            <li key={task.id}>
              <button
                type="button"
                onClick={() => onTask(task.id)}
                className={`flex w-full items-start gap-3 rounded-[14px] border-[1.5px] bg-[var(--card)] p-3 text-left hover:border-[var(--main)] ${done ? 'border-[#9ccfb0]' : 'border-[var(--line)]'}`}
                data-testid={`write-${task.id}`}
                data-done={done ? 'yes' : 'no'}
              >
                <span className="text-3xl" aria-hidden="true">{task.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-bold">{i + 1}. {task.title}</span>
                  <span className="block text-[15px] text-[var(--muted)]">{task.kind} · {task.task}</span>
                  <span className={`mt-1 block text-sm font-semibold ${done ? 'text-[#1d6b42]' : 'text-[var(--main)]'}`} data-testid={`write-${task.id}-status`}>
                    {done ? 'Bitti ✓ · tekrar yaz' : 'Başla'}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function CheckResult({ check }: { check: WritingCheck }) {
  const [min, max] = check.range;
  const { sentences } = check;
  return (
    <Card className="mt-3" testId="writing-check">
      <h2 className="font-bold">Kontrol</h2>
      <ul className="mt-2 grid gap-2 text-[16px]">
        <li data-testid="writing-check-length" data-state={check.length}>
          {check.length === 'ok'
            ? `${check.words} kelime yazdın (${min}–${max} arası) ✓`
            : check.length === 'short'
              ? `${check.words} kelime yazdın. Hedef ${min}–${max} kelime; biraz daha ekleyebilirsin.`
              : `${check.words} kelime yazdın. Hedef en fazla ${max} kelime; biraz kısaltabilirsin.`}
        </li>
        <li data-testid="writing-check-phrases">
          {check.used.length
            ? <>Yardımcı ifadelerden {check.used.length} tanesini kullandın: <span lang="en">{check.used.join(' · ')}</span></>
            : 'Yardımcı ifadelerden henüz birini kullanmadın.'}
        </li>
        <li data-testid="writing-check-sentences">
          {!sentences.noCapital.length && !sentences.noEnd.length ? (
            'Bütün cümleler büyük harfle başlıyor ve noktalama işaretiyle bitiyor ✓'
          ) : (
            <>
              {sentences.noCapital.length > 0 && <span className="block">Küçük harfle başlayan cümle: <span lang="en">{sentences.noCapital.join(', ')}</span></span>}
              {sentences.noEnd.length > 0 && <span className="block">Sonunda nokta, soru ya da ünlem işareti olmayan cümle (son kelimesi): <span lang="en">{sentences.noEnd.join(', ')}</span></span>}
            </>
          )}
        </li>
      </ul>
      <p className="mt-2 text-sm text-[var(--muted)]">Bu kontrol yalnızca sayar, dil bilgisi hatalarını bulamaz. Metnini örnek metinle karşılaştır.</p>
    </Card>
  );
}

export function WritingView({ language, task, number, total, onFinish, onBack }: {
  language: Language;
  task: WritingTask;
  number: number;
  total: number;
  onFinish: () => void;
  onBack: () => void;
}) {
  const [text, setText] = useState('');
  const [check, setCheck] = useState<WritingCheck | null>(null);
  const [tried, setTried] = useState(false);
  const [checks, setChecks] = useState<boolean[]>(task.selfCheck.map(() => false));
  const [showModel, setShowModel] = useState(false);
  const [copied, setCopied] = useState<'yes' | 'no' | null>(null);
  const [min, max] = WORD_RANGE[task.level];
  const words = wordCount(text);
  const need = tryWords(task.level);

  const runCheck = () => {
    setCheck(checkWriting(text, task));
    if (words >= need) setTried(true);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied('yes');
    } catch {
      setCopied('no');
    }
  };

  return (
    <section data-testid="writing-view">
      <BackLink onClick={onBack} testId="button-writing-task-back">Yazma</BackLink>
      <p className="text-sm font-semibold text-[var(--muted)]" data-testid="writing-counter">{task.level} · Yazma · {number} / {total}</p>
      <h1 className="mt-1 text-2xl font-bold" data-testid="writing-title">{task.title}</h1>
      <p className="mt-1 text-[15px] text-[var(--muted)]" data-testid="writing-task">{task.kind} · {task.task} ({min}–{max} kelime)</p>

      <Card className="mt-3" testId="writing-phrases">
        <h2 className="font-bold">Yardımcı ifadeler</h2>
        <ul className="mt-2 flex flex-wrap gap-2">
          {task.phrases.map((p) => (
            <li key={p} className="rounded-[10px] border-[1.5px] border-dashed border-[#b9c4d8] px-3 py-1.5 text-[16px]" lang={language.id}>{p}</li>
          ))}
        </ul>
      </Card>

      <Card className="mt-3" testId="writing-box">
        <label htmlFor="writing-text" className="font-bold">Senin metnin</label>
        <textarea
          id="writing-text"
          value={text}
          onChange={(e) => { setText(e.target.value); setCopied(null); }}
          rows={9}
          lang={language.id}
          spellCheck={false}
          className="mt-2 block w-full rounded-[10px] border-[1.5px] border-[var(--line)] bg-[var(--card)] p-3 text-[17px] leading-relaxed focus:border-[var(--main)] focus:outline-none"
          data-testid="writing-text"
        />
        <p className="mt-2 text-sm text-[var(--muted)]" data-testid="writing-count" aria-live="off">
          {words} kelime · hedef {min}–{max}
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          <Button kind="main" testId="button-writing-check" disabled={words === 0} onClick={runCheck}>Kontrol et</Button>
          <Button testId="button-writing-copy" disabled={words === 0} onClick={() => void copy()}>Metni kopyala</Button>
        </div>
        {copied && (
          <p className="mt-2 text-sm text-[var(--muted)]" role="status" data-testid="writing-copied">
            {copied === 'yes' ? 'Kopyalandı. İstersen öğretmenine kendin gönderebilirsin.' : 'Kopyalanamadı. Metni basılı tutup kendin seçebilirsin.'}
          </p>
        )}
      </Card>

      {check && <CheckResult check={check} />}

      <Card className="mt-3" testId="writing-self-check">
        <h2 className="font-bold">Kendine sor <span className="font-normal text-[var(--muted)]">(yalnızca senin için, kaydedilmez)</span></h2>
        <ul className="mt-2 grid gap-1">
          {task.selfCheck.map((q, i) => (
            <li key={q}>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[16px]">
                <input type="checkbox" className="h-6 w-6 shrink-0 accent-[var(--main)]" checked={checks[i]} onChange={() => setChecks(checks.map((c, k) => (k === i ? !c : c)))} data-testid={`writing-self-check-${i}`} />
                {q}
              </label>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="mt-3" testId="writing-model">
        <h2 className="font-bold">Örnek metin {!tried && <span className="font-normal text-[var(--muted)]">(kendin denedikten sonra açılır)</span>}</h2>
        {tried ? (
          <>
            <Button className="mt-3" testId="button-writing-model" onClick={() => setShowModel(!showModel)}>{showModel ? 'Örnek metni gizle' : 'Örnek metni göster'}</Button>
            {showModel && (
              <>
                <p className="mt-3 whitespace-pre-line rounded-[10px] bg-[var(--soft)] p-3 text-[17px] leading-relaxed" lang={language.id} data-testid="writing-model-text">{task.model}</p>
                <p className="mt-1 text-sm text-[var(--muted)]" data-testid="writing-model-count">Örnek metin {wordCount(task.model)} kelime. Seninki aynı olmak zorunda değil.</p>
              </>
            )}
          </>
        ) : (
          <p className="mt-1 text-[15px] text-[var(--muted)]" data-testid="writing-model-locked">En az {need} kelime yazıp “Kontrol et”e dokununca açılır. Önce kendi cümlelerini kurmayı denemen önemli.</p>
        )}
      </Card>

      <Button kind="cta" className="mt-4 w-full" testId="button-finish-writing" disabled={!tried} onClick={onFinish}>Görevi bitir</Button>
      {!tried && <p className="mt-2 text-center text-sm text-[var(--muted)]" data-testid="finish-writing-hint">Metnini bir kez kontrol edince “Görevi bitir” açılır.</p>}
    </section>
  );
}

export function WritingDone({ title, nextLabel, week, onNext, onList }: {
  title: string;
  nextLabel: string | undefined;
  week: Week;
  onNext: () => void;
  onList: () => void;
}) {
  return (
    <section data-testid="writing-done">
      <BackLink onClick={onList} testId="button-writing-done-top-back">Yazma</BackLink>
      <Hero pose="cheer" title="Yazma görevini bitirdin!" text="Yazmak sabır ister, ama bak bitirdin. İstersen bir daha yaz." testId="writing-done-hero" />
      <p className="mt-3 text-center text-sm text-[var(--muted)]" data-testid="writing-done-saved">Yazma · {title} bitti olarak işaretlendi. Yazdığın metin saklanmadı.</p>
      <div className="mt-4"><WeekCard week={week} /></div>
      {nextLabel && <Button kind="cta" className="mt-4 w-full" testId="button-writing-next" onClick={onNext}>{nextLabel}</Button>}
      <Button className="mt-3 w-full" testId="button-writing-list" onClick={onList}>Yazmaya dön</Button>
    </section>
  );
}
