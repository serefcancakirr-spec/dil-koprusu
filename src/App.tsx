// Dil Köprüsü. D0: language choice. D1: look B + Menti. D2: the choice and level are remembered on this device
// (`dil-koprusu:profile:v1`), placement test, level picker and road map. D3a: English A1–A2 grammar with progress
// (`dil-koprusu:grammar:v1`). No account, no server, no live AI.
import { useEffect, useState } from 'react';
import { MentiArt } from './components/menti';
import { Button, Card } from './components/ui';
import { languageById, type LanguageId, type Level } from './languages';
import { GRAMMAR, defaultGrammarLevel, topicById, topicsOf } from './grammar/grammar';
import { doneCount } from './grammar/grammar-progress';
import { useGrammar } from './grammar/use-grammar';
import { ChooseLanguage } from './pages/choose-language';
import { GrammarList, GrammarPractice, GrammarResult, GrammarTopic } from './pages/grammar-pages';
import { LanguageHome } from './pages/language-home';
import { LevelPicker } from './pages/level-picker';
import { PlacementResult, PlacementTest } from './pages/placement-test';
import { Roadmap } from './pages/roadmap';
import { chooseLanguage, localDate, setProgress } from './profile/profile-model';
import { useProfile } from './profile/use-profile';
import { InstallAppButton, UpdateNotice } from './pwa/pwa-ui';

type View =
  | { name: 'choose' }
  | { name: 'language' }
  | { name: 'test' }
  | { name: 'result'; level: Level; counts: (number | null)[] }
  | { name: 'pick' }
  | { name: 'roadmap' }
  | { name: 'grammar'; level?: Level }
  | { name: 'topic'; id: string }
  | { name: 'practice'; id: string; run: number }
  | { name: 'grammar-result'; id: string; correct: number };

