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

export interface GameChoice {
  mode: MatchMode;
  source: MatchSource;
}

export function GamesPage({ language, choice, onChoice, deckCount, deckReady, levels, onPlay, onBack }: {
  language: Language;
  choice: GameChoice;
  onChoice: (choice: GameChoice) => void;
  /** Words in this language's deck, and whether they make a full round. */
  deckCount: number;
  deckReady: boolean;
  /** Levels that have words. */
  levels: Level[];
  onPlay: () => void;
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

      <Card className="mt-3" testId="game-sentence-soon">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-lg font-bold"><span aria-hidden="true">🧱 </span>Cümle kur</h2>
          <span className="rounded-full bg-[var(--soft)] px-2 py-0.5 text-xs font-semibold text-[var(--main)]">yakında</span>
        </div>
        <p className="mt-1 text-[15px] text-[var(--muted)]">Karışık kelimelerden doğru cümleyi kur.</p>
      </Card>
    </section>
  );
}

function Bubble({ pose = 'point', children }: { pose?: 'point' | 'cheer' | 'encourage' | 'think'; children: ReactNode }) {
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
