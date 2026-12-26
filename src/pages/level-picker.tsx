// "Seviyemi kendim seçeyim": the five levels with what each means; tapping one saves it.
import { BackLink, Button } from '../components/ui';
import { CAN_DO, LEVELS, type Language, type Level } from '../languages';

export function LevelPicker({ language, current, onPick, onCancel }: { language: Language; current?: Level; onPick: (level: Level) => void; onCancel: () => void }) {
  return (
    <section data-testid="level-picker" aria-labelledby="picker-title">
      <BackLink onClick={onCancel} testId="button-picker-top-back">{language.name} sayfası</BackLink>
      <h1 id="picker-title" className="text-2xl font-bold">{language.name}: seviyeni seç</h1>
      <p className="mt-1 text-[15px] text-[var(--muted)]">Hangisi sana daha yakın? Emin değilsen bir alttakini seç; sonra istediğin zaman değiştirebilirsin.</p>
      <div className="mt-4 grid gap-2.5">
        {LEVELS.map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => onPick(level)}
            className={`flex min-h-16 items-center gap-4 rounded-[14px] border-[1.5px] bg-[var(--card)] p-3.5 text-left transition-colors hover:border-[var(--main)] ${current === level ? 'border-[var(--main)]' : 'border-[var(--line)]'}`}
            data-testid={`button-level-${level}`}
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--main)] font-bold text-white">{level}</span>
            <span className="text-[15px] leading-snug">{CAN_DO[level]}</span>
            {current === level && <span className="ml-auto shrink-0 rounded-full bg-[var(--soft)] px-2 py-0.5 text-xs font-semibold text-[var(--main)]">şu anki</span>}
          </button>
        ))}
      </div>
      <Button className="mt-4 w-full sm:w-auto" testId="button-picker-cancel" onClick={onCancel}>Vazgeç</Button>
    </section>
  );
}
