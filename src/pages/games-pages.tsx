// Stage F1a: the "Oyunlar" page and the word-matching game (two open columns, or memory cards; teacher's choice: both).
// No score, no time, nothing saved; a wrong pick only shakes softly. Adding a word to the deck happens only on a tap.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, Card, Hero } from '../components/ui';
import { MentiArt } from '../components/menti';
import { LEVELS, type Language, type Level } from '../languages';
import { BackLink } from './grammar-pages';
import {
  MODE_NAMES, ROUND_SIZE, columnsOf, isPair, memoryCards,
  type MatchMode, type MatchSource, type MatchWord,
} from '../games/match-model';
import { DICTATION_ROUND } from '../games/dictation-model';
import { chatsOf } from '../speaking/chats';
import { SENTENCE_ROUND, isRight, mixedChips, placesRight, type BuildSentence, type Chip } from '../games/sentence-model';

export interface GameChoice {
  mode: MatchMode;
  source: MatchSource;
  /** Stage F1b: the level for "Cümle kur". */
  sentenceLevel: Level;
  /** Stage F2: the level for "Dinle ve yaz". */
  dictationLevel: Level;
  /** Stage F3a: the level for "Sıra sende". */
  chatLevel: Level;
}

export function GamesPage({ language, choice, onChoice, deckCount, deckReady, levels, sentenceLevels, onPlay, onPlaySentences, dictationLevels, onPlayDictation, chatLevels, onChat, onBack }: {
  language: Language;
  choice: GameChoice;
  onChoice: (choice: GameChoice) => void;
  /** Words in this language's deck, and whether they make a full round. */
  deckCount: number;
  deckReady: boolean;
  /** Levels that have words. */
  levels: Level[];
  onPlay: () => void;
  /** Stage F1b: levels that have sentences, and starting a "Cümle kur" round. */
  sentenceLevels: Level[];
  onPlaySentences: () => void;
  /** Stage F2: levels that have listening sentences, and starting a "Dinle ve yaz" round. */
  dictationLevels: Level[];
  onPlayDictation: () => void;
  /** Stage F3a: levels with chats, and opening one. */
  chatLevels: Level[];
  onChat: (chatId: string) => void;
  onBack: () => void;
}) {
  const pill = (on: boolean) =>
    `min-h-12 rounded-[12px] px-3 py-1 text-center font-bold ${on ? 'bg-[var(--main)] text-white' : 'border-[1.5px] border-[var(--line)] bg-[var(--card)] text-[var(--main)] hover:border-[var(--main)]'}`;
  return (
    <section data-testid="games-page">
      <BackLink onClick={onBack} testId="button-games-back">{language.name} sayfası</BackLink>
      <h1 className="mt-1 text-2xl font-bold">Oyunlar</h1>
      <p className="mt-1 text-[15px] text-[var(--muted)]">Süre yok, puan yok. Biraz oyna, kelimeler kendiliğinden aklında kalsın.</p>

      <Card className="mt-4 sm:p-5" testId="game-match">
        <h2 className="text-xl font-bold"><span aria-hidden="true">🧩 </span>Kelime eşleştirme</h2>
        <p className="mt-1 text-[15px] text-[var(--muted)]">İngilizce kelimeyi Türkçe anlamıyla eşleştir. Bir turda {ROUND_SIZE} kelime var.</p>

        <h3 className="mt-4 font-bold">Nasıl oynamak istersin?</h3>
        <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="Oyun türü">
          {(['columns', 'memory'] as const).map((mode) => (
            <button key={mode} type="button" aria-pressed={choice.mode === mode} className={pill(choice.mode === mode)}
              onClick={() => onChoice({ ...choice, mode })} data-testid={`button-mode-${mode}`}>
              <span className="block leading-tight">{MODE_NAMES[mode]}</span>
              <span className="block text-xs font-semibold leading-tight">{mode === 'columns' ? 'kartlar açık' : 'kartlar kapalı'}</span>
            </button>
          ))}
        </div>

        <h3 className="mt-4 font-bold">Hangi kelimeler?</h3>
        <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6" role="group" aria-label="Kelimeler">
          {LEVELS.filter((l) => levels.includes(l)).map((level) => (
            <button key={level} type="button" aria-pressed={choice.source === level} className={pill(choice.source === level)}
              onClick={() => onChoice({ ...choice, source: level })} data-testid={`button-source-${level}`}>
              {level}
            </button>
          ))}
          <button type="button" aria-pressed={choice.source === 'deck'} disabled={!deckReady}
            className={`${pill(choice.source === 'deck')} disabled:cursor-not-allowed disabled:opacity-60`}
            onClick={() => onChoice({ ...choice, source: 'deck' })} data-testid="button-source-deck">
            Destem
          </button>
        </div>
        <p className="mt-2 text-sm text-[var(--muted)]" data-testid="game-source-note">
          {choice.source === 'deck'
            ? `Kelime destendeki ${deckCount} kelimeyle oynuyorsun.`
            : deckReady
              ? `${choice.source} hikâye ve dinlemelerindeki kelimeler. İstersen “Destem” ile kendi kelimelerinle oyna.`
              : `${choice.source} hikâye ve dinlemelerindeki kelimeler. Destende en az ${ROUND_SIZE} farklı kelime olunca “Destem” de açılır.`}
        </p>
        <Button kind="cta" className="mt-4 w-full" testId="button-play-match" onClick={onPlay}>Oyna</Button>
      </Card>

      <Card className="mt-3 sm:p-5" testId="game-sentence">
        <h2 className="text-xl font-bold"><span aria-hidden="true">🧱 </span>Cümle kur</h2>
        <p className="mt-1 text-[15px] text-[var(--muted)]">Karışık kelimelerden doğru cümleyi kur. Bir turda {SENTENCE_ROUND} cümle var; cümleler konu anlatımlarındaki örneklerden.</p>
        <h3 className="mt-4 font-bold">Hangi seviye?</h3>
        <div className="mt-2 grid grid-cols-5 gap-2" role="group" aria-label="Cümle seviyesi">
          {LEVELS.filter((l) => sentenceLevels.includes(l)).map((level) => (
            <button key={level} type="button" aria-pressed={choice.sentenceLevel === level} className={pill(choice.sentenceLevel === level)}
              onClick={() => onChoice({ ...choice, sentenceLevel: level })} data-testid={`button-sentence-level-${level}`}>
              {level}
            </button>
          ))}
        </div>
        <Button kind="cta" className="mt-4 w-full" testId="button-play-sentence" onClick={onPlaySentences}>Oyna</Button>
      </Card>

      <Card className="mt-3 sm:p-5" testId="game-dictation">
        <h2 className="text-xl font-bold"><span aria-hidden="true">🎧 </span>Dinle ve yaz</h2>
        <p className="mt-1 text-[15px] text-[var(--muted)]">Dinlemelerden kısa bir cümleyi dinle, eksik kelimeyi yaz. Bir turda {DICTATION_ROUND} cümle var.</p>
        <h3 className="mt-4 font-bold">Hangi seviye?</h3>
        <div className="mt-2 grid grid-cols-5 gap-2" role="group" aria-label="Dinleme seviyesi">
          {LEVELS.filter((l) => dictationLevels.includes(l)).map((level) => (
            <button key={level} type="button" aria-pressed={choice.dictationLevel === level} className={pill(choice.dictationLevel === level)}
              onClick={() => onChoice({ ...choice, dictationLevel: level })} data-testid={`button-dictation-level-${level}`}>
              {level}
            </button>
          ))}
        </div>
        <Button kind="cta" className="mt-4 w-full" testId="button-play-dictation" onClick={onPlayDictation}>Oyna</Button>
      </Card>

      <Card className="mt-3 sm:p-5" testId="game-chat">
        <h2 className="text-xl font-bold"><span aria-hidden="true">💬 </span>Sıra sende</h2>
        <p className="mt-1 text-[15px] text-[var(--muted)]">Biri sana sorular soruyor, sen sesli cevap veriyorsun. Sonra örnek cevabı dinleyip karşılaştırıyorsun. Sesin cihazından çıkmaz, kaydedilmez.</p>
        <h3 className="mt-4 font-bold">Hangi seviye?</h3>
        <div className="mt-2 grid grid-cols-5 gap-2" role="group" aria-label="Sohbet seviyesi">
          {LEVELS.filter((l) => chatLevels.includes(l)).map((level) => (
            <button key={level} type="button" aria-pressed={choice.chatLevel === level} className={pill(choice.chatLevel === level)}
              onClick={() => onChoice({ ...choice, chatLevel: level })} data-testid={`button-chat-level-${level}`}>
              {level}
            </button>
          ))}
        </div>
        <ul className="mt-3 grid gap-2" data-testid="chat-list">
          {chatsOf(language.id, choice.chatLevel).map((chat) => (
            <li key={chat.id}>
              <button type="button" className="flex min-h-14 w-full items-center gap-3 rounded-[12px] border-[1.5px] border-[var(--line)] bg-[var(--card)] px-3 py-2 text-left hover:border-[var(--main)]"
                onClick={() => onChat(chat.id)} data-testid={`button-chat-${chat.id}`}>
                <span className="text-2xl" aria-hidden="true">{chat.icon}</span>
                <span className="flex-1"><b className="block">{chat.title}</b><span className="block text-sm text-[var(--muted)]">{chat.about} · {chat.turns.length} soru</span></span>
                <span className="font-bold text-[var(--main)]">Başla</span>
              </button>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}

export function Bubble({ pose = 'point', children }: { pose?: 'point' | 'cheer' | 'encourage' | 'think'; children: ReactNode }) {
  return (
    <div className="mt-3 flex items-center gap-3">
      <div className="menti-figure w-16 shrink-0" data-testid="menti" data-pose={pose}><MentiArt pose={pose} title="Menti" /></div>
      <p className="rounded-[14px] border-[1.5px] border-[var(--line)] bg-[var(--card)] px-3 py-2.5 text-[15px]" aria-live="polite" data-testid="game-message">{children}</p>
    </div>
  );
}

function Progress({ found, total }: { found: number; total: number }) {
  return (
    <div>
      <p className="text-sm text-[var(--muted)]" data-testid="game-progress">{found} / {total} eşleşme</p>
      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[var(--soft)]" aria-hidden="true">
        <div className="h-full rounded-full bg-[#2e7d4f] transition-[width] duration-300" style={{ width: `${(found / total) * 100}%` }} />
      </div>
    </div>
  );
}

const TILE = 'flex min-h-14 w-full items-center justify-center rounded-[12px] border-[1.5px] px-2 py-1.5 text-center text-[17px] font-bold leading-snug';
const tileClass = (state: 'idle' | 'picked' | 'wrong' | 'done') =>
  state === 'done' ? `${TILE} border-dashed border-[#9ccfb0] bg-[#eef8f2] text-[#1d6b3e]`
    : state === 'wrong' ? `${TILE} game-shake border-[#c9731a] bg-[#fff3e3] text-[#7a3f05]`
      : state === 'picked' ? `${TILE} border-[var(--main)] bg-[var(--soft)] text-[var(--main)] shadow-[inset_0_0_0_2px_var(--main)]`
        : `${TILE} border-[var(--line)] bg-[var(--card)] hover:border-[var(--main)]`;

export function MatchGame({ language, mode, sourceLabel, round, seed, inDeck, onAdd, onAgain, onBack }: {
  language: Language;
  mode: MatchMode;
  sourceLabel: string;
  round: MatchWord[];
  seed: number;
  inDeck: (word: MatchWord) => boolean;
  onAdd: (word: MatchWord) => void;
  onAgain: () => void;
  onBack: () => void;
}) {
  const [done, setDone] = useState<string[]>([]);
  const [message, setMessage] = useState<ReactNode>(mode === 'columns' ? 'Bir İngilizce kelimeye dokun, sonra Türkçe anlamına.' : 'İki kart aç. Kelime ile anlamı eşleşirse kartlar açık kalır.');
  const [pose, setPose] = useState<'point' | 'cheer' | 'encourage'>('point');
  const finished = round.length > 0 && done.length === round.length;
  const byId = (id: string) => round.find((w) => w.id === id)!;
  const right = (w: MatchWord) => {
    setDone((d) => [...d, w.id]);
    setPose('cheer');
    setMessage(<>Doğru! <b lang={language.id}>{w.word}</b> = {w.tr}</>);
  };
  const wrong = () => {
    setPose('encourage');
    setMessage('Olmadı, bir daha dene.');
  };

  if (finished) {
    const missing = round.filter((w) => !inDeck(w));
    return (
      <section data-testid="match-done">
        <BackLink onClick={onBack} testId="button-match-done-back">Oyunlar</BackLink>
        <Hero pose="clap" title="Hepsini buldun!" text={`${round.length} kelimenin hepsini eşleştirdin.`} testId="match-done-hero" />
        <Card className="mt-4" testId="match-words">
          <h2 className="text-lg font-bold">Bu turun kelimeleri</h2>
          <ul className="mt-2 grid gap-2">
            {round.map((w) => (
              <li key={w.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2 last:border-0">
                <span><b lang={language.id} className="text-[var(--main)]">{w.word}</b> – {w.tr}</span>
                {inDeck(w)
                  ? <span className="text-sm font-semibold text-[#1d6b3e]" data-testid={`match-in-deck-${w.id}`}>Destende ✓</span>
                  : <button type="button" className="min-h-11 rounded-[10px] px-3 text-sm font-bold text-[var(--main)] underline" onClick={() => onAdd(w)} data-testid={`button-match-add-${w.id}`}>Desteme ekle</button>}
              </li>
            ))}
          </ul>
          {missing.length > 1 && (
            <Button className="mt-3 w-full" testId="button-match-add-all" onClick={() => missing.forEach(onAdd)}>＋ Hepsini desteme ekle</Button>
          )}
        </Card>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Button kind="cta" testId="button-match-again" onClick={onAgain}>Yeni tur</Button>
          <Button testId="button-match-games" onClick={onBack}>Oyunlara dön</Button>
        </div>
      </section>
    );
  }

  return (
    <section data-testid="match-game" data-mode={mode}>
      <BackLink onClick={onBack} testId="button-match-back">Oyunlar</BackLink>
      <p className="text-sm font-semibold text-[var(--muted)]" data-testid="match-source">{sourceLabel} · {MODE_NAMES[mode]}</p>
      <h1 className="mt-1 text-2xl font-bold">Kelime eşleştirme</h1>
      <Card className="mt-3">
        <Progress found={done.length} total={round.length} />
        {mode === 'columns'
          ? <Columns language={language} round={round} seed={seed} done={done} onRight={right} onWrong={wrong} onPick={(w) => { setPose('point'); setMessage(w.side === 'en' ? <>“<b lang={language.id}>{w.text}</b>” seçildi. Şimdi Türkçesine dokun.</> : <>“{w.text}” seçildi. Şimdi İngilizcesine dokun.</>); }} />
          : <Memory language={language} round={round} seed={seed} done={done} onRight={(id) => right(byId(id))} onWrong={wrong} />}
      </Card>
      <Bubble pose={pose}>{message}</Bubble>
      <p className="mt-3 text-sm text-[var(--muted)]">Süre yok, puan yok. Yanlışta kartlar hafifçe sallanır, tekrar denersin.</p>
    </section>
  );
}

type Pick = { wordId: string; side: 'en' | 'tr'; text: string };

function useWrongFlash(): [string[], (keys: string[]) => void] {
  const [wrong, setWrong] = useState<string[]>([]);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return [wrong, (keys) => {
    setWrong(keys);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setWrong([]), 700);
  }];
}

function Columns({ language, round, seed, done, onRight, onWrong, onPick }: {
  language: Language;
  round: MatchWord[];
  seed: number;
  done: string[];
  onRight: (w: MatchWord) => void;
  onWrong: () => void;
  onPick: (p: Pick) => void;
}) {
  const [{ left, right }] = useState(() => columnsOf(round, seed));
  const [picked, setPicked] = useState<Pick | null>(null);
  const [wrong, flash] = useWrongFlash();
  const tap = (p: Pick) => {
    if (done.includes(p.wordId)) return;
    if (picked && picked.wordId === p.wordId && picked.side === p.side) {
      setPicked(null); // a second tap on the same card puts it down
      return;
    }
    if (!picked || picked.side === p.side) {
      setPicked(p);
      onPick(p);
      return;
    }
    setPicked(null);
    if (isPair(picked, p)) onRight(round.find((w) => w.id === p.wordId)!);
    else {
      flash([`${picked.wordId}|${picked.side}`, `${p.wordId}|${p.side}`]);
      onWrong();
    }
  };
  const state = (wordId: string, side: 'en' | 'tr') =>
    done.includes(wordId) ? 'done' : wrong.includes(`${wordId}|${side}`) ? 'wrong' : picked?.wordId === wordId && picked.side === side ? 'picked' : 'idle';
  return (
    <div className="mt-3 grid grid-cols-2 gap-2.5" data-testid="match-columns">
      {left.map((w, i) => {
        const m = right[i];
        return (
          <div key={w.id} className="contents">
            <button type="button" lang={language.id} className={`${tileClass(state(w.id, 'en'))}`}
              aria-pressed={state(w.id, 'en') === 'picked'} disabled={done.includes(w.id)}
              onClick={() => tap({ wordId: w.id, side: 'en', text: w.word })} data-testid={`match-en-${i}`} data-word={w.id}>
              {w.word}
            </button>
            <button type="button" className={`${tileClass(state(m.id, 'tr'))}`}
              aria-pressed={state(m.id, 'tr') === 'picked'} disabled={done.includes(m.id)}
              onClick={() => tap({ wordId: m.id, side: 'tr', text: m.tr })} data-testid={`match-tr-${i}`} data-word={m.id}>
              {m.tr}
            </button>
          </div>
        );
      })}
    </div>
  );
}

function Memory({ language, round, seed, done, onRight, onWrong }: {
  language: Language;
  round: MatchWord[];
  seed: number;
  done: string[];
  onRight: (wordId: string) => void;
  onWrong: () => void;
}) {
  const [cards] = useState(() => memoryCards(round, seed));
  const [open, setOpen] = useState<string[]>([]);
  const [wrong, flash] = useWrongFlash();
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const tap = (key: string) => {
    const card = cards.find((c) => c.key === key)!;
    if (done.includes(card.wordId) || open.includes(key)) return;
    // A third tap while a wrong pair is still showing turns that pair over at once.
    const now = open.length >= 2 ? [key] : [...open, key];
    window.clearTimeout(timer.current);
    setOpen(now);
    if (now.length === 2) {
      const [a, b] = now.map((k) => cards.find((c) => c.key === k)!);
      if (isPair(a, b)) {
        setOpen([]);
        onRight(a.wordId);
      } else {
        flash(now);
        onWrong();
        timer.current = window.setTimeout(() => setOpen([]), 1100);
      }
    }
  };
  return (
    <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4" data-testid="match-memory">
      {cards.map((c, i) => {
        const shown = done.includes(c.wordId) || open.includes(c.key);
        const st = done.includes(c.wordId) ? 'done' : wrong.includes(c.key) ? 'wrong' : open.includes(c.key) ? 'picked' : 'idle';
        return (
          <button key={c.key} type="button" lang={shown && c.side === 'en' ? language.id : undefined}
            className={shown ? `${tileClass(st)} min-h-20 text-base` : `${TILE} min-h-20 border-[var(--main)] bg-[var(--main)] text-2xl text-white hover:bg-[var(--main-dark)]`}
            aria-label={shown ? c.text : `Kapalı kart ${i + 1}`} disabled={done.includes(c.wordId)}
            onClick={() => tap(c.key)} data-testid={`memory-card-${i}`} data-word={c.wordId} data-side={c.side}>
            {shown ? c.text : <span aria-hidden="true">?</span>}
          </button>
        );
      })}
    </div>
  );
}

// Stage F1b: "Cümle kur". Tap a word to put it in the sentence, tap a placed word to take it back. "Kontrol et" marks the
// words in the right place green and the others orange; nothing is saved and nothing is counted.
type Check = 'none' | 'right' | 'wrong' | 'shown';

export function SentenceGame({ language, level, round, seed, onAgain, onBack }: {
  language: Language;
  level: Level;
  round: BuildSentence[];
  seed: number;
  onAgain: () => void;
  onBack: () => void;
}) {
  const [at, setAt] = useState(0);
  const [placed, setPlaced] = useState<Chip[]>([]);
  /** Words given by "İlk kelimeyi göster" (cannot be taken back). */
  const [fixed, setFixed] = useState(0);
  const [check, setCheck] = useState<Check>('none');
  const sentence = round[at];
  const [chips, setChips] = useState(() => mixedChips(round[0], seed));
  if (!sentence) {
    return (
      <section data-testid="sentence-done">
        <BackLink onClick={onBack} testId="button-sentence-done-back">Oyunlar</BackLink>
        <Hero pose="clap" title="Hepsini kurdun!" text={`${round.length} cümlenin hepsini kurdun.`} testId="sentence-done-hero" />
        <Card className="mt-4" testId="sentence-list">
          <h2 className="text-lg font-bold">Bu turun cümleleri</h2>
          <ul className="mt-2 grid gap-2">
            {round.map((s) => (
              <li key={s.id} className="border-b border-[var(--line)] pb-2 last:border-0">
                <b lang={language.id} className="block text-[var(--main)]">{s.text}</b>
                <span className="block text-[15px]">{s.tr}</span>
                <span className="block text-sm text-[var(--muted)]">Konu: {s.topicTitle}</span>
              </li>
            ))}
          </ul>
        </Card>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Button kind="cta" testId="button-sentence-again" onClick={onAgain}>Yeni tur</Button>
          <Button testId="button-sentence-games" onClick={onBack}>Oyunlara dön</Button>
        </div>
      </section>
    );
  }

  const words = placed.map((c) => c.word);
  const marks = check === 'wrong' ? placesRight(sentence, words) : [];
  const left = chips.filter((c) => !placed.some((p) => p.index === c.index));
  const locked = check === 'right' || check === 'shown';
  const put = (c: Chip) => {
    if (locked) return;
    setCheck('none');
    setPlaced((p) => [...p, c]);
  };
  const takeBack = (i: number) => {
    if (locked || i < fixed) return;
    setCheck('none');
    setPlaced((p) => p.filter((_, k) => k !== i));
  };
  const tryAgain = () => {
    // The words in the right place stay; the others go back.
    const keep = placed.filter((c, i) => c.word === sentence.words[i] && placed.slice(0, i).every((d, k) => d.word === sentence.words[k]));
    setPlaced(keep);
    setCheck('none');
  };
  const giveFirst = () => {
    const n = Math.min(fixed + 1, sentence.words.length);
    const used = new Set<number>();
    const given = sentence.words.slice(0, n).map((w) => {
      const c = chips.find((x) => x.word === w && !used.has(x.index))!;
      used.add(c.index);
      return c;
    });
    setPlaced(given);
    setFixed(n);
    setCheck('none');
  };
  const showAnswer = () => {
    const used = new Set<number>();
    setPlaced(sentence.words.map((w) => {
      const c = chips.find((x) => x.word === w && !used.has(x.index))!;
      used.add(c.index);
      return c;
    }));
    setCheck('shown');
  };
  const next = () => {
    const n = at + 1;
    setAt(n);
    setPlaced([]);
    setFixed(0);
    setCheck('none');
    if (round[n]) setChips(mixedChips(round[n], seed + n));
  };
  const rightCount = marks.filter(Boolean).length;
  const message: ReactNode =
    check === 'right' ? 'Doğru! Cümle tamam.'
      : check === 'shown' ? 'Doğru cümle bu. Bir sonrakinde sen kurarsın.'
        : check === 'wrong' ? (rightCount
          ? `Neredeyse oldu! ${rightCount} kelime yerinde. Turuncu kelimelerin yerini değiştirmeyi dene.`
          : 'Olmadı. İlk kelimeden başlayıp yeniden dene; istersen ilk kelimeyi gösteririm.')
          : placed.length === 0 ? 'Türkçe cümleye bak, kelimelere sırayla dokun.'
            : left.length === 0 ? 'Bütün kelimeler yerinde. “Kontrol et”e dokun.'
              : 'Devam et. Yanlış koyduğun kelimeye dokunursan geri gelir.';
  const chipBase = 'min-h-12 rounded-[10px] border-[1.5px] px-3 py-1.5 text-[17px] font-bold';
  return (
    <section data-testid="sentence-game">
      <BackLink onClick={onBack} testId="button-sentence-back">Oyunlar</BackLink>
      <p className="text-sm font-semibold text-[var(--muted)]" data-testid="sentence-counter">{level} · Cümle {at + 1} / {round.length}</p>
      <h1 className="mt-1 text-2xl font-bold">Cümle kur</h1>
      <Card className="mt-3">
        <p className="text-sm text-[var(--muted)]">Türkçesi</p>
        <p className="text-lg font-semibold" data-testid="sentence-tr">{sentence.tr}</p>
        <div className={`mt-3 flex min-h-16 flex-wrap items-center gap-2 rounded-[12px] border-[1.5px] border-dashed p-2 ${check === 'right' || check === 'shown' ? 'border-[#9ccfb0] bg-[#eef8f2]' : 'border-[var(--line)] bg-[var(--page)]'}`}
          data-testid="sentence-answer" aria-label="Kurduğun cümle">
          {placed.map((c, i) => {
            const st = check === 'right' || check === 'shown' ? 'done' : marks.length ? (marks[i] ? 'ok' : 'bad') : i < fixed ? 'fixed' : 'idle';
            const cls = st === 'done' || st === 'ok' ? 'border-[#9ccfb0] bg-[#e8f6ee] text-[#1d6b3e]'
              : st === 'bad' ? 'game-shake border-[#c9731a] bg-[#fff3e3] text-[#7a3f05]'
                : st === 'fixed' ? 'border-[var(--main)] bg-[var(--soft)] text-[var(--main)]'
                  : 'border-[var(--main)] bg-[var(--card)] text-[var(--ink)]';
            return (
              <button key={c.index} type="button" lang={language.id} className={`${chipBase} ${cls}`} disabled={locked || i < fixed}
                onClick={() => takeBack(i)} data-testid={`sentence-placed-${i}`} data-state={st}>{c.word}</button>
            );
          })}
          {sentence.end && <span className="text-xl font-bold" aria-hidden="true">{sentence.end}</span>}
          {placed.length === 0 && <span className="text-sm text-[var(--muted)]">Kelimeler buraya gelecek</span>}
        </div>
        <div className="mt-3 flex flex-wrap gap-2" data-testid="sentence-chips">
          {left.map((c) => (
            <button key={c.index} type="button" lang={language.id} className={`${chipBase} border-[var(--line)] bg-[var(--card)] hover:border-[var(--main)]`}
              onClick={() => put(c)} data-testid={`sentence-chip-${c.index}`} data-word={c.word}>{c.word}</button>
          ))}
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {locked ? (
            <Button kind="cta" className="sm:col-span-2" testId="button-sentence-next" onClick={next}>{at + 1 < round.length ? 'Sonraki cümle' : 'Turu bitir'}</Button>
          ) : check === 'wrong' ? (
            <>
              <Button kind="cta" testId="button-sentence-retry" onClick={tryAgain}>Tekrar dene</Button>
              <Button testId="button-sentence-show" onClick={showAnswer}>Cevabı göster</Button>
            </>
          ) : (
            <>
              <Button kind="cta" testId="button-sentence-check" disabled={left.length > 0} onClick={() => setCheck(isRight(sentence, words) ? 'right' : 'wrong')}>Kontrol et</Button>
              <Button testId="button-sentence-first" disabled={fixed >= sentence.words.length - 1} onClick={giveFirst}>{fixed ? 'Bir kelime daha göster' : 'İlk kelimeyi göster'}</Button>
            </>
          )}
        </div>
      </Card>
      <Bubble pose={check === 'right' ? 'cheer' : check === 'wrong' ? 'encourage' : 'point'}>{message}</Bubble>
      <p className="mt-3 text-sm text-[var(--muted)]">Süre yok, puan yok. Bazı cümleler başka sırayla da doğru olabilir; burada örnekteki sırayı arıyoruz.</p>
    </section>
  );
}
