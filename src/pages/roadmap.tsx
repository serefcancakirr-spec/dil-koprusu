// Road map A1 → C1 for the chosen language, with the learner's level marked. No percentages: only the saved level.
import { Button, Card } from '../components/ui';
import { CAN_DO, LEVELS, type Language } from '../languages';
import { turkishDate, type LanguageProgress } from '../profile/profile-model';

export function Roadmap({ language, progress, onBack }: { language: Language; progress: LanguageProgress; onBack: () => void }) {
  const now = LEVELS.indexOf(progress.level);
  const basis = progress.source === 'test' && progress.testedAt ? `Seviye testine göre (${turkishDate(progress.testedAt)}).` : progress.source === 'self' ? 'Seviyeni kendin seçtin.' : 'A1’den başladın.';
  return (
    <section data-testid="roadmap" aria-labelledby="roadmap-title">
      <h1 id="roadmap-title" className="text-2xl font-bold">{language.name} yol haritan</h1>
      <p className="mt-1 text-[15px] text-[var(--muted)]" data-testid="roadmap-basis">{basis} İstediğin zaman değiştirebilirsin.</p>
      <ol className="mt-5">
        {LEVELS.map((level, i) => {
          const state = i < now ? 'done' : i === now ? 'now' : 'next';
          return (
            <li key={level} className="relative flex gap-3 pb-4 last:pb-0" data-testid={`roadmap-step-${level}`} data-state={state}>
              {i < LEVELS.length - 1 && <span className="absolute left-[21px] top-11 bottom-0 w-0.5 bg-[var(--line)]" aria-hidden="true" />}
              <span className={`z-[1] grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 font-bold ${state === 'now' ? 'border-[var(--main)] bg-[var(--main)] text-white' : state === 'done' ? 'border-[var(--soft)] bg-[var(--soft)] text-[var(--main)]' : 'border-[var(--line)] bg-[var(--card)] text-[var(--muted)]'}`}>{level}</span>
              <div className="pt-1">
                <p className="font-bold">
                  {level}
                  {state === 'now' && <span className="ml-2 rounded-full bg-[var(--cta)] px-2 py-0.5 text-xs font-semibold text-[var(--ink)]" data-testid="roadmap-now">şu an buradasın</span>}
                </p>
                <p className="text-[15px] text-[var(--muted)]">{CAN_DO[level]}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <Card className="mt-5 flex items-center gap-3">
        <span className="text-2xl" aria-hidden="true">📘</span>
        <div>
          <p className="font-bold">{progress.level} dersleri</p>
          <p className="text-[15px] text-[var(--muted)]">Dil bilgisi, okuma, dinleme ve konuşma: yakında</p>
        </div>
      </Card>
      <Button className="mt-4 w-full sm:w-auto" testId="button-roadmap-back" onClick={onBack}>← {language.name} sayfasına dön</Button>
    </section>
  );
}
