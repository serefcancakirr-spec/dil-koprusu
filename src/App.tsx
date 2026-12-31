// Dil Köprüsü. D0: language choice. D1: look B + Menti. D2: the choice and level are remembered on this device
// (`dil-koprusu:profile:v1`), placement test, level picker and road map. D3a: English A1–A2 grammar with progress
// (`dil-koprusu:grammar:v1`). D4a: English A1–A2 stories (`dil-koprusu:reading:v1`), the word deck
// (`dil-koprusu:words:v1`) and the weekly view. D5a–D5c: English A1–C1 listening (`dil-koprusu:listening:v1`).
// D6a: speaking without AI (shadowing, "30 saniye konuş"; `dil-koprusu:speaking:v1`, never audio).
// H1: the content screens and their content load only when needed (`src/sections`); the first screens use the
// small generated index `src/content/content-index.ts`. No account, no server, no live AI.
import { useCallback, useEffect, useRef, useState } from 'react';
import { MentiArt } from './components/menti';
import { Button, Card } from './components/ui';
import { LANGUAGE_PUBLISHED, languageById, type Language, type LanguageId, type Level } from './languages';
import { hashOf, replacesPrevious, viewOf, type View } from './routing/routes';
import { NotFound } from './pages/not-found';
import { AboutPage } from './pages/about-page';
import { askToKeep } from './backup/keep';
import { InstallGuide, InstallGuideLink } from './install/install-guide';
import { usePwa } from './pwa/pwa';
import { doneCount } from './grammar/grammar-progress';
import { useGrammar } from './grammar/use-grammar';
import { ChooseLanguage } from './pages/choose-language';
import type { ExplainIn } from './pages/grammar-pages';
import { LanguageHome } from './pages/language-home';
import { LevelPicker } from './pages/level-picker';
import { Roadmap } from './pages/roadmap';
import { chooseLanguage, localDate, setProgress } from './profile/profile-model';
import { useProfile } from './profile/use-profile';
import { InstallAppButton, UpdateNotice } from './pwa/pwa-ui';
import { finishedCount } from './reading/reading-progress';
import { useReading } from './reading/use-reading';
import { useWords } from './words/use-words';
import { dueCards } from './words/words-model';
import { weekOf } from './words/week';
import { useListening } from './listening/use-listening';
import { useSpeaking } from './speaking/use-speaking';
import { useWriting } from './writing/use-writing';
import type { GameChoice } from './pages/games-pages';
import type { MatchWord } from './games/match-model';
import { LEVELS } from './languages';
import { deckIdsOf, idsOf } from './content/content-model';
import { useSections, type SectionName, type Sections } from './sections/use-sections';
import { SectionLoading } from './sections/section-loading';
import { FeedbackLink } from './components/feedback-link';
import { FEEDBACK_URL } from './pages/about-model';

