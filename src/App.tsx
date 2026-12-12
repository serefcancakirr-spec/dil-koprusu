// Stage D0: the first, empty Dil Köprüsü page. The learner picks a language and sees "yakında".
// Nothing is saved yet (no localStorage key), no account, no live AI.
import { useState } from 'react';
import { LANGUAGES, LEVELS, comingSoonText, type Language } from './languages';
import { InstallAppButton, UpdateNotice } from './pwa/pwa-ui';

export default function App() {
  const [chosen, setChosen] = useState<Language | null>(null);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-[var(--line)] bg-[var(--card)]">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <p className="text-lg font-bold text-[var(--main-dark)]" data-testid="app-name">🌉 Dil Köprüsü</p>
          <span className="rounded-full border border-[var(--line)] px-3 py-1 text-xs text-[var(--muted)]" data-testid="trial-badge">deneme sürümü</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Kartlardan gerçek dile köprü.</h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--muted)]">
          {LEVELS[0]}’den ileri seviyelere, Türkçe açıklamalarla. Ücretsiz ve reklamsız.
        </p>

        {chosen === null ? (
          <section className="mt-8" aria-labelledby="choose-title">
            <h2 id="choose-title" className="text-xl font-bold">Hangi dili öğrenmek istiyorsun?</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {LANGUAGES.map((language) => (
                <button
                  key={language.id}
                  type="button"
                  onClick={() => setChosen(language)}
                  className="flex min-h-20 items-center gap-4 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4 text-left transition-colors hover:border-[var(--main)] focus-visible:outline-2 focus-visible:outline-[var(--main)]"
                  data-testid={`button-language-${language.id}`}
                >
                  <span className="text-4xl" aria-hidden="true">{language.flag}</span>
                  <span>
                    <span className="block text-lg font-bold">{language.name}</span>
                    <span className="block text-sm text-[var(--muted)]">{language.nativeName} · {language.hello}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        ) : (
          <section className="mt-8 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-5" data-testid="coming-soon" aria-live="polite">
            <p className="text-4xl" aria-hidden="true">{chosen.flag}</p>
            <h2 className="mt-2 text-xl font-bold">{chosen.name}</h2>
            <p className="mt-2 leading-relaxed text-[var(--muted)]">{comingSoonText(chosen)}</p>
            <button
              type="button"
              onClick={() => setChosen(null)}
              className="mt-4 min-h-11 rounded-xl bg-[var(--main)] px-5 font-bold text-white hover:bg-[var(--main-dark)]"
              data-testid="button-back"
            >
              Geri
            </button>
          </section>
        )}

        <div className="mt-8 empty:hidden">
          <InstallAppButton testId="button-install-app" />
        </div>
      </main>

      <footer className="border-t border-[var(--line)] px-4 py-4 text-center text-sm text-[var(--muted)]" data-testid="footer">
        AI Kulübü · Hesap yok, reklam yok, hiçbir şey kaydedilmiyor.
      </footer>
      <UpdateNotice />
    </div>
  );
}
