// Stage H2 (teacher's choice 1A, 2A): "Görüşünü yaz" opens the teacher's Google Form in a new tab. A plain link: the app
// sends nothing and saves nothing. Without internet a short note says the form needs it. Hidden until the form is set.
import { useEffect, useState } from 'react';
import { FEEDBACK_URL } from '../pages/about-model';

function useOnline(): boolean {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  return online;
}

export function FeedbackLink({ testId, className = '' }: { testId: string; className?: string }) {
  const online = useOnline();
  if (!FEEDBACK_URL) return null;
  return (
    <span className={className}>
      <a href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center px-2 font-semibold text-[var(--main)] underline" data-testid={testId}>
        Görüşünü yaz
      </a>
      {!online && <span className="text-sm text-[var(--muted)]" data-testid={`${testId}-offline`}>(internet gerekiyor)</span>}
    </span>
  );
}
