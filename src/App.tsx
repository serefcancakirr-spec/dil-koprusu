// Dil Köprüsü. D0: language choice. D1: look B + Menti. D2: the choice and level are remembered on this device
// (`dil-koprusu:profile:v1`), placement test, level picker and road map. D3a: English A1–A2 grammar with progress
// (`dil-koprusu:grammar:v1`). D4a: English A1–A2 stories (`dil-koprusu:reading:v1`), the word deck
// (`dil-koprusu:words:v1`) and the weekly view. D5a–D5c: English A1–C1 listening (`dil-koprusu:listening:v1`).
// D6a: speaking without AI (shadowing, "30 saniye konuş"; `dil-koprusu:speaking:v1`, never audio).
// No account, no server, no live AI.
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
import { ChapterDone, ChapterView, ReadingList } from './pages/reading-pages';
import { ReviewPage, WordsPage, deckOf } from './pages/words-pages';
import { STORIES, chapterById, defaultReadingLevel } from './reading/stories';
import { finishedCount } from './reading/reading-progress';
import { useReading } from './reading/use-reading';
import { headword } from './reading/reading-types';
import { useWords } from './words/use-words';
import { dueCards } from './words/words-model';
import { weekOf } from './words/week';
import { ListeningList, TrackDone, TrackView } from './pages/listening-pages';
import { LISTENING, defaultListeningLevel, trackById, tracksOf } from './listening/listening';
import { useListening } from './listening/use-listening';
import { ShadowView, SpeakingDone, SpeakingList, TaskView } from './pages/speaking-pages';
import { SPEAKING, defaultSpeakingLevel, taskById, tasksOf } from './speaking/speaking';
import { useSpeaking } from './speaking/use-speaking';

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
  | { name: 'grammar-result'; id: string; correct: number }
  | { name: 'reading'; level?: Level }
  | { name: 'chapter'; chapterId: string }
  | { name: 'chapter-done'; chapterId: string; correct: number }
  | { name: 'words' }
  | { name: 'listening'; level?: Level }
  | { name: 'track'; trackId: string }
  | { name: 'track-done'; trackId: string; correct: number }
  | { name: 'speaking'; level?: Level }
  | { name: 'shadow'; shadowId: string }
  | { name: 'task'; taskId: string }
  | { name: 'speaking-done'; kind: 'shadow' | 'tasks'; doneId: string }
  | { name: 'review'; start: string[] };

