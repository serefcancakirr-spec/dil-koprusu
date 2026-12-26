// Stage D7a: if a screen breaks unexpectedly, Menti says so instead of a blank page. Saved data is never touched here:
// "Yeniden aç" reloads the same address, "Dil sayfasına dön" opens the language page.
import { Component, type ReactNode } from 'react';
import { Button, Hero } from './ui';

export class ErrorScreen extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-6" data-testid="error-screen">
        <Hero pose="comfort" title="Bir şey ters gitti." text="Bu ekran açılmadı, kusura bakma. Merak etme, kayıtların yerinde." testId="error-hero" />
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Button kind="cta" testId="button-error-reload" onClick={() => window.location.reload()}>Yeniden aç</Button>
          <Button
            testId="button-error-home"
            onClick={() => {
              window.location.hash = '#/';
              window.location.reload();
            }}
          >
            Dil sayfasına dön
          </Button>
        </div>
        <p className="mt-3 text-[15px] text-[var(--muted)]">Yine olursa uygulamayı kapatıp yeniden aç.</p>
      </main>
    );
  }
}
