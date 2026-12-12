// Dil Köprüsü home page. D0: language choice. D1: look B "Lacivert ve Hardal" with Menti and the six parts
// of the app as "yakında" tiles. Nothing is saved yet (no localStorage key), no account, no live AI.
import { useState } from 'react';
import { MentiArt } from './components/menti';
import { LANGUAGES, LEVELS, SECTIONS, comingSoonText, type Language } from './languages';
import { InstallAppButton, UpdateNotice } from './pwa/pwa-ui';

export default function App() {
  const [chosen, setChosen] = useState<Language | null>(null);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-[var(--line)] bg-[var(--card)]">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <p className="flex items-center gap-2 text-lg font-bold text-[var(--main)]" data-testid="app-name">
            <span className="menti-figure grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-[var(--soft)]" aria-hidden="true">
              <span className="block w-8"><MentiArt pose="wave" faceOnly /></span>
            </span>
            Dil Köprüsü
          </p>
          {chosen ? (
            <span className="rounded-full bg-[var(--soft)] px-3 py-1.5 text-sm font-semibold text-[var(--main)]" data-testid="language-chip">
              {chosen.flag} {chosen.name}
            </span>
          ) : (
            <span className="rounded-full bg-[var(--soft)] px-3 py-1.5 text-sm font-semibold text-[var(--main)]" data-testid="trial-badge">deneme sürümü</span>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
        <section className="flex items-center gap-4 rounded-[18px] bg-[var(--main)] p-5 text-white" data-testid="hero">
          <div className="menti-figure w-24 shrink-0 sm:w-32" data-testid="menti">
            <MentiArt pose={chosen ? 'point' : 'wave'} title="Menti, Dil Köprüsü’nün maskotu" />
          </div>
          <div>
            <h1 className="text-2xl font-bold leading-tight sm:text-3xl">
              {chosen ? `${chosen.hello} ${chosen.name} yolculuğun burada başlayacak.` : 'Merhaba! Ben Menti. Kartlardan gerçek dile köprü kuralım.'}
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-[var(--hero-muted)]">
              {LEVELS[0]}’den ileri seviyelere, Türkçe açıklamalarla. Ücretsiz ve reklamsız.
            </p>
          </div>
        </section>

        {chosen === null ? (
          <section className="mt-7" aria-labelledby="choose-title">
            <h2 id="choose-title" className="text-xl font-bold">Hangi dili öğrenmek istiyorsun?</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {LANGUAGES.map((language) => (
                <button
                  key={language.id}
                  type="button"
                  onClick={() => setChosen(language)}
                  className="flex min-h-20 items-center gap-4 rounded-[14px] border border-[var(--line)] bg-[var(--card)] p-4 text-left transition-colors hover:border-[var(--main)] focus-visible:outline-2 focus-visible:outline-[var(--main)]"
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
          <section className="mt-7" data-testid="coming-soon" aria-live="polite">
            <p className="rounded-[14px] border border-[var(--line)] bg-[var(--card)] p-4 leading-relaxed text-[var(--muted)]">{comingSoonText(chosen)}</p>
            <h2 className="mt-6 text-xl font-bold">Bölümler</h2>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {SECTIONS.map((section) => (
                <div key={section.id} className="rounded-[14px] border border-[var(--line)] bg-[var(--card)] p-3.5" data-testid={`section-${section.id}`}>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-2xl" aria-hidden="true">{section.icon}</span>
                    <span className="rounded-full bg-[var(--soft)] px-2 py-0.5 text-xs font-semibold text-[var(--main)]">yakında</span>
                  </div>
                  <p className="mt-1.5 font-bold">{section.name}</p>
                  <p className="text-sm text-[var(--muted)]">{section.note}</p>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setChosen(null)}
              className="mt-6 min-h-12 w-full rounded-[10px] bg-[var(--cta)] px-5 font-bold text-[var(--ink)] hover:bg-[var(--cta-dark)] sm:w-auto"
              data-testid="button-back"
            >
              ← Dil seçimine dön
            </button>
          </section>
        )}

        <div className="mt-7 empty:hidden">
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
