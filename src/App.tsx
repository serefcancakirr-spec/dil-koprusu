// Dil Köprüsü. D0: language choice. D1: look B + Menti. D2: the choice and level are remembered on this device
// (`dil-koprusu:profile:v1`), placement test, level picker and road map. D3a: English A1–A2 grammar with progress
// (`dil-koprusu:grammar:v1`). D4a: English A1–A2 stories (`dil-koprusu:reading:v1`), the word deck
// (`dil-koprusu:words:v1`) and the weekly view. D5a–D5c: English A1–C1 listening (`dil-koprusu:listening:v1`).
// D6a: speaking without AI (shadowing, "30 saniye konuş"; `dil-koprusu:speaking:v1`, never audio).
// No account, no server, no live AI.
import { useCallback, useEffect, useRef, useState } from 'react';
import { MentiArt } from './components/menti';
import { Button, Card } from './components/ui';
import { LANGUAGE_PUBLISHED, languageById, type LanguageId, type Level } from './languages';
import { hashOf, replacesPrevious, viewOf, type View } from './routing/routes';
import { NotFound } from './pages/not-found';
import { AboutPage } from './pages/about-page';
import { askToKeep } from './backup/keep';
import { InstallGuide, InstallGuideLink } from './install/install-guide';
import { usePwa } from './pwa/pwa';
import { GRAMMAR, defaultGrammarLevel, topicById, topicsOf } from './grammar/grammar';
import { practiceOf } from './grammar/grammar-types';
import { doneCount } from './grammar/grammar-progress';
import { useGrammar } from './grammar/use-grammar';
import { ChooseLanguage } from './pages/choose-language';
import { GrammarList, GrammarPractice, GrammarResult, GrammarTopic, type ExplainIn } from './pages/grammar-pages';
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
import { GamesPage, MatchGame, SentenceGame, type GameChoice } from './pages/games-pages';
import { pickSentences, sentencePool } from './games/sentence-model';
import { dictationPool, pickDictation } from './games/dictation-model';
import { DictationGame } from './pages/dictation-game';
import { ChatGame } from './pages/chat-game';
import { chatById, chatLevels as chatLevelsOf, chatsOf } from './speaking/chats';
import { LEVELS } from './languages';
import { deckPlayable, levelWords, matchWord, pickRound, type MatchWord } from './games/match-model';

const LISTS = ['grammar', 'reading', 'listening', 'speaking'];
/** Two addresses of the same part's list (with or without a level). */
function sameList(a: View, b: View): boolean {
  return a.name === b.name && LISTS.includes(a.name);
}

