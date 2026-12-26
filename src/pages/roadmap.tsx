// Road map A1 → C1 for the chosen language, with the learner's level marked. No percentages: only the saved level.
// D7a: the card under the map shows what the level has (real counts) with buttons to the four parts.
import { BackLink, Button, Card } from '../components/ui';
import { CAN_DO, LEVELS, type Language, type Level } from '../languages';
import { topicsOf } from '../grammar/grammar';
import { STORIES } from '../reading/stories';
import { tracksOf } from '../listening/listening';
import { tasksOf } from '../speaking/speaking';
import { turkishDate, type LanguageProgress } from '../profile/profile-model';

type Section = 'grammar' | 'reading' | 'listening' | 'speaking';

export function Roadmap({ language, progress, onSection, onBack }: {
  language: Language;
  progress: LanguageProgress;
  onSection: (section: Section, level: Level) => void;
  onBack: () => void;
}) {
  const level = progress.level;
  const parts: { id: Section; icon: string; name: string; count: number; unit: string }[] = [
    { id: 'grammar', icon: '📘', name: 'Dil bilgisi', count: topicsOf(language.id, level).length, unit: 'dil bilgisi konusu' },
    { id: 'reading', icon: '📖', name: 'Okuma', count: STORIES[language.id].filter((s) => s.level === level).length, unit: 'hikâye' },
    { id: 'listening', icon: '🎧', name: 'Dinleme', count: tracksOf(language.id, level).length, unit: 'dinleme' },
    { id: 'speaking', icon: '🗣️', name: 'Konuşma', count: tasksOf(language.id, level).length, unit: 'konuşma görevi' },
  ];
  const open = parts.filter((p) => p.count > 0);
  const now = LEVELS.indexOf(progress.level);
  const basis = progress.source === 'test' && progress.testedAt ? `Seviye testine göre (${turkishDate(progress.testedAt)}).` : progress.source === 'self' ? 'Seviyeni kendin seçtin.' : 'A1’den başladın.';
  return (
    <section data-testid="roadmap" aria-labelledby="roadmap-title">
      <BackLink onClick={onBack} testId="button-roadmap-top-back">{language.name} sayfası</BackLink>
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
      <Card className="mt-5" testId="roadmap-level-card">
        <p className="font-bold"><span aria-hidden="true">📘</span> {level} dersleri</p>
        <p className="text-[15px] text-[var(--muted)]" data-testid="roadmap-level-counts">
          {open.length ? `Bu seviyede seni bekleyenler: ${open.map((p) => `${p.count} ${p.unit}`).join(' · ')}` : 'Bu seviyenin dersleri hazırlanıyor.'}
        </p>
        {open.length > 0 && (
          <div className="mt-3 grid grid-cols-2 gap-3">
            {open.map((p) => (
              <Button key={p.id} testId={`button-roadmap-${p.id}`} onClick={() => onSection(p.id, level)}>
                <span aria-hidden="true">{p.icon}</span> {p.name}
              </Button>
            ))}
          </div>
        )}
      </Card>
      <Button className="mt-4 w-full sm:w-auto" testId="button-roadmap-back" onClick={onBack}>← {language.name} sayfasına dön</Button>
    </section>
  );
}
