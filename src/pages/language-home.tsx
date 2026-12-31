// The chosen language's page: find your level (test, pick, or start at A1) or, once known, the level and the road map.
import { Button, Card, Hero } from '../components/ui';
import { idsOf, levelsOf } from '../content/content-model';
import { PLACEMENT_PUBLISHED, SECTIONS, comingSoonText, type Language } from '../languages';
import { turkishDate, type LanguageProgress } from '../profile/profile-model';
import type { Week } from '../words/week';
import { WeekCard } from './week-card';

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
  onReading: () => void;
  onWords: () => void;
  /** Finished story chapters of this language. */
  chaptersDone: number;
  /** Words in this language's deck and cards due today. */
  deckCount: number;
  dueCount: number;
  week: Week;
  onListening: () => void;
  tracksDone: number;
  onSpeaking: () => void;
  /** Stage H4: the writing page and how many writing tasks are finished. */
  onWriting: () => void;
  writingDone: number;
  /** Stage F1a: the games page. */
  onGames: () => void;
  /** Finished "30 saniye konuş" tasks and shadowed tracks of this language. */
  speakingDone: number;
}

function OpenTile({ id, icon, name, note, onClick }: { id: string; icon: string; name: string; note: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-[14px] border-[1.5px] border-[var(--main)] bg-[var(--card)] p-3.5 text-left hover:bg-[var(--soft)]"
      data-testid={`section-${id}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-2xl" aria-hidden="true">{icon}</span>
        <span className="rounded-full bg-[var(--main)] px-2 py-0.5 text-xs font-semibold text-white">açık</span>
      </div>
      <p className="mt-1.5 font-bold">{name}</p>
      <p className="text-sm text-[var(--muted)]" data-testid={`${id}-tile-note`}>{note}</p>
    </button>
  );
}

const SOURCE_TEXT = { test: 'seviye testine göre', self: 'kendi seçimin', start: 'baştan başladın' } as const;

export function LanguageHome({ language, progress, onTest, onPick, onStartA1, onRoadmap, onGrammar, grammarDone, onReading, onWords, chaptersDone, deckCount, dueCount, week, onListening, tracksDone, onSpeaking, speakingDone, onGames, onWriting, writingDone }: Props) {
  const testOpen = PLACEMENT_PUBLISHED[language.id];
  const grammarCount = idsOf(language.id, 'topics').length;
  const grammarRange = levelsOf(language.id, 'topics');
  const grammarRangeText = grammarRange.length > 1 ? `${grammarRange[0]}–${grammarRange[grammarRange.length - 1]}` : grammarRange[0];
  const stories = idsOf(language.id, 'stories');
  const readingRange = levelsOf(language.id, 'stories');
  const readingRangeText = readingRange.length > 1 ? `${readingRange[0]}–${readingRange[readingRange.length - 1]}` : readingRange[0];
  const tracks = idsOf(language.id, 'tracks');
  const listeningRange = levelsOf(language.id, 'tracks');
  const listeningRangeText = listeningRange.length > 1 ? `${listeningRange[0]}–${listeningRange[listeningRange.length - 1]}` : listeningRange[0];
  const openNow = (id: string) =>
    id === 'grammar' ? grammarCount > 0 : id === 'reading' || id === 'words' ? stories.length > 0 : id === 'listening' ? tracks.length > 0 : id === 'speaking' || id === 'games' ? tracks.length > 0 : id === 'writing' ? idsOf(language.id, 'writing').length > 0 : false;
  const openParts = [stories.length ? `Okuma (${readingRangeText})` : '', tracks.length ? `dinleme (${listeningRangeText})` : '', tracks.length ? 'konuşma' : ''].filter(Boolean);
  return (
    <>
      {progress ? (
        <Hero
          pose="point"
          title={`${language.hello} ${language.name} · ${progress.level}`}
          text={`Seviyen ${progress.level} (${SOURCE_TEXT[progress.source]}${progress.testedAt ? `, ${turkishDate(progress.testedAt)}` : ''}).`}
        />
      ) : (
        <Hero pose="point" title={`${language.hello} Önce seviyeni bulalım.`} text={testOpen ? '15 dakikalık kısa bir test çöz, seviyeni birlikte bulalım. Acele etme, süre yok. İstersen seviyeni kendin de seçebilirsin.' : 'Seviyeni kendin seçebilir ya da A1’den başlayabilirsin.'} />
      )}

      {!progress && (
        <section className="mt-6" data-testid="find-level">
          {!testOpen && (
            <p className="mb-3 rounded-[14px] border border-[var(--line)] bg-[var(--card)] p-4 text-[15px] leading-relaxed text-[var(--muted)]" data-testid="test-hidden-note">
              {language.name} seviye testi hazırlanıyor. Bir {language.name} öğretmeni kontrol edince açacağız. Şimdilik seviyeni kendin seç.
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

      {stories.length > 0 && <div className="mt-6"><WeekCard week={week} /></div>}

      <section className="mt-7" data-testid="coming-soon" aria-live="polite">
        <h2 className="text-xl font-bold">Bölümler</h2>
        <p className="mt-1 text-[15px] text-[var(--muted)]">
          {grammarCount
            ? `Bugün ne çalışmak istersin?${SECTIONS.some((x) => x.id !== 'roadmap' && !openNow(x.id)) ? ' Diğer bölümler de yakında gelecek.' : ''}`
            : comingSoonText(language)}
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {SECTIONS.filter((s) => s.id !== 'roadmap').map((section) =>
            openNow(section.id) ? (
              <OpenTile
                key={section.id}
                id={section.id}
                icon={section.icon}
                name={section.name}
                onClick={section.id === 'grammar' ? onGrammar : section.id === 'reading' ? onReading : section.id === 'listening' ? onListening : section.id === 'speaking' ? onSpeaking : section.id === 'writing' ? onWriting : section.id === 'games' ? onGames : onWords}
                note={section.id === 'grammar'
                  ? `${grammarRangeText} · ${grammarCount} konu${grammarDone ? ` · ${grammarDone} bitti` : ''}`
                  : section.id === 'reading'
                    ? `${readingRangeText} · ${stories.length} hikâye${chaptersDone ? ` · ${chaptersDone} bölüm bitti` : ''}`
                    : section.id === 'listening'
                      ? `${listeningRangeText} · ${tracks.length} dinleme${tracksDone ? ` · ${tracksDone} bitti` : ''}`
                    : section.id === 'speaking'
                      ? `Gölge konuşma · ${idsOf(language.id, 'tasks').length} görev${speakingDone ? ` · ${speakingDone} bitti` : ''}`
                    : section.id === 'writing'
                      ? `${idsOf(language.id, 'writing').length} görev · A1–C1${writingDone ? ` · ${writingDone} bitti` : ''}`
                    : section.id === 'games'
                      ? '4 oyun · süre yok, puan yok'
                    : deckCount
                      ? `${deckCount} kelime · bugün ${dueCount} tekrar sırada`
                      : 'Hikâye ve dinlemelerden kelime ekle'}
              />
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
