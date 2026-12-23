// "Bu hafta N gün çalıştın" (Stage D4a, teacher's choice "Haftalık görünüm"): 7 dots Monday–Sunday. Nothing resets,
// missed days are plain (never red). On Sunday, Menti congratulates. A day counts with a finished story chapter, a
// finished listening track (D5a), a finished shadowing or speaking task (D6a) or at least one word-deck review. Shows only real saved days.
import { Menti } from '../components/menti';
import { WEEKDAYS, WEEKDAY_NAMES, type Week } from '../words/week';

export function WeekCard({ week }: { week: Week }) {
  const hint = week.count
    ? 'Bir hikâye bölümü, bir dinleme ya da bir konuşma çalışması bitirmek, ya da bir kelime tekrar etmek o günü işaretler.'
    : 'Bu hafta henüz işaretli gün yok. Bir hikâye bölümü, bir dinleme, bir konuşma çalışması ya da bir kelime tekrarı yeter.';
  return (
    <div className="rounded-[14px] border border-[var(--line)] bg-[var(--card)] p-4" data-testid="week-card" data-count={week.count}>
      <p className="text-lg font-bold" data-testid="week-title">Bu hafta {week.count} gün çalıştın</p>
      <ol className="mt-3 grid grid-cols-7 gap-1" aria-label="Bu haftanın günleri">
        {week.dates.map((date, i) => {
          const done = week.studied[i];
          const today = i === week.today;
          return (
            <li key={date} className="flex flex-col items-center gap-1" data-testid={`week-day-${i}`} data-studied={done ? 'yes' : 'no'}
              aria-label={`${WEEKDAY_NAMES[i]}${today ? ' (bugün)' : ''}: ${done ? 'çalıştın' : 'işaret yok'}`}>
              <span
                className={`grid h-9 w-9 place-items-center rounded-full text-sm font-bold ${done ? 'bg-[#1d6b42] text-white' : 'bg-[var(--soft)] text-[var(--main)]'} ${today ? 'ring-2 ring-[var(--main)] ring-offset-2' : ''}`}
                aria-hidden="true"
              >
                {done ? '✓' : ''}
              </span>
              <span className={`text-xs ${today ? 'font-bold text-[var(--ink)]' : 'text-[var(--muted)]'}`} aria-hidden="true">{WEEKDAYS[i]}</span>
            </li>
          );
        })}
      </ol>
      {week.weekEnd ? (
        <Menti pose="cheer" size={64} className="mt-3" testId="week-menti" message={`Haftayı ${week.count} günle bitiriyorsun. Aferin! Yarın yeni bir hafta başlıyor.`} />
      ) : (
        <p className="mt-3 text-[15px] text-[var(--muted)]" data-testid="week-hint">{hint}</p>
      )}
    </div>
  );
}
