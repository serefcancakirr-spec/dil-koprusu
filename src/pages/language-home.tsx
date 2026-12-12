// The chosen language's page: find your level (test, pick, or start at A1) or, once known, the level and the road map.
import { Button, Card, Hero } from '../components/ui';
import { GRAMMAR, grammarLevels } from '../grammar/grammar';
import { PLACEMENT_PUBLISHED, SECTIONS, comingSoonText, type Language } from '../languages';
import { turkishDate, type LanguageProgress } from '../profile/profile-model';

interface Props {
  language: Language;
  progress: LanguageProgress | undefined;
  onTest: () => void;
  onPick: () => void;
  onStartA1: () => void;
  onRoadmap: () => void;
  onGrammar: () => void;
  /** Finished grammar topics of this language. */
  grammarDone: number;
}

const SOURCE_TEXT = { test: 'seviye testine göre', self: 'kendi seçimin', start: 'baştan başladın' } as const;

export function LanguageHome({ language, progress, onTest, onPick, onStartA1, onRoadmap, onGrammar, grammarDone }: Props) {
  const testOpen = PLACEMENT_PUBLISHED[language.id];
  const grammarCount = GRAMMAR[language.id].length;
  const grammarRange = grammarLevels(language.id);
  const grammarRangeText = grammarRange.length > 1 ? `${grammarRange[0]}–${grammarRange[grammarRange.length - 1]}` : grammarRange[0];
  return (
    <>
      {progress ? (
        <Hero
          pose="point"
          title={`${language.hello} ${language.name} · ${progress.level}`}
          text={`Seviyen ${progress.level} (${SOURCE_TEXT[progress.source]}${progress.testedAt ? `, ${turkishDate(progress.testedAt)}` : ''}).`}
        />
      ) : (
        <Hero pose="point" title={`${language.hello} Önce seviyeni bulalım.`} text={testOpen ? 'Yaklaşık 10 dakikalık bir test, süre yok. İstersen seviyeni kendin de seçebilirsin.' : 'Seviyeni kendin seçebilir ya da A1’den başlayabilirsin.'} />
      )}

      {!progress && (
        <section className="mt-6" data-testid="find-level">
          {!testOpen && (
            <p className="mb-3 rounded-[14px] border border-[var(--line)] bg-[var(--card)] p-4 text-[15px] leading-relaxed text-[var(--muted)]" data-testid="test-hidden-note">
              {language.name} seviye testi hazırlanıyor; bir {language.name} öğretmeni kontrol ettikten sonra açılacak. Şimdilik seviyeni kendin seç.
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-3">
            {testOpen && <Button kind="cta" testId="button-start-test" onClick={onTest}>Seviye testine başla</Button>}
            <Button kind={testOpen ? 'ghost' : 'cta'} testId="button-pick-level" onClick={onPick}>Seviyemi kendim seçeyim</Button>
            <Button testId="button-start-a1" onClick={onStartA1}>A1’den başla</Button>
          </div>
        </section>
      )}

      {progress && (
        <section className="mt-6 grid gap-3 sm:grid-cols-3" data-testid="level-actions">
          <Button kind="cta" testId="button-roadmap" onClick={onRoadmap}>Yol haritam</Button>
          {testOpen && <Button testId="button-retake-test" onClick={onTest}>Testi yeniden çöz</Button>}
          <Button testId="button-change-level" onClick={onPick}>Seviyemi değiştir</Button>
        </section>
      )}

      <section className="mt-7" data-testid="coming-soon" aria-live="polite">
        <h2 className="text-xl font-bold">Bölümler</h2>
        <p className="mt-1 text-[15px] text-[var(--muted)]">
          {grammarCount
            ? `${language.name} dil bilgisi açıldı (${grammarRangeText}). Diğer bölümler yakında, her biri kendi aşamasında açılacak.`
            : comingSoonText(language)}
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {SECTIONS.filter((s) => s.id !== 'roadmap').map((section) =>
            section.id === 'grammar' && grammarCount ? (
              <button
                key={section.id}
                type="button"
                onClick={onGrammar}
                className="rounded-[14px] border-[1.5px] border-[var(--main)] bg-[var(--card)] p-3.5 text-left hover:bg-[var(--soft)]"
                data-testid={`section-${section.id}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-2xl" aria-hidden="true">{section.icon}</span>
                  <span className="rounded-full bg-[var(--main)] px-2 py-0.5 text-xs font-semibold text-white">açık</span>
                </div>
                <p className="mt-1.5 font-bold">{section.name}</p>
                <p className="text-sm text-[var(--muted)]" data-testid="grammar-tile-note">
                  {grammarRangeText} · {grammarCount} konu{grammarDone ? ` · ${grammarDone} bitti` : ''}
                </p>
              </button>
            ) : (
              <Card key={section.id} className="p-3.5" testId={`section-${section.id}`}>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-2xl" aria-hidden="true">{section.icon}</span>
                  <span className="rounded-full bg-[var(--soft)] px-2 py-0.5 text-xs font-semibold text-[var(--main)]">yakında</span>
                </div>
                <p className="mt-1.5 font-bold">{section.name}</p>
                <p className="text-sm text-[var(--muted)]">{section.note}</p>
              </Card>
            ),
          )}
        </div>
      </section>
    </>
  );
}