export default function App() {
  const { state, profile, save, clear } = useProfile();
  const grammar = useGrammar();
  // A saved language opens its page at once; otherwise the language choice.
  const [view, setView] = useState<View>(profile ? { name: 'language' } : { name: 'choose' });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleted, setDeleted] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  const language = profile && view.name !== 'choose' ? languageById(profile.current) ?? null : null;
  const progress = language ? profile?.languages[language.id] : undefined;
  const topic = 'id' in view ? topicById(view.id) : undefined;

  const choose = (id: LanguageId) => {
    save(chooseLanguage(profile, id));
    setDeleted(false);
    setView({ name: 'language' });
  };
  const setLevel = (level: Level, source: 'self' | 'start') => {
    if (!language) return;
    save(setProgress(profile, language.id, { level, source }));
    setView({ name: 'language' });
  };
  const testDone = (level: Level, counts: (number | null)[]) => {
    if (!language) return;
    save(setProgress(profile, language.id, { level, source: 'test', testedAt: localDate(new Date()), counts }));
    setView({ name: 'result', level, counts });
  };
  const deleteData = () => {
    clear();
    grammar.reset();
    setConfirmDelete(false);
    setDeleted(true);
    setView({ name: 'choose' });
  };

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
          {language ? (
            <button
              type="button"
              onClick={() => setView({ name: 'choose' })}
              className="min-h-10 rounded-full bg-[var(--soft)] px-3 text-sm font-semibold text-[var(--main)] hover:bg-[var(--line)]"
              aria-label={`Dili değiştir (şu an ${language.name}${progress ? `, ${progress.level}` : ''})`}
              data-testid="language-chip"
            >
              {language.flag} {language.name}{progress ? ` · ${progress.level}` : ''} <span aria-hidden="true">⇄</span>
            </button>
          ) : (
            <span className="rounded-full bg-[var(--soft)] px-3 py-1.5 text-sm font-semibold text-[var(--main)]" data-testid="trial-badge">deneme sürümü</span>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
        {state.status === 'unreadable' && (
          <Card className="mb-4 border-[#b3261e]" testId="unreadable-note">
            <p className="text-[15px] leading-relaxed">
              Bu cihazda okunamayan eski bir kayıt var. Ona dokunmadık; bu ziyarette yaptığın seçimler kaydedilmeyecek.
              İstersen aşağıdan “Bu cihazdaki verilerimi sil” ile temizleyebilirsin.
            </p>
          </Card>
        )}
        {deleted && view.name === 'choose' && (
          <Card className="mb-4" testId="deleted-note"><p className="text-[15px]">Bu cihazdaki verilerin silindi.</p></Card>
        )}

        {(view.name === 'choose' || !language) && <ChooseLanguage profile={profile} onChoose={choose} />}
        {language && view.name === 'language' && (
          <LanguageHome
            language={language}
            progress={progress}
            onTest={() => setView({ name: 'test' })}
            onPick={() => setView({ name: 'pick' })}
            onStartA1={() => setLevel('A1', 'start')}
            onRoadmap={() => setView({ name: 'roadmap' })}
            onGrammar={() => setView({ name: 'grammar' })}
            grammarDone={doneCount(grammar.state.progress, GRAMMAR[language.id].map((t) => t.id))}
          />
        )}
        {language && view.name === 'test' && <PlacementTest language={language} onDone={testDone} onQuit={() => setView({ name: 'language' })} />}
        {language && view.name === 'result' && (
          <PlacementResult level={view.level} counts={view.counts} onStart={() => setView({ name: 'roadmap' })} onPick={() => setView({ name: 'pick' })} />
        )}
        {language && view.name === 'pick' && (
          <LevelPicker language={language} current={progress?.level} onPick={(level) => setLevel(level, 'self')} onCancel={() => setView({ name: 'language' })} />
        )}
        {language && progress && view.name === 'roadmap' && <Roadmap language={language} progress={progress} onBack={() => setView({ name: 'language' })} />}

        {language && view.name === 'grammar' && (() => {
          const level = view.level ?? defaultGrammarLevel(language.id, progress?.level);
          if (!level) return null;
          return (
            <GrammarList
              language={language}
              level={level}
              onLevel={(l) => setView({ name: 'grammar', level: l })}
              progress={grammar.state.progress}
              unreadable={grammar.state.status === 'unreadable'}
              onOpen={(id) => setView({ name: 'topic', id })}
              onBack={() => setView({ name: 'language' })}
            />
          );
        })()}
        {language && view.name === 'topic' && topic && (
          <GrammarTopic
            language={language}
            topic={topic}
            number={topicsOf(language.id, topic.level).indexOf(topic) + 1}
            count={topicsOf(language.id, topic.level).length}
            onPractice={() => setView({ name: 'practice', id: topic.id, run: Date.now() })}
            onBack={() => setView({ name: 'grammar', level: topic.level })}
          />
        )}
        {language && view.name === 'practice' && topic && (
          <GrammarPractice
            key={view.run}
            language={language}
            topic={topic}
            onQuit={() => setView({ name: 'topic', id: topic.id })}
            onDone={(correct) => {
              grammar.record(topic.id, { correct, total: topic.exercises.length, date: localDate(new Date()) });
              setView({ name: 'grammar-result', id: topic.id, correct });
            }}
          />
        )}
        {language && view.name === 'grammar-result' && topic && (() => {
          const list = topicsOf(language.id, topic.level);
          const nextTopic = list[list.indexOf(topic) + 1];
          return (
            <GrammarResult
              topic={topic}
              correct={view.correct}
              nextTopic={nextTopic}
              onTopics={() => setView({ name: 'grammar', level: topic.level })}
              onRetry={() => setView({ name: 'topic', id: topic.id })}
              onNext={() => nextTopic && setView({ name: 'topic', id: nextTopic.id })}
            />
          );
        })()}

        <div className="mt-7 empty:hidden">
          <InstallAppButton testId="button-install-app" />
        </div>
      </main>

      <footer className="border-t border-[var(--line)] px-4 py-4 text-center text-sm text-[var(--muted)]" data-testid="footer">
        <p>AI Kulübü · Hesap yok, reklam yok. Verilerin yalnızca bu cihazda.</p>
        {confirmDelete ? (
          <div className="mx-auto mt-3 max-w-md rounded-[14px] border border-[var(--line)] bg-[var(--card)] p-3 text-[var(--ink)]" data-testid="delete-confirm">
            <p className="font-semibold">Dil seçimin, seviyelerin, test ve alıştırma sonuçların bu cihazdan silinsin mi? Bu geri alınamaz.</p>
            <div className="mt-3 flex flex-wrap justify-center gap-3">
              <Button kind="main" testId="button-delete-yes" onClick={deleteData}>Evet, sil</Button>
              <Button testId="button-delete-no" onClick={() => setConfirmDelete(false)}>Vazgeç</Button>
            </div>
          </div>
        ) : (
          <button type="button" className="mt-2 min-h-11 px-2 font-semibold text-[var(--main)] underline" onClick={() => setConfirmDelete(true)} data-testid="button-delete-data">
            Bu cihazdaki verilerimi sil
          </button>
        )}
      </footer>
      <UpdateNotice />
    </div>
  );
}
