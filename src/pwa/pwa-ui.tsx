// The install button and the "new version" notice (same behaviour as AI Exam Survival's Stage 23).
import { applyUpdate, installApp, usePwa } from './pwa';
import { showInstallButton } from './pwa-state';

/** Shown only when the browser offers installing and the app is not installed yet. */
export function InstallAppButton({ testId }: { testId: string }) {
  const state = usePwa();
  if (!showInstallButton(state)) return null;
  return (
    <button
      type="button"
      onClick={() => void installApp()}
      className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border-2 border-[var(--main)] px-4 font-bold text-[var(--main)] hover:bg-[var(--soft)]"
      data-testid={testId}
    >
      ⬇ Uygulama olarak yükle
    </button>
  );
}

/** Small notice at the bottom of the page when a new version has been downloaded. */
export function UpdateNotice() {
  const { updateReady } = usePwa();
  if (!updateReady) return null;
  return (
    <div
      className="fixed bottom-4 left-4 right-4 z-40 flex flex-wrap items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--card)] px-4 py-3 shadow-sm sm:right-auto"
      style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
      role="status"
      data-testid="pwa-update"
    >
      <p className="text-sm"><span className="font-bold">Yeni sürüm hazır.</span> Yenilemek için dokun.</p>
      <button type="button" onClick={applyUpdate} className="min-h-9 rounded-lg bg-[var(--main)] px-3 text-sm font-bold text-white" data-testid="button-pwa-update">
        Yenile
      </button>
    </div>
  );
}