export default function App() {
  const { state, profile, save, clear } = useProfile();
  const grammar = useGrammar();
  const reading = useReading();
  const words = useWords();
  const listening = useListening();
  const speaking = useSpeaking();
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
  const today = localDate(new Date());
  const found = 'chapterId' in view ? chapterById(view.chapterId) : undefined;
  const deck = language ? deckOf(words.state.progress, language) : [];
  const deckIds = new Set(deck.map((c) => c.id));
  const due = dueCards(words.state.progress, today, (id) => deckIds.has(id));
  const week = weekOf(today, reading.state.progress.days, words.state.progress.days, listening.state.progress.days, speaking.state.progress.days);
  const track = 'trackId' in view ? trackById(view.trackId) : undefined;
  const levelTracks = track ? tracksOf(track.id.slice(0, 2) as LanguageId, track.level) : [];
  const inDeckWord = (word: string) => deck.some((c) => headword(c.key, c.gloss) === word);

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
    reading.reset();
    words.reset();
    listening.reset();
    speaking.reset();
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
            onReading={() => setView({ name: 'reading' })}
            onWords={() => setView({ name: 'words' })}
            chaptersDone={finishedCount(reading.state.progress, STORIES[language.id].flatMap((s) => s.chapters.map((c) => c.id)))}
            deckCount={deck.length}
            dueCount={due.length}
            week={week}
            onListening={() => setView({ name: 'listening' })}
            tracksDone={LISTENING[language.id].filter((t) => listening.state.progress.tracks[t.id]).length}
            onSpeaking={() => setView({ name: 'speaking' })}
            speakingDone={
              SPEAKING[language.id].filter((t) => speaking.state.progress.tasks[t.id]).length
              + LISTENING[language.id].filter((t) => speaking.state.progress.shadow[t.id]).length
            }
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

        {language && view.name === 'reading' && (() => {
          const level = view.level ?? defaultReadingLevel(language.id, progress?.level);
          if (!level) return null;
          return (
            <ReadingList
              language={language}
              level={level}
              onLevel={(l) => setView({ name: 'reading', level: l })}
              progress={reading.state.progress}
              unreadable={reading.state.status === 'unreadable'}
              onOpen={(chapterId) => setView({ name: 'chapter', chapterId })}
              onBack={() => setView({ name: 'language' })}
            />
          );
        })()}
        {language && view.name === 'chapter' && found && (
          <ChapterView
            key={found.chapter.id}
            language={language}
            story={found.story}
            chapter={found.chapter}
            inDeck={(key) => {
              const word = headword(key, found.chapter.glosses[key]);
              return deck.some((c) => headword(c.key, c.gloss) === word);
            }}
            onAdd={(key) => words.add(`${found.chapter.id}:${key}`, today)}
            onFinish={(correct) => {
              reading.finish(found.chapter.id, today);
              setView({ name: 'chapter-done', chapterId: found.chapter.id, correct });
            }}
            onBack={() => setView({ name: 'reading', level: found.story.level })}
          />
        )}
        {language && view.name === 'chapter-done' && found && (
          <ChapterDone
            language={language}
            story={found.story}
            chapter={found.chapter}
            correct={view.correct}
            week={week}
            deckCount={deck.length}
            onNext={() => {
              const next = found.story.chapters[found.chapter.number];
              if (next) setView({ name: 'chapter', chapterId: next.id });
            }}
            onStories={() => setView({ name: 'reading', level: found.story.level })}
            onDeck={() => setView({ name: 'words' })}
          />
        )}
        {language && view.name === 'listening' && (() => {
          const level = view.level ?? defaultListeningLevel(language.id, progress?.level);
          if (!level) return null;
          return (
            <ListeningList
              language={language}
              level={level}
              onLevel={(l) => setView({ name: 'listening', level: l })}
              progress={listening.state.progress}
              unreadable={listening.state.status === 'unreadable'}
              onOpen={(trackId) => setView({ name: 'track', trackId })}
              onBack={() => setView({ name: 'language' })}
            />
          );
        })()}
        {language && view.name === 'track' && track && (
          <TrackView
            key={track.id}
            language={language}
            track={track}
            total={levelTracks.length}
            inDeck={(key) => inDeckWord(headword(key, track.glosses[key]))}
            onAdd={(key) => words.add(`${track.id}:${key}`, today)}
            onFinish={(correct) => {
              listening.finish(track.id, today);
              setView({ name: 'track-done', trackId: track.id, correct });
            }}
            onBack={() => setView({ name: 'listening', level: track.level })}
          />
        )}
        {language && view.name === 'track-done' && track && (
          <TrackDone
            language={language}
            track={track}
            next={levelTracks[track.number]}
            correct={view.correct}
            week={week}
            deckCount={deck.length}
            onNext={() => {
              const next = levelTracks[track.number];
              if (next) setView({ name: 'track', trackId: next.id });
            }}
            onList={() => setView({ name: 'listening', level: track.level })}
            onDeck={() => setView({ name: 'words' })}
          />
        )}
        {language && view.name === 'speaking' && (() => {
          const level = view.level ?? defaultSpeakingLevel(language.id, progress?.level);
          if (!level) return null;
          return (
            <SpeakingList
              language={language}
              level={level}
              onLevel={(l) => setView({ name: 'speaking', level: l })}
              progress={speaking.state.progress}
              unreadable={speaking.state.status === 'unreadable'}
              onShadow={(shadowId) => setView({ name: 'shadow', shadowId })}
              onTask={(taskId) => setView({ name: 'task', taskId })}
              onBack={() => setView({ name: 'language' })}
            />
          );
        })()}
        {language && view.name === 'shadow' && (() => {
          const shadowTrack = trackById(view.shadowId);
          if (!shadowTrack) return null;
          return (
            <ShadowView
              key={shadowTrack.id}
              language={language}
              track={shadowTrack}
              onFinish={() => {
                speaking.finish('shadow', shadowTrack.id, today);
                setView({ name: 'speaking-done', kind: 'shadow', doneId: shadowTrack.id });
              }}
              onBack={() => setView({ name: 'speaking', level: shadowTrack.level })}
            />
          );
        })()}
        {language && view.name === 'task' && (() => {
          const task = taskById(view.taskId);
          if (!task) return null;
          const list = tasksOf(language.id, task.level);
          return (
            <TaskView
              key={task.id}
              language={language}
              task={task}
              number={list.indexOf(task) + 1}
              total={list.length}
              onFinish={() => {
                speaking.finish('tasks', task.id, today);
                setView({ name: 'speaking-done', kind: 'tasks', doneId: task.id });
              }}
              onBack={() => setView({ name: 'speaking', level: task.level })}
            />
          );
        })()}
        {language && view.name === 'speaking-done' && (() => {
          if (view.kind === 'shadow') {
            const done = trackById(view.doneId);
            if (!done) return null;
            const next = tracksOf(language.id, done.level)[done.number];
            return (
              <SpeakingDone
                language={language}
                title="Gölge konuşmayı bitirdin!"
                saved={done.title}
                savedLang
                nextLabel={next ? 'Sonraki dinlemeyle devam et' : undefined}
                week={week}
                onNext={() => next && setView({ name: 'shadow', shadowId: next.id })}
                onList={() => setView({ name: 'speaking', level: done.level })}
              />
            );
          }
          const done = taskById(view.doneId);
          if (!done) return null;
          const list = tasksOf(language.id, done.level);
          const next = list[list.indexOf(done) + 1];
          return (
            <SpeakingDone
              language={language}
              title="Görevi bitirdin!"
              saved={`30 saniye konuş · ${done.title}`}
              savedLang={false}
              nextLabel={next ? `Sonraki görev: ${next.title}` : undefined}
              week={week}
              onNext={() => next && setView({ name: 'task', taskId: next.id })}
              onList={() => setView({ name: 'speaking', level: done.level })}
            />
          );
        })()}
        {language && view.name === 'words' && (
          <WordsPage
            language={language}
            progress={words.state.progress}
            today={today}
            due={due}
            week={week}
            unreadable={words.state.status === 'unreadable'}
            onReview={() => setView({ name: 'review', start: due })}
            onReading={() => setView({ name: 'reading' })}
            onBack={() => setView({ name: 'language' })}
          />
        )}
        {language && view.name === 'review' && (
          <ReviewPage
            language={language}
            progress={words.state.progress}
            today={today}
            start={view.start}
            onAnswer={(id, known) => words.answer(id, known, today)}
            onDone={() => setView({ name: 'words' })}
          />
        )}

        <div className="mt-7 empty:hidden">
          <InstallAppButton testId="button-install-app" />
        </div>
      </main>

      <footer className="border-t border-[var(--line)] px-4 py-4 text-center text-sm text-[var(--muted)]" data-testid="footer">
        <p>AI Kulübü · Hesap yok, reklam yok. Verilerin yalnızca bu cihazda.</p>
        {confirmDelete ? (
          <div className="mx-auto mt-3 max-w-md rounded-[14px] border border-[var(--line)] bg-[var(--card)] p-3 text-[var(--ink)]" data-testid="delete-confirm">
            <p className="font-semibold">Dil seçimin, seviyelerin, test ve alıştırma sonuçların, okuduğun bölümler, dinlediklerin, bitirdiğin konuşma görevleri ve kelime desten bu cihazdan silinsin mi? Bu geri alınamaz.</p>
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
