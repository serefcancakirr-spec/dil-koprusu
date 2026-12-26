// Home for a first visit (or "Dili değiştir"): pick a language. Shows each language's saved level. Only published
// languages are shown (D7a: German waits for a German teacher's check; a note says so).
import { Hero } from '../components/ui';
import { LANGUAGES, LANGUAGE_PUBLISHED, LEVELS, type LanguageId } from '../languages';
import type { Profile } from '../profile/profile-model';

export function ChooseLanguage({ profile, onChoose }: { profile: Profile | null; onChoose: (id: LanguageId) => void }) {
  return (
    <>
      <Hero pose="wave" title="Merhaba, ben Menti!" text={`${LEVELS[0]}’den C1’e kadar, açıklamalar Türkçe. Ücretsiz, reklam da yok.`} />
      <section className="mt-7" aria-labelledby="choose-title">
        <h2 id="choose-title" className="text-xl font-bold">Hangi dili çalışmak istersin?</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {LANGUAGES.filter((language) => LANGUAGE_PUBLISHED[language.id]).map((language) => {
            const level = profile?.languages[language.id]?.level;
            return (
              <button
                key={language.id}
                type="button"
                onClick={() => onChoose(language.id)}
                className="flex min-h-20 items-center gap-4 rounded-[14px] border border-[var(--line)] bg-[var(--card)] p-4 text-left transition-colors hover:border-[var(--main)] focus-visible:outline-2 focus-visible:outline-[var(--main)]"
                data-testid={`button-language-${language.id}`}
              >
                <span className="text-4xl" aria-hidden="true">{language.flag}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-bold">{language.name}</span>
                  <span className="block text-sm text-[var(--muted)]">{language.nativeName} · {language.hello}</span>
                </span>
                {level && <span className="rounded-full bg-[var(--soft)] px-3 py-1 text-sm font-semibold text-[var(--main)]">{level}</span>}
              </button>
            );
          })}
        </div>
        {!LANGUAGE_PUBLISHED.de && (
          <p className="mt-3 text-[15px] text-[var(--muted)]" data-testid="german-note">Almanca da gelecek. Önce bir Almanca öğretmeni içeriği kontrol edecek.</p>
        )}
      </section>
    </>
  );
}