const LISTS = ['grammar', 'reading', 'listening', 'speaking', 'writing'];
/** Stage H1: the parts of the app a screen needs (none for the first screens, About, install guide, road map). */
export function sectionsFor(name: View['name']): SectionName[] {
  switch (name) {
    case 'test': case 'result': return ['placement'];
    case 'grammar': case 'topic': case 'practice': case 'grammar-result': return ['grammar'];
    case 'reading': case 'chapter': case 'chapter-done': return ['reading', 'words'];
    case 'listening': case 'track': case 'track-done': return ['listening', 'words'];
    case 'speaking': case 'shadow': case 'task': case 'speaking-done': return ['speaking'];
    case 'writing': case 'write': case 'writing-done': return ['writing'];
    case 'games': case 'match': case 'sentences': case 'dictation': case 'chat': return ['games', 'words'];
    case 'words': case 'review': return ['words'];
    default: return [];
  }
}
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
  const writing = useWriting();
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
  const [gameChoice, setGameChoice] = useState<Partial<GameChoice>>({});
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
  const today = localDate(new Date());
  // H1: the deck's cards and today's reviews come from the saved cards and the small index (no content needed).
  const deckIds = language ? deckIdsOf(words.state.progress.cards, language.id) : [];
  const deckIdSet = new Set(deckIds);
  const due = dueCards(words.state.progress, today, (id) => deckIdSet.has(id));
  const week = weekOf(today, reading.state.progress.days, words.state.progress.days, listening.state.progress.days, speaking.state.progress.days, writing.state.progress.days);
  const needs = language ? sectionsFor(view.name) : [];
  const loaded = useSections(needs);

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
    writing.reset();
    setConfirmDelete(false);
    setDeleted(true);
    setView({ name: 'choose' }, true);
  };

  /** Stage H1: the screens that need a loaded part of the app (`sectionsFor`); called only when every part is there. */
  function renderSection(S: Sections, language: Language) {
    const W = S.words;
    const deck = W ? W.deckOf(words.state.progress, language) : [];
    const inDeckWord = (word: string) => Boolean(W && deck.some((c) => W.headword(c.key, c.gloss) === word));

    if (view.name === 'test') return <S.placement.PlacementTest language={language} onDone={testDone} onQuit={() => setView({ name: 'language' })} quitRequest={quitRequest} />;
    if (view.name === 'result') {
      return <S.placement.PlacementResult language={language} level={view.level} counts={view.counts} onStart={() => setView({ name: 'roadmap' })} onPick={() => setView({ name: 'pick' })} onHome={() => setView({ name: 'language' })} />;
    }

    if (view.name === 'grammar' || view.name === 'topic' || view.name === 'practice' || view.name === 'grammar-result') {
      const G = S.grammar;
      if (view.name === 'grammar') {
        const level = view.level ?? G.defaultGrammarLevel(language.id, progress?.level);
        if (!level) return null;
        return (
          <G.GrammarList
            language={language}
            level={level}
            onLevel={(l) => setView({ name: 'grammar', level: l })}
            progress={grammar.state.progress}
            unreadable={grammar.state.status === 'unreadable'}
            onOpen={(id) => setView({ name: 'topic', id })}
            onBack={() => setView({ name: 'language' })}
          />
        );
      }
      const topic = G.topicById(view.id);
      if (!topic) return null;
      if (view.name === 'topic') {
        return (
          <G.GrammarTopic
            language={language}
            topic={topic}
            number={G.topicsOf(language.id, topic.level).indexOf(topic) + 1}
            count={G.topicsOf(language.id, topic.level).length}
            onPractice={(part) => setView({ name: 'practice', id: topic.id, run: Date.now(), ...(part === 2 ? { part: 2 as const } : {}) })}
            onBack={() => setView({ name: 'grammar', level: topic.level })}
            explainIn={explainIn}
            onExplainIn={setExplainIn}
          />
        );
      }
      if (view.name === 'practice') {
        return (
          <G.GrammarPractice
            key={view.run}
            language={language}
            topic={G.practiceOf(topic, view.part ?? 1)}
            part={view.part ?? 1}
            onQuit={() => setView({ name: 'topic', id: topic.id })}
            onDone={(correct) => {
              const total = G.practiceOf(topic, view.part ?? 1).exercises.length;
              grammar.record(topic.id, { correct, total, date: localDate(new Date()) });
              setView({ name: 'grammar-result', id: topic.id, correct, ...(view.part === 2 ? { part: 2 as const } : {}) });
            }}
          />
        );
      }
      const list = G.topicsOf(language.id, topic.level);
      const nextTopic = list[list.indexOf(topic) + 1];
      return (
        <G.GrammarResult
          topic={G.practiceOf(topic, view.part ?? 1)}
          correct={view.correct}
          part={view.part ?? 1}
          onOther={topic.more.length ? () => setView({ name: 'practice', id: topic.id, run: Date.now(), ...(view.part === 2 ? {} : { part: 2 as const }) }) : undefined}
          nextTopic={nextTopic}
          onTopics={() => setView({ name: 'grammar', level: topic.level })}
          onRetry={() => setView({ name: 'topic', id: topic.id })}
          onNext={() => nextTopic && setView({ name: 'topic', id: nextTopic.id })}
        />
      );
    }

    if (view.name === 'reading' || view.name === 'chapter' || view.name === 'chapter-done') {
      const R = S.reading;
      if (view.name === 'reading') {
        const level = view.level ?? R.defaultReadingLevel(language.id, progress?.level);
        if (!level) return null;
        return (
          <R.ReadingList
            language={language}
            level={level}
            onLevel={(l) => setView({ name: 'reading', level: l })}
            progress={reading.state.progress}
            unreadable={reading.state.status === 'unreadable'}
            onOpen={(chapterId) => setView({ name: 'chapter', chapterId })}
            onBack={() => setView({ name: 'language' })}
          />
        );
      }
      const found = R.chapterById(view.chapterId);
      if (!found) return null;
      if (view.name === 'chapter') {
        return (
          <R.ChapterView
            key={found.chapter.id}
            language={language}
            story={found.story}
            chapter={found.chapter}
            inDeck={(key) => inDeckWord(W.headword(key, found.chapter.glosses[key]))}
            onAdd={(key) => words.add(`${found.chapter.id}:${key}`, today)}
            onFinish={(correct) => {
              reading.finish(found.chapter.id, today);
              setView({ name: 'chapter-done', chapterId: found.chapter.id, correct });
            }}
            onBack={() => setView({ name: 'reading', level: found.story.level })}
          />
        );
      }
      return (
        <R.ChapterDone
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
      );
    }

    if (view.name === 'listening' || view.name === 'track' || view.name === 'track-done') {
      const L = S.listening;
      if (view.name === 'listening') {
        const level = view.level ?? L.defaultListeningLevel(language.id, progress?.level);
        if (!level) return null;
        return (
          <L.ListeningList
            language={language}
            level={level}
            onLevel={(l) => setView({ name: 'listening', level: l })}
            progress={listening.state.progress}
            unreadable={listening.state.status === 'unreadable'}
            onOpen={(trackId) => setView({ name: 'track', trackId })}
            onBack={() => setView({ name: 'language' })}
          />
        );
      }
      const track = L.trackById(view.trackId);
      if (!track) return null;
      const levelTracks = L.tracksOf(track.id.slice(0, 2) as LanguageId, track.level);
      if (view.name === 'track') {
        return (
          <L.TrackView
            key={track.id}
            language={language}
            track={track}
            total={levelTracks.length}
            inDeck={(key) => inDeckWord(W.headword(key, track.glosses[key]))}
            onAdd={(key) => words.add(`${track.id}:${key}`, today)}
            onFinish={(correct) => {
              listening.finish(track.id, today);
              setView({ name: 'track-done', trackId: track.id, correct });
            }}
            onBack={() => setView({ name: 'listening', level: track.level })}
          />
        );
      }
      return (
        <L.TrackDone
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
      );
    }

    if (view.name === 'writing' || view.name === 'write' || view.name === 'writing-done') {
      const W = S.writing;
      if (view.name === 'writing') {
        const level = view.level ?? W.defaultWritingLevel(language.id, progress?.level);
        if (!level) return null;
        return (
          <W.WritingList
            language={language}
            level={level}
            onLevel={(l) => setView({ name: 'writing', level: l })}
            progress={writing.state.progress}
            unreadable={writing.state.status === 'unreadable'}
            onTask={(writeId) => setView({ name: 'write', writeId })}
            onBack={() => setView({ name: 'language' })}
          />
        );
      }
      const id = view.name === 'write' ? view.writeId : view.doneId;
      const task = W.writingById(id);
      if (!task) return null;
      const list = W.writingOf(language.id, task.level);
      if (view.name === 'write') {
        return (
          <W.WritingView
            key={task.id}
            language={language}
            task={task}
            number={list.indexOf(task) + 1}
            total={list.length}
            onFinish={() => {
              writing.finish(task.id, today);
              setView({ name: 'writing-done', doneId: task.id });
            }}
            onBack={() => setView({ name: 'writing', level: task.level })}
          />
        );
      }
      const next = list[list.indexOf(task) + 1];
      return (
        <W.WritingDone
          title={task.title}
          nextLabel={next ? `Sonraki görev: ${next.title}` : undefined}
          week={week}
          onNext={() => next && setView({ name: 'write', writeId: next.id })}
          onList={() => setView({ name: 'writing', level: task.level })}
        />
      );
    }

    if (view.name === 'speaking' || view.name === 'shadow' || view.name === 'task' || view.name === 'speaking-done') {
      const K = S.speaking;
      if (view.name === 'speaking') {
        const level = view.level ?? K.defaultSpeakingLevel(language.id, progress?.level);
        if (!level) return null;
        return (
          <K.SpeakingList
            language={language}
            level={level}
            onLevel={(l) => setView({ name: 'speaking', level: l })}
            progress={speaking.state.progress}
            unreadable={speaking.state.status === 'unreadable'}
            onShadow={(shadowId) => setView({ name: 'shadow', shadowId })}
            onTask={(taskId) => setView({ name: 'task', taskId })}
            onChats={(l) => { setGameChoice((c) => ({ ...c, chatLevel: l })); setView({ name: 'games' }); }}
            onBack={() => setView({ name: 'language' })}
          />
        );
      }
      if (view.name === 'shadow') {
        const shadowTrack = K.trackById(view.shadowId);
        if (!shadowTrack) return null;
        return (
          <K.ShadowView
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
      }
      if (view.name === 'task') {
        const task = K.taskById(view.taskId);
        if (!task) return null;
        const list = K.tasksOf(language.id, task.level);
        return (
          <K.TaskView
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
      }
      if (view.kind === 'shadow') {
        const done = K.trackById(view.doneId);
        if (!done) return null;
        const next = K.tracksOf(language.id, done.level)[done.number];
        return (
          <K.SpeakingDone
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
      const done = K.taskById(view.doneId);
      if (!done) return null;
      const list = K.tasksOf(language.id, done.level);
      const next = list[list.indexOf(done) + 1];
      return (
        <K.SpeakingDone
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
    }

    if (view.name === 'games' || view.name === 'match' || view.name === 'chat' || view.name === 'dictation' || view.name === 'sentences') {
      const M = S.games;
      const deckWords: MatchWord[] = deck.map((c) => M.matchWord(c.id, c.key, c.gloss));
      const gameLevels = LEVELS.filter((l) => M.levelWords(language.id, l).length >= 6);
      const sentenceLevels = LEVELS.filter((l) => M.sentencePool(language.id, l).length >= 5);
      const dictationLevels = LEVELS.filter((l) => M.dictationPool(language.id, l).length >= 5);
      const chatLevels = M.chatLevels(language.id);
      const learnerLevel = progress?.level;
      const choice: GameChoice = {
        mode: gameChoice.mode ?? 'columns',
        source: gameChoice.source ?? (learnerLevel && gameLevels.includes(learnerLevel) ? learnerLevel : gameLevels[0] ?? 'A1'),
        sentenceLevel: gameChoice.sentenceLevel ?? (learnerLevel && sentenceLevels.includes(learnerLevel) ? learnerLevel : sentenceLevels[0] ?? 'A1'),
        dictationLevel: gameChoice.dictationLevel ?? (learnerLevel && dictationLevels.includes(learnerLevel) ? learnerLevel : dictationLevels[0] ?? 'A1'),
        chatLevel: gameChoice.chatLevel ?? (learnerLevel && chatLevels.includes(learnerLevel) ? learnerLevel : chatLevels[chatLevels.length - 1] ?? 'A1'),
      };
      if (view.name === 'games') {
        return (
          <M.GamesPage
            language={language}
            choice={choice}
            onChoice={setGameChoice}
            deckCount={deck.length}
            deckReady={M.deckPlayable(deckWords)}
            levels={gameLevels}
            sentenceLevels={sentenceLevels}
            onPlaySentences={() => setView({ name: 'sentences', level: choice.sentenceLevel, run: Date.now() })}
            dictationLevels={dictationLevels}
            onPlayDictation={() => setView({ name: 'dictation', level: choice.dictationLevel, run: Date.now() })}
            chatLevels={chatLevels}
            onChat={(chatId) => setView({ name: 'chat', chatId })}
            onPlay={() => setView({ name: 'match', mode: choice.mode, source: choice.source === 'deck' && !M.deckPlayable(deckWords) ? gameLevels[0] : choice.source, run: Date.now() })}
            onBack={() => setView({ name: 'language' })}
          />
        );
      }
      if (view.name === 'match') {
        const pool = view.source === 'deck' ? deckWords : M.levelWords(language.id, view.source);
        const round = M.pickRound(pool, view.run);
        if (round.length < 6) {
          return (
            <Card testId="match-not-enough">
              <p className="text-[15px]">Bu oyun için destende en az 6 farklı kelime olmalı. Hikâye ve dinlemelerden kelime ekleyebilir ya da bir seviyenin kelimeleriyle oynayabilirsin.</p>
              <Button className="mt-3" testId="button-match-not-enough-back" onClick={() => setView({ name: 'games' })}>Oyunlara dön</Button>
            </Card>
          );
        }
        return (
          <M.MatchGame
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
      }
      if (view.name === 'chat') {
        const chat = M.chatById(view.chatId);
        if (!chat) return null;
        const list = M.chatsOf(language.id, chat.level);
        const next = list[list.findIndex((c) => c.id === chat.id) + 1];
        return (
          <M.ChatGame
            key={chat.id}
            language={language}
            chat={chat}
            next={next}
            onNext={() => next && setView({ name: 'chat', chatId: next.id }, true)}
            onBack={() => { setGameChoice((c) => ({ ...c, chatLevel: chat.level })); setView({ name: 'games' }); }}
          />
        );
      }
      if (view.name === 'dictation') {
        return (
          <M.DictationGame
            key={view.run}
            language={language}
            level={view.level}
            round={M.pickDictation(M.dictationPool(language.id, view.level), view.run)}
            inDeck={(x) => Boolean(x.cardId && deck.some((c) => c.id === x.cardId))}
            onAdd={(x) => { if (x.cardId) words.add(x.cardId, today); }}
            onAgain={() => setView({ name: 'dictation', level: view.level, run: Date.now() }, true)}
            onBack={() => setView({ name: 'games' })}
          />
        );
      }
      return (
        <M.SentenceGame
          key={view.run}
          language={language}
          level={view.level}
          round={M.pickSentences(M.sentencePool(language.id, view.level), view.run)}
          seed={view.run}
          onAgain={() => setView({ name: 'sentences', level: view.level, run: Date.now() }, true)}
          onBack={() => setView({ name: 'games' })}
        />
      );
    }

    if (view.name === 'words') {
      return (
        <W.WordsPage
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
      );
    }
    if (view.name === 'review') {
      return (
        <W.ReviewPage
          language={language}
          progress={words.state.progress}
          today={today}
          start={view.start}
          onAnswer={(id, known) => words.answer(id, known, today)}
          onDone={() => setView({ name: 'words' })}
        />
      );
    }
    return null;
  }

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
              aria-label={`${language.name}${progress ? ` · ${progress.level}` : ''}, dili değiştir`}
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
            grammarDone={doneCount(grammar.state.progress, idsOf(language.id, 'topics'))}
            onReading={() => setView({ name: 'reading' })}
            onWords={() => setView({ name: 'words' })}
            chaptersDone={finishedCount(reading.state.progress, idsOf(language.id, 'chapters'))}
            deckCount={deckIds.length}
            dueCount={due.length}
            week={week}
            onListening={() => setView({ name: 'listening' })}
            tracksDone={idsOf(language.id, 'tracks').filter((id) => listening.state.progress.tracks[id]).length}
            onSpeaking={() => setView({ name: 'speaking' })}
            onWriting={() => setView({ name: 'writing' })}
            writingDone={idsOf(language.id, 'writing').filter((id) => writing.state.progress.tasks[id]).length}
            onGames={() => setView({ name: 'games' })}
            speakingDone={
              idsOf(language.id, 'tasks').filter((id) => speaking.state.progress.tasks[id]).length
              + idsOf(language.id, 'tracks').filter((id) => speaking.state.progress.shadow[id]).length
            }
          />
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

        {language && needs.length > 0 && (loaded.status === 'ready'
          ? renderSection(loaded.sections as Sections, language)
          : <SectionLoading failed={loaded.status === 'failed'} />)}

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
            {FEEDBACK_URL && <><FeedbackLink testId="link-footer-feedback" /><span aria-hidden="true">·</span></>}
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
