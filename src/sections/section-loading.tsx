// Stage H1 (teacher's choice 2B): while a part of the app is loading, thinking Menti and "Yükleniyor…" (shown only
// after a short moment, so a quick load does not flash); if it cannot be loaded, a note and "Bir daha dene".
import { useEffect, useState } from 'react';
import { MentiArt } from '../components/menti';
import { Button, Card } from '../components/ui';

export const LOADING_DELAY_MS = 250;

export function SectionLoading({ failed }: { failed: boolean }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setShow(true), LOADING_DELAY_MS);
    return () => window.clearTimeout(t);
  }, []);
  if (failed) {
    return (
      <Card className="flex items-center gap-4" testId="section-failed">
        <div className="w-20 shrink-0" aria-hidden="true"><MentiArt pose="surprised" /></div>
        <div>
          <p className="text-[15px] leading-relaxed">Bu bölüm açılamadı. İnternet bağlantını kontrol edip bir daha dene.</p>
          <Button className="mt-3" testId="button-section-retry" onClick={() => window.location.reload()}>Bir daha dene</Button>
        </div>
      </Card>
    );
  }
  return (
    <div className="min-h-48" role="status" aria-live="polite" data-testid="section-loading">
      {show && (
        <Card className="flex items-center gap-4">
          <div className="menti-figure w-20 shrink-0" aria-hidden="true" data-testid="menti" data-pose="think"><MentiArt pose="think" /></div>
          <p className="text-lg font-semibold text-[var(--main)]">Yükleniyor…</p>
        </Card>
      )}
    </div>
  );
}