export default function App() {
  const { state, profile, save, clear } = useProfile();
  const pwa = usePwa();
  const grammar = useGrammar();
  const reading = useReading();
  const words = useWords();
  const listening = useListening();
  const speaking = useSpeaking();
  // D7a: the screen comes from the address (#/…), so "back" and a refresh work. Without a saved language (or with a
  // language that is not published, e.g. German until a German teacher's check) the language choice opens.
  const hasLanguage = Boolean(profile && LANGUAGE_PUBLISHED[profile.current]);
  // D7c: once something is saved (the language choice is always first), ask the browser to keep the data.
  const hasSaved = Boolean(profile);
  useEffect(() => {
    if (hasSaved) void askToKeep();
  }, [hasSaved]);
  const [view, setViewState] = useState<View>(() => {
    const fromAddress = viewOf(window.location.hash, Date.now());
    // D7b / D8: the About and Privacy page and the install guide open with or without a chosen language.
    return hasLanguage || fromAddress.name === 'about' || fromAddress.name === 'install' ? fromAddress : { name: 'choose' };
  });
  const [quitRequest, setQuitRequest] = useState(0);
  // Stage E6: grammar explanations open in Turkish; "English" stays chosen for this visit only (nothing is saved).
  const [explainIn, setExplainIn] = useState<ExplainIn>('tr');
  // Stage F1a: the game choice (way to play, which words) is kept for this visit only.
  const [gameChoice, setGameChoice] = useState<GameChoice | null>(null);
  const viewRef = useRef(view);
  viewRef.current = view;
  // The addresses of this visit's history steps (in memory only), so an on-screen "Geri" to the screen before is the
  // same as the phone's back button, and the history does not grow when going back and forth.
  const stackRef = useRef<string[]>([]);
  const leavingRef = useRef(false);
  const backToRef = useRef<View | null>(null);
  /** Shows a screen and writes its address: one step back, a new history step, or in place of the current one. */
  const setView = useCallback((next: View, replace = false) => {
    const hash = hashOf(next);
    const stack = stackRef.current;
    const before = stack.length >= 2 ? stack[stack.length - 2] : undefined;
    // Going back to the screen before (a list counts as the same screen whichever level tab its address names).
    if (!replace && before && (before === hash || sameList(viewOf(before), next))) {
      leavingRef.current = true;
      backToRef.current = next;
      window.history.back(); // popstate shows the screen
      return;
    }
    if (replace || replacesPrevious(next) || (stack.length === 1 && next.name === 'language')) {
      window.history.replaceState(null, '', hash);
      stack[stack.length - 1] = hash;
    } else if (window.location.hash !== hash) {
      window.history.pushState(null, '', hash);
      stack.push(hash);
    }
    setViewState(next);
  }, []);

  useEffect(() => {
    // The first screen's address, written in place (a shared link keeps its address).
    const first = hashOf(viewRef.current);
    window.history.replaceState(null, '', first);
    stackRef.current = [first];
    const onPop = () => {
      const current = viewRef.current;
      const hash = window.location.hash || '#/';
      const stack = stackRef.current;
      if (stack.length >= 2 && stack[stack.length - 2] === hash) stack.pop();
      else stack.push(hash);
      const next = viewOf(hash, Date.now());
      if (current.name === 'test' && next.name !== 'test' && !leavingRef.current) {
        // Leaving the placement test with "back": stay and ask first ("Testten çık" card); "Evet, çık" leaves.
        window.history.pushState(null, '', hashOf(current));
        stack.push(hashOf(current));
        setQuitRequest((n) => n + 1);
        return;
      }
      leavingRef.current = false;
      const target = backToRef.current;
      backToRef.current = null;
      if (target && hashOf(target) !== hash) {
        // An on-screen "Geri" to a list: the list opens on the level the button asked for.
        window.history.replaceState(null, '', hashOf(target));
        stack[stack.length - 1] = hashOf(target);
        setViewState(target);
        return;
      }
      setViewState(next);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleted, setDeleted] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  const language = profile && view.name !== 'choose' && LANGUAGE_PUBLISHED[profile.current] ? languageById(profile.current) ?? null : null;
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
  const deckWords: MatchWord[] = deck.map((c) => matchWord(c.id, c.key, c.gloss));
  const gameLevels = language ? LEVELS.filter((l) => levelWords(language.id, l).length >= 6) : [];
  const sentenceLevels = language ? LEVELS.filter((l) => sentencePool(language.id, l).length >= 5) : [];
  const dictationLevels = language ? LEVELS.filter((l) => dictationPool(language.id, l).length >= 5) : [];
  const chatLevels = language ? chatLevelsOf(language.id) : [];
  const learnerLevel = progress?.level;
  const choice: GameChoice = gameChoice ?? {
    mode: 'columns',
    source: learnerLevel && gameLevels.includes(learnerLevel) ? learnerLevel : gameLevels[0] ?? 'A1',
    sentenceLevel: learnerLevel && sentenceLevels.includes(learnerLevel) ? learnerLevel : sentenceLevels[0] ?? 'A1',
    dictationLevel: learnerLevel && dictationLevels.includes(learnerLevel) ? learnerLevel : dictationLevels[0] ?? 'A1',
    chatLevel: learnerLevel && chatLevels.includes(learnerLevel) ? learnerLevel : chatLevels[chatLevels.length - 1] ?? 'A1',
  };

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
    setView({ name: 'choose' }, true);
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
          ) : null}
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
        {state.status === 'unreadable' && (
          <Card className="mb-4 border-[#b3261e]" testId="unreadable-note">
            <p className="text-[15px] leading-relaxed">
              Bu cihazda açamadığımız eski bir kayıt var. Ona dokunmadık ama bu ziyarette yaptığın seçimler kaydedilmeyecek.
              İstersen aşağıdan “Bu cihazdaki verilerimi sil” ile temizleyebilirsin.
            </p>
          </Card>
        )}
        {deleted && view.name === 'choose' && (
          <Card className="mb-4" testId="deleted-note"><p className="text-[15px]">Bu cihazdaki verilerin silindi.</p></Card>
        )}

        {(view.name === 'choose' || (!language && view.name !== 'about' && view.name !== 'install')) && <ChooseLanguage profile={profile} onChoose={choose} />}
        {view.name === 'install' && (
          <InstallGuide
            backLabel={language ? `${language.name} sayfasına dön` : 'Dil seçimine dön'}
            onBack={() => setView(language ? { name: 'language' } : { name: 'choose' })}
          />
        )}
        {view.name === 'about' && (
          <AboutPage
            backLabel={language ? `${language.name} sayfasına dön` : 'Dil seçimine dön'}
            onBack={() => setView(language ? { name: 'language' } : { name: 'choose' })}
            onInstallGuide={() => setView({ name: 'install' })}
            standalone={pwa.standalone}
          />
        )}
        {language && view.name === 'not-found' && <NotFound language={language} onHome={() => setView({ name: 'language' })} />}
        {language && (view.name === 'language' || (view.name === 'roadmap' && !progress)) && (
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
            onGames={() => setView({ name: 'games' })}
            speakingDone={
              SPEAKING[language.id].filter((t) => speaking.state.progress.tasks[t.id]).length
              + LISTENING[language.id].filter((t) => speaking.state.progress.shadow[t.id]).length
            }
          />
        )}
        {language && view.name === 'test' && <PlacementTest language={language} onDone={testDone} onQuit={() => setView({ name: 'language' })} quitRequest={quitRequest} />}
        {language && view.name === 'result' && (
          <PlacementResult language={language} level={view.level} counts={view.counts} onStart={() => setView({ name: 'roadmap' })} onPick={() => setView({ name: 'pick' })} onHome={() => setView({ name: 'language' })} />
        )}
        {language && view.name === 'pick' && (
          <LevelPicker language={language} current={progress?.level} onPick={(level) => setLevel(level, 'self')} onCancel={() => setView({ name: 'language' })} />
        )}
        {language && progress && view.name === 'roadmap' && (
          <Roadmap
            language={language}
            progress={progress}
            onSection={(section, level) => setView({ name: section, level })}
            onBack={() => setView({ name: 'language' })}
          />
        )}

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
            onPractice={(part) => setView({ name: 'practice', id: topic.id, run: Date.now(), ...(part === 2 ? { part: 2 as const } : {}) })}
            onBack={() => setView({ name: 'grammar', level: topic.level })}
            explainIn={explainIn}
            onExplainIn={setExplainIn}
          />
        )}
        {language && view.name === 'practice' && topic && (
          <GrammarPractice
            key={view.run}
            language={language}
            topic={practiceOf(topic, view.part ?? 1)}
            part={view.part ?? 1}
            onQuit={() => setView({ name: 'topic', id: topic.id })}
            onDone={(correct) => {
              const total = practiceOf(topic, view.part ?? 1).exercises.length;
              grammar.record(topic.id, { correct, total, date: localDate(new Date()) });
              setView({ name: 'grammar-result', id: topic.id, correct, ...(view.part === 2 ? { part: 2 as const } : {}) });
            }}
          />
        )}
        {language && view.name === 'grammar-result' && topic && (() => {
          const list = topicsOf(language.id, topic.level);
          const nextTopic = list[list.indexOf(topic) + 1];
          return (
            <GrammarResult
              topic={practiceOf(topic, view.part ?? 1)}
              correct={view.correct}
              part={view.part ?? 1}
              onOther={topic.more.length ? () => setView({ name: 'practice', id: topic.id, run: Date.now(), ...(view.part === 2 ? {} : { part: 2 as const }) }) : undefined}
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
              onChats={(l) => { setGameChoice({ ...choice, chatLevel: l }); setView({ name: 'games' }); }}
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
        {language && view.name === 'games' && (
          <GamesPage
            language={language}
            choice={choice}
            onChoice={setGameChoice}
            deckCount={deck.length}
            deckReady={deckPlayable(deckWords)}
            levels={gameLevels}
            sentenceLevels={sentenceLevels}
            onPlaySentences={() => setView({ name: 'sentences', level: choice.sentenceLevel, run: Date.now() })}
            dictationLevels={dictationLevels}
            onPlayDictation={() => setView({ name: 'dictation', level: choice.dictationLevel, run: Date.now() })}
            chatLevels={chatLevels}
            onChat={(chatId) => setView({ name: 'chat', chatId })}
            onPlay={() => setView({ name: 'match', mode: choice.mode, source: choice.source === 'deck' && !deckPlayable(deckWords) ? gameLevels[0] : choice.source, run: Date.now() })}
            onBack={() => setView({ name: 'language' })}
          />
        )}
        {language && view.name === 'match' && (() => {
          const pool = view.source === 'deck' ? deckWords : levelWords(language.id, view.source);
          const round = pickRound(pool, view.run);
          if (round.length < 6) {
            return (
              <Card testId="match-not-enough">
                <p className="text-[15px]">Bu oyun için destende en az 6 farklı kelime olmalı. Hikâye ve dinlemelerden kelime ekleyebilir ya da bir seviyenin kelimeleriyle oynayabilirsin.</p>
                <Button className="mt-3" testId="button-match-not-enough-back" onClick={() => setView({ name: 'games' })}>Oyunlara dön</Button>
              </Card>
            );
          }
          return (
            <MatchGame
              key={view.run}
              language={language}
              mode={view.mode}
              sourceLabel={view.source === 'deck' ? 'Destem' : view.source}
              round={round}
              seed={view.run}
              inDeck={(w) => inDeckWord(w.word)}
              onAdd={(w) => words.add(w.id, today)}
              onAgain={() => setView({ name: 'match', mode: view.mode, source: view.source, run: Date.now() }, true)}
              onBack={() => setView({ name: 'games' })}
            />
          );
        })()}
        {language && view.name === 'chat' && (() => {
          const chat = chatById(view.chatId);
          if (!chat) return null;
          const list = chatsOf(language.id, chat.level);
          const next = list[list.findIndex((c) => c.id === chat.id) + 1];
          return (
            <ChatGame
              key={chat.id}
              language={language}
              chat={chat}
              next={next}
              onNext={() => next && setView({ name: 'chat', chatId: next.id }, true)}
              onBack={() => { setGameChoice({ ...choice, chatLevel: chat.level }); setView({ name: 'games' }); }}
            />
          );
        })()}
        {language && view.name === 'dictation' && (
          <DictationGame
            key={view.run}
            language={language}
            level={view.level}
            round={pickDictation(dictationPool(language.id, view.level), view.run)}
            inDeck={(x) => Boolean(x.cardId && deck.some((c) => c.id === x.cardId))}
            onAdd={(x) => { if (x.cardId) words.add(x.cardId, today); }}
            onAgain={() => setView({ name: 'dictation', level: view.level, run: Date.now() }, true)}
            onBack={() => setView({ name: 'games' })}
          />
        )}
        {language && view.name === 'sentences' && (
          <SentenceGame
            key={view.run}
            language={language}
            level={view.level}
            round={pickSentences(sentencePool(language.id, view.level), view.run)}
            seed={view.run}
            onAgain={() => setView({ name: 'sentences', level: view.level, run: Date.now() }, true)}
            onBack={() => setView({ name: 'games' })}
          />
        )}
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

        <div className="mt-7 flex flex-wrap items-center gap-3 empty:hidden">
          <InstallAppButton testId="button-install-app" />
          {(view.name === 'choose' || (view.name === 'language' && language)) && (
            <InstallGuideLink standalone={pwa.standalone} onOpen={() => setView({ name: 'install' })} testId="link-install-guide" />
          )}
        </div>
      </main>

      <footer className="border-t border-[var(--line)] px-4 py-4 text-center text-sm text-[var(--muted)]" data-testid="footer">
        <p>AI Kulübü · Hesap yok, reklam yok. Verilerin yalnızca bu cihazda.</p>
        {confirmDelete ? (
          <div className="mx-auto mt-3 max-w-md rounded-[14px] border border-[var(--line)] bg-[var(--card)] p-3 text-[var(--ink)]" data-testid="delete-confirm">
            <p className="font-semibold">Bu cihazdaki bütün kayıtların silinsin mi? Seviyen, sonuçların, bitirdiğin çalışmalar ve kelime desten gider. Bunu geri alamazsın.</p>
            <div className="mt-3 flex flex-wrap justify-center gap-3">
              <Button kind="main" testId="button-delete-yes" onClick={deleteData}>Evet, sil</Button>
              <Button testId="button-delete-no" onClick={() => setConfirmDelete(false)}>Vazgeç</Button>
            </div>
          </div>
        ) : (
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-2">
            <button type="button" className="min-h-11 px-2 font-semibold text-[var(--main)] underline" onClick={() => setView({ name: 'about' })} data-testid="link-footer-about">
              Hakkında · Gizlilik
            </button>
            <span aria-hidden="true">·</span>
            <button type="button" className="min-h-11 px-2 font-semibold text-[var(--main)] underline" onClick={() => setConfirmDelete(true)} data-testid="button-delete-data">
              Bu cihazdaki verilerimi sil
            </button>
          </div>
        )}
      </footer>
      <UpdateNotice />
    </div>
  );
}
